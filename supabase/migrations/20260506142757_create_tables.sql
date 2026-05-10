-- Drop tables if they exist to start fresh
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS payout_schedule CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS group_members CASCADE;
DROP TABLE IF EXISTS groups CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create tables for CircleSave
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT,
  email TEXT,
  avatar_url TEXT,
  initials TEXT,
  trust_score INTEGER DEFAULT 100,
  joined_date DATE DEFAULT CURRENT_DATE,
  total_contributed INTEGER DEFAULT 0,
  total_received INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  max_members INTEGER NOT NULL,
  members_count INTEGER DEFAULT 1,
  contribution_amount INTEGER NOT NULL,
  pool_balance INTEGER DEFAULT 0,
  total_pool INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  current_month INTEGER DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE,
  payout_method TEXT NOT NULL,
  next_payout_date DATE,
  next_payout_recipient TEXT,
  status TEXT DEFAULT 'forming',
  invite_code TEXT UNIQUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE group_members (
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  payment_status TEXT DEFAULT 'pending',
  trust_score INTEGER DEFAULT 100,
  payout_position INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  group_name TEXT,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_name TEXT,
  amount INTEGER NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT DEFAULT 'upcoming',
  late_penalty INTEGER DEFAULT 0,
  month INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payout_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  month INTEGER NOT NULL,
  recipient_id UUID REFERENCES profiles(id),
  recipient TEXT,
  date DATE NOT NULL,
  status TEXT DEFAULT 'scheduled',
  amount INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  read BOOLEAN DEFAULT FALSE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Groups are viewable by everyone." ON groups FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert groups." ON groups FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Group creators can update groups." ON groups FOR UPDATE USING (auth.uid() = created_by);

ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Group members are viewable by everyone." ON group_members FOR SELECT USING (true);
CREATE POLICY "Authenticated users can join groups." ON group_members FOR INSERT WITH CHECK (auth.uid() = user_id OR auth.uid() IN (SELECT created_by FROM groups WHERE id = group_id));
CREATE POLICY "Group members can update their own status." ON group_members FOR UPDATE USING (auth.uid() = user_id OR auth.uid() IN (SELECT created_by FROM groups WHERE id = group_id));

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payments are viewable by group members." ON payments FOR SELECT USING (true);
CREATE POLICY "Users can insert payments." ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own payments." ON payments FOR UPDATE USING (auth.uid() = user_id);

ALTER TABLE payout_schedule ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payout schedule is viewable by everyone." ON payout_schedule FOR SELECT USING (true);
CREATE POLICY "Group creators can insert payout schedule." ON payout_schedule FOR INSERT WITH CHECK (auth.uid() IN (SELECT created_by FROM groups WHERE id = group_id));
CREATE POLICY "Group creators can update payout schedule." ON payout_schedule FOR UPDATE USING (auth.uid() IN (SELECT created_by FROM groups WHERE id = group_id));

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications." ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert notifications." ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own notifications." ON notifications FOR UPDATE USING (auth.uid() = user_id);
