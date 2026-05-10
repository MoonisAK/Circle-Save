import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../../.env') });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function adminSignup() {
  const randomEmail = `admin_test_${Date.now()}@example.com`;
  console.log(`Attempting Admin API user creation: ${randomEmail}`);
  
  const { data, error } = await supabase.auth.admin.createUser({
    email: randomEmail,
    password: 'Password123!',
    email_confirm: true,
    user_metadata: { name: 'Admin Test User' }
  });

  if (error) {
    console.error('❌ Admin Creation Failed!');
    console.error('Status:', error.status);
    console.error('Message:', error.message);
  } else {
    console.log('✅ Admin Creation Succeeded!');
    console.log('User ID:', data.user?.id);
    
    // Check if the trigger auto-created the profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
      
    if (profileError) {
      console.error('⚠️ Profile not found:', profileError.message);
    } else {
      console.log('✅ Profile generated successfully via trigger!');
      console.log(profile);
    }
  }
}

adminSignup();
