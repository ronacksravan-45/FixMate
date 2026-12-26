import { useState } from 'react';
import { MapPin, Search, Check } from 'lucide-react';
import { Modal } from './Modal';
import { useLocationCity } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export function LocationModal() {
  const { city, setCity, cities, isModalOpen, closeModal } = useLocationCity();
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  const filtered = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.district.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = async (nextCity: string) => {
    setCity(nextCity);
    closeModal();
    if (user) {
      try {
        await api('/profile', {
          method: 'PUT',
          body: JSON.stringify({ preferredCity: nextCity }),
        });
      } catch {
        // ignore preference sync error
      }
    }
  };

  return (
    <Modal
      open={isModalOpen}
      onClose={closeModal}
      title="Select Your Location"
      subtitle="FixMate serves major cities & towns across Tamil Nadu"
      maxWidth="max-w-xl"
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city or district (e.g. Karur, Chennai, Madurai)..."
          className="fm-input pl-10"
          autoFocus
        />
      </div>

      <button
        type="button"
        onClick={() => handleSelect('All')}
        className={`w-full mb-4 flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm transition ${
          city === 'All'
            ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-white'
            : 'bg-[#121212] border-[#2C2C2C] text-slate-300 hover:border-[#FF6B00]/50'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <MapPin className="w-4 h-4 text-[#FF6B00]" />
          All Tamil Nadu Cities
        </span>
        {city === 'All' && <Check className="w-4 h-4 text-[#FF6B00]" />}
      </button>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {filtered.map((c) => {
          const active = city.toLowerCase() === c.name.toLowerCase();
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => handleSelect(c.name)}
              className={`p-3 rounded-xl border text-left transition ${
                active
                  ? 'bg-[#FF6B00]/15 border-[#FF6B00]'
                  : 'bg-[#121212] border-[#262626] hover:border-[#FF6B00]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-semibold text-white truncate">{c.name}</span>
                {active && <Check className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {c.district} • {c.pincodePrefix}xxx
              </p>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-slate-400 py-8">
          No matching city found.
        </p>
      )}
    </Modal>
  );
}

