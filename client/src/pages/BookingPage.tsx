import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Calendar,
  Clock,
  Upload,
  X,
  Tag,
  Sparkles,
  ArrowRight,
  User as UserIcon,
} from 'lucide-react';
import { api } from '../lib/api';
import { Address, ServiceCategory, ServiceItem, Technician } from '../types';
import { useLocationCity } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { TAMIL_NADU_CITIES } from '../constants';
import { DemoBadge } from '../components/DemoBadge';
import { LoadingSpinner } from '../components/LoadingState';
import { formatINR, getTodayISO, getTomorrowISO } from '../lib/format';

interface PriceEstimate {
  serviceCharge: number;
  visitCharge: number;
  discountAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  totalAmount: number;
  promoMessage: string | null;
}

const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
];

export function BookingPage() {
  const { city: globalCity } = useLocationCity();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategorySlug, setSelectedCategorySlug] = useState(
    searchParams.get('category') || ''
  );
  const [serviceId, setServiceId] = useState(searchParams.get('service') || '');
  const [autoAssign, setAutoAssign] = useState(searchParams.get('auto') === '1');
  const [technicianId, setTechnicianId] = useState(searchParams.get('technician') || '');
  const [city, setCity] = useState(globalCity === 'All' ? 'Karur' : globalCity);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [scheduledDate, setScheduledDate] = useState(
    searchParams.get('date') || getTomorrowISO()
  );
  const [timeSlot, setTimeSlot] = useState(
    searchParams.get('slot') || '10:00 AM - 12:00 PM'
  );
  const [problemDescription, setProblemDescription] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [catRes, techRes, addrRes] = await Promise.all([
          api<{ categories: ServiceCategory[] }>('/categories'),
          api<{ technicians: Technician[] }>('/technicians'),
          api<{ addresses: Address[] }>('/addresses').catch(() => ({ addresses: [] })),
        ]);
        setCategories(catRes.categories);
        setTechnicians(techRes.technicians);
        setAddresses(addrRes.addresses);

        const defaultAddr =
          addrRes.addresses.find((a) => a.isDefault) || addrRes.addresses[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          setCity(defaultAddr.city);
        }

        // Pre-fill category/service from query params
        const qpTech = searchParams.get('technician');
        const qpSrv = searchParams.get('service');
        const qpCat = searchParams.get('category');

        if (qpSrv) {
          const foundCat = catRes.categories.find((c) =>
            c.services.some((s) => s.id === qpSrv)
          );
          if (foundCat) {
            setSelectedCategorySlug(foundCat.slug);
            setServiceId(qpSrv);
          }
        } else if (qpCat) {
          const foundCat = catRes.categories.find((c) => c.slug === qpCat);
          if (foundCat) {
            setSelectedCategorySlug(foundCat.slug);
            if (foundCat.services[0]) setServiceId(foundCat.services[0].id);
          }
        } else if (qpTech) {
          const foundTech = techRes.technicians.find((t) => t.id === qpTech);
          if (foundTech?.categories[0]) {
            const cat = catRes.categories.find(
              (c) => c.slug === foundTech.categories[0].slug
            );
            if (cat) {
              setSelectedCategorySlug(cat.slug);
              if (cat.services[0]) setServiceId(cat.services[0].id);
            }
          }
        } else if (catRes.categories[0]) {
          setSelectedCategorySlug(catRes.categories[0].slug);
          if (catRes.categories[0].services[0]) {
            setServiceId(catRes.categories[0].services[0].id);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [searchParams]);

  // Fetch server-side price estimate whenever service or promo changes
  useEffect(() => {
    if (!serviceId) {
      setEstimate(null);
      return;
    }
    api<PriceEstimate>('/bookings/estimate', {
      method: 'POST',
      body: JSON.stringify({ serviceId, promoCode: appliedPromo }),
    })
      .then((res) => setEstimate(res))
      .catch(() => setEstimate(null));
  }, [serviceId, appliedPromo]);

  const activeCategory = categories.find((c) => c.slug === selectedCategorySlug);
  const availableServices: ServiceItem[] = activeCategory?.services || [];

  const matchingTechs = technicians.filter((t) => {
    const matchesCat =
      !selectedCategorySlug ||
      t.categories.some((c) => c.slug === selectedCategorySlug);
    const matchesCity =
      !city ||
      t.serviceLocations.some((l) => l.toLowerCase() === city.toLowerCase());
    return matchesCat && matchesCity;
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (uploadedImages.length + files.length > 5) {
      showToast('Maximum 5 images allowed.', 'error');
      return;
    }

    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('images', f));
    setUploading(true);
    try {
      const res = await api<{ urls: string[] }>('/bookings/upload-images', {
        method: 'POST',
        body: formData,
      });
      setUploadedImages((prev) => [...prev, ...res.urls]);
      showToast('Photos uploaded.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleApplyPromo = () => {
    setAppliedPromo(promoCode.trim().toUpperCase());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!serviceId) {
      setError('Please select a service.');
      return;
    }

    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    const serviceAddressText = selectedAddr
      ? [
          selectedAddr.line1,
          selectedAddr.line2,
          selectedAddr.landmark ? `Near ${selectedAddr.landmark}` : '',
          `${selectedAddr.city}, ${selectedAddr.state} - ${selectedAddr.pincode}`,
        ]
          .filter(Boolean)
          .join(', ')
      : manualAddress.trim();

    if (serviceAddressText.length < 8) {
      setError('Please select a saved address or enter your complete service address.');
      return;
    }

    if (problemDescription.trim().length < 10) {
      setError('Please describe the problem in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api<{ booking: { id: string; bookingCode: string } }>(
        '/bookings',
        {
          method: 'POST',
          body: JSON.stringify({
            serviceId,
            technicianId: autoAssign ? null : technicianId || null,
            autoAssign: autoAssign || !technicianId,
            addressId: selectedAddr?.id || null,
            serviceAddressText,
            city: selectedAddr?.city || city,
            scheduledDate,
            timeSlot,
            problemDescription: problemDescription.trim(),
            problemImages: uploadedImages,
            promoCode: appliedPromo,
          }),
        }
      );
      showToast(`Booking ${res.booking.bookingCode} created!`, 'success');
      navigate(`/payment/${res.booking.id}`);
    } catch (err: any) {
      setError(err.message || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing booking workflow..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
      <div className="mb-7 space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
          Book a Service
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Schedule Your Home Service
        </h1>
        <p className="text-sm text-slate-400">
          Complete the details below to generate a unique FixMate booking ID and proceed to payment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Steps */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200">
              {error}
            </div>
          )}

          {/* Step 1: Select Service */}
          <section className="fm-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h2 className="text-lg font-bold text-white">Select Category & Service</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Service Category
                </label>
                <select
                  value={selectedCategorySlug}
                  onChange={(e) => {
                    const slug = e.target.value;
                    setSelectedCategorySlug(slug);
                    const cat = categories.find((c) => c.slug === slug);
                    setServiceId(cat?.services[0]?.id || '');
                    setTechnicianId('');
                  }}
                  className="fm-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug} className="bg-[#161616]">
                      {c.name} (From {formatINR(c.startingPrice)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Specific Service
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="fm-input"
                  required
                >
                  {availableServices.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#161616]">
                      {s.name} — {formatINR(s.basePrice)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Step 2: Technician Selection or Auto Assign */}
          <section className="fm-card p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-lg font-bold text-white">Choose Technician</h2>
              </div>
              <DemoBadge label="Demo Profiles" />
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#121212] border border-[#2C2C2C] hover:border-[#FF6B00]/60 cursor-pointer transition">
              <input
                type="checkbox"
                checked={autoAssign}
                onChange={(e) => {
                  setAutoAssign(e.target.checked);
                  if (e.target.checked) setTechnicianId('');
                }}
                className="accent-[#FF6B00] w-4 h-4 mt-0.5"
              />
              <div>
                <p className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                  Auto-Assign Best Available Technician
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  FixMate automatically matches your booking with the highest-rated available pro in {city}.
                </p>
              </div>
            </label>

            {!autoAssign && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(matchingTechs.length > 0 ? matchingTechs : technicians.slice(0, 4)).map((t) => {
                  const active = technicianId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTechnicianId(t.id)}
                      className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
                        active
                          ? 'bg-[#FF6B00]/15 border-[#FF6B00]'
                          : 'bg-[#121212] border-[#262626] hover:border-[#FF6B00]/50'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#1E1E1E] flex items-center justify-center text-[#FF6B00] shrink-0">
                        <UserIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{t.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{t.specialization}</p>
                        <p className="text-[11px] text-[#FF9B52] mt-1 font-semibold">
                          ★ {t.ratingAvg || 'New'} • {t.experienceYears} yrs • {formatINR(t.startingPrice)}+
                        </p>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-[#FF6B00] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step 3: Address */}
          <section className="fm-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                Service Address
              </h2>
            </div>

            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setSelectedAddressId(a.id);
                      setCity(a.city);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      selectedAddressId === a.id
                        ? 'bg-[#FF6B00]/15 border-[#FF6B00]'
                        : 'bg-[#121212] border-[#262626] hover:border-[#FF6B00]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase text-[#FF6B00]">
                        {a.label}
                      </span>
                      {selectedAddressId === a.id && (
                        <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                      )}
                    </div>
                    <p className="text-xs text-white leading-snug">{a.line1}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {a.city}, {a.state} - {a.pincode}
                    </p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedAddressId('')}
                  className={`p-3.5 rounded-xl border border-dashed text-left transition ${
                    selectedAddressId === ''
                      ? 'bg-[#FF6B00]/10 border-[#FF6B00] text-white'
                      : 'border-[#333333] text-slate-400 hover:text-white'
                  }`}
                >
                  <p className="text-xs font-bold">+ Enter New Address</p>
                  <p className="text-[11px] mt-0.5 opacity-80">Type a one-time address below</p>
                </button>
              </div>
            )}

            {(addresses.length === 0 || selectedAddressId === '') && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Full Address (Door no, Street, Area, Pincode)
                  </label>
                  <input
                    type="text"
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    placeholder="e.g. 24 Gandhi Nagar, Near Bus Stand, Karur - 639001"
                    className="fm-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    City (Tamil Nadu)
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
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
            )}
          </section>

          {/* Step 4 & 5: Date & Slot */}
          <section className="fm-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#FF6B00]" />
                Date & Time Slot
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Booking Date
                </label>
                <input
                  type="date"
                  required
                  min={getTodayISO()}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="fm-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#FF6B00]" /> Preferred Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="fm-input"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot} className="bg-[#161616]">
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Step 6 & 7: Problem Description + Photo Upload */}
          <section className="fm-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#FF6B00] text-white text-xs font-bold flex items-center justify-center">
                5
              </span>
              <h2 className="text-lg font-bold text-white">Describe the Problem & Photos</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Problem Description *
              </label>
              <textarea
                rows={4}
                required
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Explain the issue clearly (brand, symptoms, urgency, access instructions)..."
                className="fm-input resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Optional Problem Photos (max 5, JPG/PNG/WebP up to 5MB)
              </label>
              <div className="flex flex-wrap gap-3">
                {uploadedImages.map((url) => (
                  <div
                    key={url}
                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#333333]"
                  >
                    <img src={url} alt="Problem" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedImages((prev) => prev.filter((u) => u !== url))
                      }
                      className="absolute top-1 right-1 p-0.5 rounded-full bg-black/75 text-white hover:bg-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {uploadedImages.length < 5 && (
                  <label className="w-20 h-20 rounded-xl border border-dashed border-[#444444] hover:border-[#FF6B00] bg-[#121212] flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-white cursor-pointer transition">
                    <Upload className="w-5 h-5" />
                    <span className="text-[10px]">{uploading ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Price Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="fm-card p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-white">Booking Summary</h2>

            {/* Promo Code */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Tag className="w-3.5 h-3.5 text-[#FF6B00]" />
                Promo Code (try FIRST100)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="FIRST100"
                  className="fm-input !py-2 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="fm-btn-secondary !py-2 !px-3.5 text-xs shrink-0"
                >
                  Apply
                </button>
              </div>
              {estimate?.promoMessage && (
                <p
                  className={`text-[11px] ${
                    estimate.discountAmount > 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {estimate.promoMessage}
                </p>
              )}
            </div>

            {estimate ? (
              <div className="space-y-2.5 text-sm border-t border-[#262626] pt-4">
                <div className="flex justify-between text-slate-300">
                  <span>Service Charge</span>
                  <span>{formatINR(estimate.serviceCharge)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Standard Visit Fee</span>
                  <span>{formatINR(estimate.visitCharge)}</span>
                </div>
                {estimate.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Promo Discount</span>
                    <span>-{formatINR(estimate.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>GST ({estimate.taxRatePercent}%)</span>
                  <span>{formatINR(estimate.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-white border-t border-[#262626] pt-3">
                  <span>Estimated Total</span>
                  <span className="text-[#FF6B00]">{formatINR(estimate.totalAmount)}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Select a service to see price breakdown.</p>
            )}

            <button
              type="submit"
              disabled={submitting || !serviceId}
              className="fm-btn-primary w-full !py-3.5 text-sm"
            >
              {submitting ? 'Creating Booking...' : 'Confirm & Continue to Payment'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-slate-500">
              Next step: Choose Cash on Service (working demo) or Test-Mode Online Payment.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

