import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  MapPin,
  Plus,
  Trash2,
  Lock,
  LogOut,
  CalendarDays,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationCity } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { Address } from '../types';
import { TAMIL_NADU_CITIES } from '../constants';
import { Modal } from '../components/Modal';

export function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const { setCity } = useLocationCity();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    preferredCity: user?.preferredCity || 'Karur',
    emailNotifications: user?.emailNotifications ?? true,
    smsNotifications: user?.smsNotifications ?? true,
  });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [saving, setSaving] = useState(false);

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    line1: '',
    line2: '',
    landmark: '',
    city: user?.preferredCity || 'Karur',
    pincode: '',
    isDefault: false,
  });

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  const loadAddresses = async () => {
    try {
      const res = await api<{ addresses: Address[] }>('/addresses');
      setAddresses(res.addresses);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api('/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setCity(form.preferredCity);
      await refreshUser();
      showToast('Profile updated successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/addresses', {
        method: 'POST',
        body: JSON.stringify(addrForm),
      });
      showToast('Address saved.', 'success');
      setAddrModalOpen(false);
      setAddrForm({
        label: 'Home',
        line1: '',
        line2: '',
        landmark: '',
        city: form.preferredCity,
        pincode: '',
        isDefault: false,
      });
      loadAddresses();
    } catch (err: any) {
      showToast(err.message || 'Invalid address details.', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api(`/addresses/${id}`, { method: 'DELETE' });
      showToast('Address removed.', 'info');
      loadAddresses();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(pwdForm),
      });
      showToast('Password updated successfully.', 'success');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err: any) {
      showToast(err.message || 'Could not change password.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-1">
            Account Center
          </p>
          <h1 className="text-3xl font-extrabold text-white">Profile & Settings</h1>
        </div>
        <div className="flex gap-2.5">
          <Link to="/bookings" className="fm-btn-secondary text-sm">
            <CalendarDays className="w-4 h-4 text-[#FF6B00]" />
            Booking History
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl border border-red-500/30 text-sm font-semibold text-red-300 hover:bg-red-500/10 inline-flex items-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Personal Details */}
      <form onSubmit={handleSaveProfile} className="fm-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-[#FF6B00]" />
          Personal Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="fm-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email</label>
            <input type="email" disabled value={user?.email || ''} className="fm-input opacity-60" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="fm-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Default City (Tamil Nadu)
            </label>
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

        <div className="pt-2 flex flex-wrap gap-6 border-t border-[#262626]">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
              className="accent-[#FF6B00] w-4 h-4"
            />
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            Email booking updates
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={form.smsNotifications}
              onChange={(e) => setForm({ ...form, smsNotifications: e.target.checked })}
              className="accent-[#FF6B00] w-4 h-4"
            />
            SMS status alerts
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="fm-btn-primary text-sm">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Saved Addresses */}
      <div className="fm-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FF6B00]" />
            Saved Addresses
          </h2>
          <button
            type="button"
            onClick={() => setAddrModalOpen(true)}
            className="fm-btn-secondary text-xs !py-2"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>

        {addresses.length === 0 ? (
          <p className="text-sm text-slate-400">No saved addresses yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {addresses.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-[#121212] border border-[#2C2C2C] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase text-[#FF6B00]">{a.label}</span>
                    {a.isDefault && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white">{a.line1}</p>
                  {a.line2 && <p className="text-xs text-slate-400">{a.line2}</p>}
                  <p className="text-xs text-slate-400">
                    {a.city}, {a.state} - {a.pincode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(a.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Password Change */}
      <form onSubmit={handleChangePassword} className="fm-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#FF6B00]" />
          Security & Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            placeholder="Current password"
            value={pwdForm.currentPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
            className="fm-input"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New password (min 6 chars)"
            value={pwdForm.newPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
            className="fm-input"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="fm-btn-secondary text-sm">
            Update Password
          </button>
        </div>
      </form>

      {/* Add Address Modal */}
      <Modal
        open={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        title="Add New Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Label</label>
            <select
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              className="fm-input"
            >
              <option value="Home" className="bg-[#161616]">Home</option>
              <option value="Work" className="bg-[#161616]">Work</option>
              <option value="Other" className="bg-[#161616]">Other</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Door no, Building, Street *"
            value={addrForm.line1}
            onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
            className="fm-input"
          />
          <input
            type="text"
            placeholder="Area / Colony (optional)"
            value={addrForm.line2}
            onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
            className="fm-input"
          />
          <input
            type="text"
            placeholder="Landmark (optional)"
            value={addrForm.landmark}
            onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
            className="fm-input"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              className="fm-input"
            >
              {TAMIL_NADU_CITIES.map((c) => (
                <option key={c.name} value={c.name} className="bg-[#161616]">
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              pattern="\d{6}"
              placeholder="6-digit Pincode"
              value={addrForm.pincode}
              onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              className="fm-input"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={addrForm.isDefault}
              onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
              className="accent-[#FF6B00]"
            />
            Set as default address
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddrModalOpen(false)} className="fm-btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" className="fm-btn-primary text-sm">
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

