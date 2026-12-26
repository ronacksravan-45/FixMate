import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Zap,
  ShieldCheck,
  MapPin,
  Star,
  Clock,
  IndianRupee,
  CheckCircle2,
  Droplets,
  Wind,
  PaintRoller,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { FixMateLogo } from '../components/FixMateLogo';
import { ServiceIcon } from '../components/ServiceIcon';
import { RatingStars } from '../components/RatingStars';
import { DemoBadge } from '../components/DemoBadge';
import { api } from '../lib/api';
import { ServiceCategory } from '../types';
import { formatINR } from '../lib/format';

interface Testimonial {
  id: string;
  rating: number;
  comment: string;
  customerName: string;
  city: string;
  serviceCategory: string;
  technicianName: string;
  isDemo: boolean;
}

export function LandingPage() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    api<{ categories: ServiceCategory[] }>('/categories')
      .then((res) => setCategories(res.categories.slice(0, 6)))
      .catch(() => {});
    api<{ testimonials: Testimonial[] }>('/public/testimonials')
      .then((res) => setTestimonials(res.testimonials))
      .catch(() => {});
  }, []);

  const whyChoose = [
    {
      icon: Zap,
      title: 'Instant Booking',
      desc: 'Pick a service, choose a time slot, and confirm in under 60 seconds with unique booking IDs.',
    },
    {
      icon: ShieldCheck,
      title: 'Admin-Reviewed Pros',
      desc: 'Every technician application stays pending until manually approved by a FixMate administrator.',
    },
    {
      icon: MapPin,
      title: 'Real-Time Status Tracking',
      desc: 'Follow every stage from Confirmed → Assigned → On The Way → Service Started → Completed.',
    },
    {
      icon: IndianRupee,
      title: 'Transparent Pricing',
      desc: 'Clear visit fee, service charge, tax, and promo discount breakdown before you confirm.',
    },
    {
      icon: Star,
      title: 'Rate & Review',
      desc: 'Share honest feedback after completed visits to help households across Tamil Nadu choose better.',
    },
    {
      icon: Clock,
      title: 'Statewide TN Coverage',
      desc: 'Built starting from Karur and supporting 16+ cities including Chennai, Coimbatore, Trichy & Madurai.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-hero-grid overflow-hidden border-b border-[#222222]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF6B00]/10 border border-[#FF6B00]/30 text-xs font-semibold text-[#FF9B52]">
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
                Now serving Karur & 16+ cities across Tamil Nadu
              </div>

              <div className="pt-1">
                <FixMateLogo size="lg" showTagline={true} />
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
                Reliable Home Services,{' '}
                <span className="text-[#FF6B00]">Just One Click Away.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                FixMate connects homeowners across Tamil Nadu with skilled local technicians for
                plumbing, electrical, AC repair, cleaning, carpentry, and more — all inside one
                smart booking platform.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link to="/register" className="fm-btn-primary text-base !py-3.5 !px-7">
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/categories" className="fm-btn-secondary text-base !py-3.5 !px-7">
                  Explore Services
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                  10 Service Categories
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                  Cash on Service (Demo)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                  No GPS Required
                </span>
              </div>
            </div>

            {/* Right Interactive Editorial Illustration matching Brand Board */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative w-full max-w-md aspect-square">
                {/* Ambient orange glow */}
                <div className="absolute inset-8 rounded-full bg-[#FF6B00]/18 blur-3xl" />

                {/* Circular orbit ring */}
                <div className="relative w-full h-full rounded-[2rem] bg-gradient-to-b from-[#161616] to-[#0D0D0D] border border-[#2C2C2C] p-6 overflow-hidden shadow-2xl">
                  <svg
                    viewBox="0 0 400 400"
                    className="w-full h-full"
                    aria-label="FixMate home service illustration"
                  >
                    <defs>
                      <radialGradient id="rimGlow" cx="50%" cy="48%" r="48%">
                        <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#0D0D0D" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="orangeStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF9B52" />
                        <stop offset="100%" stopColor="#FF6B00" />
                      </linearGradient>
                    </defs>

                    <circle cx="200" cy="205" r="160" fill="url(#rimGlow)" />
                    <circle
                      cx="200"
                      cy="210"
                      r="138"
                      fill="none"
                      stroke="#FF6B00"
                      strokeOpacity="0.22"
                      strokeDasharray="6 8"
                    />
                    <circle
                      cx="200"
                      cy="210"
                      r="96"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.06"
                    />

                    {/* Subtle city/house roofline skyline */}
                    <path
                      d="M36 330 L85 330 L85 292 L112 272 L139 292 L139 330 L265 330 L265 284 L305 262 L345 284 L345 330 L370 330"
                      fill="none"
                      stroke="#FF6B00"
                      strokeOpacity="0.25"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />

                    {/* Stylized Technician silhouette (back/3-4 angle like Brand Board) */}
                    <g stroke="url(#orangeStroke)" strokeWidth="2.8" fill="#121212" strokeLinecap="round" strokeLinejoin="round">
                      {/* Cap */}
                      <path d="M170 156 C170 130 230 130 230 156 Z" fill="#181818" />
                      <path d="M162 156 L236 156" strokeWidth="3.5" />
                      {/* Head / Neck */}
                      <path d="M178 158 C178 186 222 186 222 158" fill="#0F0F0F" />
                      <path d="M188 184 L188 198 M212 184 L212 198" />
                      {/* Shoulders & Overall Torso */}
                      <path
                        d="M126 322 L136 228 C142 204 166 196 200 196 C234 196 258 204 264 228 L274 322"
                        fill="#111111"
                      />
                      {/* Overall Straps */}
                      <path d="M168 199 L174 322 M232 199 L226 322" strokeWidth="2.4" />
                      <rect x="176" y="238" width="48" height="44" rx="8" fill="#161616" />
                      {/* Small wrench emblem inside back pocket */}
                      <path d="M192 268 L208 252" stroke="#FFFFFF" strokeWidth="2.4" />
                    </g>

                    {/* Orange tapered swoosh underneath */}
                    <path d="M72 346 Q200 326 328 346 Q200 335 72 346Z" fill="#FF6B00" />
                  </svg>

                  {/* Orbiting service icon pills */}
                  <div className="absolute top-10 left-8 p-3 rounded-2xl bg-[#1A1A1A]/95 border border-[#FF6B00]/40 text-[#FF6B00] shadow-lg animate-float-slow">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div
                    className="absolute top-12 right-8 p-3 rounded-2xl bg-[#1A1A1A]/95 border border-[#FF6B00]/40 text-[#FF6B00] shadow-lg animate-float-slow"
                    style={{ animationDelay: '0.7s' }}
                  >
                    <Droplets className="w-5 h-5" />
                  </div>
                  <div
                    className="absolute top-1/2 -translate-y-8 left-5 p-3 rounded-2xl bg-[#1A1A1A]/95 border border-[#333333] text-white shadow-lg animate-float-slow"
                    style={{ animationDelay: '1.2s' }}
                  >
                    <PaintRoller className="w-5 h-5 text-[#FF6B00]" />
                  </div>
                  <div
                    className="absolute top-1/2 -translate-y-8 right-5 p-3 rounded-2xl bg-[#1A1A1A]/95 border border-[#333333] text-white shadow-lg animate-float-slow"
                    style={{ animationDelay: '1.6s' }}
                  >
                    <Wind className="w-5 h-5 text-[#FF6B00]" />
                  </div>

                  {/* Floating Live Status Card */}
                  <div className="absolute bottom-5 left-5 right-5 p-3.5 rounded-2xl bg-[#141414]/95 border border-[#333333] backdrop-blur flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          Instant Local Booking
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          Karur • Chennai • Coimbatore • Trichy
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300 shrink-0">
                      Live Demo
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mini Feature Bar matching brand board */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { icon: Zap, label: 'Instant Booking', sub: '60-second workflow' },
              { icon: ShieldCheck, label: 'Admin-Approved Pros', sub: 'Reviewed onboarding' },
              { icon: MapPin, label: 'Real-Time Tracking', sub: '6-stage status timeline' },
              { icon: Star, label: 'Rate & Review', sub: 'Verified after completion' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="fm-card px-4 py-3.5 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/12 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white leading-tight">{item.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Services Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-2">
              Popular Services
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              What do you need fixed today?
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF6B00] hover:underline"
          >
            View all 10 categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/technicians?category=${cat.slug}`}
              className="fm-card fm-card-interactive p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] flex items-center justify-center group-hover:bg-[#FF6B00] group-hover:text-white transition">
                    <ServiceIcon name={cat.icon} className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold text-slate-300 bg-[#121212] border border-[#2C2C2C] px-2.5 py-1 rounded-full">
                    From {formatINR(cat.startingPrice)}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">{cat.description}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#262626] flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {cat.totalApprovedTechnicians ?? 0} demo pros available
                </span>
                <span className="font-semibold text-[#FF6B00] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                  Book Now <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose FixMate */}
      <section className="bg-[#111111] border-y border-[#222222] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-2">
              Why Choose FixMate
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Because You Deserve Solutions!
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3">
              Engineered from the ground up with real authentication, database persistence, role-based portals, and transparent booking workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {whyChoose.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="fm-card p-6 space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-2">
              Customer Stories
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Feedback from Tamil Nadu households
            </h2>
          </div>
          <DemoBadge label="Sample Demo Reviews" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {testimonials.map((t) => (
            <div key={t.id} className="fm-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <RatingStars rating={t.rating} />
                <p className="text-sm text-slate-300 leading-relaxed">"{t.comment}"</p>
              </div>
              <div className="pt-4 border-t border-[#262626]">
                <p className="text-sm font-bold text-white">{t.customerName}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t.serviceCategory} • {t.city}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dual CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#FF6B00] via-[#E55E00] to-[#B84700] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-2xl shadow-[#FF6B00]/15">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/90 mb-2">
              <Sparkles className="w-4 h-4" />
              Ready to get started?
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Book your first home service or join FixMate as a technician.
            </h2>
            <p className="text-sm sm:text-base text-white/85 mt-2">
              Use code <span className="font-bold underline">FIRST100</span> during checkout for ₹100 off your booking estimate.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D0D0D] text-white font-bold hover:bg-[#1E1E1E] transition"
            >
              Book a Service
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/technician/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 border border-white/30 text-white font-semibold hover:bg-white/25 transition"
            >
              Join as Technician
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

