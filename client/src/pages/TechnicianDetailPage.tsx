import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { api } from '../lib/api';
import { Technician } from '../types';
import { DAY_NAMES } from '../constants';
import { DemoBadge } from '../components/DemoBadge';
import { RatingStars } from '../components/RatingStars';
import { LoadingSpinner } from '../components/LoadingState';
import {
  formatDate,
  formatINR,
  getAvatarGradient,
  getInitials,
  getTomorrowISO,
} from '../lib/format';

interface SlotAvailability {
  slot: string;
  available: boolean;
  reason: string | null;
}

export function TechnicianDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tech, setTech] = useState<Technician | null>(null);
  const [selectedDate, setSelectedDate] = useState(getTomorrowISO());
  const [selectedSlot, setSelectedSlot] = useState('');
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api<{ technician: Technician }>(`/technicians/${id}`)
      .then((res) => setTech(res.technician))
      .catch((err) => setError(err.message || 'Technician not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    api<{ slots: SlotAvailability[] }>(`/technicians/${id}/slots?date=${selectedDate}`)
      .then((res) => {
        setSlots(res.slots);
        setSelectedSlot('');
      })
      .catch(() => setSlots([]));
  }, [id, selectedDate]);

  if (loading) return <LoadingSpinner label="Loading technician profile..." />;
  if (error || !tech) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-xl font-bold text-white">{error || 'Technician not found'}</p>
        <Link to="/technicians" className="fm-btn-primary text-sm">
          Back to Technicians
        </Link>
      </div>
    );
  }

  const handleBook = (serviceId?: string) => {
    const params = new URLSearchParams({ technician: tech.id });
    if (serviceId) params.set('service', serviceId);
    if (selectedDate) params.set('date', selectedDate);
    if (selectedSlot) params.set('slot', selectedSlot);
    navigate(`/book?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <Link
        to="/technicians"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Technicians
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Profile */}
        <div className="lg:col-span-8 space-y-6">
          <div className="fm-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {tech.avatarUrl ? (
                <img
                  src={tech.avatarUrl}
                  alt={tech.name}
                  className="w-24 h-24 rounded-3xl object-cover border border-[#333333]"
                />
              ) : (
                <div
                  className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${getAvatarGradient(
                    tech.name
                  )} flex items-center justify-center text-white font-extrabold text-3xl shrink-0`}
                >
                  {getInitials(tech.name)}
                </div>
              )}

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{tech.name}</h1>
                  {tech.isDemo && <DemoBadge label="Demo Technician Profile" />}
                </div>
                <p className="text-sm font-semibold text-[#FF9B52]">{tech.specialization}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                  <span className="inline-flex items-center gap-1 font-bold text-white">
                    <Star className="w-4 h-4 fill-[#FF6B00] text-[#FF6B00]" />
                    {tech.ratingAvg > 0 ? tech.ratingAvg : 'New'} ({tech.reviewCount} reviews)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-4 h-4 text-[#FF6B00]" />
                    {tech.experienceYears} yrs experience
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {tech.completedJobs} completed jobs
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                About
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{tech.bio}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#121212] border border-[#262626]">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Service Locations
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tech.serviceLocations.map((loc) => (
                    <span
                      key={loc}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[#1A1A1A] border border-[#333333] text-white"
                    >
                      <MapPin className="w-3 h-3 text-[#FF6B00]" />
                      {loc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#121212] border border-[#262626]">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Weekly Schedule
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tech.availability.map((a) => (
                    <span
                      key={a.dayOfWeek}
                      className={`text-[11px] px-2 py-1 rounded-lg border font-medium ${
                        a.isActive
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#1A1A1A] border-[#262626] text-slate-500 line-through'
                      }`}
                    >
                      {DAY_NAMES[a.dayOfWeek]}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Services & Pricing */}
          <div className="fm-card p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Services & Base Pricing</h2>
            <div className="space-y-2.5">
              {(tech.servicesOffered || []).map((srv) => (
                <div
                  key={srv.id}
                  className="p-4 rounded-xl bg-[#121212] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{srv.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{srv.description}</p>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Approx. {srv.durationMins} mins • {srv.categoryName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-lg font-extrabold text-white">
                      {formatINR(srv.basePrice)}
                    </span>
                    <button
                      onClick={() => handleBook(srv.id)}
                      className="fm-btn-primary text-xs !py-2 !px-3.5"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="fm-card p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">
              Customer Reviews ({tech.reviews?.length || 0})
            </h2>
            {!tech.reviews || tech.reviews.length === 0 ? (
              <p className="text-sm text-slate-400">
                No reviews yet. Be the first to review after completing a service!
              </p>
            ) : (
              <div className="space-y-3">
                {tech.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-[#121212] border border-[#262626] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">{rev.customerName}</p>
                        <p className="text-[11px] text-slate-500">
                          {rev.serviceName} • {rev.customerCity} • {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      <RatingStars rating={rev.rating} />
                    </div>
                    <p className="text-sm text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Booking Widget */}
        <aside className="lg:col-span-4">
          <div className="fm-card p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Starting price</p>
                <p className="text-3xl font-extrabold text-white">
                  {formatINR(tech.startingPrice)}
                </p>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  tech.isAvailable
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                }`}
              >
                {tech.isAvailable ? 'Available' : 'Busy'}
              </span>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
                Check Available Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="fm-input"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">Select Time Slot</p>
              <div className="grid grid-cols-1 gap-2">
                {slots.map((s) => (
                  <button
                    key={s.slot}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setSelectedSlot(s.slot)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition ${
                      selectedSlot === s.slot
                        ? 'bg-[#FF6B00]/20 border-[#FF6B00] text-white'
                        : s.available
                        ? 'bg-[#121212] border-[#2C2C2C] text-slate-200 hover:border-[#FF6B00]/60'
                        : 'bg-[#101010] border-[#222222] text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <span>{s.slot}</span>
                    {!s.available && <span className="text-[10px]">{s.reason}</span>}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleBook()}
              className="fm-btn-primary w-full !py-3.5 text-sm"
            >
              Book Service
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-slate-500">
              Note: Demo technician profile. No real-world dispatch occurs.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

