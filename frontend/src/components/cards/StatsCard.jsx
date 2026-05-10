import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export default function StatsCard({ icon: Icon, label, value, subtitle, trend, trendValue, className }) {
  const trendColor = trend === 'up' ? 'text-secondary' : trend === 'down' ? 'text-error' : 'text-text-muted';
  const trendBg = trend === 'up' ? 'bg-secondary-50' : trend === 'down' ? 'bg-error-light' : 'bg-background';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('card-static p-5 sm:p-6', className)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center">
          {Icon && <Icon className="w-5 h-5 text-primary" />}
        </div>
        {trend && (
          <span className={cn('text-xs font-semibold px-2 py-1 rounded-lg', trendBg, trendColor)}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </span>
        )}
      </div>
      <p className="text-sm text-text-secondary font-medium mb-1">{label}</p>
      <p className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">{value}</p>
      {subtitle && (
        <p className="text-xs text-text-muted mt-1">{subtitle}</p>
      )}
    </motion.div>
  );
}
