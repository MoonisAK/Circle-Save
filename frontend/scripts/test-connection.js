import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env from frontend/.env
dotenv.config({ path: resolve(__dirname, '../.env') });

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

console.log('Testing Supabase Connection...');
console.log('URL:', url);
console.log('Key length:', key ? key.length : 0);

if (!url || !key) {
  console.error('❌ Missing URL or Key in frontend/.env');
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  try {
    // Test 1: Basic public query
    const { data, error, status } = await supabase.from('groups').select('*').limit(1);
    
    if (error) {
      console.error('❌ Database connection failed! Error:', error.message);
    } else {
      console.log(`✅ Successfully connected to Supabase database! (Status: ${status})`);
      console.log(`✅ Groups table accessed correctly. Found ${data.length} rows.`);
    }

    // Test 2: Auth ping
    const { data: authData, error: authError } = await supabase.auth.getSession();
    if (authError) {
      console.error('❌ Auth service unreachable! Error:', authError.message);
    } else {
      console.log('✅ Auth service is responsive.');
    }

  } catch (err) {
    console.error('❌ Unexpected error connecting to Supabase:', err);
  }
}

testConnection();
