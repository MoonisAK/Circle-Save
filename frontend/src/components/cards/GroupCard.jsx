import { motion } from 'framer-motion';
import { Users, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/utils/formatCurrency';
import StatusBadge from '@/components/shared/StatusBadge';

export default function GroupCard({ group, index = 0 }) {
  const navigate = useNavigate();
  const pool = group.total_pool || group.totalPool || 1;
  const balance = group.pool_balance || group.poolBalance || 0;
  const progress = pool > 0 ? (balance / pool) * 100 : 0;
  const membersCount = group.members_count || group.membersCount || 0;
  const maxMembers = group.max_members || group.maxMembers || 0;
  const contribution = group.contribution_amount || group.contributionAmount || 0;
  const currentMonth = group.current_month || group.currentMonth || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      onClick={() => navigate(`/groups/${group.id}`)}
      className="card-base p-5 sm:p-6 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-text-primary text-base sm:text-lg group-hover:text-primary transition-colors">
            {group.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            <Users className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-xs text-text-muted">
              {membersCount}/{maxMembers} members
            </span>
          </div>
        </div>
        <StatusBadge status={group.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p className="text-xs text-text-muted mb-0.5">Contribution</p>
          <p className="text-sm font-semibold text-text-primary">
            {formatCurrency(contribution)}/mo
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted mb-0.5">Pool Balance</p>
          <p className="text-sm font-semibold text-secondary">
            {formatCurrency(balance)}
          </p>
        </div>
      </div>

      {group.userPayoutPosition && (
        <div className="mb-4 px-3 py-2 bg-primary-50 rounded-xl">
          <p className="text-xs text-primary font-medium">
            Your payout position: #{group.userPayoutPosition}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-text-muted">Progress</span>
          <span className="font-semibold text-text-secondary">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-accent rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
            className="h-full rounded-full gradient-primary"
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-light">
        <span className="text-xs text-text-muted">
          Month {currentMonth}/{group.duration}
        </span>
        <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
    </motion.div>
  );
}
