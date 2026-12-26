import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Users, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { ServiceCategory } from '../types';
import { useLocationCity } from '../context/LocationContext';
import { ServiceIcon } from '../components/ServiceIcon';
import { LoadingSpinner } from '../components/LoadingState';
import { formatINR } from '../lib/format';

export function CategoriesPage() {
  const { city, openModal } = useLocationCity();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const param = city === 'All' ? '' : `?city=${encodeURIComponent(city)}`;
    api<{ categories: ServiceCategory[] }>(`/categories${param}`)
      .then((res) => setCategories(res.categories))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [city]);

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase()) ||
      c.services.some((s) => s.name.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-1.5">
            Service Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            All Home Service Categories
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Browse transparent starting prices and available technicians in{' '}
            <button
              onClick={openModal}
              className="text-[#FF6B00] font-semibold inline-flex items-center gap-1 hover:underline"
            >
              <MapPin className="w-3.5 h-3.5" />
              {city === 'All' ? 'All Tamil Nadu' : `${city}, Tamil Nadu`}
            </button>
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services or categories..."
            className="fm-input pl-10"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading service categories..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((cat) => (
            <div key={cat.id} className="fm-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-13 h-13 rounded-2xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] flex items-center justify-center shrink-0">
                      <ServiceIcon name={cat.icon} className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{cat.name}</h2>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#FF6B00]" />
                          {cat.availableTechnicians ?? 0} in {city === 'All' ? 'TN' : city} ({cat.totalApprovedTechnicians ?? 0} total)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">From</p>
                    <p className="text-xl font-extrabold text-[#FF6B00]">
                      {formatINR(cat.startingPrice)}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-400">{cat.description}</p>

                {/* Services inside category */}
                <div className="space-y-2 pt-2">
                  {cat.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#FF6B00]/40 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{srv.name}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" /> ~{srv.durationMins} mins
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-bold text-white">
                          {formatINR(srv.basePrice)}
                        </span>
                        <Link
                          to={`/book?service=${srv.id}`}
                          className="text-xs font-semibold text-[#FF6B00] hover:underline"
                        >
                          Book
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#262626] flex flex-wrap gap-2.5 justify-between items-center">
                <Link
                  to={`/technicians?category=${cat.slug}`}
                  className="fm-btn-secondary text-xs !py-2.5"
                >
                  View Technicians
                </Link>
                <Link
                  to={`/book?category=${cat.slug}`}
                  className="fm-btn-primary text-xs !py-2.5"
                >
                  Book Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

