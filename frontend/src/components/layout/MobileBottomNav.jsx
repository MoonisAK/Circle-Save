import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, CreditCard, Shield, Bell } from 'lucide-react';
import { cn } from '@/utils/cn';

const navItems = [
  { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { path: '/groups/list', label: 'Groups', icon: Users },
  { path: '/payments', label: 'Pay', icon: CreditCard },
  { path: '/trust-score', label: 'Score', icon: Shield },
  { path: '/notifications', label: 'Alerts', icon: Bell },
];

export default function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-t border-border-light lg:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path.replace('/list', ''));
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center gap-0.5 py-2 px-3 relative"
            >
              {isActive && (
                <span className="absolute -top-1 w-8 h-0.5 bg-primary rounded-full" />
              )}
              <Icon className={cn(
                'w-5 h-5 transition-colors',
                isActive ? 'text-primary' : 'text-text-muted'
              )} />
              <span className={cn(
                'text-[10px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-text-muted'
              )}>
                {item.label}
              </span>
              {item.label === 'Alerts' && (
                <span className="absolute top-1 right-2 w-2 h-2 bg-error rounded-full" />
              )}
            </NavLink>
          );
        })}
      </div>
      {/* Safe area padding for iPhone notch */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
