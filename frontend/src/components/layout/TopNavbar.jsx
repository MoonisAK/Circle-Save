import { Menu, Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export default function TopNavbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border-light">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-background transition-colors"
          >
            <Menu className="w-5 h-5 text-text-secondary" />
          </button>

          {/* Search - desktop only */}
          <div className="hidden md:flex items-center gap-2 bg-background rounded-xl px-3 py-2 w-64">
            <Search className="w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search groups, payments..."
              className="bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none w-full"
            />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => navigate('/notifications')}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center hover:bg-background transition-colors"
          >
            <Bell className="w-5 h-5 text-text-secondary" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-error rounded-full border-2 border-white" />
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 rounded-xl hover:bg-background transition-colors"
          >
            <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {user?.initials || 'SJ'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-text-primary leading-tight">{user?.name || 'Sarah Johnson'}</p>
              <p className="text-[10px] text-text-muted">Premium Member</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
