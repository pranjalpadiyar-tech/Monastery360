import React, { useEffect, useState } from 'react';
import { 
  Database, Download, Mountain, ShieldCheck, Globe, 
  FileSpreadsheet, FileCode, ExternalLink, Layers, Compass, Loader2
} from 'lucide-react';
import { api } from '../services/api';

export default function OpenDataHub() {
  const [asiData, setAsiData] = useState(null);
  const [elevationData, setElevationData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAsiMonuments().catch(() => null),
      api.getElevationProfiles().catch(() => null),
    ]).then(([asi, elevation]) => {
      setAsiData(asi);
      setElevationData(elevation);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Intro Hero Banner */}
      <div className="bg-gradient-to-r from-[#171311] via-[#221815] to-[#171311] border border-[#d4af37]/30 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-widest">
              <Database className="w-3.5 h-3.5" />
              <span>Free & Open Cultural Datasets</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-white">
              Himalayan Open Data & GIS Hub
            </h2>
            <p className="text-xs text-[#a89b8d] max-w-xl">
              100% open-access cultural inventories, elevation profiles, weather telemetry, and archaeological monuments of Sikkim for students, researchers, GIS specialists, and data scientists.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
            <button
              onClick={() => api.exportDataset()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#6b1426] hover:bg-[#85182f] border border-[#d4af37]/50 text-white rounded-xl text-xs font-bold transition shadow-lg"
            >
              <FileCode className="w-4 h-4 text-[#d4af37]" />
              <span>Download Full JSON</span>
            </button>
            <button
              onClick={() => api.exportCsvDataset()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1a2332] hover:bg-[#223047] border border-[#64b5f6]/50 text-white rounded-xl text-xs font-bold transition shadow-lg"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#64b5f6]" />
              <span>Download CSV (Tabular)</span>
            </button>
          </div>
        </div>

        {/* Free APIs integrated summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#2d241c] text-xs">
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#d4af37] font-semibold block">Open-Meteo API</span>
            <span className="text-[11px] text-[#8a7f72]">Live microclimate & elevation</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#64b5f6] font-semibold block">Wikimedia Commons</span>
            <span className="text-[11px] text-[#8a7f72]">Public-domain historical media</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#81c784] font-semibold block">OpenStreetMap GIS</span>
            <span className="text-[11px] text-[#8a7f72]">Global spatial cartography</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#ba68c8] font-semibold block">ASI & UNESCO OGD</span>
            <span className="text-[11px] text-[#8a7f72]">National heritage registry</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-3 text-[#d4af37]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs uppercase tracking-wider font-semibold">Loading Open Datasets...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ASI Protected Monuments & UNESCO World Heritage */}
          <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#241e18] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#d4af37]" />
                <h3 className="font-heading font-bold text-white text-base">
                  ASI & UNESCO Monuments
                </h3>
              </div>
              <span className="text-[10px] text-[#8a7f72] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10">
                Official Heritage
              </span>
            </div>

            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Protected under the Ancient Monuments and Archaeological Sites and Remains Act, 1958 and the UNESCO World Heritage Convention.
            </p>

            <div className="space-y-3">
              {asiData?.monuments?.map((m) => (
                <div key={m.id} className="bg-black/30 border border-[#241e18] rounded-xl p-3.5 space-y-1.5 hover:border-[#d4af37]/40 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{m.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#6b1426] text-[#d4af37] font-mono border border-[#d4af37]/30">
                      {m.id}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#81c784] font-medium flex items-center gap-2">
                    <span>{m.location}</span>
                    <span>•</span>
                    <span>{m.established}</span>
                  </div>
                  <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                    {m.significance}
                  </p>
                  <div className="text-[10px] text-[#6b6257] italic">
                    Status: {m.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Himalayan Trails & Mountain Elevation Profiles */}
          <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#241e18] pb-3">
              <div className="flex items-center gap-2">
                <Mountain className="w-5 h-5 text-[#64b5f6]" />
                <h3 className="font-heading font-bold text-white text-base">
                  Mountain Trails Elevation Profiles
                </h3>
              </div>
              <span className="text-[10px] text-[#8a7f72] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10">
                SRTM DEM Telemetry
              </span>
            </div>

            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Terrain gradient and altitude dynamics for pilgrims and hikers traversing Sikkim’s sacred valleys and ridges.
            </p>

            <div className="space-y-3">
              {elevationData?.trails?.map((t, idx) => (
                <div key={idx} className="bg-black/30 border border-[#241e18] rounded-xl p-3.5 space-y-2 hover:border-[#64b5f6]/40 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{t.trailName}</span>
                    <span className="text-[11px] font-bold text-[#64b5f6]">
                      {t.elevationGain}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#8a7f72] pt-1">
                    <div>
                      <span className="block text-white font-mono">{t.startElevation}m</span>
                      <span className="text-[10px]">Start Altitude</span>
                    </div>
                    <div className="text-center">
                      <span className="block text-[#d4af37] font-mono">{t.distance}</span>
                      <span className="text-[10px]">{t.estimatedTime}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[#81c784] font-mono">{t.peakElevation}m</span>
                      <span className="text-[10px]">Peak Altitude</span>
                    </div>
                  </div>

                  {/* Visual Elevation Bar */}
                  <div className="w-full bg-[#1c1815] h-2 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="bg-gradient-to-r from-[#64b5f6] to-[#81c784] h-full rounded-full"
                      style={{ width: `${Math.min(100, Math.max(30, (t.peakElevation / 2500) * 100))}%` }}
                    />
                  </div>

                  <p className="text-[11px] text-[#a89b8d] italic leading-tight">
                    {t.difficulty}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
