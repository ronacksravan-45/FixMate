import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Bell,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  CalendarDays,
  ShieldCheck,
  Wrench,
  ChevronDown,
} from 'lucide-react';
import { FixMateLogo } from './FixMateLogo';
import { useAuth } from '../context/AuthContext';
import { useLocationCity } from '../context/LocationContext';
import { api } from '../lib/api';
import { NotificationItem } from '../types';
import { formatDateTime } from '../lib/format';

export function Navbar() {
  const { user, logout } = useAuth();
  const { city, openModal } = useLocationCity();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const fetchNotifs = async () => {
      try {
        const res = await api<{ notifications: NotificationItem[]; unreadCount: number }>(
          '/notifications'
        );
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      } catch {
        // ignore
      }
    };
    fetchNotifs();
  }, [user, location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const markAllRead = async () => {
    try {
      await api('/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleNotifClick = async (n: NotificationItem) => {
    if (!n.isRead) {
      try {
        await api(`/notifications/${n.id}/read`, { method: 'PATCH' });
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // ignore
      }
    }
    setNotifOpen(false);
    if (n.link) navigate(n.link);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const navLinks = [
    { label: 'Home', to: user ? '/home' : '/' },
    { label: 'Services', to: '/categories' },
    { label: 'Technicians', to: '/technicians' },
    ...(user?.role === 'CUSTOMER' ? [{ label: 'Bookings', to: '/bookings' }] : []),
    ...(user?.role === 'TECHNICIAN'
      ? [{ label: 'Tech Portal', to: '/technician/dashboard' }]
      : []),
    ...(user?.role === 'ADMIN' ? [{ label: 'Admin', to: '/admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 glass-nav border-b border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <Link to={user ? '/home' : '/'} className="shrink-0">
            <FixMateLogo size="sm" showSwoosh={true} />
          </Link>

          <button
            type="button"
            onClick={openModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1A1A] border border-[#333333] hover:border-[#FF6B00]/60 text-xs font-medium text-slate-200 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>{city === 'All' ? 'All Tamil Nadu' : `${city}, TN`}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                isActive(link.to)
                  ? 'text-[#FF6B00] bg-[#FF6B00]/10'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {!user && (
            <>
              <Link
                to="/technician/register"
                className="hidden xl:inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#FF6B00] transition px-2.5 py-1.5"
              >
                <Wrench className="w-3.5 h-3.5" />
                Join as Pro
              </Link>
              <Link
                to="/login"
                className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="fm-btn-primary text-sm !py-2 !px-4"
              >
                Get Started
              </Link>
            </>
          )}

          {user && (
            <>
              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-xl bg-[#1A1A1A] border border-[#333333] hover:border-[#FF6B00]/60 text-slate-200 transition"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B00] text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#161616] border border-[#333333] rounded-2xl shadow-2xl overflow-hidden animate-fade-up">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#262626]">
                      <span className="text-sm font-bold text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-xs text-[#FF6B00] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#222222]">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-8">
                          You are all caught up!
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleNotifClick(n)}
                            className={`w-full text-left px-4 py-3 hover:bg-white/5 transition ${
                              !n.isRead ? 'bg-[#FF6B00]/5' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-white">{n.title}</p>
                              {!n.isRead && (
                                <span className="w-2 h-2 rounded-full bg-[#FF6B00] shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-slate-500 mt-1">
                              {formatDateTime(n.createdAt)}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-[#1A1A1A] border border-[#333333] hover:border-[#FF6B00]/60 transition"
                >
                  <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:block text-xs font-semibold text-white max-w-[110px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#161616] border border-[#333333] rounded-2xl shadow-2xl overflow-hidden animate-fade-up">
                    <div className="px-4 py-3 border-b border-[#262626]">
                      <p className="text-sm font-bold text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FF6B00]/15 text-[#FF6B00]">
                        {user.role}
                      </span>
                    </div>
                    <div className="p-2 flex flex-col gap-0.5 text-sm">
                      {user.role === 'CUSTOMER' && (
                        <>
                          <Link
                            to="/bookings"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:bg-white/5"
                          >
                            <CalendarDays className="w-4 h-4 text-[#FF6B00]" />
                            My Bookings
                          </Link>
                          <Link
                            to="/profile"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:bg-white/5"
                          >
                            <UserIcon className="w-4 h-4 text-[#FF6B00]" />
                            Profile & Addresses
                          </Link>
                        </>
                      )}
                      {user.role === 'TECHNICIAN' && (
                        <Link
                          to="/technician/dashboard"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:bg-white/5"
                        >
                          <Wrench className="w-4 h-4 text-[#FF6B00]" />
                          Technician Portal
                        </Link>
                      )}
                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:bg-white/5"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-left w-full"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl bg-[#1A1A1A] border border-[#333333] text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#262626] bg-[#121212] px-4 py-4 space-y-2 animate-fade-up">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openModal();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#333333] text-sm text-white"
          >
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF6B00]" />
              {city === 'All' ? 'All Tamil Nadu' : `${city}, Tamil Nadu`}
            </span>
            <span className="text-xs text-[#FF6B00]">Change</span>
          </button>

          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                isActive(link.to)
                  ? 'bg-[#FF6B00]/15 text-[#FF6B00]'
                  : 'text-slate-200 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {!user && (
            <div className="pt-2 border-t border-[#262626] grid grid-cols-2 gap-2">
              <Link to="/login" className="fm-btn-secondary text-sm !py-2.5">
                Sign In
              </Link>
              <Link to="/technician/register" className="fm-btn-secondary text-sm !py-2.5">
                Join as Pro
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

