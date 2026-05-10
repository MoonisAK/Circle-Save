import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  Calendar,
  Gift,
  Users,
  Plus,
  UserPlus,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useGroups } from '@/hooks/useGroups';
import { usePayments } from '@/hooks/usePayments';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate, daysUntil } from '@/utils/formatDate';
import StatsCard from '@/components/cards/StatsCard';
import GroupCard from '@/components/cards/GroupCard';
import EmptyState from '@/components/shared/EmptyState';

export default function Dashboard() {
  const { user } = useAuth();
  const { groups } = useGroups();
  const { getUserPayments } = usePayments();
  const navigate = useNavigate();

  const userPayments = getUserPayments();
  const upcomingPayments = userPayments.filter(p => p.status === 'upcoming');
  const displayGroups = groups.filter(g => g.status === 'active' || g.status === 'forming');
  const activeGroups = groups.filter(g => g.status === 'active');

  const totalContributed = userPayments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const nextPayment = upcomingPayments.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  const nextPayout = groups
    .flatMap(g => g.payoutSchedule)
    .filter(p => p.status === 'upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-text-secondary mt-1">Here's an overview of your savings circles</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          icon={Wallet}
          label="Total Contributed"
          value={formatCurrency(totalContributed)}
          trend="up"
          trendValue="12%"
        />
        <StatsCard
          icon={Calendar}
          label="Next Payment"
          value={nextPayment ? formatCurrency(nextPayment.amount) : '—'}
          subtitle={nextPayment ? `Due in ${daysUntil(nextPayment.dueDate)} days` : 'No upcoming'}
        />
        <StatsCard
          icon={Gift}
          label="Next Payout"
          value={nextPayout ? formatCurrency(nextPayout.amount) : '—'}
          subtitle={nextPayout ? formatDate(nextPayout.date) : 'No upcoming'}
        />
        <StatsCard
          icon={Users}
          label="Your Circles"
          value={displayGroups.length}
          trend="up"
          trendValue="1 new"
        />
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card-static p-5 sm:p-6"
      >
        <h2 className="text-base font-bold text-text-primary mb-4">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => navigate('/groups/create')}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-primary-50 hover:bg-primary-100 transition-colors group"
          >
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-primary">Create Group</span>
          </button>
          <button
            onClick={() => navigate('/groups/join')}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-secondary-50 hover:bg-green-100 transition-colors group"
          >
            <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-secondary">Join Group</span>
          </button>
          <button
            onClick={() => navigate('/payments')}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-background hover:bg-accent transition-colors group"
          >
            <div className="w-10 h-10 rounded-xl bg-text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-text-primary">Make Payment</span>
          </button>
        </div>
      </motion.div>

      {/* Savings Groups */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-text-primary">Your Savings Circles</h2>
          <button
            onClick={() => navigate('/groups/list')}
            className="text-sm font-semibold text-primary hover:text-primary-dark flex items-center gap-1"
          >
            View All <TrendingUp className="w-4 h-4" />
          </button>
        </div>

        {displayGroups.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayGroups.map((group, index) => (
              <GroupCard key={group.id} group={group} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No groups yet"
            description="Create or join your first savings circle to start building your financial future together."
            actionLabel="Create Your First Circle"
            onAction={() => navigate('/groups/create')}
          />
        )}
      </motion.div>
    </div>
  );
}
