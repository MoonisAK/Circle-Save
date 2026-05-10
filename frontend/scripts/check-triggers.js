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

async function checkTriggers() {
  const { data, error } = await supabase.rpc('get_triggers', {});
  console.log("RPC Error (if any):", error);
}

checkTriggers();
