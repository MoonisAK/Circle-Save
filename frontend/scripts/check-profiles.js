import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../../.env') });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY; 

const supabase = createClient(url, key);

async function checkProfiles() {
  const { data, error } = await supabase.from('profiles').select('*');
  
  if (error) {
    console.error('Error fetching profiles:', error.message);
  } else {
    console.log(`Found ${data.length} profiles.`);
    data.forEach(p => {
      console.log(`- ${p.email} (Name: ${p.name}, Initials: ${p.initials})`);
    });
  }
}

checkProfiles();
