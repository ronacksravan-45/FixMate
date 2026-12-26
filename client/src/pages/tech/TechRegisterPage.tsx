import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wrench, Eye, EyeOff, ArrowRight, ShieldAlert } from 'lucide-react';
import { FixMateLogo } from '../../components/FixMateLogo';
import { api } from '../../lib/api';
import { ServiceCategory } from '../../types';
import { TAMIL_NADU_CITIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function TechRegisterPage() {
  const { registerTechnician } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    specialization: '',
    experienceYears: 3,
    startingPrice: 249,
    bio: '',
    categoryIds: [] as string[],
    serviceLocations: ['Karur'] as string[],
  });

  useEffect(() => {
    api<{ categories: ServiceCategory[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.categoryIds.length === 0) {
      setError('Select at least one service category.');
      return;
    }
    if (form.serviceLocations.length === 0) {
      setError('Select at least one service city in Tamil Nadu.');
      return;
    }
    setSubmitting(true);
    try {
      await registerTechnician(form);
      showToast(
        'Application submitted! Your account is pending admin approval.',
        'info'
      );
      navigate('/technician/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Could not submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <Link to="/" className="inline-block">
          <FixMateLogo size="md" layout="stacked" />
        </Link>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF9B52] text-xs font-semibold mt-2">
          <Wrench className="w-3.5 h-3.5" />
          Technician Partner Onboarding
        </div>
        <h1 className="text-3xl font-extrabold text-white">Join FixMate as a Service Pro</h1>
        <p className="text-sm text-slate-400">
          Set your categories, Tamil Nadu service cities, and pricing.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-100">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Admin Review Required:</strong> All new technician accounts remain{' '}
          <strong>Pending</strong> and hidden from customer listings until approved by a FixMate
          administrator. After submitting, you can upload your ID proof & certificate in the Technician Portal.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="fm-card p-6 sm:p-8 space-y-5">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="fm-input"
              placeholder="e.g. Rajesh Kumar"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="fm-input"
              placeholder="9842100999"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="fm-input"
              placeholder="tech@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password *</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="fm-input pr-10"
                placeholder="Min 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Specialization *
            </label>
            <input
              type="text"
              required
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              placeholder="e.g. Split AC & Wiring Pro"
              className="fm-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Experience (Years)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.experienceYears}
              onChange={(e) =>
                setForm({ ...form, experienceYears: Number(e.target.value) })
              }
              className="fm-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Starting Price (₹)
            </label>
            <input
              type="number"
              min={99}
              max={50000}
              value={form.startingPrice}
              onChange={(e) =>
                setForm({ ...form, startingPrice: Number(e.target.value) })
              }
              className="fm-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Service Description / Bio (min 20 chars) *
          </label>
          <textarea
            rows={3}
            required
            minLength={20}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Describe your tools, expertise, and service guarantee..."
            className="fm-input resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Service Categories * ({form.categoryIds.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = form.categoryIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setForm({ ...form, categoryIds: toggleItem(form.categoryIds, c.id) })
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    active
                      ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                      : 'bg-[#121212] border-[#333333] text-slate-300 hover:border-[#FF6B00]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Service Locations in Tamil Nadu * ({form.serviceLocations.length} selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {TAMIL_NADU_CITIES.map((c) => {
              const active = form.serviceLocations.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      serviceLocations: toggleItem(form.serviceLocations, c.name),
                    })
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    active
                      ? 'bg-[#FF6B00]/20 border-[#FF6B00] text-[#FF9B52]'
                      : 'bg-[#121212] border-[#333333] text-slate-400 hover:text-white'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={submitting} className="fm-btn-primary w-full !py-3.5">
          {submitting ? 'Submitting Application...' : 'Submit Technician Application'}
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-xs text-center text-slate-400">
          Already registered?{' '}
          <Link to="/technician/login" className="text-[#FF6B00] font-semibold hover:underline">
            Sign in to Technician Portal
          </Link>
        </p>
      </form>
    </div>
  );
}

