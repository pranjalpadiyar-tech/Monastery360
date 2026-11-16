import React, { useEffect, useState } from 'react';
import { BookOpen, Filter, Search, Eye, X, Tag, Globe, Sparkles, Database } from 'lucide-react';
import { api } from '../services/api';
import WikimediaCommonsExplorer from '../components/WikimediaCommonsExplorer';
import OpenDataHub from '../components/OpenDataHub';

const CATEGORIES = [
  { id: 'ALL', label: 'All Collections' },
  { id: 'MANUSCRIPT', label: 'Manuscripts' },
  { id: 'MURAL', label: 'Murals & Frescoes' },
  { id: 'ARTIFACT', label: 'Sacred Artifacts' },
  { id: 'PHOTO', label: 'Historical Photos' },
  { id: 'DOCUMENT', label: 'Royal Documents' },
];

export default function ArchivePage() {
  const [activeTab, setActiveTab] = useState('curated'); // 'curated' | 'wikimedia'
  const [items, setItems] = useState([]);
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedMonastery, setSelectedMonastery] = useState('');
  const [search, setSearch] = useState('');
  const [activeModalItem, setActiveModalItem] = useState(null);

  useEffect(() => {
    api.getMonasteries().then((res) => {
      setMonasteries(res.monasteries || []);
    });
  }, []);

  const fetchArchive = () => {
    setLoading(true);
    const params = {};
    if (selectedCategory !== 'ALL') params.category = selectedCategory;
    if (selectedMonastery) params.monasteryId = selectedMonastery;

    api.getArchiveItems(params)
      .then((data) => {
        setItems(data.archiveItems || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchArchive();
  }, [selectedCategory, selectedMonastery]);

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.monastery?.name && item.monastery.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Living Heritage Repository</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          Digital Sacred Archive
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-2xl">
          Browse digitized woodblock manuscripts, gold-leaf calligraphies, temple murals, tantric Cham masks, and historical royal decrees preserved across Sikkim's monasteries.
        </p>
      </div>

      {/* Archive Source Tabs */}
      <div className="flex border-b border-[#2c241c] gap-6">
        <button
          onClick={() => setActiveTab('curated')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition ${
            activeTab === 'curated'
              ? 'border-[#d4af37] text-white'
              : 'border-transparent text-[#a89b8d] hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#d4af37]" />
          <span>Curated Monastic Collections ({items.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('wikimedia')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition ${
            activeTab === 'wikimedia'
              ? 'border-[#d4af37] text-white'
              : 'border-transparent text-[#a89b8d] hover:text-white'
          }`}
        >
          <Globe className="w-4 h-4 text-emerald-400" />
          <span>Wikimedia Commons Live Open Dataset</span>
          <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800">
            Free API
          </span>
        </button>

        <button
          onClick={() => setActiveTab('opendata')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition ${
            activeTab === 'opendata'
              ? 'border-[#d4af37] text-white'
              : 'border-transparent text-[#a89b8d] hover:text-white'
          }`}
        >
          <Database className="w-4 h-4 text-[#d4af37]" />
          <span>Open Data & Elevation Hub</span>
          <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#6b1426] text-[#d4af37] border border-[#d4af37]/40">
            ASI & DEM
          </span>
        </button>
      </div>

      {activeTab === 'opendata' ? (
        <OpenDataHub />
      ) : activeTab === 'wikimedia' ? (
        <WikimediaCommonsExplorer />
      ) : (
        <>
          {/* Filter and Category Pills */}
      <div className="bg-[#14110f] border border-[#2a221b] p-5 rounded-2xl shadow-lg space-y-4">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`btn-pill ${
                selectedCategory === cat.id
                  ? 'btn-pill-active'
                  : 'btn-pill-inactive'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Monastery Selector & Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#241e18]">
          <div>
            <select
              value={selectedMonastery}
              onChange={(e) => setSelectedMonastery(e.target.value)}
              className="w-full bg-[#1e1a17] text-white text-xs px-3 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
            >
              <option value="">All Monasteries</option>
              {monasteries.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.sect})
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, description, or relic name..."
              className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-4 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37] placeholder-[#7d7164]"
            />
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#d4af37]">
          <BookOpen className="w-8 h-8 animate-spin mx-auto mb-2 opacity-80" />
          <p className="text-xs">Loading archived artifacts...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-[#d4af37] mx-auto opacity-40" />
          <h3 className="font-heading text-lg text-white">No Archive Items Found</h3>
          <p className="text-xs text-[#a89b8d]">
            Try adjusting your category selection or search keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveModalItem(item)}
              className="cursor-pointer group bg-[#161311] border border-[#2a221b] hover:border-[#d4af37]/50 rounded-2xl overflow-hidden shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="h-52 overflow-hidden bg-black relative">
                <img
                  src={item.fileUrl}
                  alt={item.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase font-bold rounded-md bg-[#6b1426] text-white border border-[#d4af37]/30">
                  {item.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <h3 className="font-heading font-bold text-base text-white group-hover:text-[#d4af37] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#a89b8d] line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#241e18] flex items-center justify-between text-[11px] text-[#7d7164]">
                  <span className="text-[#d8cfc4]">
                    {item.monastery?.name || "Sacred Monastic Sanctuary"}
                  </span>
                  <span className="text-[#d4af37] font-semibold flex items-center gap-1">
                    <span>Inspect</span>
                    <Eye className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </>
      )}

      {/* Detail Modal */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#151210] border border-[#d4af37]/40 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/60 rounded-full text-white hover:bg-black transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="h-80 bg-black overflow-hidden relative">
              <img
                src={activeModalItem.fileUrl}
                alt={activeModalItem.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80";
                }}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#6b1426] text-white text-xs font-bold border border-[#d4af37]/40">
                {activeModalItem.category}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div>
                <h3 className="text-2xl font-heading font-bold text-white mb-1">
                  {activeModalItem.title}
                </h3>
                <p className="text-xs text-[#d4af37] font-semibold">
                  Preserved in: {activeModalItem.monastery?.name || 'Monastery Collection'}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#d8cfc4] leading-relaxed">
                {activeModalItem.description}
              </p>

              <div className="pt-4 border-t border-[#2c241c] flex items-center justify-between">
                <span className="text-xs text-[#7d7164]">
                  Media format: {activeModalItem.fileType || 'Sacred Digital Asset'}
                </span>
                <button
                  onClick={() => setActiveModalItem(null)}
                  className="btn-primary text-xs px-5 py-2"
                >
                  Close Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
