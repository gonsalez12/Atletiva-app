const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const compiledPolyfills = new Map();
// Node não executa os módulos nativos/Flow. Mantém o polyfill real e substitui
// somente a ponte nativa (Platform/NativeModules), que não participa do parsing.
function loadPolyfill(filename) {
  if (filename.endsWith('.json')) return require(filename);
  let code = compiledPolyfills.get(filename);
  if (!code) {
    code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      fileName: filename,
      compilerOptions: { allowJs: true, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    compiledPolyfills.set(filename, code);
  }
  const exports = {};
  vm.runInNewContext(code, { exports, globalThis, require(name) {
    if (name === 'react-native') return { Platform: { OS: 'android', Version: 35 }, NativeModules: {} };
    return loadPolyfill(require.resolve(path.resolve(path.dirname(filename), name)));
  } }, { filename });
  return exports;
}

function requireDependency(name) {
  if (name === 'react-native-url-polyfill/auto') return loadPolyfill(require.resolve(name));
  return require(name);
}

const modulePath = path.resolve(__dirname, '../src/lib/supabase.ts');
const validEnv = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://project.example.test',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_synthetic-test-key',
};

// Isola as variáveis do Expo; executa o módulo e o SDK reais, sem acesso remoto.
function loadClient(env = {}, overrides = {}) {
  assert.ok(fs.existsSync(modulePath), 'O bootstrap do Supabase deve existir');
  const source = fs.readFileSync(modulePath, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const sandbox = { exports, require: requireDependency, process: { env }, console, ...overrides };
  Object.defineProperty(sandbox, 'URL', { get: () => globalThis.URL });
  vm.runInNewContext(outputText, sandbox, { filename: modulePath });
  return exports.getSupabaseClient;
}

test('configuração ausente retorna erro seguro sem lançar exceção', () => {
  for (const env of [{}, { EXPO_PUBLIC_SUPABASE_URL: validEnv.EXPO_PUBLIC_SUPABASE_URL },
    { EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: validEnv.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    { ...validEnv, EXPO_PUBLIC_SUPABASE_URL: '  ' }]) {
    const result = loadClient(env)();
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'MISSING_CONFIG');
    assert.equal(typeof result.error.message, 'string');
    assert.equal('client' in result, false);
    assert.ok(!JSON.stringify(result).includes(validEnv.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
  }
});

test('rejeita chaves secretas, JWT legado service_role e valores inválidos', () => {
  const legacy = `eyJhbGciOiJIUzI1NiJ9.${Buffer.from('{"role":"service_role"}').toString('base64url')}.synthetic`;
  for (const key of ['sb_secret_synthetic', legacy, 'invalid', '<CHAVE_PUBLICAVEL>', 'sb_publishable_', 'sb_publishable_has space']) {
    const result = loadClient({ ...validEnv, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key })();
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'INVALID_KEY');
    assert.equal('client' in result, false);
    assert.ok(!JSON.stringify(result).includes(key));
  }
});

test('rejeita URL inválida, HTTP remoto e credenciais ou parâmetros embutidos', () => {
  for (const url of ['invalid', 'ftp://example.test', 'http://example.test',
    'https://user:password@example.test', 'https://example.test?token=secret',
    'https://example.test/#secret', 'https://example.test/auth/v1']) {
    const result = loadClient({ ...validEnv, EXPO_PUBLIC_SUPABASE_URL: url })();
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'INVALID_URL');
    assert.ok(!JSON.stringify(result).includes(url));
  }
});

test('reutiliza um único cliente real, sem rede ou sessão implícita', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw new Error('Rede não permitida'); });
  const getClient = loadClient(validEnv);
  const first = getClient();
  assert.equal(first.ok, true);
  assert.equal(getClient().client, first.client);
  assert.equal(first.client.supabaseUrl, 'https://project.example.test');
  const { data, error } = await first.client.auth.getSession();
  assert.equal(error, null);
  assert.equal(data.session, null);
  assert.equal(fetch.mock.callCount(), 0);
});

test('bootstrap corrige a incompatibilidade de URL do React Native com o SDK', async (t) => {
  const babel = require('@babel/core');
  const filename = require.resolve('react-native/Libraries/Blob/URL');
  const { code } = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    configFile: false, babelrc: false,
    plugins: ['@babel/plugin-transform-flow-strip-types', '@babel/plugin-transform-modules-commonjs'],
  });
  const native = {};
  vm.runInNewContext(code, { exports: native, URLSearchParams, require(name) {
    return name === './NativeBlobModule' ? null : { URLSearchParams };
  } });
  const previous = globalThis.URL;
  t.after(() => { globalThis.URL = previous; });
  globalThis.URL = native.URL;
  const result = loadClient(validEnv)();
  assert.equal(result.ok, true);
  assert.equal((await result.client.auth.getSession()).data.session, null);
});

test('aceita HTTP apenas no loopback do ambiente local', async () => {
  const result = loadClient({ ...validEnv, EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' })();
  assert.equal(result.ok, true);
  assert.equal((await result.client.auth.getSession()).data.session, null);
});

test('falha de inicialização do SDK retorna erro sanitizado', () => {
  const getClient = loadClient(validEnv, {
    require(name) {
      if (name === '@supabase/supabase-js') return { createClient() { throw new Error('segredo-do-sdk'); } };
      return requireDependency(name);
    },
  });
  const result = getClient();
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'INITIALIZATION_FAILED');
  assert.ok(!JSON.stringify(result).includes('segredo-do-sdk'));
});

test('sessão fica só em memória e não é recuperada por outro carregamento', async (t) => {
  const writes = [];
  const stored = new Map();
  const globals = {
    window: { location: { href: 'https://app.example.test/' }, addEventListener() {}, removeEventListener() {} },
    document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
    BroadcastChannel: undefined,
    localStorage: {
      getItem: (key) => stored.get(key) ?? null,
      setItem: (key, value) => { writes.push(key); stored.set(key, value); },
      removeItem: (key) => { writes.push(key); stored.delete(key); },
    },
  };
  const originals = new Map(Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  t.after(() => {
    for (const [key, original] of originals) {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    }
  });
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    access_token: 'synthetic-access-token', refresh_token: 'synthetic-refresh-token',
    token_type: 'bearer', expires_in: 3600,
    user: { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated',
      role: 'authenticated', app_metadata: {}, user_metadata: {},
      created_at: '2026-01-01T00:00:00Z' },
  }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  const { client } = loadClient(validEnv)();
  const login = await client.auth.signInWithPassword({ email: 'test@example.test', password: 'synthetic-password' });
  assert.equal(login.error, null);
  assert.equal((await client.auth.getSession()).data.session.user.id, '00000000-0000-4000-8000-000000000001');
  assert.deepEqual(writes, []);
  const fresh = loadClient(validEnv)().client;
  assert.equal((await fresh.auth.getSession()).data.session, null);
  await client.auth.signOut({ scope: 'local' });
});
