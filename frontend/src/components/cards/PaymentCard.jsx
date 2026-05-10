import { motion } from 'framer-motion';
import { Calendar, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate, daysUntil } from '@/utils/formatDate';
import StatusBadge from '@/components/shared/StatusBadge';

export default function PaymentCard({ payment, onMarkPaid, index = 0 }) {
  const dueDate = payment.due_date || payment.dueDate;
  const days = daysUntil(dueDate);
  const isUrgent = days <= 3 && days >= 0 && payment.status === 'upcoming';
  const groupName = payment.group_name || payment.groupName;
  const latePenalty = payment.late_penalty || payment.latePenalty || 0;
  const paidDate = payment.paid_date || payment.paidDate;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`card-static p-4 sm:p-5 ${isUrgent ? 'border-warning/30 bg-warning-light/20' : ''}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-text-primary text-sm sm:text-base truncate">
            {groupName}
          </h4>
          <div className="flex items-center gap-1.5 mt-1">
            <Calendar className="w-3.5 h-3.5 text-text-muted flex-shrink-0" />
            <span className="text-xs text-text-muted">
              Due: {formatDate(dueDate)}
            </span>
          </div>
        </div>
        <StatusBadge status={payment.status} />
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-text-primary">
            {formatCurrency(payment.amount)}
          </p>
          {latePenalty > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <AlertTriangle className="w-3.5 h-3.5 text-error" />
              <span className="text-xs text-error font-medium">
                +{formatCurrency(latePenalty)} penalty
              </span>
            </div>
          )}
          {isUrgent && (
            <p className="text-xs text-warning font-medium mt-1">
              Due in {days} day{days !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {(payment.status === 'upcoming' || payment.status === 'pending' || payment.status === 'overdue' || payment.status === 'late') && onMarkPaid && (
          <button
            onClick={(e) => { e.stopPropagation(); onMarkPaid(payment.id); }}
            className="btn-primary text-xs py-2 px-4"
          >
            Mark Paid
          </button>
        )}

        {payment.status === 'paid' && paidDate && (
          <span className="text-xs text-text-muted">
            Paid {formatDate(paidDate)}
          </span>
        )}
      </div>
    </motion.div>
  );
}
