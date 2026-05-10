import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Shield,
  Bell,
  Settings,
  LogOut,
  CircleDollarSign,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/groups/list', label: 'Groups', icon: Users },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/trust-score', label: 'Trust Score', icon: Shield },
  { path: '/notifications', label: 'Notifications', icon: Bell },
];

const bottomItems = [
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          'fixed top-0 left-0 h-full w-[280px] bg-white border-r border-border-light z-50',
          'flex flex-col',
          'lg:translate-x-0 lg:static lg:z-auto'
        )}
        style={{ transform: undefined }}
      >
        {/* Use CSS for desktop */}
        <style>{`
          @media (min-width: 1024px) {
            aside { transform: translateX(0) !important; }
          }
        `}</style>

        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-light">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <CircleDollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-text-primary tracking-tight">CircleSave</h1>
              <p className="text-[10px] text-text-muted font-medium uppercase tracking-wider">Savings Platform</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-text-muted hover:text-text-primary">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 py-2 text-[10px] text-text-muted font-semibold uppercase tracking-wider">Menu</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path.replace('/list', ''));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary-50 text-primary'
                    : 'text-text-secondary hover:bg-background hover:text-text-primary'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive ? 'text-primary' : 'text-text-muted')} />
                {item.label}
                {item.label === 'Notifications' && (
                  <span className="ml-auto w-5 h-5 bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    4
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-4 space-y-1 border-t border-border-light pt-3">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-background hover:text-text-primary transition-all"
              >
                <Icon className="w-5 h-5 text-text-muted" />
                {item.label}
              </NavLink>
            );
          })}
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-error-light hover:text-error transition-all w-full"
          >
            <LogOut className="w-5 h-5 text-text-muted" />
            Log Out
          </button>
        </div>
      </motion.aside>
    </>
  );
}
