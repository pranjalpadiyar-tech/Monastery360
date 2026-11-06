import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Compass, Eye, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import MonasteryMap from '../components/MonasteryMap';

export default function InteractiveMapPage() {
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMonasteries()
      .then((data) => {
        setMonasteries(data.monasteries || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-widest">
          <MapPin className="w-3.5 h-3.5" />
          <span>Geospatial Heritage</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white">
          Interactive Map of Sikkim Monasteries
        </h1>
        <p className="text-xs sm:text-sm text-[#a89b8d] max-w-2xl">
          Explore the spatial distribution of Sikkim's holy seats across the mountains of East and West Sikkim. Click on any monastery marker to inspect coordinates, founding era, and enter virtual sanctuaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left List of Monasteries */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#d4af37]">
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
            height="620px"
          />
        </div>
      </div>
    </div>
  );
}
