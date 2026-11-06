import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Compass, ExternalLink } from 'lucide-react';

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

export default function MonasteryMap({
  monasteries = [],
  center = [27.32, 88.55],
  zoom = 10,
  height = '500px'
}) {
  return (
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
  );
}
