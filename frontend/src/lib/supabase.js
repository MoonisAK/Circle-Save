import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// Support both the old ANON_KEY and the new PUBLISHABLE_KEY from Supabase instructions
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// Custom storage implementation using sessionStorage
// This ensures each browser tab has its own separate session
const sessionStorage = typeof window !== 'undefined' ? window.sessionStorage : null;

const customStorage = {
  getItem: (key) => {
    if (!sessionStorage) return null;
    return sessionStorage.getItem(key);
  },
  setItem: (key, value) => {
    if (sessionStorage) {
      sessionStorage.setItem(key, value);
    }
  },
  removeItem: (key) => {
    if (sessionStorage) {
      sessionStorage.removeItem(key);
    }
  },
};

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key',
  {
    auth: {
      storage: customStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);

export default supabase;
