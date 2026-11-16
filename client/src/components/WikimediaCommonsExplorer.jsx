import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Search, ExternalLink, Globe, Sparkles, BookOpen, Download } from 'lucide-react';
import { api } from '../services/api';

const QUICK_TOPICS = [
  'Sikkim monastery',
  'Rumtek monastery',
  'Pemayangtse monastery',
  'Tashiding monastery',
  'Tibetan thangka',
  'Buddhist cham dance'
];

export default function WikimediaCommonsExplorer() {
  const [query, setQuery] = useState('Sikkim monastery');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState('');

  const searchCommons = async (searchTerm) => {
    const q = (searchTerm || query).trim();
    if (!q) return;

    setLoading(true);
    setSearchedQuery(q);
    try {
      const data = await api.searchWikimediaCommons(q, 8);
      setItems(data.items || []);
    } catch (err) {
      console.warn('Wikimedia error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchCommons('Sikkim monastery');
  }, []);

  return (
    <div className="bg-[#141110] border border-[#d4af37]/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <Globe className="w-4 h-4 text-[#d4af37]" />
            <span>Open Cultural Heritage Dataset • Wikimedia Commons</span>
          </div>
          <h3 className="font-heading font-bold text-xl text-white">
            Live Global Digital Heritage Archives
          </h3>
          <p className="text-xs text-[#a89b8d] mt-1">
            Access thousands of public-domain, Creative Commons archival photographs, murals, and manuscripts maintained by cultural archivists worldwide.
          </p>
        </div>

        {/* Search input */}
        <div className="flex gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#a89b8d]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchCommons(query)}
              placeholder="Search Wikimedia archives..."
              className="w-full pl-9 pr-3 py-2 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-[#786c60] focus:outline-none focus:border-[#d4af37]"
            />
          </div>
          <button
            onClick={() => searchCommons(query)}
            disabled={loading}
            className="px-4 py-2 bg-[#6b1426] hover:bg-[#85182f] text-white font-bold text-xs rounded-xl transition"
          >
            {loading ? 'Searching...' : 'Explore'}
          </button>
        </div>
      </div>

      {/* Quick topics */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#a89b8d] font-medium text-[11px]">Free Open Archives:</span>
        {QUICK_TOPICS.map((topic) => (
          <button
            key={topic}
            onClick={() => {
              setQuery(topic);
              searchCommons(topic);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] transition ${
              searchedQuery === topic
                ? 'bg-[#d4af37] text-black font-semibold'
                : 'bg-black/40 text-[#d8cfc4] hover:text-white border border-white/5'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Grid of Results */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#d4af37] space-y-2">
          <div className="w-6 h-6 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Retrieving authentic cultural datasets from Wikimedia Commons...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="bg-black/40 border border-white/5 hover:border-[#d4af37]/40 rounded-2xl overflow-hidden group transition flex flex-col justify-between"
            >
              <div className="relative aspect-video overflow-hidden bg-black/60">
                <img
                  src={item.thumbUrl}
                  alt={item.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  loading="lazy"
                />
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] text-white backdrop-blur-sm border border-white/10">
                  {item.license}
                </div>
              </div>

              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-xs text-white line-clamp-1 group-hover:text-[#d4af37] transition">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#a89b8d] line-clamp-2 mt-1">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-[#786c60]">
                  <span className="truncate max-w-[120px]">{item.artist}</span>
                  <a
                    href={item.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#d4af37] hover:underline flex items-center gap-1 shrink-0 font-medium"
                  >
                    <span>High-Res</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center text-xs text-[#a89b8d]">
          No open archival media matching "{searchedQuery}". Try another keyword like "Sikkim monastery" or "thangka".
        </div>
      )}
    </div>
  );
}
