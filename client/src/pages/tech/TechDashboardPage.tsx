import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Upload,
  Star,
  IndianRupee,
  Briefcase,
  Power,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { AvailabilityDay, Booking, ServiceCategory, Technician } from '../../types';
import { DAY_NAMES, TAMIL_NADU_CITIES } from '../../constants';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { RatingStars } from '../../components/RatingStars';
import { DemoBadge } from '../../components/DemoBadge';
import { LoadingSpinner } from '../../components/LoadingState';
import { formatDate, formatINR } from '../../lib/format';

interface DashboardData {
  profile: Technician & {
    email: string;
    phone: string;
    rejectionReason?: string | null;
    idProofUrl?: string | null;
    certificateUrl?: string | null;
  };
  stats: {
    incomingCount: number;
    activeCount: number;
    completedCount: number;
    cancelledCount: number;
    totalEarnings: number;
  };
  bookings: Booking[];
  reviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    customer: { name: string; preferredCity: string };
    booking: { bookingCode: string; service: { name: string } };
  }[];
}

export function TechDashboardPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [tab, setTab] = useState<'requests' | 'completed' | 'reviews' | 'profile'>('requests');
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<AvailabilityDay[]>([]);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    specialization: '',
    experienceYears: 0,
    bio: '',
    startingPrice: 299,
    serviceLocations: [] as string[],
    categoryIds: [] as string[],
  });

  const load = async () => {
    setLoading(true);
    try {
      const [dash, catRes] = await Promise.all([
        api<DashboardData>('/tech-portal/dashboard'),
        api<{ categories: ServiceCategory[] }>('/categories'),
      ]);
      setData(dash);
      setCategories(catRes.categories);
      setSchedule(dash.profile.availability);
      setProfileForm({
        name: dash.profile.name,
        phone: dash.profile.phone,
        specialization: dash.profile.specialization,
        experienceYears: dash.profile.experienceYears,
        bio: dash.profile.bio,
        startingPrice: dash.profile.startingPrice,
        serviceLocations: dash.profile.serviceLocations,
        categoryIds: dash.profile.categories.map((c) => c.id),
      });
    } catch (err: any) {
      showToast(err.message || 'Could not load technician portal.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleAvailability = async () => {
    if (!data) return;
    try {
      await api('/tech-portal/profile', {
        method: 'PUT',
        body: JSON.stringify({ isAvailable: !data.profile.isAvailable }),
      });
      showToast(
        !data.profile.isAvailable ? 'You are now Online / Available.' : 'Marked as Busy / Offline.',
        'success'
      );
      load();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRespond = async (bookingId: string, action: 'accept' | 'reject') => {
    try {
      const res = await api<{ message: string }>(
        `/tech-portal/bookings/${bookingId}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({ action }),
        }
      );
      showToast(res.message, action === 'accept' ? 'success' : 'info');
      load();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusUpdate = async (bookingId: string, status: string) => {
    try {
      const res = await api<{ message: string }>(
        `/tech-portal/bookings/${bookingId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      );
      showToast(res.message, 'success');
      load();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/tech-portal/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm),
      });
      showToast('Technician profile updated.', 'success');
      load();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveSchedule = async () => {
    try {
      await api('/tech-portal/availability', {
        method: 'PUT',
        body: JSON.stringify({ schedule }),
      });
      showToast('Weekly availability saved.', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDocUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'idProof' | 'certificate'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append(field, file);
    try {
      await api('/tech-portal/upload-documents', { method: 'POST', body: fd });
      showToast('Document uploaded successfully.', 'success');
      load();
    } catch (err: any) {
      showToast(err.message || 'Upload failed.', 'error');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      await api('/tech-portal/upload-avatar', { method: 'POST', body: fd });
      showToast('Profile photo updated.', 'success');
      load();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading technician portal..." />;
  if (!data) return null;

  const { profile, stats, bookings, reviews } = data;
  const activeRequests = bookings.filter(
    (b) => !['Completed', 'Cancelled'].includes(b.status)
  );
  const completedJobs = bookings.filter((b) => b.status === 'Completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="fm-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
              Technician Portal
            </span>
            <StatusBadge status={profile.approvalStatus} />
            {profile.isDemo && <DemoBadge label="Demo Profile" />}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{profile.name}</h1>
          <p className="text-sm text-slate-400">
            {profile.specialization} • {profile.serviceLocations.join(', ')}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAvailability}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border transition ${
            profile.isAvailable
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-[#121212] border-[#333333] text-slate-400'
          }`}
        >
          <Power className="w-4 h-4" />
          {profile.isAvailable ? 'Available for Jobs' : 'Currently Offline'}
        </button>
      </div>

      {/* Approval Warning */}
      {profile.approvalStatus !== 'APPROVED' && (
        <div
          className={`p-5 rounded-2xl border flex items-start gap-3 ${
            profile.approvalStatus === 'PENDING'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-100'
              : 'bg-red-500/10 border-red-500/30 text-red-100'
          }`}
        >
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">
              {profile.approvalStatus === 'PENDING'
                ? 'Your account is pending administrator approval'
                : 'Your application was rejected'}
            </p>
            <p className="text-xs opacity-90 mt-1">
              {profile.approvalStatus === 'PENDING'
                ? 'You can complete your profile, availability, and upload ID/certificates now. Once an admin approves your account, you will appear in customer search results and receive bookings.'
                : profile.rejectionReason || 'Please update your profile details and contact support.'}
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="fm-card p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF6B00]" /> Incoming / Active
          </p>
          <p className="text-3xl font-extrabold text-white mt-2">
            {stats.incomingCount + stats.activeCount}
          </p>
        </div>
        <div className="fm-card p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-emerald-400" /> Completed Jobs
          </p>
          <p className="text-3xl font-extrabold text-white mt-2">{stats.completedCount}</p>
        </div>
        <div className="fm-card p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-[#FF6B00]" /> Service Earnings
          </p>
          <p className="text-3xl font-extrabold text-[#FF6B00] mt-2">
            {formatINR(stats.totalEarnings)}
          </p>
        </div>
        <div className="fm-card p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400" /> Rating
          </p>
          <p className="text-3xl font-extrabold text-white mt-2">
            {profile.ratingAvg > 0 ? profile.ratingAvg : '—'}
            <span className="text-sm font-normal text-slate-500 ml-1">
              ({profile.reviewCount})
            </span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#262626] pb-3">
        {[
          { id: 'requests', label: `Active Requests (${activeRequests.length})` },
          { id: 'completed', label: `Completed Jobs (${completedJobs.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
          { id: 'profile', label: 'Profile, Schedule & Docs' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-[#FF6B00] text-white'
                : 'bg-[#161616] text-slate-400 hover:text-white border border-[#2C2C2C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Requests Tab */}
      {tab === 'requests' && (
        <div className="space-y-4">
          {activeRequests.length === 0 ? (
            <div className="fm-card p-10 text-center text-slate-400">
              No active booking requests right now.
            </div>
          ) : (
            activeRequests.map((b) => (
              <div key={b.id} className="fm-card p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#FF9B52]">
                        {b.bookingCode}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <h3 className="text-lg font-bold text-white">{b.service.name}</h3>
                    <p className="text-xs text-slate-400">
                      Customer: <strong className="text-white">{b.customer?.name}</strong> (
                      {b.customer?.phone}) • {formatDate(b.scheduledDate)} • {b.timeSlot}
                    </p>
                    <p className="text-xs text-slate-400">{b.serviceAddressText}</p>
                    <p className="text-xs text-slate-300 pt-1">
                      Issue: "{b.problemDescription}"
                    </p>
                  </div>
                  <div className="text-left md:text-right shrink-0">
                    <p className="text-xs text-slate-400">Service Fee</p>
                    <p className="text-2xl font-extrabold text-white">
                      {formatINR(b.serviceCharge)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#262626]">
                  {(b.status === 'Pending' || b.status === 'Confirmed') && (
                    <>
                      <button
                        onClick={() => handleRespond(b.id, 'accept')}
                        className="fm-btn-primary text-xs !py-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Accept Request
                      </button>
                      <button
                        onClick={() => handleRespond(b.id, 'reject')}
                        className="px-3.5 py-2 rounded-xl border border-red-500/30 text-xs font-semibold text-red-300 hover:bg-red-500/10 inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </>
                  )}
                  {b.status === 'Technician Assigned' && (
                    <button
                      onClick={() => handleStatusUpdate(b.id, 'On The Way')}
                      className="fm-btn-primary text-xs !py-2"
                    >
                      Mark On The Way
                    </button>
                  )}
                  {b.status === 'On The Way' && (
                    <button
                      onClick={() => handleStatusUpdate(b.id, 'Service Started')}
                      className="fm-btn-primary text-xs !py-2"
                    >
                      Mark Service Started
                    </button>
                  )}
                  {b.status === 'Service Started' && (
                    <button
                      onClick={() => handleStatusUpdate(b.id, 'Completed')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Completed Tab */}
      {tab === 'completed' && (
        <div className="space-y-3">
          {completedJobs.length === 0 ? (
            <div className="fm-card p-10 text-center text-slate-400">
              No completed jobs yet.
            </div>
          ) : (
            completedJobs.map((b) => (
              <div
                key={b.id}
                className="fm-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#FF9B52]">{b.bookingCode}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="font-bold text-white mt-1">{b.service.name}</p>
                  <p className="text-xs text-slate-400">
                    {b.customer?.name} • {b.city} • {formatDate(b.scheduledDate)}
                  </p>
                </div>
                <p className="text-xl font-extrabold text-emerald-400">
                  {formatINR(b.serviceCharge)}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reviews Tab */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="fm-card p-10 text-center text-slate-400">
              No customer reviews yet.
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="fm-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-white text-sm">{r.customer.name}</p>
                    <p className="text-xs text-slate-400">
                      {r.booking.service.name} • {r.booking.bookingCode} • {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <RatingStars rating={r.rating} />
                </div>
                <p className="text-sm text-slate-300">"{r.comment}"</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Profile, Schedule & Docs */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 fm-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Edit Service Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                placeholder="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="fm-input"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="fm-input"
              />
              <input
                type="text"
                placeholder="Specialization"
                value={profileForm.specialization}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, specialization: e.target.value })
                }
                className="fm-input"
              />
              <input
                type="number"
                placeholder="Starting Price"
                value={profileForm.startingPrice}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    startingPrice: Number(e.target.value),
                  })
                }
                className="fm-input"
              />
            </div>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              className="fm-input resize-none"
            />
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-2">Categories</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => {
                  const active = profileForm.categoryIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        setProfileForm({
                          ...profileForm,
                          categoryIds: active
                            ? profileForm.categoryIds.filter((i) => i !== c.id)
                            : [...profileForm.categoryIds, c.id],
                        })
                      }
                      className={`px-2.5 py-1 rounded-full text-xs border ${
                        active
                          ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                          : 'bg-[#121212] border-[#333333] text-slate-400'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-2">Service Cities</p>
              <div className="flex flex-wrap gap-1.5">
                {TAMIL_NADU_CITIES.map((c) => {
                  const active = profileForm.serviceLocations.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() =>
                        setProfileForm({
                          ...profileForm,
                          serviceLocations: active
                            ? profileForm.serviceLocations.filter((i) => i !== c.name)
                            : [...profileForm.serviceLocations, c.name],
                        })
                      }
                      className={`px-2.5 py-1 rounded-full text-xs border ${
                        active
                          ? 'bg-[#FF6B00]/20 border-[#FF6B00] text-[#FF9B52]'
                          : 'bg-[#121212] border-[#333333] text-slate-400'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <button type="submit" className="fm-btn-primary text-sm">
              Save Profile Changes
            </button>
          </form>

          <div className="lg:col-span-5 space-y-6">
            {/* Photo & Documents */}
            <div className="fm-card p-6 space-y-3.5">
              <h2 className="text-lg font-bold text-white">Photo & Documents</h2>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#121212] border border-[#2C2C2C] cursor-pointer hover:border-[#FF6B00] text-xs">
                <span className="flex items-center gap-2 text-white">
                  <Upload className="w-4 h-4 text-[#FF6B00]" />
                  Profile Photo {profile.avatarUrl && '✓'}
                </span>
                <span className="text-[#FF6B00]">Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#121212] border border-[#2C2C2C] cursor-pointer hover:border-[#FF6B00] text-xs">
                <span className="flex items-center gap-2 text-white">
                  <Upload className="w-4 h-4 text-[#FF6B00]" />
                  ID Proof (JPG/PNG/PDF) {profile.idProofUrl && '✓'}
                </span>
                <span className="text-[#FF6B00]">Upload</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleDocUpload(e, 'idProof')}
                  className="hidden"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#121212] border border-[#2C2C2C] cursor-pointer hover:border-[#FF6B00] text-xs">
                <span className="flex items-center gap-2 text-white">
                  <Upload className="w-4 h-4 text-[#FF6B00]" />
                  Trade Certificate {profile.certificateUrl && '✓'}
                </span>
                <span className="text-[#FF6B00]">Upload</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleDocUpload(e, 'certificate')}
                  className="hidden"
                />
              </label>
            </div>

            {/* Availability Schedule */}
            <div className="fm-card p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Weekly Availability</h2>
              <div className="space-y-2">
                {schedule.map((d, idx) => (
                  <div
                    key={d.dayOfWeek}
                    className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-[#121212]"
                  >
                    <label className="inline-flex items-center gap-2 text-white font-semibold w-16">
                      <input
                        type="checkbox"
                        checked={d.isActive}
                        onChange={(e) => {
                          const next = [...schedule];
                          next[idx] = { ...d, isActive: e.target.checked };
                          setSchedule(next);
                        }}
                        className="accent-[#FF6B00]"
                      />
                      {DAY_NAMES[d.dayOfWeek]}
                    </label>
                    <input
                      type="time"
                      value={d.startTime}
                      disabled={!d.isActive}
                      onChange={(e) => {
                        const next = [...schedule];
                        next[idx] = { ...d, startTime: e.target.value };
                        setSchedule(next);
                      }}
                      className="bg-[#1A1A1A] border border-[#333333] rounded px-1.5 py-1 text-white disabled:opacity-40"
                    />
                    <span className="text-slate-500">to</span>
                    <input
                      type="time"
                      value={d.endTime}
                      disabled={!d.isActive}
                      onChange={(e) => {
                        const next = [...schedule];
                        next[idx] = { ...d, endTime: e.target.value };
                        setSchedule(next);
                      }}
                      className="bg-[#1A1A1A] border border-[#333333] rounded px-1.5 py-1 text-white disabled:opacity-40"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveSchedule}
                className="fm-btn-secondary w-full text-xs !py-2.5"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

