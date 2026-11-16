import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Eye, Compass, MapPin, Sparkles, ArrowRight, Layers, Camera, CheckCircle2,
  Filter, Search, HelpCircle, BookOpen, Volume2, ShieldCheck, HeartHandshake,
  Clock, Sun
} from 'lucide-react';
import { api } from '../services/api';
import PannellumViewer from '../components/PannellumViewer';

export default function VirtualToursPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('rumtek-monastery');
  const [activeMonastery, setActiveMonastery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedSect, setSelectedSect] = useState('ALL');
  const [showEtiquetteModal, setShowEtiquetteModal] = useState(false);
  const viewerSectionRef = useRef(null);

  useEffect(() => {
    api.getMonasteries().then((res) => {
      const list = res.monasteries || [];
      setMonasteries(list);
      if (list.length > 0) {
        setSelectedSlug(list[0].slug);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    setLoading(true);
    api.getMonasteryBySlug(selectedSlug)
      .then((data) => {
        setActiveMonastery(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedSlug]);

  const handleSelectMonastery = (slug) => {
    setSelectedSlug(slug);
    if (viewerSectionRef.current) {
      viewerSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalScenesAcrossAll = monasteries.reduce(
    (acc, m) => acc + (m.virtualTours?.length || 3),
    0
  );

  // Filter monasteries
  const filteredMonasteries = useMemo(() => {
    return monasteries.filter((m) => {
      const matchSearch =
        searchQuery === '' ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.virtualTours || []).some(
          t => t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
               t.roomName?.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchDistrict =
        selectedDistrict === 'ALL' ||
        (m.address || '').toLowerCase().includes(selectedDistrict.toLowerCase());

      const matchSect =
        selectedSect === 'ALL' ||
        m.sect?.toLowerCase() === selectedSect.toLowerCase();

      return matchSearch && matchDistrict && matchSect;
    });
  }, [monasteries, searchQuery, selectedDistrict, selectedSect]);

  return (
    <div className="space-y-10" ref={viewerSectionRef}>
      {/* Hero Header with Live Stats */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-xs font-semibold text-[#d4af37]">
            <Eye className="w-3.5 h-3.5" />
            <span>{totalScenesAcrossAll}+ Consecrated 360° Sanctuary Viewports</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
            <Volume2 className="w-3 h-3" />
            <span>Web Audio Ambience Enabled</span>
          </span>
          <button
            onClick={() => setShowEtiquetteModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6b1426]/30 hover:bg-[#6b1426]/50 border border-[#d4af37]/30 text-[#d4af37] text-xs font-semibold transition"
          >
            <BookOpen className="w-3 h-3" />
            <span>Pilgrimage Etiquette Guide</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          360° Virtual Monastic Tours
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-3xl leading-relaxed">
          Step inside Sikkim's sacred prayer halls, Cham dance arenas, relic vaults, and high mountain ridges in interactive 360° equirectangular panoramas. Choose atmosphere lighting, activate soothing singing bowl ambience, or take an automated guided walkthrough.
        </p>

        {/* Quick Stats Pill Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          <div className="bg-[#14110f] border border-[#2a221b] p-2.5 rounded-xl text-center">
            <div className="text-lg font-bold text-[#d4af37]">{totalScenesAcrossAll}+</div>
            <div className="text-[10px] text-[#a89b8d] uppercase tracking-wider">360° Viewpoints</div>
          </div>
          <div className="bg-[#14110f] border border-[#2a221b] p-2.5 rounded-xl text-center">
            <div className="text-lg font-bold text-white">{monasteries.length}</div>
            <div className="text-[10px] text-[#a89b8d] uppercase tracking-wider">Ancient Sanctuaries</div>
          </div>
          <div className="bg-[#14110f] border border-[#2a221b] p-2.5 rounded-xl text-center">
            <div className="text-lg font-bold text-white">4 Modes</div>
            <div className="text-[10px] text-[#a89b8d] uppercase tracking-wider">Dawn / Day / Dusk / Night</div>
          </div>
          <div className="bg-[#14110f] border border-[#2a221b] p-2.5 rounded-xl text-center">
            <div className="text-lg font-bold text-emerald-400">108 Hz</div>
            <div className="text-[10px] text-[#a89b8d] uppercase tracking-wider">Harmonic Audio Drone</div>
          </div>
        </div>
      </div>

      {/* Monastery Selector Tabs with Live Count Badges */}
      <div className="space-y-3 border-b border-[#2c241c] pb-4">
        <div className="flex items-center justify-between text-xs text-[#d8cfc4]">
          <span className="font-semibold flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#d4af37]" />
            <span>Select Monastery Sanctuary:</span>
          </span>
          <span className="text-[11px] text-[#a89b8d]">Click to switch active 360° tour</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {monasteries.map((m) => {
            const tourCount = m.virtualTours?.length || 0;
            const isSelected = selectedSlug === m.slug;
            return (
              <button
                key={m.id || m.slug}
                onClick={() => handleSelectMonastery(m.slug)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? 'btn-primary border-[#d4af37] shadow-lg shadow-[#d4af37]/15'
                    : 'btn-glass text-[#a89b8d] hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{m.name}</span>
                {tourCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-[#d4af37] font-mono border border-white/5">
                    {tourCount} 360°
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Viewer Container */}
      {loading || !activeMonastery ? (
        <div className="py-24 text-center text-[#d4af37] bg-[#141210] border border-[#2c241c] rounded-2xl">
          <Eye className="w-8 h-8 animate-spin mx-auto mb-2 opacity-75" />
          <p className="text-xs">Calibrating 360° panoramic viewer...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Monastery Metadata Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#161311] p-4 rounded-2xl border border-[#2a221b]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-white">
                  {activeMonastery.name}
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#6b1426] text-white border border-[#d4af37]/40 font-mono">
                  {activeMonastery.sect}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-black/50 text-[#d4af37] border border-white/10 font-mono hidden sm:inline">
                  {activeMonastery.era}
                </span>
              </div>
              <p className="text-xs text-[#a89b8d] mt-1 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{activeMonastery.address}</span>
                <span>•</span>
                <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{activeMonastery.timings}</span>
              </p>
            </div>
            <a
              href={`/monasteries/${activeMonastery.slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#d4af37] font-semibold hover:underline shrink-0"
            >
              <span>Explore full historical records</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Interactive Pannellum Viewer with Audio, Atmosphere, Walkthrough */}
          <PannellumViewer
            tours={activeMonastery.virtualTours}
            title={`${activeMonastery.name} Sanctuary`}
          />

          {/* Architectural Notes & Sacred Lineage Context */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-3">
              <h3 className="font-heading font-bold text-sm text-[#d4af37] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#d4af37]" />
                Architectural & Sacred Lineage Context
              </h3>
              <p className="text-xs text-[#d8cfc4] leading-relaxed">
                {activeMonastery.history}
              </p>
            </div>

            <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                  Sacred Features
                </h4>
                <ul className="text-[11px] text-[#a89b8d] space-y-1.5">
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                    <span>Total 360° Rooms: <strong>{activeMonastery.virtualTours?.length || 0} Viewpoints</strong></span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                    <span>Tradition: <strong>{activeMonastery.sect} Lineage</strong></span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                    <span>Circumambulation: <strong>Clockwise (Kora)</strong></span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setShowEtiquetteModal(true)}
                className="w-full btn-glass py-2 rounded-xl text-xs text-[#d4af37] font-semibold flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>View Visitor Etiquette</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Directory Grid of All Monasteries with 360 Tours with Search and Filters */}
      <div className="space-y-5 pt-8 border-t border-[#2c241c]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#d4af37]" />
              Explore All {monasteries.length || 20} Sikkim Monasteries in 360°
            </h3>
            <p className="text-xs text-[#a89b8d] mt-0.5">
              Filter by district, sect, or search any shrine room across Sikkim.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#a89b8d]" />
              <input
                type="text"
                placeholder="Search room or monastery..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#161311] border border-[#2a221b] text-xs text-white pl-8 pr-3 py-1.5 rounded-xl w-48 sm:w-56 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#14110f] p-3 rounded-2xl border border-[#2a221b]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#a89b8d] mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#d4af37]" /> District:
            </span>
            {['ALL', 'East', 'West', 'South', 'North'].map((dist) => (
              <button
                key={dist}
                onClick={() => setSelectedDistrict(dist)}
                className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition ${
                  selectedDistrict === dist
                    ? 'bg-[#d4af37] text-black font-bold'
                    : 'bg-white/5 text-[#a89b8d] hover:text-white'
                }`}
              >
                {dist === 'ALL' ? 'All Districts' : `${dist} Sikkim`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#a89b8d] mr-1">Sect:</span>
            {['ALL', 'Nyingma', 'Kagyu'].map((sect) => (
              <button
                key={sect}
                onClick={() => setSelectedSect(sect)}
                className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition ${
                  selectedSect === sect
                    ? 'bg-[#6b1426] text-white border border-[#d4af37]'
                    : 'bg-white/5 text-[#a89b8d] hover:text-white'
                }`}
              >
                {sect === 'ALL' ? 'All Lineages' : sect}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Monasteries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMonasteries.map((m) => {
            const isCurrent = selectedSlug === m.slug;
            const toursList = m.virtualTours || [];
            const tourCount = toursList.length || 3;
            const primaryImg = m.images?.[0] || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80';

            return (
              <div
                key={m.id || m.slug}
                onClick={() => handleSelectMonastery(m.slug)}
                className={`group cursor-pointer rounded-2xl border p-3.5 transition-all relative overflow-hidden flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-[#1e1716] border-[#d4af37] ring-1 ring-[#d4af37] shadow-xl shadow-[#d4af37]/10'
                    : 'bg-[#14110f] border-[#2a221b] hover:border-[#d4af37]/60 hover:bg-[#191412]'
                }`}
              >
                <div className="space-y-3">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-900">
                    <img
                      src={primaryImg}
                      alt={m.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80";
                      }}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6b1426]/90 backdrop-blur-md text-white font-mono border border-white/20">
                        {m.sect}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[#d4af37] font-semibold border border-white/10">
                        {m.era}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs text-white">
                      <span className="inline-flex items-center gap-1.5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-[#d4af37]/40 text-[#d4af37] font-bold text-[11px]">
                        <Camera className="w-3.5 h-3.5" />
                        <span>{tourCount} Panoramic Scenes</span>
                      </span>

                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 bg-[#d4af37] text-black text-[10px] font-bold px-2 py-0.5 rounded-md shadow-md">
                          <CheckCircle2 className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className={`text-base font-heading font-bold transition ${
                      isCurrent ? 'text-[#d4af37]' : 'text-white group-hover:text-[#d4af37]'
                    }`}>
                      {m.name}
                    </h4>
                    <p className="text-[11px] text-[#a89b8d] line-clamp-2 mt-1">
                      {m.description}
                    </p>

                    {/* Room pills snippet */}
                    {toursList.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {toursList.slice(0, 3).map((r, ri) => (
                          <span
                            key={ri}
                            className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-[#d8cfc4] border border-white/5"
                          >
                            {r.roomName || `Room ${ri + 1}`}
                          </span>
                        ))}
                        {toursList.length > 3 && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#d4af37]/15 text-[#d4af37]">
                            +{toursList.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-[#a89b8d] text-[11px]">
                    {m.address?.split(',')[0] || 'Sikkim'}
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold text-[11px] ${
                    isCurrent ? 'text-[#d4af37]' : 'text-[#d8cfc4] group-hover:text-[#d4af37]'
                  }`}>
                    <span>{isCurrent ? 'Viewing Now' : 'Enter 360° Tour'}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredMonasteries.length === 0 && (
          <div className="py-12 text-center text-[#a89b8d] bg-[#14110f] border border-[#2a221b] rounded-2xl">
            <p className="text-sm">No monasteries match the filter criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDistrict('ALL');
                setSelectedSect('ALL');
              }}
              className="mt-3 px-4 py-1.5 text-xs bg-[#6b1426] text-white rounded-lg hover:bg-[#85182f]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Pilgrimage Etiquette & Sacred Protocols Modal */}
      {showEtiquetteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative max-w-xl w-full bg-[#181311] border-2 border-[#d4af37] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <button
              onClick={() => setShowEtiquetteModal(false)}
              className="absolute top-5 right-5 text-[#a89b8d] hover:text-white"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#d4af37] uppercase tracking-widest flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5" />
                Cultural Preservation & Spiritual Conduct
              </span>
              <h3 className="text-2xl font-heading font-bold text-white">
                Pilgrimage Etiquette Protocol
              </h3>
              <p className="text-xs text-[#a89b8d]">
                Standard customs to observe when visiting sacred Buddhist monasteries across Sikkim:
              </p>
            </div>

            <div className="space-y-3 text-xs text-[#d8cfc4]">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <h4 className="font-bold text-[#d4af37] flex items-center gap-2">
                  <span>1. Clockwise Circumambulation (Kora)</span>
                </h4>
                <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                  Always walk in a clockwise direction around monasteries, stupas (chortens), and mani prayer stone terraces. Spin prayer wheels clockwise with gentle devotion.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <h4 className="font-bold text-[#d4af37] flex items-center gap-2">
                  <span>2. Footwear & Sacred Altar Conduct</span>
                </h4>
                <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                  Remove shoes, hats, and sunglasses before stepping into the inner prayer halls (Lhakhang). Never point the soles of your feet towards sacred statues, lamas, or altars.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <h4 className="font-bold text-[#d4af37] flex items-center gap-2">
                  <span>3. Photography & Silence</span>
                </h4>
                <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                  Maintain silence during ongoing chants. Photography is generally permitted in open courtyards, but ask permission before photographing inner reliquaries and meditating lamas.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <h4 className="font-bold text-[#d4af37] flex items-center gap-2">
                  <span>4. Butter Lamps & Katak Scarves</span>
                </h4>
                <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                  Lighting a butter lamp dispels inner ignorance and symbolizes the light of wisdom. A white silk Katak scarf expresses pure reverence to the monastery.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowEtiquetteModal(false)}
                className="btn-primary px-6 py-2 rounded-xl text-xs font-bold"
              >
                I Understand & Respect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
