import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;
let initError: string | null = null;

function getClient(): SupabaseClient {
  if (client) return client;
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!supabaseUrl || !supabaseAnonKey) {
    initError = 'Configuração de conexão não encontrada. Recarregue a página.';
    throw new Error(initError);
  }
  client = createClient(supabaseUrl, supabaseAnonKey);
  return client;
}

export function getSupabaseInitError(): string | null {
  return initError;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
