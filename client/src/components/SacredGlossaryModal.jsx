import React, { useState, useEffect } from 'react';
import { BookOpen, X, Volume2, Globe, Sparkles, Search } from 'lucide-react';
import { api } from '../services/api';

export default function SacredGlossaryModal({ isOpen, onClose }) {
  const [terms, setTerms] = useState([]);
  const [filter, setFilter] = useState('');
  const [activeLang, setActiveLang] = useState('all'); // all, hindi, nepali, english

  useEffect(() => {
    if (isOpen && terms.length === 0) {
      api.getGlossary().then((data) => {
        setTerms(data.terms || []);
      }).catch(console.warn);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredTerms = terms.filter((t) => {
    const f = filter.toLowerCase();
    return (
      t.term.toLowerCase().includes(f) ||
      t.category.toLowerCase().includes(f) ||
      t.english.toLowerCase().includes(f) ||
      t.hindi.toLowerCase().includes(f) ||
      t.nepali.toLowerCase().includes(f)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#12100f] border border-[#d4af37]/40 rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#2c241c] flex items-center justify-between bg-gradient-to-r from-[#1c1416] via-[#24171a] to-[#26181b]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <span>Sacred Monastic Lexicon</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30">
                  Multilingual Dataset
                </span>
              </h3>
              <p className="text-xs text-[#a89b8d]">
                Open cultural dictionary of sacred Buddhist and Sikkimese heritage in English, हिन्दी, and नेपाली.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#a89b8d] hover:text-white rounded-xl transition hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="p-4 border-b border-white/5 bg-black/30 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#a89b8d]" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter terms (e.g., Cham, Bhumchu)..."
              className="w-full pl-9 pr-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-[#786c60] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#a89b8d] text-[11px] mr-1">Display:</span>
            {['all', 'english', 'hindi', 'nepali'].map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`px-2.5 py-1 rounded-lg capitalize text-[11px] font-semibold transition ${
                  activeLang === lang
                    ? 'bg-[#d4af37] text-black'
                    : 'bg-white/5 text-[#d8cfc4] hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* List of Terms */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredTerms.map((t, idx) => (
            <div
              key={idx}
              className="bg-[#181412] border border-white/5 hover:border-[#d4af37]/30 p-4 rounded-2xl space-y-3 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-heading font-bold text-base text-white">
                    {t.term}
                  </h4>
                  <span className="text-[11px] text-[#d4af37] font-mono bg-black/40 px-2 py-0.5 rounded">
                    /{t.phonetic}/
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#6b1426]/40 text-[#f59e0b] border border-[#6b1426]">
                  {t.category}
                </span>
              </div>

              {/* Languages */}
              <div className="space-y-2 text-xs leading-relaxed">
                {(activeLang === 'all' || activeLang === 'english') && (
                  <div className="flex gap-2">
                    <span className="text-[10px] uppercase font-bold text-[#a89b8d] w-14 shrink-0 pt-0.5">English</span>
                    <p className="text-[#f4efe6]">{t.english}</p>
                  </div>
                )}
                {(activeLang === 'all' || activeLang === 'hindi') && (
                  <div className="flex gap-2">
                    <span className="text-[10px] uppercase font-bold text-[#f59e0b] w-14 shrink-0 pt-0.5">हिन्दी</span>
                    <p className="text-[#f4efe6]">{t.hindi}</p>
                  </div>
                )}
                {(activeLang === 'all' || activeLang === 'nepali') && (
                  <div className="flex gap-2">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 w-14 shrink-0 pt-0.5">नेपाली</span>
                    <p className="text-[#f4efe6]">{t.nepali}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
