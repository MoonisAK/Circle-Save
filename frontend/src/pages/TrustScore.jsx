import { motion } from 'framer-motion';
import { Shield, CheckCircle2, Clock, XCircle, TrendingUp, Flame, Info, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { trustScoreData, trustScoreExplanation } from '@/data/trustScores';
import ProgressRing from '@/components/charts/ProgressRing';
import { TrustScoreLineChart, PaymentConsistencyChart } from '@/components/charts/TrustScoreChart';
import { cn } from '@/utils/cn';

export default function TrustScore() {
  const [showExp, setShowExp] = useState(false);
  const d = trustScoreData;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Trust Score</h1>
        <p className="text-text-secondary mt-1">Track your payment reliability and community standing</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-static p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <ProgressRing value={d.overall} size={180} strokeWidth={14} color="auto" label="out of 100" sublabel={d.rank} />
          <div className="flex-1 w-full">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: CheckCircle2, val: d.onTimePayments, label: 'On-Time', bg: 'bg-secondary-50', clr: 'text-secondary' },
                { icon: Clock, val: d.latePayments, label: 'Late', bg: 'bg-warning-light', clr: 'text-warning' },
                { icon: XCircle, val: d.missedPayments, label: 'Missed', bg: 'bg-error-light', clr: 'text-error' },
                { icon: Flame, val: d.streakDays, label: 'Day Streak', bg: 'bg-primary-50', clr: 'text-primary' },
              ].map((s, i) => (
                <div key={i} className={cn('text-center p-3 rounded-2xl', s.bg)}>
                  <s.icon className={cn('w-5 h-5 mx-auto mb-1', s.clr)} />
                  <p className="text-xl font-bold text-text-primary">{s.val}</p>
                  <p className="text-xs text-text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card-static p-5 sm:p-6">
        <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" /> Score Breakdown
        </h3>
        <div className="space-y-4">
          {d.breakdown.map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1.5">
                <div>
                  <span className="text-sm font-semibold text-text-primary">{item.label}</span>
                  <span className="text-xs text-text-muted ml-2">({item.weight}%)</span>
                </div>
                <span className="text-sm font-bold text-text-primary">{item.score}/100</span>
              </div>
              <div className="w-full h-2.5 bg-accent rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${item.score}%` }} transition={{ duration: 1, delay: 0.2 + 0.1 * i }}
                  className={cn('h-full rounded-full', item.score >= 90 ? 'bg-secondary' : item.score >= 70 ? 'bg-primary' : 'bg-warning')} />
              </div>
              <p className="text-xs text-text-muted mt-1">{item.description}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-static p-5 sm:p-6">
          <h3 className="font-bold text-text-primary mb-4">Score History</h3>
          <TrustScoreLineChart data={d.monthlyHistory} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card-static p-5 sm:p-6">
          <h3 className="font-bold text-text-primary mb-4">Payment Consistency</h3>
          <PaymentConsistencyChart data={d.monthlyHistory} />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-static overflow-hidden">
        <button onClick={() => setShowExp(!showExp)} className="flex items-center justify-between w-full p-5 sm:p-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center"><Info className="w-5 h-5 text-primary" /></div>
            <h3 className="font-bold text-text-primary">How Trust Score Works</h3>
          </div>
          <ChevronDown className={cn('w-5 h-5 text-text-muted transition-transform', showExp && 'rotate-180')} />
        </button>
        {showExp && (
          <div className="px-5 sm:px-6 pb-5 sm:pb-6">
            <div className="grid sm:grid-cols-2 gap-4">
              {trustScoreExplanation.map((item, i) => (
                <div key={i} className="p-4 bg-background rounded-xl">
                  <h4 className="text-sm font-bold text-text-primary mb-1">{item.title}</h4>
                  <p className="text-xs text-text-secondary leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
