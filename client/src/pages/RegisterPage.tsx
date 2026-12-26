import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { FixMateLogo } from '../components/FixMateLogo';
import { useAuth } from '../context/AuthContext';
import { useLocationCity } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { TAMIL_NADU_CITIES } from '../constants';

export function RegisterPage() {
  const { register } = useAuth();
  const { city, setCity } = useLocationCity();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    preferredCity: city === 'All' ? 'Karur' : city,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await register(form);
      setCity(user.preferredCity);
      showToast('Welcome to FixMate! Your account is ready.', 'success');
      navigate('/home', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-hero-grid">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <FixMateLogo size="lg" layout="stacked" showTagline={true} />
          </Link>
          <h1 className="text-2xl font-extrabold text-white pt-2">Create Customer Account</h1>
          <p className="text-sm text-slate-400">
            Book trusted home service pros across Tamil Nadu
          </p>
        </div>

        <form onSubmit={handleSubmit} className="fm-card p-6 sm:p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Priya Dharshini"
              className="fm-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="fm-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="9842211223"
                className="fm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">City (TN)</label>
              <select
                value={form.preferredCity}
                onChange={(e) => setForm({ ...form, preferredCity: e.target.value })}
                className="fm-input"
              >
                {TAMIL_NADU_CITIES.map((c) => (
                  <option key={c.name} value={c.name} className="bg-[#161616]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="fm-input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="fm-btn-primary w-full !py-3 mt-1">
            {submitting ? 'Creating account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-center text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-[#FF6B00] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
          <p className="text-xs text-center text-slate-500 pt-2 border-t border-[#262626]">
            Are you a technician?{' '}
            <Link to="/technician/register" className="text-slate-300 hover:text-[#FF6B00] underline">
              Register as a Service Pro
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

