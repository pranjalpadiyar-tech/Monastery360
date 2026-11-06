import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#090808] border-t border-[#241e18] mt-20 text-[#a89b8d] text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center">
                <Compass className="w-4 h-4 text-[#d4af37]" />
              </div>
              <span className="font-heading font-bold text-white tracking-wider text-base">
                MONASTERY<span className="text-[#d4af37]">360</span>
              </span>
            </div>
            <p className="text-xs text-[#a89b8d] max-w-md leading-relaxed">
              Monastery360 is an immersive digital heritage preservation initiative dedicated to Sikkim's sacred Buddhist monasteries. Preserving centuries of wisdom, sacred Cham mask dances, rare manuscripts, and intricate architecture.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-white text-xs tracking-wider uppercase mb-3 text-[#d4af37]">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/monasteries" className="hover:text-white transition">All Monasteries</Link></li>
              <li><Link to="/virtual-tours" className="hover:text-white transition">360° Virtual Tours</Link></li>
              <li><Link to="/map" className="hover:text-white transition">Interactive Map</Link></li>
              <li><Link to="/archive" className="hover:text-white transition">Digital Sacred Archive</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-white text-xs tracking-wider uppercase mb-3 text-[#d4af37]">Open Data & APIs</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-[#d8cfc4]">OpenStreetMap GIS & Elevation</span></li>
              <li><span className="text-[#d8cfc4]">Open-Meteo Mountain Climate</span></li>
              <li><span className="text-[#d8cfc4]">Wikimedia Commons Public Media</span></li>
              <li><span className="text-[#d8cfc4]">ASI National Monuments & UNESCO</span></li>
              <li className="pt-1 flex flex-col gap-1.5">
                <a
                  href="/api/openapi/export-dataset"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#d4af37] hover:underline flex items-center gap-1 font-semibold"
                >
                  <span>📥 Download JSON Open Dataset</span>
                </a>
                <a
                  href="/api/openapi/export-csv"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#64b5f6] hover:underline flex items-center gap-1 font-semibold"
                >
                  <span>📊 Download CSV (Data Science/GIS)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1c1815] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7d7164]">
          <p>© {new Date().getFullYear()} Monastery360 Heritage Platform • Creative Commons CC BY 4.0 Open Data.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0 text-[#d4af37]">
            Powered by Open APIs & Free Himalayan Cultural Datasets
          </p>
        </div>
      </div>
    </footer>
  );
}
