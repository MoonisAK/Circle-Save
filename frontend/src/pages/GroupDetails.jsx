import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  Calendar,
  Crown,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useGroups } from '@/hooks/useGroups';
import { usePayments } from '@/hooks/usePayments';
import supabase from '@/lib/supabase';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';
import StatusBadge from '@/components/shared/StatusBadge';
import TrustScoreBadge from '@/components/shared/TrustScoreBadge';
import EmptyState from '@/components/shared/EmptyState';

const paymentStatusIcon = {
  paid: <CheckCircle2 className="w-4 h-4 text-secondary" />,
  pending: <Clock className="w-4 h-4 text-warning" />,
  late: <XCircle className="w-4 h-4 text-error" />,
  defaulted: <XCircle className="w-4 h-4 text-error" />,
};

export default function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getGroup } = useGroups();
  const { getGroupPayments, markAsPaid, fetchPayments } = usePayments();
  const [copied, setCopied] = useState(false);

  const group = getGroup(id);
  const groupPayments = getGroupPayments(id);
  const isCreator = group?.created_by === user?.id;

  // Realtime subscription for contributions
  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`group-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments', filter: `group_id=eq.${id}` }, () => {
        fetchPayments();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id, fetchPayments]);

  if (!group) {
    return (
      <EmptyState
        icon={Users}
        title="Group not found"
        description="This savings circle doesn't exist or has been removed."
        actionLabel="Back to Dashboard"
        onAction={() => navigate('/dashboard')}
      />
    );
  }

  const progress = group.total_pool > 0 ? (group.pool_balance / group.total_pool) * 100 : 0;

  const copyCode = () => {
    navigator.clipboard.writeText(group.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">{group.name}</h1>
              <StatusBadge status={group.status} />
            </div>
            <p className="text-text-secondary mt-1">{group.description}</p>
          </div>
        </div>
      </motion.div>

      {/* Invite Code - only for creator */}
      {isCreator && group.invite_code && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="card-static p-4 sm:p-5 flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-text-muted font-medium mb-1">Invite Code</p>
            <p className="text-lg font-mono font-bold text-primary tracking-widest">{group.invite_code}</p>
          </div>
          <button onClick={copyCode} className="btn-ghost text-sm">
            {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
          </button>
        </motion.div>
      )}

      {/* Overview Cards */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="card-static p-4 sm:p-5">
          <p className="text-xs text-text-muted font-medium mb-2">Pool Balance</p>
          <p className="text-xl sm:text-2xl font-bold text-secondary">{formatCurrency(group.pool_balance)}</p>
          <p className="text-xs text-text-muted">of {formatCurrency(group.total_pool)}</p>
        </div>
        <div className="card-static p-4 sm:p-5">
          <p className="text-xs text-text-muted font-medium mb-2">Members</p>
          <p className="text-xl sm:text-2xl font-bold text-text-primary">{group.members_count}/{group.max_members}</p>
        </div>
        <div className="card-static p-4 sm:p-5">
          <p className="text-xs text-text-muted font-medium mb-2">Contribution</p>
          <p className="text-xl sm:text-2xl font-bold text-text-primary">{formatCurrency(group.contribution_amount)}</p>
          <p className="text-xs text-text-muted">per month</p>
        </div>
        <div className="card-static p-4 sm:p-5">
          <p className="text-xs text-text-muted font-medium mb-2">Duration</p>
          <p className="text-xl sm:text-2xl font-bold text-text-primary">{group.duration} months</p>
          <p className="text-xs text-text-muted">Month {group.current_month}/{group.duration}</p>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="card-static p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-text-primary">Circle Progress</h3>
          <span className="text-sm font-semibold text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-3 bg-accent rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1.2 }}
            className="h-full rounded-full gradient-primary"
          />
        </div>
        <p className="text-xs text-text-muted mt-2">
          {formatCurrency(group.pool_balance)} collected of {formatCurrency(group.total_pool)}
        </p>
      </motion.div>

      {/* Members */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="card-static p-5 sm:p-6"
      >
        <h3 className="font-bold text-text-primary mb-4">Members ({group.members?.length || 0})</h3>
        <div className="space-y-3">
          {(group.members || []).map((member, i) => (
            <motion.div key={member.userId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}
              className="flex items-center gap-3 sm:gap-4 p-3 rounded-xl hover:bg-background transition-colors"
            >
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {member.initials || '??'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-text-primary truncate">{member.name || 'Unknown'}</p>
                  {member.role === 'admin' && <Crown className="w-3.5 h-3.5 text-warning flex-shrink-0" />}
                </div>
                <TrustScoreBadge score={member.trustScore} showIcon={false} className="mt-1" />
              </div>
              <div className="flex items-center gap-2">
                {paymentStatusIcon[member.paymentStatus]}
                <StatusBadge status={member.paymentStatus} />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Payout Schedule */}
      {group.payoutSchedule?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="card-static p-5 sm:p-6"
        >
          <h3 className="font-bold text-text-primary mb-4">Payout Schedule</h3>
          <div className="relative">
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />
            <div className="space-y-4">
              {group.payoutSchedule.map((payout, i) => (
                <div key={i} className="flex items-start gap-4 relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
                    payout.status === 'completed' ? 'bg-secondary text-white' :
                    payout.status === 'upcoming' ? 'gradient-primary text-white' :
                    'bg-accent text-text-muted'
                  }`}>{payout.month}</div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <p className="text-sm font-semibold text-text-primary">{payout.recipient}</p>
                        <p className="text-xs text-text-muted">{formatDate(payout.date)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-text-primary">{formatCurrency(payout.amount)}</span>
                        <StatusBadge status={payout.status} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Payment History */}
      {groupPayments.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card-static p-5 sm:p-6"
        >
          <h3 className="font-bold text-text-primary mb-4">Payment History</h3>
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-border-light">
                  <th className="text-left text-xs font-semibold text-text-muted py-3 pr-4">Member</th>
                  <th className="text-left text-xs font-semibold text-text-muted py-3 pr-4">Date</th>
                  <th className="text-left text-xs font-semibold text-text-muted py-3 pr-4">Amount</th>
                  <th className="text-left text-xs font-semibold text-text-muted py-3 pr-4">Status</th>
                  <th className="text-right text-xs font-semibold text-text-muted py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {groupPayments.slice(0, 20).map((payment) => {
                  const canPay = payment.user_id === user?.id && (payment.status === 'pending' || payment.status === 'late');
                  return (
                    <tr key={payment.id} className="border-b border-border-light last:border-0">
                      <td className="py-3 pr-4">
                        <p className="text-sm font-medium text-text-primary">{payment.user_name}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-sm text-text-secondary">{formatDate(payment.due_date)}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-sm font-semibold text-text-primary">{formatCurrency(payment.amount)}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                          payment.status === 'paid' ? 'bg-green-100 text-green-700' :
                          payment.status === 'late' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>{payment.status}</span>
                      </td>
                      <td className="py-3 text-right">
                        {canPay && (
                          <button
                            onClick={() => markAsPaid(payment.id)}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
