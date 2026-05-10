import { useState, useCallback, useEffect } from 'react';
import supabase from '@/lib/supabase';
import { useAuth } from './useAuth';

function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function useGroups() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGroups = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Only fetch groups the user is a member of
      const { data: memberships, error: memErr } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', user.id);

      if (memErr) throw memErr;

      if (!memberships || memberships.length === 0) {
        setGroups([]);
        return;
      }

      const groupIds = memberships.map(m => m.group_id);

      const { data, error: grpErr } = await supabase
        .from('groups')
        .select('*, group_members(*, profiles(name, initials, avatar_url, trust_score)), payout_schedule(*)')
        .in('id', groupIds);
        
      if (grpErr) throw grpErr;

      if (data) {
        const formatted = data.map(g => ({
          ...g,
          members: (g.group_members || []).map(gm => ({
            userId: gm.user_id,
            name: gm.profiles?.name,
            initials: gm.profiles?.initials,
            role: gm.role,
            paymentStatus: gm.payment_status,
            trustScore: gm.profiles?.trust_score || gm.trust_score,
            payoutPosition: gm.payout_position
          })),
          payoutSchedule: g.payout_schedule || [],
          userPayoutPosition: (g.group_members || []).find(m => m.user_id === user?.id)?.payout_position
        }));
        setGroups(formatted);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch groups');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const getGroup = useCallback((id) => {
    return groups.find(g => g.id === id) || null;
  }, [groups]);

  const createGroup = useCallback(async (groupData) => {
    if (!user) {
      const msg = 'User not authenticated';
      setError(msg);
      return { success: false, error: msg };
    }

    try {
      setLoading(true);
      setError(null);

      console.log('createGroup: Step 1 - profile check');
      // Ensure user profile exists before creating group
      const { data: existingProfile, error: profileCheckErr } = await supabase.from('profiles').select('id').eq('id', user.id).single();
      
      console.log('createGroup: Step 1 complete', { existingProfile, profileCheckErr });
      if (profileCheckErr && profileCheckErr.code !== 'PGRST116') {
        // Ignore "Row not found" error, but throw others
        console.log('createGroup: Profile check warning:', profileCheckErr.message);
      }
      
      if (!existingProfile) {
        console.log('createGroup: Step 1.5 - creating profile');
        const { error: profileErr } = await supabase.from('profiles').insert({
          id: user.id,
          name: user.user_metadata?.name || user.email || 'User',
          email: user.email,
          initials: (user.user_metadata?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          trust_score: 100,
          joined_date: new Date().toISOString().split('T')[0]
        });
        console.log('createGroup: Step 1.5 complete', { profileErr });

        if (profileErr) throw new Error(profileErr.message || 'Failed to create user profile');
      }

      const inviteCode = generateInviteCode();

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
        invite_code: inviteCode, // uppercase by default from generator
        created_by: user.id
      };

      console.log('createGroup: Step 2 - inserting group', newGroup);
      const { data: insertedGroup, error: insertErr } = await supabase
        .from('groups')
        .insert(newGroup)
        .select()
        .single();
      
      console.log('createGroup: Step 2 complete', { insertedGroup, insertErr });
      if (insertErr) throw insertErr;

      console.log('createGroup: Step 3 - inserting member admin');
      // Add creator as admin member
      const { error: memberErr } = await supabase.from('group_members').insert({
        group_id: insertedGroup.id,
        user_id: user.id,
        role: 'admin',
        payment_status: 'pending',
        trust_score: user.trust_score || 100,
        payout_position: groupData.payoutMethod === 'rotation' ? 1 : null
      });

      console.log('createGroup: Step 3 complete', { memberErr });
      if (memberErr) throw memberErr;

      console.log('createGroup: Step 4 - fetchGroups()');
      await fetchGroups();
      console.log('createGroup: Step 4 complete');
      
      return { 
        success: true, 
        data: insertedGroup, 
        invite_code: insertedGroup.invite_code 
      };

    } catch (err) {
      console.error('createGroup error caught:', err);
      const errorMsg = err.message || 'An unexpected error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [user, fetchGroups]);

  const joinGroup = useCallback(async (inviteCodeInput) => {
    if (!user) {
      return { success: false, error: 'Not logged in' };
    }

    try {
      setLoading(true);
      setError(null);
      const cleanCode = inviteCodeInput.trim().toUpperCase();

      console.log('joinGroup: Step 1 - find group');
      // Step 1: Find the group
      const { data: group, error: findErr } = await supabase
        .from('groups')
        .select('id, name, max_members, contribution_amount, status, payout_method')
        .ilike('invite_code', cleanCode)
        .single();

      console.log('joinGroup: Step 1 complete', { group, findErr });
      if (findErr || !group) {
        throw new Error('Invalid invite code. Please check and try again.');
      }

      // Step 2: Check status
      if (group.status !== 'forming') {
        throw new Error('This group is already active and not accepting new members.');
      }

      console.log('joinGroup: Step 3 - check membership');
      // Step 3: Check if already a member
      const { data: existingMember, error: existingErr } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('group_id', group.id)
        .eq('user_id', user.id)
        .maybeSingle();

      console.log('joinGroup: Step 3 complete', { existingMember, existingErr });
      if (existingErr && existingErr.code !== 'PGRST116') {
        throw new Error('Failed to verify membership status.');
      }

      if (existingMember) {
        throw new Error('You are already a member of this group.');
      }

      console.log('joinGroup: Step 4 - count members');
      // Step 4: Check if full
      const { count } = await supabase
        .from('group_members')
        .select('*', { count: 'exact', head: true })
        .eq('group_id', group.id);

      console.log('joinGroup: Step 4 complete', { count });
      if (count >= group.max_members) {
        throw new Error('This group is full and cannot accept more members.');
      }

      // Step 5: Add user
      const nextPayoutPosition = group.payout_method === 'rotation' ? (count || 0) + 1 : null;

      console.log('joinGroup: Step 5 - insert member');
      const { error: joinErr } = await supabase
        .from('group_members')
        .insert({
          group_id: group.id,
          user_id: user.id,
          role: 'member',
          payment_status: 'pending',
          trust_score: user.trust_score || 100,
          payout_position: nextPayoutPosition
        });

      console.log('joinGroup: Step 5 complete', { joinErr });
      if (joinErr) throw joinErr;

      console.log('joinGroup: Step 6 - update group members_count');
      // Update member count
      const { error: updateErr } = await supabase
        .from('groups')
        .update({ members_count: (count || 0) + 1 })
        .eq('id', group.id);

      console.log('joinGroup: Step 6 complete', { updateErr });
      if (updateErr) console.error('Error updating member count:', updateErr.message);

      console.log('joinGroup: Step 7 - fetchGroups()');
      await fetchGroups(); // refresh the groups list
      console.log('joinGroup: Step 7 complete');
      
      return { success: true, groupName: group.name };
      
    } catch (err) {
      console.error('joinGroup error caught:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [user, fetchGroups]);

  return { groups, loading, error, fetchGroups, getGroup, createGroup, joinGroup };
}
