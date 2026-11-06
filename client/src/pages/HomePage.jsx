import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Eye, MapPin, Sparkles, ArrowRight, BookOpen, Calendar, ShieldCheck, Download, Globe, CloudSun } from 'lucide-react';
import { api } from '../services/api';
import MonasteryMap from '../components/MonasteryMap';
import LiveWeatherWidget from '../components/LiveWeatherWidget';
import SacredGlossaryModal from '../components/SacredGlossaryModal';

export default function HomePage() {
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  useEffect(() => {
    api.getMonasteries()
      .then((data) => {
        setMonasteries(data.monasteries || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#2c241c] bg-[#141010] shadow-2xl">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80"
            alt="Sikkim Monastery Architecture"
            className="w-full h-full object-cover opacity-25 filter brightness-75 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b0b] via-[#141010]/80 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#6b1426]/30 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 sm:py-32 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6b1426]/40 border border-[#d4af37]/40 text-[#d4af37] text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Digital Heritage Platform for Sikkim</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            Step Inside the Sacred <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#d4af37]">
              Sanctuaries of Sikkim
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#d8cfc4] leading-relaxed">
            Experience high-definition 360° virtual tours, explore digitized manuscripts, discover annual Cham masked dance festivals, and consult our grounded AI Heritage Guide.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/virtual-tours"
              className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#6b1426] to-[#85182f] text-white rounded-xl font-semibold text-sm hover:brightness-110 shadow-lg border border-[#d4af37]/40 transition"
            >
              <Eye className="w-4 h-4 text-[#d4af37]" />
              <span>Launch 360° Virtual Tours</span>
            </Link>

            <Link
              to="/monasteries"
              className="flex items-center gap-2 px-6 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-semibold text-sm border border-[#2c241c] transition"
            >
              <Compass className="w-4 h-4 text-[#d4af37]" />
              <span>Browse All Monasteries</span>
            </Link>

            <Link
              to="/map"
              className="flex items-center gap-2 px-6 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-semibold text-sm border border-[#2c241c] transition"
            >
              <MapPin className="w-4 h-4 text-[#d4af37]" />
              <span>Interactive Map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights Counters */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Monasteries Digitized', value: '10 Monasteries', desc: 'Across all 4 Sikkim districts' },
          { label: '360° Virtual Tours', value: '100% Immersive', desc: 'Pannellum High-Res Panoramas' },
          { label: 'Free Open Datasets', value: 'Open-Meteo & OSM', desc: 'Real-time telemetry & GIS' },
          { label: 'AI Heritage Assistant', value: 'Real-Time RAG', desc: 'Wikipedia & Live Web Grounded' },
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-[#14110f] border border-[#2a221b] text-center space-y-1 shadow-md hover:border-[#d4af37]/30 transition"
          >
            <div className="text-2xl font-bold font-heading text-[#d4af37]">{item.value}</div>
            <div className="text-xs font-semibold text-white uppercase tracking-wider">{item.label}</div>
            <div className="text-[11px] text-[#a89b8d]">{item.desc}</div>
          </div>
        ))}
      </section>

      {/* Real-time Mountain Weather Widget (Free Open-Meteo & wttr.in APIs) */}
      <section>
        <LiveWeatherWidget />
      </section>

      {/* Free Open Datasets Action Bar */}
      <section className="bg-gradient-to-r from-[#171213] via-[#201518] to-[#161210] border border-[#d4af37]/30 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#d4af37]" />
            <span>Open Culture & Public Domain Data Initiative</span>
          </div>
          <p className="text-xs text-[#d8cfc4]">
            Monastery360 integrates OpenStreetMap GIS, Wikimedia Commons digital archives, and Open-Meteo telemetry under CC BY 4.0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setGlossaryOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#d4af37] text-xs font-semibold border border-[#d4af37]/40 transition"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Sacred Lexicon (3 Languages)</span>
          </button>

          <button
            onClick={() => api.exportDataset()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6b1426] hover:bg-[#85182f] text-white text-xs font-semibold shadow-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Open JSON Dataset</span>
          </button>
        </div>
      </section>

      {/* Sacred Glossary Modal */}
      <SacredGlossaryModal
        isOpen={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
      />

      {/* Featured Monasteries */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#d4af37] uppercase tracking-widest mb-1">
              Living Spiritual Heritage
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              Featured Sikkim Monasteries
            </h2>
          </div>
          <Link
            to="/monasteries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4af37] hover:underline"
          >
            <span>View Complete Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {monasteries.map((m) => (
            <div
              key={m.id || m.slug}
              className="group bg-[#151210] rounded-2xl overflow-hidden border border-[#2a221b] hover:border-[#d4af37]/50 shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Image Thumbnail */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={m.images && m.images[0] ? m.images[0] : "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"}
                  alt={m.name}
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

              {/* Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#d4af37] transition-colors">
                    {m.name}
                  </h3>
                  <p className="text-xs text-[#a89b8d] line-clamp-3 leading-relaxed">
                    {m.description || m.history}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#241e18] space-y-2.5 text-xs text-[#d8cfc4]">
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
                    className="flex-1 py-2 px-3 text-center text-xs font-semibold bg-[#6b1426] hover:bg-[#85182f] text-white rounded-lg transition"
                  >
                    View Details & Tour
                  </Link>
                  <Link
                    to={`/monasteries/${m.slug}?tab=tours`}
                    title="Open 360° Tour"
                    className="p-2 bg-white/5 hover:bg-white/10 text-[#d4af37] border border-[#2c241c] rounded-lg transition"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Geospatial Map Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
              Geospatial Heritage Explorer
            </div>
            <h2 className="text-2xl font-heading font-bold text-white">
              Map of Sikkim Monasteries
            </h2>
          </div>
          <Link
            to="/map"
            className="text-xs font-semibold text-[#d4af37] hover:underline"
          >
            Open Fullscreen Map →
          </Link>
        </div>
        <MonasteryMap monasteries={monasteries} height="420px" />
      </section>

      {/* AI Heritage Assistant Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#1e1416] via-[#29171b] to-[#1a1512] border border-[#d4af37]/30 p-8 sm:p-12 shadow-2xl relative overflow-hidden">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            Grounded Retrieval-Augmented Generation
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
            Meet the Monastery360 AI Heritage Assistant
          </h2>
          <p className="text-xs sm:text-sm text-[#d8cfc4] leading-relaxed">
            Inquire about centuries-old monastic lineages, historical land grants from the Chhogyals, mask dance rituals, and sacred reliquary stupas. Every response is strictly grounded in historical documentation with verifiable citations.
          </p>
          <div className="pt-2">
            <Link
              to="/monasteries/rumtek-monastery"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d4af37] hover:bg-[#e6ca65] text-[#140e0e] rounded-xl font-bold text-xs transition"
            >
              <span>Try with Rumtek Monastery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
