// ============================================================================
// Supabase client
// Reads env vars from import.meta.env (injected at build time by Vite)
// ============================================================================

import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error(
    'Supabase env vars mangler. ' +
    'Kopier .env.example til .env.local og udfyld VITE_SUPABASE_URL og VITE_SUPABASE_ANON_KEY.'
  );
}

export const supabase = createClient(url || 'https://placeholder.supabase.co', anonKey || 'placeholder', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
