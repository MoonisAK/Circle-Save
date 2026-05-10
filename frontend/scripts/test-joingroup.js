import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testJoinGroup() {
  const code = '0P8948MT';
  const email = `joinuser_${Date.now()}@example.com`;
  
  console.log('1. Signing up...');
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: 'Password123!',
    options: { data: { name: 'Join User' } }
  });

  if (authError) throw authError;
  const user = authData.user;
  console.log('User created:', user.id);

  // Wait a bit for profile trigger
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('2. Finding group by invite code...');
  const { data: group, error: findErr } = await supabase
    .from('groups')
    .select('id, name, max_members, contribution_amount, status, payout_method')
    .ilike('invite_code', code)
    .single();

  if (findErr) {
    console.error('Group not found:', findErr);
    return;
  }
  console.log('Group found:', group.id);

  console.log('3. Checking existing membership...');
  const { data: existingMember, error: existingErr } = await supabase
    .from('group_members')
    .select('group_id')
    .eq('group_id', group.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingErr && existingErr.code !== 'PGRST116') {
    console.error('Membership check failed:', existingErr);
    return;
  }
  if (existingMember) {
    console.log('Already a member');
    return;
  }

  console.log('4. Checking group full...');
  const { count } = await supabase
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', group.id);

  if (count >= group.max_members) {
    console.log('Group is full');
    return;
  }

  console.log('5. Inserting group_member...');
  const nextPayoutPosition = group.payout_method === 'rotation' ? (count || 0) + 1 : null;
  const { error: joinErr } = await supabase
    .from('group_members')
    .insert({
      group_id: group.id,
      user_id: user.id,
      role: 'member',
      payment_status: 'pending',
      trust_score: 100,
      payout_position: nextPayoutPosition
    });

  if (joinErr) {
    console.error('Failed to join:', joinErr);
    return;
  }

  console.log('6. Updating member count...');
  const { error: updateErr } = await supabase
    .from('groups')
    .update({ members_count: (count || 0) + 1 })
    .eq('id', group.id);

  if (updateErr) {
    console.error('Failed to update count:', updateErr);
  }

  console.log('Successfully joined group!');
}

testJoinGroup().catch(console.error);
