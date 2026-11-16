import React, { useEffect, useRef, useState } from 'react';
import {
  Eye, RotateCw, Compass, AlertCircle, ChevronLeft, ChevronRight,
  Sparkles, Layers, Volume2, VolumeX, Sun, Sunset, Moon, Sunrise,
  Play, Pause, Camera, Info, Maximize, X, Check, Share2
} from 'lucide-react';
import {
  startMonasticAudio,
  stopMonasticAudio,
  setMonasticVolume,
  isMonasticAudioActive
} from '../utils/monasticAudio';

export default function PannellumViewer({ tours = [], title = "360° Virtual Tour" }) {
  const containerRef = useRef(null);
  const viewerInstanceRef = useRef(null);
  const [selectedTourIndex, setSelectedTourIndex] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Atmosphere lighting filter state: 'midday' | 'dawn' | 'twilight' | 'night'
  const [atmosphere, setAtmosphere] = useState('midday');

  // Audio state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioMode, setAudioMode] = useState('chant'); // 'chant' | 'bell' | 'wind'
  const [volume, setVolume] = useState(0.3);

  // Guided Auto-Pilgrimage Walkthrough state
  const [isGuidedTour, setIsGuidedTour] = useState(false);
  const [tourSecondsLeft, setTourSecondsLeft] = useState(14);

  // Selected Hotspot drawer/modal
  const [activeHotspot, setActiveHotspot] = useState(null);

  // Snapshot Postcard Modal
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeTour = tours && tours.length > 0 ? tours[selectedTourIndex] : null;

  // Filter map
  const atmosphereFilterStyle = {
    midday: 'none',
    dawn: 'sepia(0.22) saturate(1.25) brightness(1.05) contrast(1.02)',
    twilight: 'sepia(0.35) hue-rotate(-15deg) saturate(1.3) contrast(1.05)',
    night: 'brightness(0.82) contrast(1.22) sepia(0.28) saturate(0.92)'
  };

  useEffect(() => {
    if (!activeTour) return;

    const containerId = `pannellum-viewer-${Math.random().toString(36).substr(2, 9)}`;
    if (containerRef.current) {
      containerRef.current.id = containerId;
    }

    if (window.pannellum && containerRef.current) {
      try {
        if (viewerInstanceRef.current) {
          try {
            viewerInstanceRef.current.destroy();
          } catch (e) {
            // ignore
          }
        }

        const hotspots = (activeTour.hotspots || []).map((h, i) => ({
          pitch: h.pitch || 0,
          yaw: h.yaw || 0,
          type: h.type || 'info',
          text: h.text || `Relic Point #${i + 1}`,
          clickHandlerFunc: () => {
            setActiveHotspot(h);
          }
        }));

        viewerInstanceRef.current = window.pannellum.viewer(containerId, {
          type: 'equirectangular',
          panorama: activeTour.panoramaUrl,
          autoLoad: true,
          autoRotate: (isRotating || isGuidedTour) ? -1.8 : 0,
          compass: true,
          showZoomCtrl: true,
          showFullscreenCtrl: true,
          hotSpots: hotspots
        });
        setLoadError(false);
      } catch (err) {
        console.error("Pannellum initialization error:", err);
        setLoadError(true);
      }
    } else {
      setLoadError(true);
    }

    return () => {
      if (viewerInstanceRef.current) {
        try {
          viewerInstanceRef.current.destroy();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [selectedTourIndex, activeTour?.panoramaUrl]);

  // Guided Pilgrimage Timer
  useEffect(() => {
    if (!isGuidedTour || tours.length <= 1) {
      return;
    }

    if (viewerInstanceRef.current) {
      viewerInstanceRef.current.startAutoRotate(-1.8);
      setIsRotating(true);
    }

    setTourSecondsLeft(14);
    const interval = setInterval(() => {
      setTourSecondsLeft((prev) => {
        if (prev <= 1) {
          handleNext();
          return 14;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isGuidedTour, selectedTourIndex, tours.length]);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopMonasticAudio();
    };
  }, []);

  const toggleAutoRotate = () => {
    if (viewerInstanceRef.current) {
      if (isRotating) {
        viewerInstanceRef.current.stopAutoRotate();
        setIsRotating(false);
        setIsGuidedTour(false);
      } else {
        viewerInstanceRef.current.startAutoRotate(-2);
        setIsRotating(true);
      }
    }
  };

  const toggleGuidedTour = () => {
    if (isGuidedTour) {
      setIsGuidedTour(false);
      if (viewerInstanceRef.current && !isRotating) {
        viewerInstanceRef.current.stopAutoRotate();
      }
    } else {
      setIsGuidedTour(true);
      if (!isPlayingAudio) {
        handleToggleAudio(true);
      }
    }
  };

  const handlePrev = () => {
    if (tours.length <= 1) return;
    setSelectedTourIndex((prev) => (prev > 0 ? prev - 1 : tours.length - 1));
  };

  const handleNext = () => {
    if (tours.length <= 1) return;
    setSelectedTourIndex((prev) => (prev < tours.length - 1 ? prev + 1 : 0));
  };

  const handleToggleAudio = (forceStart = false) => {
    if (isPlayingAudio && !forceStart) {
      stopMonasticAudio();
      setIsPlayingAudio(false);
    } else {
      startMonasticAudio(audioMode, volume);
      setIsPlayingAudio(true);
    }
  };

  const handleChangeAudioMode = (newMode) => {
    setAudioMode(newMode);
    if (isPlayingAudio) {
      startMonasticAudio(newMode, volume);
    }
  };

  const handleVolumeChange = (newVol) => {
    setVolume(newVol);
    setMonasticVolume(newVol);
  };

  const handleCenterHotspot = (h) => {
    setActiveHotspot(h);
    if (viewerInstanceRef.current) {
      try {
        viewerInstanceRef.current.setPitch(h.pitch || 0);
        viewerInstanceRef.current.setYaw(h.yaw || 0);
      } catch (e) {
        // ignore
      }
    }
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen().catch(() => {});
      }
    }
  };

  if (!tours || tours.length === 0) {
    return (
      <div className="bg-[#141210] border border-[#2c241c] rounded-2xl p-8 text-center text-[#a89b8d]">
        <Eye className="w-10 h-10 text-[#d4af37] mx-auto mb-3 opacity-60" />
        <p className="text-sm">No 360° panoramic virtual tours uploaded yet for this sanctuary.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Controls Bar: Title, Atmosphere, Auto-Pilgrimage, Audio */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#161311] p-3.5 rounded-2xl border border-[#2a221b]">
        {/* Active Room Title & Badges */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4 text-[#d4af37]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-[#e6dfd5]">
                {activeTour.title || title}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 font-semibold">
                Viewpoint {selectedTourIndex + 1} of {tours.length}
              </span>
            </div>
            {activeTour.description && (
              <p className="text-[11px] text-[#a89b8d] line-clamp-1 mt-0.5 max-w-xl">
                {activeTour.description}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Atmosphere Lighting Filter Switcher */}
          <div className="flex items-center bg-black/40 rounded-xl p-1 border border-white/5">
            <button
              onClick={() => setAtmosphere('dawn')}
              title="Golden Dawn / Sunrise (6:00 AM)"
              className={`p-1.5 rounded-lg text-xs transition flex items-center gap-1 ${
                atmosphere === 'dawn'
                  ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                  : 'text-[#a89b8d] hover:text-white'
              }`}
            >
              <Sunrise className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px] font-semibold">Dawn</span>
            </button>
            <button
              onClick={() => setAtmosphere('midday')}
              title="Clear Himalayan Daylight (12:00 PM)"
              className={`p-1.5 rounded-lg text-xs transition flex items-center gap-1 ${
                atmosphere === 'midday'
                  ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                  : 'text-[#a89b8d] hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px] font-semibold">Day</span>
            </button>
            <button
              onClick={() => setAtmosphere('twilight')}
              title="Amber Twilight / Sunset (5:30 PM)"
              className={`p-1.5 rounded-lg text-xs transition flex items-center gap-1 ${
                atmosphere === 'twilight'
                  ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                  : 'text-[#a89b8d] hover:text-white'
              }`}
            >
              <Sunset className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px] font-semibold">Sunset</span>
            </button>
            <button
              onClick={() => setAtmosphere('night')}
              title="Candlelit Butter Lamp Meditation (Night)"
              className={`p-1.5 rounded-lg text-xs transition flex items-center gap-1 ${
                atmosphere === 'night'
                  ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                  : 'text-[#a89b8d] hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px] font-semibold">Night</span>
            </button>
          </div>

          {/* Guided Pilgrimage Walkthrough Mode */}
          <button
            onClick={toggleGuidedTour}
            title={isGuidedTour ? "Pause guided pilgrimage" : "Start automated guided pilgrimage walkthrough"}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl transition border shadow-sm ${
              isGuidedTour
                ? 'bg-gradient-to-r from-[#6b1426] to-[#8a1a31] text-white border-[#d4af37] shadow-md animate-pulse'
                : 'bg-white/5 text-[#d8cfc4] border-[#2c241c] hover:bg-white/10'
            }`}
          >
            {isGuidedTour ? <Pause className="w-3.5 h-3.5 text-[#d4af37]" /> : <Play className="w-3.5 h-3.5 text-[#d4af37]" />}
            <span className="font-semibold">{isGuidedTour ? `Touring (${tourSecondsLeft}s)` : 'Guided Walk'}</span>
          </button>

          {/* Ambient Monastic Soundscape Toggle */}
          <button
            onClick={() => handleToggleAudio()}
            title={isPlayingAudio ? "Mute monastic ambient audio" : "Play soothing Tibetan singing bowl & chant audio"}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl transition border shadow-sm ${
              isPlayingAudio
                ? 'bg-[#d4af37] text-[#140e0e] border-[#d4af37] font-bold shadow-md'
                : 'bg-white/5 text-[#d8cfc4] border-[#2c241c] hover:bg-white/10'
            }`}
          >
            {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5 animate-bounce" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isPlayingAudio ? 'Ambient Sound ON' : 'Audio Ambience'}</span>
          </button>

          {/* Snapshot Postcard Button */}
          <button
            onClick={() => setSnapshotModalOpen(true)}
            title="Create Sanctuary Postcard Keepsake"
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-white/5 text-[#d8cfc4] border border-[#2c241c] hover:bg-white/10 hover:border-[#d4af37]/40"
          >
            <Camera className="w-3.5 h-3.5 text-[#d4af37]" />
            <span className="hidden sm:inline">Postcard</span>
          </button>

          {/* Auto Rotate Toggle */}
          <button
            onClick={toggleAutoRotate}
            title={isRotating ? "Stop auto-rotation" : "Start continuous 360° auto-rotation"}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xl transition border ${
              isRotating && !isGuidedTour
                ? 'bg-[#d4af37]/20 text-[#d4af37] border-[#d4af37]'
                : 'bg-white/5 text-[#d8cfc4] border-[#2c241c] hover:bg-white/10'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={handleFullscreen}
            title="Fullscreen VR Mode"
            className="p-1.5 rounded-xl bg-white/5 text-[#d8cfc4] border border-[#2c241c] hover:bg-white/10 hover:text-white"
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded Audio Options Drawer (when audio is active) */}
      {isPlayingAudio && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#120f0d] px-4 py-2.5 rounded-xl border border-[#d4af37]/30 text-xs">
          <div className="flex items-center gap-2">
            <Volume2 className="w-3.5 h-3.5 text-[#d4af37] animate-pulse" />
            <span className="text-[#e6dfd5] font-semibold text-[11px]">Harmonic Ambience:</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleChangeAudioMode('chant')}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                  audioMode === 'chant' ? 'bg-[#d4af37] text-black' : 'bg-white/5 text-[#a89b8d] hover:text-white'
                }`}
              >
                🧘 108Hz Drone Chants
              </button>
              <button
                onClick={() => handleChangeAudioMode('bell')}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                  audioMode === 'bell' ? 'bg-[#d4af37] text-black' : 'bg-white/5 text-[#a89b8d] hover:text-white'
                }`}
              >
                🔔 Singing Bowls
              </button>
              <button
                onClick={() => handleChangeAudioMode('wind')}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                  audioMode === 'wind' ? 'bg-[#d4af37] text-black' : 'bg-white/5 text-[#a89b8d] hover:text-white'
                }`}
              >
                🌬️ Mountain Wind
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#a89b8d]">Volume:</span>
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-20 accent-[#d4af37] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* 360° Canvas Container with Atmosphere Filter */}
      <div className="relative w-full h-[520px] sm:h-[620px] rounded-2xl overflow-hidden bg-black border border-[#2c241c] shadow-2xl group">
        <div
          ref={containerRef}
          className="w-full h-full transition duration-700"
          style={{ filter: atmosphereFilterStyle[atmosphere] }}
        />

        {/* Floating Left Prev Button */}
        {tours.length > 1 && (
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/70 hover:bg-[#6b1426] text-white border border-white/20 hover:border-[#d4af37] flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
            title="Previous 360 Viewpoint"
          >
            <ChevronLeft className="w-5 h-5 text-[#d4af37]" />
          </button>
        )}

        {/* Floating Right Next Button */}
        {tours.length > 1 && (
          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/70 hover:bg-[#6b1426] text-white border border-white/20 hover:border-[#d4af37] flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
            title="Next 360 Viewpoint"
          >
            <ChevronRight className="w-5 h-5 text-[#d4af37]" />
          </button>
        )}

        {/* Fallback overlay if script hasn't loaded */}
        {loadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141210]/95 p-6 text-center">
            <AlertCircle className="w-8 h-8 text-[#d4af37] mb-2" />
            <h4 className="font-heading text-white text-base">360° Interactive Panorama</h4>
            <p className="text-xs text-[#a89b8d] mt-1 max-w-md">
              Interactive panoramic view configured for: {activeTour.panoramaUrl}
            </p>
            <a
              href={activeTour.panoramaUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 px-4 py-1.5 text-xs bg-[#6b1426] text-white rounded-lg hover:bg-[#85182f]"
            >
              Open Panorama in Full Tab
            </a>
          </div>
        )}

        {/* Top Floating Badge: Room Name & Atmosphere */}
        <div className="absolute top-3 left-3 pointer-events-none bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-xs text-[#e6dfd5] flex items-center gap-2 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
          <span className="font-semibold text-white">{activeTour.roomName || activeTour.title || `Scene ${selectedTourIndex + 1}`}</span>
          <span className="text-[10px] text-[#a89b8d] hidden sm:inline">• Drag 360° to look around</span>
        </div>

        {/* Top Right Atmosphere Badge */}
        <div className="absolute top-3 right-3 pointer-events-none bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[10px] text-[#d4af37] font-mono capitalize">
          Mode: {atmosphere}
        </div>

        {/* Bottom Floating Guided Tour Subtitle / Progress */}
        {isGuidedTour && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-lg w-[90%] bg-black/85 backdrop-blur-md p-3 rounded-2xl border border-[#d4af37]/60 shadow-2xl text-center space-y-1.5 animate-fadeIn">
            <div className="flex items-center justify-between text-[11px] text-[#d4af37] font-semibold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Guided Pilgrimage Walkthrough</span>
              </span>
              <span>Next Scene in {tourSecondsLeft}s</span>
            </div>
            <p className="text-xs text-white line-clamp-2">
              {activeTour.description || `Entering ${activeTour.roomName} — take a quiet moment to observe the sacred architecture.`}
            </p>
            {/* Visual countdown progress line */}
            <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
              <div
                className="bg-[#d4af37] h-full transition-all duration-1000 ease-linear"
                style={{ width: `${(tourSecondsLeft / 14) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom Left Hotspot Active Count Indicator */}
        <div className="absolute bottom-3 left-3 pointer-events-none bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[11px] text-[#e6dfd5] flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>{(activeTour.hotspots || []).length} Interactive Relic Hotspots</span>
        </div>
      </div>

      {/* Interactive Relic Hotspot Clicker Pills */}
      {(activeTour.hotspots || []).length > 0 && (
        <div className="bg-[#14110f] border border-[#2a221b] rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#d8cfc4]">
            <span className="font-semibold flex items-center gap-1.5 text-[#d4af37]">
              <Info className="w-3.5 h-3.5" />
              <span>Interactive Hotspot Points in this Viewport:</span>
            </span>
            <span className="text-[10px] text-[#a89b8d]">Click any hotspot below to orient the camera directly toward it</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeTour.hotspots.map((h, i) => (
              <button
                key={i}
                onClick={() => handleCenterHotspot(h)}
                className={`text-xs px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 ${
                  activeHotspot === h
                    ? 'bg-[#6b1426] text-white border-[#d4af37] ring-1 ring-[#d4af37]'
                    : 'bg-white/5 text-[#d8cfc4] border-[#2c241c] hover:bg-white/10 hover:border-[#d4af37]/40'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-ping" />
                <span className="font-medium">{h.text || `Hotspot Point ${i + 1}`}</span>
              </button>
            ))}
          </div>
          {activeHotspot && (
            <div className="mt-2 p-2.5 rounded-lg bg-black/40 border border-[#d4af37]/30 text-xs text-[#d8cfc4] flex items-start justify-between gap-2">
              <div>
                <span className="font-bold text-[#d4af37]">Focusing on:</span> {activeHotspot.text}
                <span className="block text-[10px] text-[#a89b8d] mt-0.5">
                  Pitch: {activeHotspot.pitch}° | Yaw: {activeHotspot.yaw}° • Camera centered.
                </span>
              </div>
              <button
                onClick={() => setActiveHotspot(null)}
                className="text-[#a89b8d] hover:text-white p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Visual Thumbnail Strip / Multi-Scene Gallery */}
      {tours.length > 1 && (
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs text-[#d8cfc4]">
            <span className="font-semibold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#d4af37]" />
              <span>Available 360° Panoramic Viewpoints ({tours.length} Scenes)</span>
            </span>
            <span className="text-[11px] text-[#a89b8d]">Click any viewpoint below to switch camera angle</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {tours.map((tour, idx) => (
              <div
                key={tour.id || idx}
                onClick={() => setSelectedTourIndex(idx)}
                className={`group cursor-pointer rounded-xl overflow-hidden border p-2 transition-all relative ${
                  selectedTourIndex === idx
                    ? 'bg-[#1e1716] border-[#d4af37] ring-1 ring-[#d4af37] shadow-lg shadow-[#d4af37]/10'
                    : 'bg-[#14110f] border-[#2a221b] hover:border-[#d4af37]/50 hover:bg-[#1a1513]'
                }`}
              >
                <div className="relative aspect-video rounded-lg overflow-hidden mb-2 bg-neutral-900">
                  <img
                    src={tour.thumbnailUrl || tour.panoramaUrl}
                    alt={tour.title || `View ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80";
                    }}
                    className={`w-full h-full object-cover transition duration-300 group-hover:scale-105 ${
                      selectedTourIndex === idx ? 'brightness-110' : 'opacity-80 group-hover:opacity-100'
                    }`}
                  />
                  <div className="absolute top-1.5 left-1.5 bg-black/70 backdrop-blur-sm text-[10px] px-1.5 py-0.5 rounded font-bold text-[#d4af37] border border-white/10">
                    360° #{idx + 1}
                  </div>
                  {selectedTourIndex === idx && (
                    <div className="absolute inset-0 bg-[#d4af37]/15 border-2 border-[#d4af37] rounded-lg pointer-events-none" />
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className={`text-xs font-semibold truncate ${
                    selectedTourIndex === idx ? 'text-[#d4af37]' : 'text-white group-hover:text-[#d4af37]'
                  }`}>
                    {tour.roomName || tour.title || `Viewpoint ${idx + 1}`}
                  </h4>
                  <p className="text-[10px] text-[#a89b8d] line-clamp-1">
                    {tour.description || `${(tour.hotspots || []).length} interactive hotspots`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Snapshot Postcard Keepsake Modal */}
      {snapshotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative max-w-lg w-full bg-[#181311] border-2 border-[#d4af37] rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setSnapshotModalOpen(false)}
              className="absolute top-4 right-4 text-[#a89b8d] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono text-[#d4af37] uppercase tracking-widest">
                Monastery360 • Official Virtual Keepsake
              </span>
              <h3 className="text-xl font-heading font-bold text-white">
                Sacred Sanctuary Postcard
              </h3>
            </div>

            {/* Postcard Frame */}
            <div className="border border-[#d4af37]/40 rounded-2xl overflow-hidden bg-black p-3 space-y-3 relative shadow-inner">
              <div className="relative aspect-video rounded-xl overflow-hidden">
                <img
                  src={activeTour.thumbnailUrl || activeTour.panoramaUrl}
                  alt={activeTour.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80";
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#6b1426] text-[#d4af37] font-mono border border-white/10">
                    Sikkim Heritage Archive
                  </span>
                  <h4 className="text-base font-bold mt-1 text-white">{activeTour.roomName || activeTour.title}</h4>
                  <p className="text-[11px] text-[#d8cfc4]">{title}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#a89b8d] pt-1 px-1 border-t border-white/10 font-mono">
                <span>Date: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                <span className="text-[#d4af37]">Verified Equirectangular 360°</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="btn-glass px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#d4af37]" />}
                <span>{copiedLink ? 'Link Copied!' : 'Share Tour Link'}</span>
              </button>
              <button
                onClick={() => setSnapshotModalOpen(false)}
                className="btn-primary px-5 py-2 rounded-xl text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
