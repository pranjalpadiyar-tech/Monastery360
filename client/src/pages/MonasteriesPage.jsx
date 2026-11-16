import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Compass, MapPin, Calendar, Eye, X } from 'lucide-react';
import { api } from '../services/api';

export default function MonasteriesPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sect, setSect] = useState('');
  const [district, setDistrict] = useState('');

  const fetchMonasteries = () => {
    setLoading(true);
    api.getMonasteries({ sect, district, search })
      .then((data) => {
        setMonasteries(data.monasteries || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMonasteries();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, sect, district]);

  const clearFilters = () => {
    setSearch('');
    setSect('');
    setDistrict('');
  };

  const hasActiveFilters = search || sect || district;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
          <Compass className="w-3.5 h-3.5" />
          <span>Sacred Directory</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          Sikkim Monasteries
        </h1>
        <p className="text-sm text-[#a89b8d] max-w-2xl">
          Discover Sikkim's revered Buddhist centers of contemplation, their historical founding eras, lineages, and panoramic sanctums.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#14110f] border border-[#2a221b] p-4 rounded-2xl shadow-lg space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by monastery name, founder, or keyword..."
              className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-4 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37] placeholder-[#7d7164]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a89b8d] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sect Filter */}
          <div>
            <select
              value={sect}
              onChange={(e) => setSect(e.target.value)}
              className="w-full bg-[#1e1a17] text-white text-xs px-3 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
            >
              <option value="">All Monastic Sects</option>
              <option value="Kagyu">Kagyu (Karma Kagyu)</option>
              <option value="Nyingma">Nyingma (Ancient Order)</option>
            </select>
          </div>

          {/* District Filter */}
          <div>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full bg-[#1e1a17] text-white text-xs px-3 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
            >
              <option value="">All Sikkim Districts</option>
              <option value="East Sikkim">East Sikkim (Gangtok & Rumtek)</option>
              <option value="West Sikkim">West Sikkim (Pelling & Yuksom)</option>
              <option value="South Sikkim">South Sikkim (Namchi & Ravangla)</option>
              <option value="North Sikkim">North Sikkim (Phodong & Labrang)</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-[#241e18] text-xs">
            <div className="flex items-center gap-2 text-[#d8cfc4]">
              <span>Active filters:</span>
              {sect && <span className="bg-[#6b1426] px-2 py-0.5 rounded text-[11px] text-white font-medium">{sect}</span>}
              {district && <span className="bg-[#1e1a17] border border-[#2e261f] px-2 py-0.5 rounded text-[11px] text-[#d4af37]">{district}</span>}
              {search && <span className="bg-[#1e1a17] border border-[#2e261f] px-2 py-0.5 rounded text-[11px] text-white">"{search}"</span>}
            </div>
            <button
              onClick={clearFilters}
              className="text-[#d4af37] hover:underline flex items-center gap-1 font-medium"
            >
              <X className="w-3 h-3" />
              <span>Clear filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Grid Results */}
      {loading ? (
        <div className="py-20 text-center text-[#d4af37]">
          <Compass className="w-8 h-8 animate-spin mx-auto mb-2 opacity-80" />
          <p className="text-xs">Searching monastery records...</p>
        </div>
      ) : monasteries.length === 0 ? (
        <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-12 text-center space-y-3">
          <Compass className="w-10 h-10 text-[#d4af37] mx-auto opacity-40" />
          <h3 className="font-heading text-lg text-white">No Monasteries Found</h3>
          <p className="text-xs text-[#a89b8d] max-w-sm mx-auto">
            No sanctuaries match your active filter criteria. Try clearing filters or altering search terms.
          </p>
          <button
            onClick={clearFilters}
            className="btn-primary text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {monasteries.map((m) => (
            <div
              key={m.id || m.slug}
              className="group bg-[#151210] rounded-2xl overflow-hidden border border-[#2a221b] hover:border-[#d4af37]/50 shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={m.images && m.images[0] ? m.images[0] : "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"}
                  alt={m.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-[#6b1426] text-white border border-[#d4af37]/30 shadow">
                    {m.sect} Sect
                  </span>
                </div>
                <div className="absolute bottom-3 right-3">
                  <span className="px-2.5 py-1 text-[10px] font-semibold rounded-md bg-black/70 backdrop-blur-md text-[#d4af37] border border-white/10">
                    Est. {m.era}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#d4af37] transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-xs text-[#a89b8d] line-clamp-3 leading-relaxed">
                    {m.description || m.history}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#241e18] space-y-2 text-xs text-[#d8cfc4]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span className="truncate">{m.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span>{m.timings}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <Link
                    to={`/monasteries/${m.slug}`}
                    className="btn-primary flex-1 text-center py-2 text-xs"
                  >
                    View Details & Tour
                  </Link>
                  <Link
                    to={`/monasteries/${m.slug}?tab=tours`}
                    title="Launch 360° Tour"
                    className="btn-glass p-2 text-[#d4af37]"
                  >
                    <Eye className="w-4 h-4" />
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
