import { motion } from 'framer-motion';
import { Bell, AlertTriangle, DollarSign, Calendar, UserPlus, AlertCircle } from 'lucide-react';
import { timeAgo } from '@/utils/formatDate';
import { cn } from '@/utils/cn';

const typeConfig = {
  payment_reminder: { icon: DollarSign, color: 'text-primary', bg: 'bg-primary-50' },
  late_warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning-light' },
  penalty_applied: { icon: AlertCircle, color: 'text-error', bg: 'bg-error-light' },
  payout_scheduled: { icon: Calendar, color: 'text-secondary', bg: 'bg-secondary-50' },
  group_invite: { icon: UserPlus, color: 'text-primary', bg: 'bg-primary-50' },
};

export default function NotificationCard({ notification, index = 0, onClick }) {
  const config = typeConfig[notification.type] || { icon: Bell, color: 'text-text-muted', bg: 'bg-background' };
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={onClick}
      className={cn(
        'flex items-start gap-3 sm:gap-4 p-4 rounded-2xl cursor-pointer transition-all hover:bg-background',
        !notification.read && 'bg-primary-50/30'
      )}
    >
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', config.bg)}>
        <Icon className={cn('w-5 h-5', config.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className={cn('text-sm font-semibold', notification.read ? 'text-text-secondary' : 'text-text-primary')}>
            {notification.title}
          </h4>
          {!notification.read && (
            <span className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0 mt-1.5" />
          )}
        </div>
        <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{notification.message}</p>
        <p className="text-xs text-text-muted mt-1.5">{timeAgo(notification.timestamp)}</p>
      </div>
    </motion.div>
  );
}
