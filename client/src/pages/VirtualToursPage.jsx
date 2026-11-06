import React, { useEffect, useRef, useState } from 'react';
import { Eye, Compass, MapPin, Sparkles, ArrowRight, Layers, Camera, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import PannellumViewer from '../components/PannellumViewer';

export default function VirtualToursPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('rumtek-monastery');
  const [activeMonastery, setActiveMonastery] = useState(null);
  const [loading, setLoading] = useState(true);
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

  return (
    <div className="space-y-10" ref={viewerSectionRef}>
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-xs font-semibold text-[#d4af37]">
          <Eye className="w-3.5 h-3.5" />
          <span>{totalScenesAcrossAll}+ Consecrated 360° Equirectangular Viewports Across Sikkim</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          360° Virtual Monastic Tours
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-3xl leading-relaxed">
          Step directly inside the ancient prayer halls, sacred Cham mask dance arenas, reliquaries, and high Himalayan crests across Sikkim's 10 foremost monasteries. Navigate seamlessly between different rooms and camera viewpoints below.
        </p>
      </div>

      {/* Monastery Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#2c241c] pb-4">
        {monasteries.map((m) => {
          const tourCount = m.virtualTours?.length || 0;
          return (
            <button
              key={m.id || m.slug}
              onClick={() => handleSelectMonastery(m.slug)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                selectedSlug === m.slug
                  ? 'btn-primary border-[#d4af37] shadow-lg shadow-[#d4af37]/10'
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

      {/* Active Viewer */}
      {loading || !activeMonastery ? (
        <div className="py-24 text-center text-[#d4af37] bg-[#141210] border border-[#2c241c] rounded-2xl">
          <Eye className="w-8 h-8 animate-spin mx-auto mb-2 opacity-75" />
          <p className="text-xs">Calibrating 360° panoramic viewer...</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#161311] p-4 rounded-2xl border border-[#2a221b]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-white">
                  {activeMonastery.name}
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#6b1426] text-white border border-[#d4af37]/40 font-mono">
                  {activeMonastery.sect}
                </span>
              </div>
              <p className="text-xs text-[#a89b8d] mt-1">
                {activeMonastery.address} • {activeMonastery.timings}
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

          <PannellumViewer
            tours={activeMonastery.virtualTours}
            title={`${activeMonastery.name} Sanctuary`}
          />

          {/* Architectural Notes */}
          <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-3">
            <h3 className="font-heading font-bold text-sm text-[#d4af37] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d4af37]" />
              Architectural & Lineage Context
            </h3>
            <p className="text-xs text-[#d8cfc4] leading-relaxed">
              {activeMonastery.history}
            </p>
          </div>
        </div>
      )}

      {/* Directory Grid of All Monasteries with 360 Tours */}
      <div className="space-y-4 pt-6 border-t border-[#2c241c]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-heading font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#d4af37]" />
              Explore All 10 Sikkim Monasteries in 360°
            </h3>
            <p className="text-xs text-[#a89b8d] mt-0.5">
              Click any sanctuary below to instantly load its panoramic viewpoints and sacred rooms above.
            </p>
          </div>
          <span className="text-xs text-[#d4af37] font-mono">
            {monasteries.length} Sanctuaries Catalogued
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {monasteries.map((m) => {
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
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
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
                        <span className="inline-flex items-center gap-1 bg-[#d4af37] text-black text-[10px] font-bold px-2 py-0.5 rounded-md">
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
      </div>
    </div>
  );
}
