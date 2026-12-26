import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Wrench,
  Grid2x2,
  CalendarDays,
  Star,
  Settings,
  Check,
  X,
  Plus,
  IndianRupee,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { DemoBadge } from '../../components/DemoBadge';
import { Modal } from '../../components/Modal';
import { LoadingSpinner } from '../../components/LoadingState';
import { formatDate, formatINR } from '../../lib/format';

type AdminTab =
  | 'overview'
  | 'technicians'
  | 'customers'
  | 'bookings'
  | 'categories'
  | 'reviews'
  | 'settings';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<any>(null);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCat, setNewCat] = useState({
    name: '',
    description: '',
    icon: 'Wrench',
    startingPrice: 299,
  });

  const loadTab = async (activeTab: AdminTab) => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        setOverview(await api('/admin/overview'));
      } else if (activeTab === 'technicians') {
        const res = await api<{ technicians: any[] }>('/admin/technicians');
        setTechnicians(res.technicians);
      } else if (activeTab === 'customers') {
        const res = await api<{ customers: any[] }>('/admin/customers');
        setCustomers(res.customers);
      } else if (activeTab === 'bookings') {
        const res = await api<{ bookings: any[] }>('/admin/bookings');
        setBookings(res.bookings);
      } else if (activeTab === 'categories') {
        const res = await api<{ categories: any[] }>('/admin/categories');
        setCategories(res.categories);
      } else if (activeTab === 'reviews') {
        const res = await api<{ reviews: any[] }>('/admin/reviews');
        setReviews(res.reviews);
      } else if (activeTab === 'settings') {
        const res = await api<{ settings: any[]; messages: any[] }>('/admin/settings');
        setSettings(res.settings);
        setMessages(res.messages);
      }
    } catch (err: any) {
      showToast(err.message || 'Admin request failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTab(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleTechApproval = async (
    id: string,
    status: 'APPROVED' | 'REJECTED',
    reason?: string
  ) => {
    try {
      await api(`/admin/technicians/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      });
      showToast(`Technician ${status.toLowerCase()}.`, status === 'APPROVED' ? 'success' : 'info');
      loadTab('technicians');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleUser = async (id: string) => {
    try {
      const res = await api<{ message: string }>(`/admin/users/${id}/toggle-active`, {
        method: 'PATCH',
      });
      showToast(res.message, 'info');
      loadTab(tab);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleBookingStatus = async (id: string, status: string) => {
    try {
      await api(`/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Booking status set to ${status}.`, 'success');
      loadTab('bookings');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(newCat),
      });
      showToast('Category added!', 'success');
      setCatModalOpen(false);
      setNewCat({ name: '', description: '', icon: 'Wrench', startingPrice: 299 });
      loadTab('categories');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleReview = async (id: string) => {
    try {
      const res = await api<{ message: string }>(`/admin/reviews/${id}/toggle`, {
        method: 'PATCH',
      });
      showToast(res.message, 'info');
      loadTab('reviews');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: settings.map((s) => ({ key: s.key, value: s.value })),
        }),
      });
      showToast('Platform settings saved.', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'technicians', label: 'Technicians', icon: Wrench },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'categories', label: 'Categories', icon: Grid2x2 },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Protected Admin Console
          </p>
          <h1 className="text-3xl font-extrabold text-white mt-1">FixMate Admin Dashboard</h1>
        </div>
        <DemoBadge label="Role-Restricted (ADMIN)" />
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                active
                  ? 'bg-[#FF6B00] text-white'
                  : 'bg-[#161616] border border-[#2C2C2C] text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingSpinner label={`Loading ${tab}...`} />
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Customers', val: overview.metrics.totalCustomers, accent: 'text-white' },
                  { label: 'Total Technicians', val: overview.metrics.totalTechnicians, accent: 'text-white' },
                  { label: 'Pending Approvals', val: overview.metrics.pendingApprovals, accent: 'text-amber-400' },
                  { label: 'Total Bookings', val: overview.metrics.totalBookings, accent: 'text-white' },
                  { label: 'Completed Bookings', val: overview.metrics.completedBookings, accent: 'text-emerald-400' },
                  { label: 'Cancelled Bookings', val: overview.metrics.cancelledBookings, accent: 'text-red-400' },
                  { label: 'Completed Revenue', val: formatINR(overview.metrics.completedRevenue), accent: 'text-[#FF6B00]' },
                  { label: 'Projected Revenue', val: formatINR(overview.metrics.projectedRevenue), accent: 'text-sky-400' },
                ].map((m) => (
                  <div key={m.label} className="fm-card p-5">
                    <p className="text-xs text-slate-400">{m.label}</p>
                    <p className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${m.accent}`}>
                      {m.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="fm-card p-6 space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-[#FF6B00]" />
                    Bookings & Revenue by Category
                  </h2>
                  <div className="space-y-3">
                    {overview.bookingsByCategory.map((row: any) => (
                      <div key={row.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-white">{row.name}</span>
                          <span className="text-slate-400">
                            {row.count} bookings • {formatINR(row.revenue)}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#121212] overflow-hidden">
                          <div
                            className="h-full bg-[#FF6B00] rounded-full"
                            style={{
                              width: `${Math.min(
                                100,
                                (row.count / Math.max(1, overview.metrics.totalBookings)) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="fm-card p-6 space-y-4">
                  <h2 className="text-base font-bold text-white">Bookings by Tamil Nadu City</h2>
                  <div className="space-y-2.5">
                    {overview.bookingsByCity.map((c: any) => (
                      <div
                        key={c.city}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#121212] border border-[#262626] text-sm"
                      >
                        <span className="text-white font-medium">{c.city}</span>
                        <span className="font-bold text-[#FF6B00]">{c.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TECHNICIANS */}
          {tab === 'technicians' && (
            <div className="space-y-3">
              {technicians.map((t) => (
                <div
                  key={t.id}
                  className="fm-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{t.name}</h3>
                      <StatusBadge status={t.approvalStatus} />
                      {t.isDemo && <DemoBadge label="Demo" />}
                    </div>
                    <p className="text-xs text-[#FF9B52]">{t.specialization} • {t.experienceYears} yrs • From {formatINR(t.startingPrice)}</p>
                    <p className="text-xs text-slate-400">
                      {t.email} • {t.phone} • Cities: {t.serviceLocations.join(', ')}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {t.categories.map((c: any) => (
                        <span
                          key={c.id}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#121212] border border-[#2C2C2C] text-slate-300"
                        >
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {t.approvalStatus !== 'APPROVED' && (
                      <button
                        onClick={() => handleTechApproval(t.id, 'APPROVED')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {t.approvalStatus !== 'REJECTED' && (
                      <button
                        onClick={() =>
                          handleTechApproval(t.id, 'REJECTED', 'Rejected by administrator')
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-semibold"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BOOKINGS */}
          {tab === 'bookings' && (
            <div className="fm-card overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#121212] text-xs uppercase text-slate-400 border-b border-[#262626]">
                  <tr>
                    <th className="px-4 py-3">Booking ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Technician</th>
                    <th className="px-4 py-3">City / Date</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222222]">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono text-xs text-[#FF9B52]">{b.bookingCode}</td>
                      <td className="px-4 py-3 text-white">{b.customer.name}</td>
                      <td className="px-4 py-3 text-slate-300">{b.service.name}</td>
                      <td className="px-4 py-3 text-slate-300">{b.technician?.user?.name || 'Unassigned'}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{b.city} • {formatDate(b.scheduledDate)}</td>
                      <td className="px-4 py-3 font-bold text-white">{formatINR(b.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <select
                          value={b.status}
                          onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                          className="bg-[#121212] border border-[#333333] rounded-lg px-2 py-1 text-xs text-white"
                        >
                          {[
                            'Pending',
                            'Confirmed',
                            'Technician Assigned',
                            'On The Way',
                            'Service Started',
                            'Completed',
                            'Cancelled',
                          ].map((st) => (
                            <option key={st} value={st} className="bg-[#161616]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="fm-card overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#121212] text-xs uppercase text-slate-400 border-b border-[#262626]">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email & Phone</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Bookings</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222222]">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-semibold text-white">{c.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-300">
                        {c.email}
                        <br />
                        <span className="text-slate-500">{c.phone}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{c.preferredCity}</td>
                      <td className="px-4 py-3 text-white font-bold">{c._count.customerBookings}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.isActive ? 'APPROVED' : 'REJECTED'} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleUser(c.id)}
                          className="text-xs text-[#FF6B00] hover:underline font-semibold"
                        >
                          {c.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => setCatModalOpen(true)}
                  className="fm-btn-primary text-xs"
                >
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="fm-card p-5 space-y-2">
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-white">{cat.name}</h3>
                      <span className="text-sm font-extrabold text-[#FF6B00]">
                        {formatINR(cat.startingPrice)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{cat.description}</p>
                    <p className="text-[11px] text-slate-500 pt-2 border-t border-[#262626]">
                      {cat.services.length} services • {cat._count.technicians} technicians •{' '}
                      {cat._count.bookings} bookings
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="fm-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      {r.customer.name} → {r.technician.user.name} ({r.rating}★)
                    </p>
                    <p className="text-xs text-slate-300">"{r.comment}"</p>
                    <p className="text-[11px] text-slate-500">
                      {r.booking.bookingCode} • {r.booking.service.name}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleReview(r.id)}
                    className="fm-btn-secondary text-xs !py-2 shrink-0"
                  >
                    {r.isVisible ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleSaveSettings} className="lg:col-span-7 fm-card p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">Platform Configuration</h2>
                {settings.map((s, idx) => (
                  <div key={s.key}>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      {s.key} <span className="text-slate-500 font-normal">— {s.description}</span>
                    </label>
                    <input
                      type="text"
                      value={s.value}
                      onChange={(e) => {
                        const next = [...settings];
                        next[idx] = { ...s, value: e.target.value };
                        setSettings(next);
                      }}
                      className="fm-input"
                    />
                  </div>
                ))}
                <button type="submit" className="fm-btn-primary text-sm">
                  Save Settings
                </button>
              </form>

              <div className="lg:col-span-5 fm-card p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">Contact Messages ({messages.length})</h2>
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-400">No contact inquiries yet.</p>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto">
                    {messages.map((m) => (
                      <div key={m.id} className="p-3 rounded-xl bg-[#121212] border border-[#262626] space-y-1 text-xs">
                        <p className="font-bold text-white">{m.subject}</p>
                        <p className="text-slate-400">{m.name} ({m.email})</p>
                        <p className="text-slate-300">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Add Service Category"
      >
        <form onSubmit={handleCreateCategory} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="Category Name"
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
            className="fm-input"
          />
          <textarea
            rows={3}
            required
            placeholder="Description (min 10 chars)"
            value={newCat.description}
            onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
            className="fm-input resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Lucide Icon (e.g. Wrench)"
              value={newCat.icon}
              onChange={(e) => setNewCat({ ...newCat, icon: e.target.value })}
              className="fm-input"
            />
            <input
              type="number"
              min={49}
              placeholder="Starting Price"
              value={newCat.startingPrice}
              onChange={(e) =>
                setNewCat({ ...newCat, startingPrice: Number(e.target.value) })
              }
              className="fm-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCatModalOpen(false)} className="fm-btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" className="fm-btn-primary text-sm">
              Create Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

