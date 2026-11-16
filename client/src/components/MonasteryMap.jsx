import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Compass, ExternalLink, Navigation, Route } from 'lucide-react';

// Custom monastery pin icon
const monasteryIcon = L.divIcon({
  className: 'custom-monastery-marker',
  html: `<div style="
    background: linear-gradient(135deg, #6b1426, #d4af37);
    width: 32px;
    height: 32px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 2px solid #ffffff;
    box-shadow: 0 4px 10px rgba(0,0,0,0.6);
    display: flex;
    align-items: center;
    justify-content: center;
  ">
    <div style="
      width: 12px;
      height: 12px;
      background: #140e0e;
      border-radius: 50%;
      transform: rotate(45deg);
    "></div>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

// Curated Sikkim Pilgrimage Routes coordinates
const PILGRIMAGE_ROUTES = [
  {
    id: 'west-circuit',
    name: 'West Sikkim Sacred Circuit',
    color: '#d4af37',
    description: 'Dubdi (Yuksom) ➔ Pemayangtse (Pelling) ➔ Tashiding Holy Hill',
    distance: '48 km scenic mountain drive',
    time: 'Approx 2.5 - 3 hours',
    coords: [
      [27.3695, 88.2238], // Dubdi
      [27.3006, 88.2406], // Pemayangtse
      [27.3167, 88.2981], // Tashiding
    ]
  },
  {
    id: 'east-corridor',
    name: 'East Sikkim Royal Monastic Corridor',
    color: '#6b1426',
    description: 'Rumtek Dharma Chakra Centre ➔ Enchey Hermitage (Gangtok)',
    distance: '24 km via Ranipool & Gangtok ridge',
    time: 'Approx 1 hour',
    coords: [
      [27.3156, 88.6314], // Rumtek
      [27.3389, 88.6139], // Enchey
    ]
  }
];

export default function MonasteryMap({
  monasteries = [],
  center = [27.33, 88.45],
  zoom = 10,
  height = '500px'
}) {
  const [activeRoute, setActiveRoute] = useState(null);

  return (
    <div className="space-y-3">
      {/* Route Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161311] p-3 rounded-xl border border-[#2a221b]">
        <div className="flex items-center gap-2 text-xs font-bold text-white">
          <Route className="w-4 h-4 text-[#d4af37]" />
          <span>Himalayan Pilgrimage Routes:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveRoute(null)}
            className={`text-xs px-3 py-1 rounded-lg transition ${
              activeRoute === null
                ? 'bg-[#6b1426] text-white font-semibold'
                : 'bg-white/5 text-[#a89b8d] hover:bg-white/10 hover:text-white'
            }`}
          >
            Show All Markers
          </button>
          {PILGRIMAGE_ROUTES.map((route) => (
            <button
              key={route.id}
              onClick={() => setActiveRoute(route)}
              className={`text-xs px-3 py-1 rounded-lg transition flex items-center gap-1.5 ${
                activeRoute?.id === route.id
                  ? 'bg-[#d4af37] text-[#140e0e] font-bold shadow-md'
                  : 'bg-white/5 text-[#a89b8d] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: route.color }} />
              <span>{route.name}</span>
            </button>
          ))}
        </div>
      </div>

      {activeRoute && (
        <div className="bg-[#1e1715] border border-[#d4af37]/30 p-3 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3 text-[#d8cfc4]">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[#d4af37]" />
            <span className="font-semibold text-white">{activeRoute.description}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[#a89b8d]">
            <span>📏 {activeRoute.distance}</span>
            <span>⏱️ {activeRoute.time}</span>
          </div>
        </div>
      )}

      {/* Map Box */}
      <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-[#2c241c] shadow-2xl relative">
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render Route Polyline if active */}
          {activeRoute && (
            <Polyline
              positions={activeRoute.coords}
              pathOptions={{
                color: activeRoute.color,
                weight: 5,
                opacity: 0.85,
                dashArray: '8, 8'
              }}
            />
          )}

          {monasteries.map((m) => {
            if (!m.latitude || !m.longitude) return null;
            return (
              <Marker
                key={m.id || m.slug}
                position={[m.latitude, m.longitude]}
                icon={monasteryIcon}
              >
                <Popup className="custom-leaflet-popup">
                  <div className="p-1 min-w-[220px]">
                    {m.images && m.images[0] && (
                      <img
                        src={m.images[0]}
                        alt={m.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80";
                        }}
                        className="w-full h-24 object-cover rounded-md mb-2"
                      />
                    )}
                    <h4 className="font-heading font-bold text-sm text-[#1c1917] mb-0.5">
                      {m.name}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-[#57534e] mb-1">
                      <span className="font-medium text-[#6b1426] bg-[#6b1426]/10 px-1.5 py-0.5 rounded">
                        {m.sect} Sect
                      </span>
                      <span>{m.era}</span>
                    </div>
                    <p className="text-[11px] text-[#44403c] line-clamp-2 mb-2">
                      {m.address}
                    </p>
                    <Link
                      to={`/monasteries/${m.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6b1426] hover:text-[#d4af37] transition"
                    >
                      <span>Explore Virtual Sanctuary</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
