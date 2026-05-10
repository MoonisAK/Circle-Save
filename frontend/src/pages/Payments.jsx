import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Filter } from 'lucide-react';
import { usePayments } from '@/hooks/usePayments';
import PaymentCard from '@/components/cards/PaymentCard';
import EmptyState from '@/components/shared/EmptyState';
import ConfirmModal from '@/components/shared/ConfirmModal';
import { cn } from '@/utils/cn';

const tabs = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'paid', label: 'Paid' },
  { id: 'overdue', label: 'Overdue' },
];

export default function Payments() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [confirmPayment, setConfirmPayment] = useState(null);
  const { getUserPayments, markAsPaid } = usePayments();

  const userPayments = getUserPayments();
  const filteredPayments = userPayments.filter(p => p.status === activeTab);

  const handleMarkPaid = (paymentId) => {
    const payment = userPayments.find(p => p.id === paymentId);
    setConfirmPayment(payment);
  };

  const confirmMarkPaid = () => {
    if (confirmPayment) {
      markAsPaid(confirmPayment.id);
      setConfirmPayment(null);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Payments</h1>
        <p className="text-text-secondary mt-1">Manage your contributions across all circles</p>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3 sm:gap-4"
      >
        {[
          { label: 'Upcoming', count: userPayments.filter(p => p.status === 'upcoming').length, color: 'text-primary', bg: 'bg-primary-50' },
          { label: 'Paid', count: userPayments.filter(p => p.status === 'paid').length, color: 'text-secondary', bg: 'bg-secondary-50' },
          { label: 'Overdue', count: userPayments.filter(p => p.status === 'overdue').length, color: 'text-error', bg: 'bg-error-light' },
        ].map((stat) => (
          <div key={stat.label} className="card-static p-4 text-center">
            <p className={cn('text-2xl sm:text-3xl font-bold', stat.color)}>{stat.count}</p>
            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex gap-1 p-1 bg-accent/50 rounded-2xl w-fit"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 sm:px-6 py-2 rounded-xl text-sm font-semibold transition-all',
              activeTab === tab.id
                ? 'bg-white text-primary shadow-card'
                : 'text-text-muted hover:text-text-secondary'
            )}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Payment List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment, index) => (
            <PaymentCard
              key={payment.id}
              payment={payment}
              onMarkPaid={handleMarkPaid}
              index={index}
            />
          ))
        ) : (
          <EmptyState
            icon={CreditCard}
            title={`No ${activeTab} payments`}
            description={
              activeTab === 'upcoming'
                ? "You're all caught up! No pending payments right now."
                : activeTab === 'paid'
                ? "No payment history yet. Your paid contributions will appear here."
                : "Great news! You have no overdue payments."
            }
          />
        )}
      </motion.div>

      <ConfirmModal
        isOpen={!!confirmPayment}
        onClose={() => setConfirmPayment(null)}
        onConfirm={confirmMarkPaid}
        title="Confirm Payment"
        message={confirmPayment ? `Mark your PKR ${confirmPayment.amount?.toLocaleString('en-PK')} payment to "${confirmPayment.group_name}" as paid?` : ''}
        confirmLabel="Mark as Paid"
      />
    </div>
  );
}
