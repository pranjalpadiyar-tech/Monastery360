import React, { useEffect, useRef, useState } from 'react';
import { Eye, RotateCw, Maximize2, Compass, AlertCircle, ChevronLeft, ChevronRight, Sparkles, Layers } from 'lucide-react';

export default function PannellumViewer({ tours = [], title = "360° Virtual Tour" }) {
  const containerRef = useRef(null);
  const viewerInstanceRef = useRef(null);
  const [selectedTourIndex, setSelectedTourIndex] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const activeTour = tours && tours.length > 0 ? tours[selectedTourIndex] : null;

  useEffect(() => {
    if (!activeTour) return;

    const containerId = `pannellum-viewer-${Math.random().toString(36).substr(2, 9)}`;
    if (containerRef.current) {
      containerRef.current.id = containerId;
    }

    // Check if pannellum is available on window
    if (window.pannellum && containerRef.current) {
      try {
        if (viewerInstanceRef.current) {
          try {
            viewerInstanceRef.current.destroy();
          } catch (e) {
            // ignore
          }
        }

        const hotspots = (activeTour.hotspots || []).map(h => ({
          pitch: h.pitch || 0,
          yaw: h.yaw || 0,
          type: h.type || 'info',
          text: h.text || 'Hotspot Point'
        }));

        viewerInstanceRef.current = window.pannellum.viewer(containerId, {
          type: 'equirectangular',
          panorama: activeTour.panoramaUrl,
          autoLoad: true,
          autoRotate: isRotating ? -2 : 0,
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
  }, [selectedTourIndex, activeTour?.panoramaUrl, isRotating]);

  const toggleAutoRotate = () => {
    if (viewerInstanceRef.current) {
      if (isRotating) {
        viewerInstanceRef.current.stopAutoRotate();
        setIsRotating(false);
      } else {
        viewerInstanceRef.current.startAutoRotate(-2);
        setIsRotating(true);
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
      {/* Controls & Room Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#161311] p-3.5 rounded-2xl border border-[#2a221b]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center">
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

        <div className="flex items-center gap-2">
          {/* Quick Scene Pill Buttons */}
          {tours.length > 1 && (
            <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto max-w-md">
              {tours.map((tour, idx) => (
                <button
                  key={tour.id || idx}
                  onClick={() => setSelectedTourIndex(idx)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition shrink-0 flex items-center gap-1.5 ${
                    selectedTourIndex === idx
                      ? 'bg-gradient-to-r from-[#6b1426] to-[#8a1a31] text-white border border-[#d4af37]/60 shadow-md'
                      : 'bg-white/5 text-[#d8cfc4] hover:bg-white/10 border border-white/5'
                  }`}
                >
                  <span>{tour.roomName || tour.title || `View ${idx + 1}`}</span>
                </button>
              ))}
            </div>
          )}

          <button
            onClick={toggleAutoRotate}
            title={isRotating ? "Stop auto-rotation" : "Start auto-rotation"}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl transition border shadow-sm ${
              isRotating
                ? 'bg-[#d4af37] text-[#140e0e] border-[#d4af37] font-semibold'
                : 'bg-white/5 text-[#d8cfc4] border-[#2c241c] hover:bg-white/10'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
            <span>{isRotating ? 'Rotating' : 'Auto-Rotate'}</span>
          </button>
        </div>
      </div>

      {/* Viewer Box with Next / Prev Navigation Overlay */}
      <div className="relative w-full h-[500px] sm:h-[600px] rounded-2xl overflow-hidden bg-black border border-[#2c241c] shadow-2xl group">
        <div ref={containerRef} className="w-full h-full" />

        {/* Floating Prev Button */}
        {tours.length > 1 && (
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-[#6b1426] text-white border border-white/20 hover:border-[#d4af37] flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
            title="Previous 360 Viewpoint"
          >
            <ChevronLeft className="w-5 h-5 text-[#d4af37]" />
          </button>
        )}

        {/* Floating Next Button */}
        {tours.length > 1 && (
          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-[#6b1426] text-white border border-white/20 hover:border-[#d4af37] flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95"
            title="Next 360 Viewpoint"
          >
            <ChevronRight className="w-5 h-5 text-[#d4af37]" />
          </button>
        )}

        {/* Fallback overlay if script hasn't loaded or image fails */}
        {loadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141210]/90 p-6 text-center">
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

        {/* Top Floating Room Title Badge */}
        <div className="absolute top-3 left-3 pointer-events-none bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-xs text-[#e6dfd5] flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
          <span className="font-semibold text-white">{activeTour.roomName || activeTour.title || `Scene ${selectedTourIndex + 1}`}</span>
          <span className="text-[10px] text-[#a89b8d]">• Drag 360° to look around</span>
        </div>

        {/* Bottom Hint banner with Hotspots count */}
        <div className="absolute bottom-3 left-3 pointer-events-none bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[11px] text-[#e6dfd5] flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>{(activeTour.hotspots || []).length} Interactive Hotspots Active</span>
        </div>
      </div>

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
    </div>
  );
}
