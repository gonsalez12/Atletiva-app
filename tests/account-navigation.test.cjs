const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

// Executa os handlers reais das telas sem exigir um runtime nativo.
function loadScreen(name) {
  const source = fs.readFileSync(path.resolve(__dirname, `../src/app/${name}.tsx`), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const navigation = [];
  const router = {
    push: (route) => navigation.push(['push', route]),
    dismissTo: (route) => navigation.push(['dismissTo', route]),
  };
  const element = (type, props) => ({ type, props });
  const dependencies = {
    react: { useRef: () => ({ current: null }), useState: (value) => [value, () => {}] },
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'expo-router': { Stack: { Screen: 'Screen' }, useRouter: () => router },
    'expo-image': { Image: 'Image' },
    'expo-status-bar': { StatusBar: 'StatusBar' },
    'react-native': {
      KeyboardAvoidingView: 'KeyboardAvoidingView', Platform: { OS: 'web' },
      Pressable: 'Pressable', ScrollView: 'ScrollView', Text: 'Text',
      TextInput: 'TextInput', View: 'View', StyleSheet: { create: (styles) => styles },
    },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
  };
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => {
      if (name.endsWith('.webp')) return 1;
      assert.ok(name in dependencies, `Dependência não prevista: ${name}`);
      return dependencies[name];
    },
  });
  return { tree: exports.default(), navigation };
}

function textContent(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textContent).join('');
  return node?.props ? textContent(node.props.children) : '';
}

function findButton(node, label) {
  return findButtons(node, label)[0];
}

function findButtons(node, label) {
  if (!node || typeof node !== 'object') return [];
  if (Array.isArray(node)) return node.flatMap((child) => findButtons(child, label));
  if (node.type === 'Pressable' &&
      (node.props.accessibilityLabel === label || textContent(node) === label)) return [node];
  return findButtons(node.props?.children, label);
}

test('Criar conta no login abre a rota de cadastro', () => {
  const screen = loadScreen('login');
  findButton(screen.tree, 'Criar conta').props.onPress();
  assert.deepEqual(screen.navigation, [['push', '/signup']]);
});

for (const label of ['Voltar ao login', 'Entrar']) {
  test(`${label} no cadastro retorna ao login sem empilhar outra tela`, () => {
    const screen = loadScreen('signup');
    const button = findButton(screen.tree, label);
    assert.ok(button, `Botão ausente: ${label}`);
    button.props.onPress();
    assert.deepEqual(screen.navigation, [['dismissTo', '/login']]);
  });
}

test('Esqueci minha senha no login abre a recuperação', () => {
  const screen = loadScreen('login');
  findButton(screen.tree, 'Esqueci minha senha').props.onPress();
  assert.deepEqual(screen.navigation, [['push', '/forgot-password']]);
});

test('os dois controles de recuperação retornam ao login sem empilhar outra tela', () => {
  const screen = loadScreen('forgot-password');
  const buttons = findButtons(screen.tree, 'Voltar ao login');
  assert.equal(buttons.length, 2);
  for (const button of buttons) {
    screen.navigation.length = 0;
    button.props.onPress();
    assert.deepEqual(screen.navigation, [['dismissTo', '/login']]);
  }
});
