import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star, MapPin, Briefcase, Users } from 'lucide-react';
import { api } from '../lib/api';
import { ServiceCategory, Technician } from '../types';
import { useLocationCity } from '../context/LocationContext';
import { TAMIL_NADU_CITIES } from '../constants';
import { DemoBadge } from '../components/DemoBadge';
import { EmptyState, LoadingSpinner } from '../components/LoadingState';
import { formatINR, getAvatarGradient, getInitials } from '../lib/format';

export function TechniciansPage() {
  const { city: globalCity } = useLocationCity();
  const [searchParams, setSearchParams] = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || globalCity || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [availableOnly, setAvailableOnly] = useState(searchParams.get('available') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ categories: ServiceCategory[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchTechs = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (city && city !== 'All') params.set('city', city);
      if (category) params.set('category', category);
      if (q.trim()) params.set('q', q.trim());
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (availableOnly) params.set('available', 'true');
      if (sort) params.set('sort', sort);

      try {
        const res = await api<{ technicians: Technician[] }>(
          `/technicians?${params.toString()}`
        );
        setTechnicians(res.technicians);
      } catch {
        setTechnicians([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTechs();
  }, [city, category, q, maxPrice, minRating, availableOnly, sort]);

  const clearFilters = () => {
    setCity('All');
    setCategory('');
    setQ('');
    setMaxPrice('');
    setMinRating('');
    setAvailableOnly(false);
    setSort('rating');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-1.5">
            Find Service Providers
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Technicians {city === 'All' ? 'Across Tamil Nadu' : `in ${city}`}
          </h1>
          <div className="flex items-center gap-2.5 mt-2 flex-wrap">
            <DemoBadge label="All Profiles Are Demo Data" />
            <span className="text-xs text-slate-400">
              Showing {technicians.length} approved technician{technicians.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="fm-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <SlidersHorizontal className="w-4 h-4 text-[#FF6B00]" />
            Search & Filters
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs text-[#FF6B00] hover:underline"
          >
            Reset all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, skill, or city..."
              className="fm-input pl-10 !py-2.5 text-sm"
            />
          </div>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="fm-input !py-2.5 text-sm"
          >
            <option value="All" className="bg-[#161616]">All TN Cities</option>
            {TAMIL_NADU_CITIES.map((c) => (
              <option key={c.name} value={c.name} className="bg-[#161616]">
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="fm-input !py-2.5 text-sm"
          >
            <option value="" className="bg-[#161616]">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug} className="bg-[#161616]">
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="fm-input !py-2.5 text-sm"
          >
            <option value="" className="bg-[#161616]">Any Rating</option>
            <option value="4.5" className="bg-[#161616]">4.5+ Stars</option>
            <option value="4" className="bg-[#161616]">4.0+ Stars</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="fm-input !py-2.5 text-sm"
          >
            <option value="rating" className="bg-[#161616]">Sort: Top Rated</option>
            <option value="price_asc" className="bg-[#161616]">Price: Low to High</option>
            <option value="price_desc" className="bg-[#161616]">Price: High to Low</option>
            <option value="experience" className="bg-[#161616]">Most Experienced</option>
            <option value="jobs" className="bg-[#161616]">Most Completed Jobs</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="accent-[#FF6B00] w-4 h-4 rounded"
              />
              Available right now only
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <span>Max Starting Price:</span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="bg-[#121212] border border-[#333333] rounded-lg px-2.5 py-1 text-xs text-white"
              >
                <option value="">No limit</option>
                <option value="250">Under ₹250</option>
                <option value="400">Under ₹400</option>
                <option value="600">Under ₹600</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Finding technicians..." />
      ) : technicians.length === 0 ? (
        <EmptyState
          icon={<Users className="w-7 h-7" />}
          title="No matching technicians found"
          description="Try broadening your city, price, or category filters to explore more demo service pros across Tamil Nadu."
          action={
            <button onClick={clearFilters} className="fm-btn-primary text-sm">
              Show All Technicians
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {technicians.map((tech) => (
            <div
              key={tech.id}
              className="fm-card fm-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-start gap-3.5">
                  {tech.avatarUrl ? (
                    <img
                      src={tech.avatarUrl}
                      alt={tech.name}
                      className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#333333]"
                    />
                  ) : (
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getAvatarGradient(
                        tech.name
                      )} flex items-center justify-center text-white font-extrabold text-lg shrink-0`}
                    >
                      {getInitials(tech.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-white truncate">{tech.name}</h2>
                    </div>
                    <p className="text-xs font-medium text-[#FF9B52] mt-0.5 truncate">
                      {tech.specialization}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <DemoBadge label="Demo Profile" />
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          tech.isAvailable
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {tech.isAvailable ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">{tech.bio}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#FF6B00] text-[#FF6B00]" />
                    {tech.ratingAvg > 0 ? tech.ratingAvg : 'New'}
                    <span className="text-slate-500 font-normal">({tech.reviewCount})</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {tech.experienceYears} yrs
                  </span>
                  <span className="text-slate-400">{tech.completedJobs} jobs</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {tech.serviceLocations.map((loc) => (
                    <span
                      key={loc}
                      className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#121212] border border-[#2C2C2C] text-slate-300"
                    >
                      <MapPin className="w-2.5 h-2.5 text-[#FF6B00]" />
                      {loc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Starting price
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
                    View Profile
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
    </div>
  );
}

