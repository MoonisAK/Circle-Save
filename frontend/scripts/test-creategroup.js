import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

async function testCreateGroup() {
  const email = `creator_${Date.now()}@example.com`;
  
  console.log('1. Signing up...');
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: 'Password123!',
    options: { data: { name: 'Creator User' } }
  });

  if (authError) throw authError;
  const user = authData.user;
  console.log('User created:', user.id);

  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('2. Creating profile (if not exists)...');
  const { data: existingProfile } = await supabase.from('profiles').select('id').eq('id', user.id).single();
  if (!existingProfile) {
    await supabase.from('profiles').insert({
      id: user.id,
      name: 'Creator User',
      email: user.email,
      initials: 'CU',
      trust_score: 100,
      joined_date: new Date().toISOString().split('T')[0]
    });
  }

  console.log('3. Inserting group...');
  const groupData = {
    name: 'meows grp',
    description: '',
    maxMembers: 6,
    contributionAmount: 5000,
    startDate: '2026-06-01',
    payoutMethod: 'rotation',
    duration: 6
  };

  const newGroup = {
    name: groupData.name,
    description: groupData.description,
    max_members: groupData.maxMembers,
    members_count: 1,
    contribution_amount: groupData.contributionAmount,
    pool_balance: 0,
    total_pool: groupData.maxMembers * groupData.contributionAmount * groupData.duration,
    duration: groupData.duration,
    current_month: 0,
    start_date: groupData.startDate,
    payout_method: groupData.payoutMethod,
    status: 'forming',
    invite_code: generateInviteCode(),
    created_by: user.id
  };

  const { data: insertedGroup, error: insertErr } = await supabase
    .from('groups')
    .insert(newGroup)
    .select()
    .single();

  if (insertErr) throw insertErr;
  console.log('Group created:', insertedGroup.id);

  console.log('4. Inserting admin member...');
  const { error: memberErr } = await supabase.from('group_members').insert({
    group_id: insertedGroup.id,
    user_id: user.id,
    role: 'admin',
    payment_status: 'pending',
    trust_score: 100,
    payout_position: 1
  });

  if (memberErr) throw memberErr;
  
  console.log('Successfully created group!');
}

testCreateGroup().catch(console.error);
