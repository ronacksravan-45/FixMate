import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, User as UserIcon, Wrench } from 'lucide-react';
import { FixMateLogo } from '../components/FixMateLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage({ mode = 'customer' }: { mode?: 'customer' | 'technician' }) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = (location.state as { from?: string } | null)?.from;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'TECHNICIAN') {
        navigate('/technician/dashboard', { replace: true });
      } else {
        navigate(from || '/home', { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail: string, demoPwd: string) => {
    setEmail(demoEmail);
    setPassword(demoPwd);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-hero-grid">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <FixMateLogo size="lg" layout="stacked" showTagline={true} />
          </Link>
          <h1 className="text-2xl font-extrabold text-white pt-2">
            {mode === 'technician' ? 'Technician Portal Sign In' : 'Sign in to FixMate'}
          </h1>
          <p className="text-sm text-slate-400">
            {mode === 'technician'
              ? 'Manage incoming requests, availability, and earnings'
              : 'Book services, track technicians, and manage your home'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="fm-card p-6 sm:p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="fm-input"
              autoComplete="email"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#FF6B00] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="fm-input pr-11"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="fm-btn-primary w-full !py-3 mt-1"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-center text-slate-400 pt-1">
            {mode === 'technician' ? (
              <>
                New technician?{' '}
                <Link to="/technician/register" className="text-[#FF6B00] font-semibold hover:underline">
                  Apply here
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <Link to="/register" className="text-[#FF6B00] font-semibold hover:underline">
                  Create one
                </Link>
              </>
            )}
          </p>
        </form>

        {/* Demo Quick Fill Box */}
        <div className="fm-card p-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Quick-Fill Demo Accounts
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs">
            <button
              type="button"
              onClick={() => quickFill('customer@fixmate.in', 'Customer@123')}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#121212] border border-[#2C2C2C] hover:border-[#FF6B00]/60 text-left transition"
            >
              <span className="flex items-center gap-2 text-white font-medium">
                <UserIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                Customer Demo
              </span>
              <span className="text-slate-400 font-mono text-[11px]">customer@fixmate.in</span>
            </button>
            <button
              type="button"
              onClick={() => quickFill('tech.karthik@demo.fixmate.in', 'Tech@123')}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#121212] border border-[#2C2C2C] hover:border-[#FF6B00]/60 text-left transition"
            >
              <span className="flex items-center gap-2 text-white font-medium">
                <Wrench className="w-3.5 h-3.5 text-[#FF6B00]" />
                Technician Demo (Approved)
              </span>
              <span className="text-slate-400 font-mono text-[11px]">tech.karthik@...</span>
            </button>
            <button
              type="button"
              onClick={() => quickFill('admin@fixmate.in', 'Admin@123')}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#121212] border border-[#2C2C2C] hover:border-[#FF6B00]/60 text-left transition"
            >
              <span className="flex items-center gap-2 text-white font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                Admin Dashboard
              </span>
              <span className="text-slate-400 font-mono text-[11px]">admin@fixmate.in</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

