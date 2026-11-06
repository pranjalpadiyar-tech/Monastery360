import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Wind, Mountain, Compass, Sparkles, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

const LOCATIONS = [
  { key: 'gangtok', label: 'Gangtok', district: 'East Sikkim', elevation: '1,650m' },
  { key: 'pelling', label: 'Pelling', district: 'West Sikkim', elevation: '2,085m' },
  { key: 'yuksom', label: 'Yuksom', district: 'West Sikkim', elevation: '1,780m' },
  { key: 'namchi', label: 'Namchi', district: 'South Sikkim', elevation: '1,315m' },
  { key: 'mangan', label: 'Mangan', district: 'North Sikkim', elevation: '1,210m' }
];

export default function LiveWeatherWidget() {
  const [selectedLoc, setSelectedLoc] = useState('gangtok');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeather = async (locKey) => {
    setLoading(true);
    try {
      const data = await api.getLiveWeather(locKey);
      setWeather(data);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.warn('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(selectedLoc);
    // Real-time automatic polling every 60 seconds
    const interval = setInterval(() => {
      fetchWeather(selectedLoc);
    }, 60000);
    return () => clearInterval(interval);
  }, [selectedLoc]);

  return (
    <div className="bg-[#141110] border border-[#d4af37]/30 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <Mountain className="w-4 h-4 text-[#d4af37]" />
            <span>Open-Meteo Live Mountain Weather Telemetry</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <h3 className="font-heading font-bold text-lg text-white">
              Real-Time Climate & Pilgrimage Advisory
            </h3>
            {lastUpdated && (
              <span className="text-[10px] text-[#7d7164] hidden sm:inline">
                (Synced: {lastUpdated})
              </span>
            )}
          </div>
        </div>

        {/* Location selector pills & Refresh Button */}
        <div className="flex flex-wrap items-center gap-1.5">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.key}
              onClick={() => setSelectedLoc(loc.key)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                selectedLoc === loc.key
                  ? 'bg-[#d4af37] text-black shadow-md'
                  : 'bg-black/40 text-[#a89b8d] hover:text-white border border-white/5'
              }`}
            >
              {loc.label}
            </button>
          ))}
          <button
            onClick={() => fetchWeather(selectedLoc)}
            disabled={loading}
            title="Refresh Real-Time Data"
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#d4af37] transition border border-white/10 disabled:opacity-50 ml-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Stats Display */}
      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#d4af37]">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Polling Open-Meteo satellite feed for Himalayan telemetry...</span>
        </div>
      ) : weather ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          {/* Main Temperature */}
          <div className="bg-black/30 p-4 rounded-2xl border border-white/5 flex items-center gap-4 sm:col-span-1">
            <div className="w-12 h-12 rounded-xl bg-[#6b1426] flex items-center justify-center text-[#d4af37] shrink-0">
              {weather.condition?.toLowerCase().includes('rain') ? (
                <CloudRain className="w-6 h-6" />
              ) : weather.condition?.toLowerCase().includes('cloud') ? (
                <Cloud className="w-6 h-6" />
              ) : (
                <Sun className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="text-2xl font-heading font-bold text-white">
                {weather.temperature}
              </div>
              <div className="text-xs text-[#d8cfc4] truncate max-w-[120px]">
                {weather.condition}
              </div>
            </div>
          </div>

          {/* Elevation & Location */}
          <div className="bg-black/30 p-4 rounded-2xl border border-white/5 space-y-1 sm:col-span-1">
            <span className="text-[10px] text-[#a89b8d] uppercase tracking-wider block">Station & Altitude</span>
            <div className="text-sm font-bold text-white">{weather.location}</div>
            <div className="text-xs text-[#d4af37] flex items-center gap-1">
              <Mountain className="w-3 h-3" />
              <span>{weather.elevation}</span>
            </div>
          </div>

          {/* Wind & Free API info */}
          <div className="bg-black/30 p-4 rounded-2xl border border-white/5 space-y-1 sm:col-span-1">
            <span className="text-[10px] text-[#a89b8d] uppercase tracking-wider block">Wind Speed</span>
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-sky-400" />
              <span>{weather.windSpeed}</span>
            </div>
            <div className="text-[10px] text-emerald-400">100% Free Open API</div>
          </div>

          {/* Pilgrimage Advisory */}
          <div className="bg-[#6b1426]/30 border border-[#6b1426] p-4 rounded-2xl space-y-1 sm:col-span-1">
            <span className="text-[10px] text-[#d4af37] font-bold uppercase tracking-wider block flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Pilgrimage Advisory
            </span>
            <p className="text-[11px] text-[#f4efe6] leading-relaxed">
              {weather.advisory}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
