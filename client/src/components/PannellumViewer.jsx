import React, { useEffect, useRef, useState } from 'react';
import { Eye, RotateCw, Maximize2, Compass, AlertCircle } from 'lucide-react';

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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#161311] p-3 rounded-xl border border-[#2a221b]">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#d4af37]" />
          <span className="text-xs uppercase font-bold tracking-wider text-[#e6dfd5]">
            {title}
          </span>
          {tours.length > 1 && (
            <span className="text-xs text-[#a89b8d] font-normal">
              ({selectedTourIndex + 1} of {tours.length} viewpoints)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {tours.length > 1 && (
            <div className="flex items-center gap-1">
              {tours.map((tour, idx) => (
                <button
                  key={tour.id || idx}
                  onClick={() => setSelectedTourIndex(idx)}
                  className={`text-xs px-2.5 py-1 rounded-md transition ${
                    selectedTourIndex === idx
                      ? 'bg-[#6b1426] text-white border border-[#d4af37]/40 shadow-sm'
                      : 'bg-white/5 text-[#d8cfc4] hover:bg-white/10'
                  }`}
                >
                  View {idx + 1}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={toggleAutoRotate}
            title={isRotating ? "Stop auto-rotation" : "Start auto-rotation"}
            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-md transition border ${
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

      {/* Viewer Box */}
      <div className="relative w-full h-[480px] sm:h-[560px] rounded-2xl overflow-hidden bg-black border border-[#2c241c] shadow-2xl">
        <div ref={containerRef} className="w-full h-full" />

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

        {/* Hint banner */}
        <div className="absolute bottom-3 left-3 pointer-events-none bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[11px] text-[#e6dfd5] flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>Click & drag to look around 360° • Click hotspots for details</span>
        </div>
      </div>
    </div>
  );
}
