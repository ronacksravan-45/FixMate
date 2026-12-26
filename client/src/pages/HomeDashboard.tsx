import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  ArrowRight,
  Star,
  Sparkles,
  Clock,
  Tag,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationCity } from '../context/LocationContext';
import { api } from '../lib/api';
import { ServiceCategory, Technician } from '../types';
import { ServiceIcon } from '../components/ServiceIcon';
import { DemoBadge } from '../components/DemoBadge';
import { LoadingSpinner } from '../components/LoadingState';
import { formatINR, getAvatarGradient, getInitials } from '../lib/format';

export function HomeDashboard() {
  const { user } = useAuth();
  const { city, openModal } = useLocationCity();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [promo, setPromo] = useState({
    title: 'Flat ₹100 OFF your first service!',
    subtitle: 'Apply code FIRST100 during booking across all Tamil Nadu cities.',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const cityParam = city === 'All' ? '' : `?city=${encodeURIComponent(city)}`;
        const [catRes, techRes, setRes] = await Promise.all([
          api<{ categories: ServiceCategory[] }>(`/categories${cityParam}`),
          api<{ technicians: Technician[] }>(
            `/technicians${city === 'All' ? '' : `?city=${encodeURIComponent(city)}&`}sort=rating`.replace(
              '&sort',
              '&sort'
            )
          ),
          api<{ settings: Record<string, string> }>('/public/settings'),
        ]);
        setCategories(catRes.categories);
        setTechnicians(techRes.technicians.slice(0, 6));
        if (setRes.settings.promo_banner_title) {
          setPromo({
            title: setRes.settings.promo_banner_title,
            subtitle: setRes.settings.promo_banner_subtitle || '',
          });
        }
        if (user) {
          const prof = await api<{ recentlyViewed: string[] }>('/profile');
          setRecentSlugs(prof.recentlyViewed || []);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [city, user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/technicians?q=${encodeURIComponent(q)}` : '/technicians');
  };

  const recentCategories = recentSlugs
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter((c): c is ServiceCategory => Boolean(c));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-24 md:pb-12">
      {/* Personalized Greeting + Location + Search */}
      <section className="rounded-3xl bg-gradient-to-br from-[#1A1A1A] via-[#141414] to-[#0F0F0F] border border-[#2C2C2C] p-6 sm:p-8 lg:p-10 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FF6B00]/15 blur-3xl pointer-events-none" />
        <div className="relative space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D0D0D] border border-[#333333] hover:border-[#FF6B00] text-xs font-semibold text-white transition"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
              {city === 'All' ? 'All Tamil Nadu' : `${city}, Tamil Nadu`}
              <span className="text-[#FF6B00] ml-1">Change</span>
            </button>
            <DemoBadge label="Demo Preview Mode" />
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Welcome back,{' '}
              <span className="text-[#FF6B00]">
                {user ? user.name.split(' ')[0] : 'Neighbor'}
              </span>
              !
            </h1>
            <p className="text-sm sm:text-base text-slate-400 mt-1.5">
              Find skilled local technicians for repairs, cleaning, installation & maintenance.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need? (e.g. AC repair, plumbing, fan)"
                className="fm-input pl-12 !py-3.5 text-sm sm:text-base bg-[#0D0D0D]"
              />
            </div>
            <button type="submit" className="fm-btn-primary !py-3.5 !px-7 shrink-0">
              Search Pros
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>

      {/* Promotional Banners */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#C84E00] p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/90">
              <Tag className="w-3.5 h-3.5" />
              Limited Offer
            </div>
            <h2 className="text-xl font-extrabold text-white">{promo.title}</h2>
            <p className="text-xs sm:text-sm text-white/85">{promo.subtitle}</p>
          </div>
          <Link
            to="/book"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-[#0D0D0D] text-white text-xs font-bold hover:bg-[#1E1E1E] transition"
          >
            Book Now
          </Link>
        </div>

        <div className="rounded-2xl bg-[#161616] border border-[#333333] p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
              <Sparkles className="w-3.5 h-3.5" />
              Instant Match
            </div>
            <h2 className="text-xl font-extrabold text-white">Not sure who to pick?</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Use Auto-Assign and we&apos;ll pair your job with the highest-rated available pro in {city === 'All' ? 'your city' : city}.
            </p>
          </div>
          <Link
            to="/book?auto=1"
            className="shrink-0 fm-btn-secondary !py-2.5 !px-4 text-xs"
          >
            Auto-Assign
          </Link>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading services in your city..." />
      ) : (
        <>
          {/* Browse Categories */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-white">Browse Categories</h2>
              <Link
                to="/categories"
                className="text-sm font-semibold text-[#FF6B00] inline-flex items-center gap-1 hover:underline"
              >
                See all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/technicians?category=${cat.slug}`}
                  onClick={() => {
                    if (user) {
                      api('/profile/recently-viewed', {
                        method: 'POST',
                        body: JSON.stringify({ slug: cat.slug }),
                      }).catch(() => {});
                    }
                  }}
                  className="fm-card fm-card-interactive p-4 flex flex-col items-start gap-3 group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] flex items-center justify-center group-hover:bg-[#FF6B00] group-hover:text-white transition">
                    <ServiceIcon name={cat.icon} className="w-5 h-5" />
                  </div>
                  <div className="w-full">
                    <p className="text-sm font-bold text-white leading-snug line-clamp-1">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      From {formatINR(cat.startingPrice)} • {cat.availableTechnicians ?? 0} in {city === 'All' ? 'TN' : city}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Recently Viewed */}
          {recentCategories.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#FF6B00]" />
                Recently Viewed Services
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {recentCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/technicians?category=${cat.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1A] border border-[#333333] hover:border-[#FF6B00] text-sm text-white transition"
                  >
                    <ServiceIcon name={cat.icon} className="w-4 h-4 text-[#FF6B00]" />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Popular Service Providers */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-extrabold text-white">
                  Popular Technicians {city === 'All' ? 'in Tamil Nadu' : `in ${city}`}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  All listed technicians below are clearly marked sample demo profiles.
                </p>
              </div>
              <Link
                to="/technicians"
                className="text-sm font-semibold text-[#FF6B00] inline-flex items-center gap-1 hover:underline"
              >
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {technicians.length === 0 ? (
              <div className="fm-card p-8 text-center space-y-3">
                <p className="text-slate-300 font-semibold">
                  No demo technicians listed specifically for {city} yet.
                </p>
                <button
                  onClick={openModal}
                  className="fm-btn-primary text-sm"
                >
                  Choose Another City or View All TN
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {technicians.map((tech) => (
                  <div
                    key={tech.id}
                    className="fm-card fm-card-interactive p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${getAvatarGradient(
                            tech.name
                          )} flex items-center justify-center text-white font-extrabold text-base shrink-0`}
                        >
                          {getInitials(tech.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base font-bold text-white truncate">
                              {tech.name}
                            </h3>
                            {tech.isDemo && <DemoBadge label="Demo" />}
                          </div>
                          <p className="text-xs text-[#FF9B52] font-medium mt-0.5 truncate">
                            {tech.specialization}
                          </p>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1 text-white font-semibold">
                              <Star className="w-3.5 h-3.5 fill-[#FF6B00] text-[#FF6B00]" />
                              {tech.ratingAvg > 0 ? tech.ratingAvg : 'New'}
                            </span>
                            <span>{tech.experienceYears} yrs exp</span>
                            <span
                              className={`font-semibold ${
                                tech.isAvailable ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {tech.isAvailable ? 'Available' : 'Busy'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {tech.serviceLocations.slice(0, 3).map((loc) => (
                          <span
                            key={loc}
                            className="text-[11px] px-2 py-0.5 rounded-full bg-[#121212] border border-[#2A2A2A] text-slate-300"
                          >
                            {loc}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-[#262626] flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Starting at
                        </p>
                        <p className="text-lg font-extrabold text-white">
                          {formatINR(tech.startingPrice)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/technicians/${tech.id}`}
                          className="fm-btn-secondary text-xs !py-2 !px-3.5"
                        >
                          Profile
                        </Link>
                        <Link
                          to={`/book?technician=${tech.id}`}
                          className="fm-btn-primary text-xs !py-2 !px-3.5"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

