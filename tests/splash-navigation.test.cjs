const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.resolve(__dirname, '../src/app/index.tsx'),
  'utf8',
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});

// Executa o efeito da tela com relógio controlado, sem um runtime nativo.
function mountScreen() {
  const destinations = [];
  const cleanups = [];
  const router = { replace: (destination) => destinations.push(destination) };
  const dependencies = {
    react: { useEffect: (effect) => cleanups.push(effect()) },
    'react/jsx-runtime': { jsx: () => null, jsxs: () => null },
    'expo-router': { Stack: {}, useRouter: () => router },
    'expo-image': {},
    'expo-status-bar': {},
    'react-native': { StyleSheet: { create: (styles) => styles } },
    'react-native-safe-area-context': {},
  };
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    setTimeout,
    clearTimeout,
    require: (name) => {
      if (name.endsWith('.webp')) return 1;
      assert.ok(name in dependencies, `Dependência não prevista: ${name}`);
      return dependencies[name];
    },
  });
  exports.default();
  return {
    destinations,
    unmount: () => cleanups.forEach((cleanup) => cleanup?.()),
  };
}

test('aguarda 5 segundos e substitui a apresentação pelo login uma única vez', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const screen = mountScreen();
  t.mock.timers.tick(4999);
  assert.deepEqual(screen.destinations, []);
  t.mock.timers.tick(1);
  assert.deepEqual(screen.destinations, ['/login']);
  t.mock.timers.tick(10000);
  assert.deepEqual(screen.destinations, ['/login']);
  screen.unmount();
});

test('cancela o redirecionamento se a apresentação for desmontada', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const screen = mountScreen();
  t.mock.timers.tick(1000);
  screen.unmount();
  t.mock.timers.tick(10000);
  assert.deepEqual(screen.destinations, []);
});
