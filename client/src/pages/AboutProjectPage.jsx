import React from 'react';
import { 
  Award, BookOpen, Compass, Layers, ShieldCheck, Heart, Users, 
  Cpu, Database, Sparkles, Globe, Eye, MapPin, CheckCircle2, ArrowRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutProjectPage() {
  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      {/* Title Hero */}
      <section className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6b1426] text-[#d4af37] text-xs font-bold uppercase tracking-widest border border-[#d4af37]/30">
          <Award className="w-4 h-4 text-[#d4af37]" />
          <span>Major Capstone Project • Digital Humanities</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-heading font-bold text-white tracking-wide leading-tight">
          Digitize and Showcase Monasteries of Sikkim for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#d4af37]">
            Tourism and Cultural Preservation
          </span>
        </h1>
        <p className="max-w-2xl mx-auto text-xs sm:text-sm text-[#d8cfc4] leading-relaxed">
          Monastery360 is an integrated digital platform engineered to preserve Sikkim’s living monastic treasures, empower mountain communities, and offer immersive heritage experiences worldwide.
        </p>
      </section>

      {/* Problem Statement & Solution Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#14110f] border border-red-900/40 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xl">
          <div className="text-red-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            The Problem Statement
          </div>
          <h3 className="font-heading font-bold text-lg text-white">Vulnerable Heritage & Community Exclusion</h3>
          <p className="text-xs text-[#a89b8d] leading-relaxed">
            Sikkim’s centuries-old monasteries house irreplaceable thangkas, wooden celestial palaces (Sangtok Palri), and xylograph manuscripts susceptible to seismic hazards, moisture degradation, and loss of oral traditions. Furthermore, conventional tourism often concentrates economic benefits in urban Gangtok, bypassing village families and indigenous guides.
          </p>
        </div>

        <div className="bg-[#14110f] border border-emerald-900/40 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xl">
          <div className="text-emerald-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            The Monastery360 Solution
          </div>
          <h3 className="font-heading font-bold text-lg text-white">Holistic 360° Digital Ecosystem</h3>
          <p className="text-xs text-[#a89b8d] leading-relaxed">
            A tripartite digital platform combining immersive equirectangular 360° virtual tours (Pannellum), high-resolution historical digital archives, interactive geospatial GIS mapping, and direct integration with monastery village homestays, local guides, and fair-trade monastic craft guilds.
          </p>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="space-y-6">
        <div className="text-center space-y-1">
          <span className="text-xs text-[#d4af37] uppercase font-bold tracking-widest">Four Strategic Pillars</span>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">How Monastery360 Creates Impact</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#161210] border border-[#2a221b] p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
              <Eye className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-base text-white">1. Immersive 360° Virtual Preservation</h4>
            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Equirectangular panoramic capture of outer courtyards and inner sanctums allowing pilgrims, researchers, and global tourists to experience sacred spaces remotely with architectural annotations.
            </p>
          </div>

          <div className="bg-[#161210] border border-[#2a221b] p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-base text-white">2. Open Digital Sacred Archive</h4>
            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Cataloging manuscripts, murals, artifacts, historical glass-plate photos (from 1890s British expeditions to royal archives), safeguarding cultural memory against physical deterioration.
            </p>
          </div>

          <div className="bg-[#161210] border border-[#2a221b] p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
              <MapPin className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-base text-white">3. GIS Mapping & Pilgrimage Circuits</h4>
            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Geospatial routing displaying Sikkim’s sacred West Circuit (Yuksom-Pemayangtse-Tashiding) and East Corridor with distance, driving estimates, and elevation context.
            </p>
          </div>

          <div className="bg-[#161210] border border-[#2a221b] p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-base text-white">4. Local Community Empowerment</h4>
            <p className="text-xs text-[#a89b8d] leading-relaxed">
              Direct connection to village homestays, native certified guides, and women's weaving cooperatives, redirecting tourism revenue straight into Himalayan rural families.
            </p>
          </div>
        </div>
      </section>

      {/* System Architecture */}
      <section className="bg-[#14110f] border border-[#2a221b] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs text-[#d4af37] uppercase font-bold tracking-wider">System Architecture</span>
          <h3 className="text-xl font-heading font-bold text-white">Production-Ready Full-Stack Stack</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <div className="font-bold text-[#d4af37] flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              Frontend Client
            </div>
            <p className="text-[#a89b8d]">
              React 18 + Vite + Tailwind CSS + Zustand state management + React Router + Leaflet GIS + Pannellum 360 viewer.
            </p>
          </div>

          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <div className="font-bold text-[#d4af37] flex items-center gap-1.5">
              <Database className="w-4 h-4" />
              Backend API & DB
            </div>
            <p className="text-[#a89b8d]">
              Node.js 18 + Express REST API + Prisma ORM + PostgreSQL + JWT authentication + bcrypt hashing + resilient in-memory fallback.
            </p>
          </div>

          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <div className="font-bold text-[#d4af37] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              AI & Live Search
            </div>
            <p className="text-[#a89b8d]">
              FastAPI RAG service + LangChain + FAISS + Google Gemini API + Live Wikipedia & DuckDuckGo internet search integration.
            </p>
          </div>
        </div>
      </section>

      {/* Free Open APIs & Public Datasets Commitment */}
      <section className="bg-[#14110f] border border-[#2a221b] rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs text-[#d4af37] uppercase font-bold tracking-wider">Open Science & Digital Humanities</span>
            <h3 className="text-xl font-heading font-bold text-white">100% Free APIs & Public Datasets</h3>
            <p className="text-xs text-[#a89b8d] max-w-xl">
              Monastery360 is built entirely on open protocols, public-domain media archives, open meteorological stations, and government open data (OGD).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/openapi/export-dataset"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#6b1426] hover:bg-[#85182f] border border-[#d4af37]/40 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Download JSON</span>
            </a>
            <a
              href="/api/openapi/export-csv"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#1a2332] hover:bg-[#223047] border border-[#64b5f6]/40 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-[#64b5f6]" />
              <span>Download CSV</span>
            </a>
            <Link
              to="/archive"
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Open Data Hub</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#a89b8d]">
          <div className="p-3 bg-black/30 rounded-xl border border-white/5">
            <strong className="text-white block mb-0.5">Open-Meteo</strong>
            Real-time elevation & weather without rate limits or keys.
          </div>
          <div className="p-3 bg-black/30 rounded-xl border border-white/5">
            <strong className="text-white block mb-0.5">Wikimedia Commons</strong>
            Live public-domain cultural photography & CC-BY media.
          </div>
          <div className="p-3 bg-black/30 rounded-xl border border-white/5">
            <strong className="text-white block mb-0.5">OpenStreetMap</strong>
            Open GIS road network & hiking trail topography.
          </div>
          <div className="p-3 bg-black/30 rounded-xl border border-white/5">
            <strong className="text-white block mb-0.5">ASI & UNESCO OGD</strong>
            National Monuments of India & Mixed Heritage records.
          </div>
        </div>
      </section>

      {/* Sustainable Development Goals Alignment */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1c1214] via-[#24171a] to-[#1a1411] border border-[#d4af37]/30 p-6 sm:p-8 space-y-4 shadow-xl">
        <h3 className="font-heading font-bold text-lg text-white">United Nations Sustainable Development Goals (SDGs)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#d8cfc4]">
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <strong className="text-white block mb-1">SDG 8: Decent Work & Economic Growth</strong>
            Empowering indigenous guides, women weavers, and rural homestay entrepreneurs.
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <strong className="text-white block mb-1">SDG 11: Sustainable Cities & Communities</strong>
            Safeguarding cultural and natural heritage (Target 11.4) through state-of-the-art digitization.
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-white/5">
            <strong className="text-white block mb-1">SDG 12: Responsible Consumption</strong>
            Promoting zero-waste tourism, mindful dress codes, and non-intrusive sacred pilgrimage norms.
          </div>
        </div>
      </section>

      {/* Call to action */}
      <div className="text-center pt-2 pb-6">
        <Link
          to="/monasteries"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-[#6b1426] via-[#85182f] to-[#d4af37] text-white font-bold text-xs rounded-xl shadow-xl hover:brightness-110 transition"
        >
          <span>Explore All Digitized Monasteries</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
