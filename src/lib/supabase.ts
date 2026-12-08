import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type ConfigurationErrorCode =
  | 'MISSING_CONFIG'
  | 'INVALID_URL'
  | 'INVALID_KEY'
  | 'INITIALIZATION_FAILED';

export type SupabaseClientResult =
  | { readonly ok: true; readonly client: SupabaseClient }
  | {
      readonly ok: false;
      readonly error: { readonly code: ConfigurationErrorCode; readonly message: string };
    };

function initializeClient(): SupabaseClientResult {
  // Acesso estático necessário para o Expo incorporar as variáveis no bundle.
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    return { ok: false, error: { code: 'MISSING_CONFIG', message: 'Configure a URL e a chave publicável do Supabase para habilitar a autenticação.' } };
  }

  try {
    const parsed = new URL(url);
    const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if (
      (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopback)) ||
      parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/'
    ) {
      return { ok: false, error: { code: 'INVALID_URL', message: 'Informe a URL base HTTPS do Supabase ou o endereço HTTP do ambiente local.' } };
    }
  } catch {
    return { ok: false, error: { code: 'INVALID_URL', message: 'Informe uma URL válida para o Supabase.' } };
  }

  // Allowlist: rejeita secret keys e qualquer JWT legado, incluindo service_role.
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    return { ok: false, error: { code: 'INVALID_KEY', message: 'Use somente uma chave publicável do Supabase.' } };
  }

  try {
    return {
      ok: true,
      client: createClient(url, key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }),
    };
  } catch {
    // Não propagar mensagens do SDK: podem conter configuração sensível.
    return { ok: false, error: { code: 'INITIALIZATION_FAILED', message: 'Não foi possível inicializar a autenticação. Verifique a configuração do aplicativo.' } };
  }
}

// Inicialização única na carga do módulo, fora do ciclo de renderização.
const clientResult = initializeClient();

export function getSupabaseClient(): SupabaseClientResult {
  return clientResult;
}
