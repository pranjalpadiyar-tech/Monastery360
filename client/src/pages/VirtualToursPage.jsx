import React, { useEffect, useState } from 'react';
import { Eye, Compass, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import PannellumViewer from '../components/PannellumViewer';

export default function VirtualToursPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('rumtek-monastery');
  const [activeMonastery, setActiveMonastery] = useState(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
          <Eye className="w-3.5 h-3.5" />
          <span>Equirectangular 360° Sanctuary Viewports</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          360° Virtual Monastic Tours
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-2xl">
          Immerse yourself inside the prayer halls, courtyards of sacred Cham mask dances, and holy reliquaries of Rumtek, Enchey, and Pemayangtse monasteries. Powered by lightweight Pannellum.
        </p>
      </div>

      {/* Monastery Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#2c241c] pb-3">
        {monasteries.map((m) => (
          <button
            key={m.id || m.slug}
            onClick={() => setSelectedSlug(m.slug)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
              selectedSlug === m.slug
                ? 'bg-[#6b1426] text-white border border-[#d4af37]/40 shadow-lg'
                : 'bg-[#151210] text-[#a89b8d] border border-[#2a221b] hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4 text-[#d4af37]" />
            <span>{m.name}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-[#d4af37]">
              {m.sect}
            </span>
          </button>
        ))}
      </div>

      {/* Active Viewer */}
      {loading || !activeMonastery ? (
        <div className="py-24 text-center text-[#d4af37]">
          <Eye className="w-8 h-8 animate-spin mx-auto mb-2 opacity-75" />
          <p className="text-xs">Calibrating 360° panoramic viewer...</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-heading font-bold text-white">
                {activeMonastery.name}
              </h2>
              <p className="text-xs text-[#a89b8d]">{activeMonastery.address} • {activeMonastery.timings}</p>
            </div>
            <a
              href={`/monasteries/${activeMonastery.slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#d4af37] font-semibold hover:underline"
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
    </div>
  );
}
