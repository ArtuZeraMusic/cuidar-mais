import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Verifica se as credenciais do Supabase foram preenchidas corretamente no .env
export const isSupabaseConfigured = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'SUA_URL_DO_SUPABASE_AQUI' &&
  supabaseAnonKey !== 'SUA_CHAVE_ANONIMA_AQUI'
);

// Se configurado, cria o cliente. Caso contrário, exporta null para fallback local automático.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
