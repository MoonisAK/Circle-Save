import { cn } from '@/utils/cn';
import { Shield } from 'lucide-react';

function getTrustLevel(score) {
  if (score >= 90) return { label: 'Excellent', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' };
  if (score >= 70) return { label: 'Good', color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' };
  if (score >= 50) return { label: 'Fair', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' };
  return { label: 'Poor', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' };
}

export default function TrustScoreBadge({ score, showIcon = true, className }) {
  const level = getTrustLevel(score ?? 0);

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap',
      level.color,
      className
    )}>
      {showIcon && <Shield className="w-3 h-3" />}
      <span className={cn('w-1.5 h-1.5 rounded-full', level.dot)} />
      {score ?? 0} — {level.label}
    </span>
  );
}
