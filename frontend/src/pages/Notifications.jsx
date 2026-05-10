import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { notifications as mockNotifications } from '@/data/notifications';
import NotificationCard from '@/components/cards/NotificationCard';
import EmptyState from '@/components/shared/EmptyState';
import { useNavigate } from 'react-router-dom';

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const navigate = useNavigate();
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClick = (notification) => {
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    if (notification.actionUrl) navigate(notification.actionUrl);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Notifications</h1>
            <p className="text-text-secondary mt-1">
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-ghost text-primary">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card-static divide-y divide-border-light">
        {notifications.length > 0 ? (
          notifications.map((n, i) => (
            <NotificationCard key={n.id} notification={n} index={i} onClick={() => handleClick(n)} />
          ))
        ) : (
          <EmptyState icon={Bell} title="No notifications" description="You're all caught up! New notifications will appear here." />
        )}
      </motion.div>
    </div>
  );
}
