import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../../.env') });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // Service key needed for auth admin

const supabase = createClient(url, key);

async function checkUsers() {
  const { data, error } = await supabase.auth.admin.listUsers();
  
  if (error) {
    console.error('Error fetching users:', error.message);
  } else {
    console.log(`Found ${data.users.length} users in Supabase Auth.`);
    data.users.forEach(u => {
      console.log(`- ${u.email} (ID: ${u.id})`);
    });
  }
}

checkUsers();
