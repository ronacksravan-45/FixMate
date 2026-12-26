import { Link, useLocation } from 'react-router-dom';
import { Home, Grid2x2, Users, CalendarDays, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function MobileBottomNav() {
  const { user } = useAuth();
  const location = useLocation();

  if (
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/technician/dashboard')
  ) {
    return null;
  }

  const items = [
    { label: 'Home', to: user ? '/home' : '/', icon: Home },
    { label: 'Services', to: '/categories', icon: Grid2x2 },
    { label: 'Pros', to: '/technicians', icon: Users },
    { label: 'Bookings', to: user ? '/bookings' : '/login', icon: CalendarDays },
    {
      label: 'Profile',
      to: user
        ? user.role === 'ADMIN'
          ? '/admin'
          : user.role === 'TECHNICIAN'
          ? '/technician/dashboard'
          : '/profile'
        : '/login',
      icon: User,
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#121212]/95 backdrop-blur-lg border-t border-[#262626] px-2 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to !== '/' && location.pathname.startsWith(`${item.to}/`));
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
                active ? 'text-[#FF6B00]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

