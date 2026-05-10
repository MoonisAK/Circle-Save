import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Users } from 'lucide-react';
import { useGroups } from '@/hooks/useGroups';
import GroupCard from '@/components/cards/GroupCard';
import EmptyState from '@/components/shared/EmptyState';

export default function GroupsList() {
  const { groups } = useGroups();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Savings Circles</h1>
            <p className="text-text-secondary mt-1">Manage all your groups in one place</p>
          </div>
          <button onClick={() => navigate('/groups/create')} className="btn-primary">
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">New Circle</span>
          </button>
        </div>
      </motion.div>

      {groups.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group, i) => (
            <GroupCard key={group.id} group={group} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No circles yet"
          description="Create or join your first savings circle to start saving together."
          actionLabel="Create Your First Circle"
          onAction={() => navigate('/groups/create')}
        />
      )}
    </div>
  );
}
