import { cn } from '@/utils/cn';

const statusConfig = {
  paid: { label: 'Paid', className: 'bg-success-light text-secondary-dark' },
  pending: { label: 'Pending', className: 'bg-warning-light text-warning' },
  overdue: { label: 'Overdue', className: 'bg-error-light text-error' },
  defaulted: { label: 'Defaulted', className: 'bg-error-light text-error' },
  upcoming: { label: 'Upcoming', className: 'bg-primary-100 text-primary' },
  active: { label: 'Active', className: 'bg-success-light text-secondary-dark' },
  completed: { label: 'Completed', className: 'bg-success-light text-secondary-dark' },
  scheduled: { label: 'Scheduled', className: 'bg-accent text-text-secondary' },
};

export default function StatusBadge({ status, className }) {
  const config = statusConfig[status] || { label: status, className: 'bg-accent text-text-secondary' };

  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold whitespace-nowrap',
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
}
