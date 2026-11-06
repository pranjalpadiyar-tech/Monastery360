import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Compass, Eye, ArrowRight, Route, Mountain, Clock, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import MonasteryMap from '../components/MonasteryMap';

export default function InteractiveMapPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [circuits, setCircuits] = useState([]);
  const [districtsWeather, setDistrictsWeather] = useState([]);
  const [selectedCircuit, setSelectedCircuit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getMonasteries(),
      api.getPilgrimageCircuits(),
      api.getAllDistrictsWeather().catch(() => ({ districts: [] }))
    ]).then(([monData, circData, weatherData]) => {
      setMonasteries(monData.monasteries || []);
      setCircuits(circData.circuits || []);
      setDistrictsWeather(weatherData.districts || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
          <MapPin className="w-3.5 h-3.5" />
          <span>Geospatial Heritage & OpenStreetMap GIS</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          Interactive Map of Sikkim Monasteries
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-3xl">
          Explore the spatial distribution of 10 holy monastic seats across East, West, South, and North Sikkim. Inspect coordinates, founding eras, live elevations, and sacred pilgrimage circuits.
        </p>
      </div>

      {/* Live District Telemetry Ticker (Open-Meteo Real-Time Multi-District API) */}
      {districtsWeather.length > 0 && (
        <div className="bg-[#141110] border border-[#d4af37]/30 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-heading font-bold text-white uppercase tracking-wider text-xs">
              Live District Weather:
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">Open-Meteo Active</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {districtsWeather.map((d) => (
              <div
                key={d.key}
                className="bg-black/40 border border-white/5 hover:border-[#d4af37]/40 px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs transition"
              >
                <span className="text-[#d8cfc4] font-medium">{d.name.split(' ')[0]}</span>
                <span className="text-[#d4af37] font-bold font-mono">{d.temperature}</span>
                <span className="text-[10px] text-[#8a7f72]">{d.condition}</span>
                <span className="text-[10px] text-sky-400 font-mono">({d.elevation})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pilgrimage Circuits Bar */}
      {circuits.length > 0 && (
        <div className="bg-[#141110] border border-[#d4af37]/30 p-4 rounded-2xl space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
              <Route className="w-4 h-4 text-[#d4af37]" />
              <span>Sacred Pilgrimage Circuits (Open GIS Dataset)</span>
            </span>
            {selectedCircuit && (
              <button
                onClick={() => setSelectedCircuit(null)}
                className="text-[11px] text-[#d4af37] hover:underline"
              >
                Clear Selection (Show All)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {circuits.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCircuit(selectedCircuit?.id === c.id ? null : c)}
                className={`p-3.5 rounded-xl border text-left transition space-y-1.5 ${
                  selectedCircuit?.id === c.id
                    ? 'bg-[#6b1426] border-[#d4af37] text-white shadow-md'
                    : 'bg-black/30 border-white/5 hover:border-white/20 text-[#d8cfc4]'
                }`}
              >
                <div className="font-heading font-bold text-xs text-white flex items-center justify-between">
                  <span>{c.name}</span>
                  <span className="text-[10px] bg-black/40 px-2 py-0.5 rounded text-[#d4af37]">
                    {c.totalDistance}
                  </span>
                </div>
                <p className="text-[11px] text-[#a89b8d] line-clamp-2 leading-relaxed">
                  {c.description}
                </p>
                <div className="pt-1 flex items-center justify-between text-[10px] text-[#d4af37]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {c.estimatedTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mountain className="w-3 h-3" />
                    {c.elevationRange}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {selectedCircuit && (
            <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-xs text-[#f4efe6] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                <span className="font-semibold text-[#d4af37]">Circuit Itinerary:</span>
                <span>{selectedCircuit.stops.map(s => s.name).join(' → ')}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left List of Monasteries */}
        <div className="lg:col-span-1 space-y-3 max-h-[640px] overflow-y-auto pr-1">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#d4af37] sticky top-0 bg-[#0c0b0b] py-1 z-10">
            Sanctuaries on Map ({monasteries.length})
          </h3>

          <div className="space-y-3">
            {monasteries.map((m) => (
              <div
                key={m.id || m.slug}
                className="bg-[#151210] border border-[#2a221b] p-3.5 rounded-xl space-y-2 hover:border-[#d4af37]/40 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading font-bold text-sm text-white">{m.name}</span>
                  <span className="text-[10px] bg-[#6b1426] text-white px-2 py-0.5 rounded font-bold">
                    {m.sect}
                  </span>
                </div>
                <p className="text-[11px] text-[#a89b8d] line-clamp-2">{m.address}</p>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-[#d4af37]">{m.era}</span>
                  <Link
                    to={`/monasteries/${m.slug}`}
                    className="font-semibold text-white hover:text-[#d4af37] flex items-center gap-1 transition"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Large Map */}
        <div className="lg:col-span-3">
          <MonasteryMap
            monasteries={monasteries}
            center={[27.32, 88.50]}
            zoom={10}
            height="640px"
          />
        </div>
      </div>
    </div>
  );
}
