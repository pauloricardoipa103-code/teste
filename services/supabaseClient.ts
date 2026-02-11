import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants';

// Cast to string to avoid TypeScript narrowing to "never" when constants are initialized as empty strings
const url = SUPABASE_URL as string;
const key = SUPABASE_ANON_KEY as string;

// Verifica se a URL ou a Chave estão vazias ou com os valores padrão de exemplo
const isUrlInvalid = !url || url.trim() === '' || url.includes('seu-projeto');
const isKeyInvalid = !key || key.trim() === '' || key.includes('sua-chave');

// Só cria o cliente se tivermos valores válidos
export const supabase = (isUrlInvalid || isKeyInvalid)
  ? null 
  : createClient(url, key);
  
export const isSupabaseConfigured = () => {
  return !!supabase;
};