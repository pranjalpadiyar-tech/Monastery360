import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { 
  Compass, MapPin, Calendar, Clock, Eye, BookOpen, Sparkles, 
  ChevronRight, ArrowLeft, Image as ImageIcon, Map, MessageSquare, 
  Navigation, Globe, Heart, Home, Star, Users, Phone,
  Sun, Cloud, CloudRain, Wind, Mountain, RefreshCw
} from 'lucide-react';
import { api } from '../services/api';
import PannellumViewer from '../components/PannellumViewer';
import MonasteryMap from '../components/MonasteryMap';
import AiHeritageChat from '../components/AiHeritageChat';
import MultilingualAudioGuide from '../components/MultilingualAudioGuide';
import OfflineDownloadButton from '../components/OfflineDownloadButton';
import ResponsibleTourismAndFeedback from '../components/ResponsibleTourismAndFeedback';

export default function MonasteryDetailPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [monastery, setMonastery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [archiveFilter, setArchiveFilter] = useState('ALL');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [homestays, setHomestays] = useState([]);
  const [liveWeather, setLiveWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const fetchLiveWeather = (monasterySlug) => {
    setWeatherLoading(true);
    api.getMonasteryWeather(monasterySlug)
      .then((data) => setLiveWeather(data))
      .catch((err) => console.warn('Weather fetch warning:', err))
      .finally(() => setWeatherLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    fetchLiveWeather(slug);
    api.getMonasteryBySlug(slug)
      .then((data) => {
        setMonastery(data);
        return api.getCommunityHomestays(slug);
      })
      .then((res) => {
        if (res && res.homestays) setHomestays(res.homestays);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-[#d4af37]">
        <Compass className="w-10 h-10 animate-spin mx-auto mb-3 opacity-75" />
        <p className="text-sm">Loading sacred monastery record...</p>
      </div>
    );
  }

  if (error || !monastery) {
    return (
      <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto">
        <h3 className="text-xl font-heading text-white">Monastery Not Found</h3>
        <p className="text-xs text-[#a89b8d]">{error || "The requested monastery could not be loaded."}</p>
        <Link
          to="/monasteries"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6b1426] text-white text-xs font-semibold rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Monasteries</span>
        </Link>
      </div>
    );
  }

  const archiveItems = monastery.archiveItems || [];
  const filteredArchive = archiveFilter === 'ALL'
    ? archiveItems
    : archiveItems.filter(item => item.category === archiveFilter);

  const virtualTours = monastery.virtualTours || [];
  const festivals = monastery.festivals || [];
  const nearbyAttractions = monastery.nearbyAttractions || [];

  return (
    <div className="space-y-10">
      {/* Breadcrumb & Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#a89b8d]">
        <div className="flex items-center gap-2">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/monasteries" className="hover:text-white transition">Monasteries</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#d4af37] font-medium">{monastery.name}</span>
        </div>

        {/* Offline Download Tool */}
        <OfflineDownloadButton monastery={monastery} />
      </div>

      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden border border-[#2c241c] bg-[#141010] shadow-2xl">
        <div className="h-72 sm:h-96 relative overflow-hidden">
          <img
            src={monastery.images && monastery.images[activeImageIndex] ? monastery.images[activeImageIndex] : "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1400&q=80"}
            alt={monastery.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1400&q=80";
            }}
            className="w-full h-full object-cover filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b0b] via-[#141010]/60 to-transparent" />

          {/* Quick thumbnail switcher */}
          {monastery.images && monastery.images.length > 1 && (
            <div className="absolute bottom-4 right-4 flex gap-2 z-20">
              {monastery.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition ${
                    activeImageIndex === idx ? 'border-[#d4af37] scale-105' : 'border-black/50 opacity-70'
                  }`}
                >
                  <img
                    src={img}
                    alt="thumbnail"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80";
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative z-10 px-6 sm:px-10 pb-8 -mt-20 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-md bg-[#6b1426] text-white text-xs font-bold border border-[#d4af37]/40 shadow-sm">
              {monastery.sect} Order
            </span>
            <span className="px-3 py-1 rounded-md bg-black/80 backdrop-blur-md text-[#d4af37] text-xs font-semibold border border-white/10">
              Established: {monastery.era}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-white tracking-wide">
            {monastery.name}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2 text-xs text-[#d8cfc4]">
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-xl border border-white/5">
              <MapPin className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span className="truncate">{monastery.address}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-xl border border-white/5">
              <Clock className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>{monastery.timings}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-xl border border-white/5 sm:col-span-2 md:col-span-1">
              <Compass className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>Lat: {monastery.latitude.toFixed(4)}, Long: {monastery.longitude.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Mountain Telemetry (Open-Meteo Live API) */}
      <div className="bg-[#141110] border border-[#d4af37]/30 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-heading font-bold text-xs text-white uppercase tracking-wider">
              Real-Time Mountain Telemetry & Climate Feed
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800">
              Open-Meteo Live
            </span>
          </div>

          <div className="flex items-center gap-3">
            {liveWeather?.updatedAt && (
              <span className="text-[10px] text-[#7d7164]">
                Synced: {new Date(liveWeather.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              onClick={() => fetchLiveWeather(slug)}
              disabled={weatherLoading}
              className="text-xs px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 border border-white/10 text-[#d4af37] flex items-center gap-1 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${weatherLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Feed</span>
            </button>
          </div>
        </div>

        {weatherLoading && !liveWeather ? (
          <div className="py-4 text-center text-xs text-[#d4af37] flex items-center justify-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Fetching live mountain conditions for {monastery.name}...</span>
          </div>
        ) : liveWeather ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-black/30 p-3 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#6b1426] flex items-center justify-center text-[#d4af37] shrink-0">
                {liveWeather.condition?.toLowerCase().includes('rain') ? (
                  <CloudRain className="w-5 h-5" />
                ) : liveWeather.condition?.toLowerCase().includes('cloud') ? (
                  <Cloud className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="text-lg font-bold text-white font-heading">{liveWeather.temperature}</div>
                <div className="text-[11px] text-[#a89b8d]">{liveWeather.condition}</div>
              </div>
            </div>

            <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-[#7d7164] uppercase block">Altitude Elevation</span>
              <div className="text-sm font-bold text-[#d4af37] flex items-center gap-1 font-mono">
                <Mountain className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{liveWeather.elevation}</span>
              </div>
              <span className="text-[10px] text-[#8a7f72]">Above Mean Sea Level</span>
            </div>

            <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-[#7d7164] uppercase block">Ridge Wind Speed</span>
              <div className="text-sm font-bold text-sky-400 flex items-center gap-1 font-mono">
                <Wind className="w-3.5 h-3.5" />
                <span>{liveWeather.windSpeed}</span>
              </div>
              <span className="text-[10px] text-[#8a7f72]">Gentle Mountain Breeze</span>
            </div>

            <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-[#d4af37] font-semibold uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Pilgrim Advisory
              </span>
              <p className="text-[10px] text-[#d8cfc4] leading-tight line-clamp-2">
                {liveWeather.advisory}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Multilingual Audio & Text Guide (English, Hindi, Nepali) */}
      <MultilingualAudioGuide monastery={monastery} />

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#2c241c] gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'overview', label: 'Overview & History', icon: BookOpen },
          { id: 'tours', label: '360° Virtual Tour', icon: Eye },
          { id: 'attractions', label: `Nearby Attractions (${nearbyAttractions.length})`, icon: Navigation },
          { id: 'stays', label: `Village Homestays (${homestays.length})`, icon: Home },
          { id: 'archive', label: `Sacred Archive (${archiveItems.length})`, icon: ImageIcon },
          { id: 'festivals', label: `Festivals (${festivals.length})`, icon: Calendar },
          { id: 'map', label: 'Map & Circuit Route', icon: MapPin },
          { id: 'feedback', label: 'Guestbook & Etiquette', icon: MessageSquare }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold rounded-t-xl transition border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#d4af37] text-[#d4af37] bg-white/5'
                  : 'border-transparent text-[#a89b8d] hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 sm:p-8 space-y-4 shadow-lg">
              <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#d4af37]" />
                Historical Chronicle & Sacred Seat
              </h2>
              <p className="text-sm text-[#d8cfc4] leading-relaxed whitespace-pre-line">
                {monastery.history}
              </p>
            </div>

            <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 sm:p-8 space-y-4 shadow-lg">
              <h3 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6b1426]" />
                Monastic Lineage & Spiritual Importance
              </h3>
              <p className="text-sm text-[#a89b8d] leading-relaxed">
                {monastery.description}
              </p>
            </div>
          </div>

          {/* Sidebar Info Card */}
          <div className="space-y-6">
            <div className="bg-[#161311] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-xl">
              <h3 className="font-heading font-bold text-sm text-[#d4af37] uppercase tracking-wider">
                Sanctuary Quick Facts
              </h3>

              <div className="space-y-3 text-xs text-[#d8cfc4]">
                <div>
                  <span className="text-[#7d7164] block">Monastic Sect</span>
                  <span className="font-semibold text-white">{monastery.sect} Lineage</span>
                </div>
                <div>
                  <span className="text-[#7d7164] block">Original Era / Consecration</span>
                  <span className="font-semibold text-white">{monastery.era}</span>
                </div>
                <div>
                  <span className="text-[#7d7164] block">Visiting Schedule</span>
                  <span className="font-semibold text-white">{monastery.timings}</span>
                </div>
                <div>
                  <span className="text-[#7d7164] block">District / Location</span>
                  <span className="font-semibold text-white">{monastery.address}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#241e18] space-y-2">
                <button
                  onClick={() => handleTabChange('tours')}
                  className="w-full py-2.5 px-4 bg-[#6b1426] hover:bg-[#85182f] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow transition"
                >
                  <Eye className="w-4 h-4 text-[#d4af37]" />
                  <span>Enter 360° Panoramic View</span>
                </button>
                <Link
                  to="/community-services"
                  className="w-full py-2 px-4 bg-white/5 hover:bg-white/10 text-[#d4af37] text-xs font-semibold rounded-xl flex items-center justify-center gap-2 border border-[#2c241c] transition"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Book Village Homestays</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 360° Virtual Tour */}
      {activeTab === 'tours' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#d4af37]" />
              <span>360° Virtual Tour — {monastery.name}</span>
            </h2>
            <p className="text-xs text-[#a89b8d]">
              Pan across the temple courtyards and prayer halls using Pannellum. Click hotspots for architectural annotations.
            </p>
          </div>

          <PannellumViewer
            tours={virtualTours}
            title={`${monastery.name} 360° Viewpoint`}
          />
        </div>
      )}

      {/* Tab: Nearby Attractions */}
      {activeTab === 'attractions' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">
              Nearby Attractions & Natural Landscapes
            </h2>
            <p className="text-xs text-[#a89b8d]">
              Sacred lakes, historic royal ruins, viewpoints, and botanical parks located near {monastery.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nearbyAttractions.map((att, idx) => (
              <div
                key={idx}
                className="bg-[#161311] border border-[#2a221b] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-[#6b1426] text-white text-[10px] font-bold">
                      {att.distance} away
                    </span>
                    <Navigation className="w-4 h-4 text-[#d4af37]" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-white">
                    {att.name}
                  </h3>
                  <p className="text-xs text-[#d8cfc4] leading-relaxed">
                    {att.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#241e18] text-[11px] text-[#d4af37] font-semibold">
                  Part of {monastery.name} Day Trail
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Village Stays */}
      {activeTab === 'stays' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-heading font-bold text-white">
                Community Homestays near {monastery.name}
              </h2>
              <p className="text-xs text-[#a89b8d]">
                Stay with native Bhutia & Lepcha hosts. Enjoy authentic organic local cuisine and quiet morning temple walks.
              </p>
            </div>
            <Link
              to="/community-services"
              className="text-xs text-[#d4af37] font-semibold hover:underline"
            >
              Browse All Sikkim Stays →
            </Link>
          </div>

          {homestays.length === 0 ? (
            <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-8 text-center text-xs text-[#a89b8d]">
              Browse community homestays in nearby surrounding villages on our <Link to="/community-services" className="text-[#d4af37] underline">Community Hub</Link>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {homestays.map((hs) => (
                <div
                  key={hs.id}
                  className="bg-[#151210] border border-[#2a221b] rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between"
                >
                  <div className="h-52 relative">
                    <img
                      src={hs.image}
                      alt={hs.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80";
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-3 right-3 px-3 py-1 bg-black/75 backdrop-blur-md text-[#d4af37] text-xs font-bold rounded-lg border border-white/10">
                      {hs.pricePerNight} / night
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading font-bold text-base text-white">{hs.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-[#d4af37]">
                        <Star className="w-3.5 h-3.5 fill-[#d4af37]" />
                        <span>{hs.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#a89b8d]">{hs.description}</p>
                    <div className="pt-2 border-t border-[#241e18] flex items-center justify-between">
                      <span className="text-[11px] text-[#7d7164]">Host: {hs.hostName}</span>
                      <Link
                        to="/community-services"
                        className="px-3 py-1.5 bg-[#6b1426] text-white text-xs font-semibold rounded-lg hover:bg-[#85182f]"
                      >
                        Inquire Stay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Digital Archive */}
      {activeTab === 'archive' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-heading font-bold text-white">Digital Sacred Archive</h2>
              <p className="text-xs text-[#a89b8d]">Historical photos, manuscripts, murals, sacred cham masks, and documents.</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'PHOTO', 'ARTIFACT', 'MURAL', 'MANUSCRIPT', 'DOCUMENT'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setArchiveFilter(cat)}
                  className={`text-[11px] px-3 py-1 rounded-lg transition ${
                    archiveFilter === cat
                      ? 'bg-[#d4af37] text-[#140e0e] font-bold'
                      : 'bg-white/5 text-[#a89b8d] hover:bg-white/10'
                  }`}
                >
                  {cat === 'PHOTO' ? '📷 Historical Photos' : cat}
                </button>
              ))}
            </div>
          </div>

          {filteredArchive.length === 0 ? (
            <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-12 text-center text-[#a89b8d]">
              <BookOpen className="w-8 h-8 text-[#d4af37] mx-auto mb-2 opacity-50" />
              <p className="text-xs">No records found under category: {archiveFilter}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredArchive.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#161311] border border-[#2a221b] rounded-2xl overflow-hidden shadow-lg hover:border-[#d4af37]/40 transition flex flex-col"
                >
                  <div className="h-48 overflow-hidden bg-black relative">
                    <img
                      src={item.fileUrl}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80";
                      }}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-[#6b1426] text-white">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <h4 className="font-heading font-bold text-sm text-white mb-1">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#a89b8d] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div className="pt-2 text-[10px] text-[#7d7164]">
                      Preserved in {monastery.name} Collection
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Festivals */}
      {activeTab === 'festivals' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">
              Sacred Festivals & Cham Mask Dances
            </h2>
            <p className="text-xs text-[#a89b8d]">
              Centuries-old monastic rituals, lama masked dances, and religious observances at {monastery.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {festivals.map((f) => (
              <div
                key={f.id}
                className="bg-[#161311] border border-[#2a221b] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-white">
                    {f.name}
                  </h3>
                  <p className="text-xs text-[#d8cfc4] leading-relaxed">
                    {f.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#241e18] text-[11px] text-[#d4af37] font-semibold">
                  Annual Cycle Observance
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Map & Circuit */}
      {activeTab === 'map' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">Geographic Location & Route</h2>
            <p className="text-xs text-[#a89b8d]">{monastery.address}</p>
          </div>
          <MonasteryMap
            monasteries={[monastery]}
            center={[monastery.latitude, monastery.longitude]}
            zoom={13}
            height="500px"
          />
        </div>
      )}

      {/* Tab 6: Feedback & Responsible Tourism */}
      {activeTab === 'feedback' && (
        <ResponsibleTourismAndFeedback
          monasterySlug={monastery.slug}
          monasteryName={monastery.name}
        />
      )}
    </div>
  );
}
