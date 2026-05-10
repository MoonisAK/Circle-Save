import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// ES Modules __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedData() {
  console.log("Starting to seed database...");

  // We need to create at least one user in auth.users first, or we can't use references.
  // Wait, the profiles table references auth.users(id). 
  // Let's create a test user via Admin API
  
  const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
    email: 'sarah.johnson@email.com',
    password: 'Password123!',
    email_confirm: true
  });

  let sarahId;
  if (adminError && adminError.message.includes('already exists')) {
      const { data: usersData } = await supabase.auth.admin.listUsers();
      sarahId = usersData.users.find(u => u.email === 'sarah.johnson@email.com')?.id;
  } else if (adminData && adminData.user) {
      sarahId = adminData.user.id;
  } else {
      console.error("Error creating user:", adminError);
      process.exit(1);
  }

  console.log("Sarah ID:", sarahId);

  // Insert profile
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: sarahId,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    initials: 'SJ',
    trust_score: 92,
    total_contributed: 4800,
    total_received: 2400
  });

  if (profileError) console.error("Profile Error:", profileError);

  // We need a dummy user for others if we want to add them as group_members, 
  // but wait, `group_members` references `profiles`.
  // `profiles` references `auth.users`. 
  // For the sake of demonstration without creating 10 real auth users, let's temporarily 
  // drop the foreign key constraint from profiles to auth.users OR create the users.
  // Creating users is easy via Admin API:

  const mockUsers = [
    { email: 'michael.chen@email.com', name: 'Michael Chen', initials: 'MC', ts: 88 },
    { email: 'aisha.patel@email.com', name: 'Aisha Patel', initials: 'AP', ts: 95 },
    { email: 'david.kim@email.com', name: 'David Kim', initials: 'DK', ts: 78 }
  ];

  const userIds = { 'sarah': sarahId };

  for (const u of mockUsers) {
      const { data: ad, error: ae } = await supabase.auth.admin.createUser({
        email: u.email,
        password: 'Password123!',
        email_confirm: true
      });
      let uid;
      if (ae && ae.message.includes('already exists')) {
          const { data: ud } = await supabase.auth.admin.listUsers();
          uid = ud.users.find(user => user.email === u.email)?.id;
      } else if (ad && ad.user) {
          uid = ad.user.id;
      }
      userIds[u.name.split(' ')[0].toLowerCase()] = uid;

      await supabase.from('profiles').upsert({
        id: uid,
        name: u.name,
        email: u.email,
        initials: u.initials,
        trust_score: u.ts
      });
  }

  // Create a Group
  const { data: group, error: groupError } = await supabase.from('groups').insert({
    name: 'College Fund Circle',
    description: 'A savings circle for college students pooling together for semester expenses and textbooks.',
    max_members: 6,
    members_count: 4,
    contribution_amount: 200,
    pool_balance: 800,
    total_pool: 7200,
    duration: 6,
    current_month: 1,
    start_date: '2026-01-15',
    payout_method: 'rotation',
    status: 'active',
    created_by: sarahId
  }).select().single();

  if (groupError) {
      console.error("Group Error:", groupError);
  } else {
      console.log("Group created:", group.id);

      // Add members
      const members = [
          { group_id: group.id, user_id: sarahId, role: 'admin', payment_status: 'paid', trust_score: 92, payout_position: 4 },
          { group_id: group.id, user_id: userIds['michael'], role: 'member', payment_status: 'pending', trust_score: 88, payout_position: 1 },
          { group_id: group.id, user_id: userIds['aisha'], role: 'member', payment_status: 'paid', trust_score: 95, payout_position: 2 },
          { group_id: group.id, user_id: userIds['david'], role: 'member', payment_status: 'paid', trust_score: 78, payout_position: 3 }
      ];

      const { error: memError } = await supabase.from('group_members').insert(members);
      if (memError) console.error("Members Error:", memError);
      
      // Add Payout Schedule
      const schedule = [
        { group_id: group.id, month: 1, recipient_id: userIds['michael'], recipient: 'Michael Chen', date: '2026-02-01', status: 'upcoming', amount: 1200 },
        { group_id: group.id, month: 2, recipient_id: userIds['aisha'], recipient: 'Aisha Patel', date: '2026-03-01', status: 'scheduled', amount: 1200 },
        { group_id: group.id, month: 3, recipient_id: userIds['david'], recipient: 'David Kim', date: '2026-04-01', status: 'scheduled', amount: 1200 },
        { group_id: group.id, month: 4, recipient_id: sarahId, recipient: 'Sarah Johnson', date: '2026-05-01', status: 'scheduled', amount: 1200 }
      ];
      await supabase.from('payout_schedule').insert(schedule);

      // Add a Payment for Sarah
      await supabase.from('payments').insert({
        group_id: group.id,
        group_name: group.name,
        user_id: sarahId,
        user_name: 'Sarah Johnson',
        amount: 200,
        due_date: '2026-05-15',
        status: 'upcoming',
        month: 4
      });
  }

  console.log("Seeding complete!");
}

seedData().catch(console.error);
