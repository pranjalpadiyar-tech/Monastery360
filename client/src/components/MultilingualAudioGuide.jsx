import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Globe, Play, Square, Sparkles } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    label: "English",
    code: "en-US",
    audioTitle: "Sacred Spoken Guide",
    playAudio: "Listen to Audio Guide",
    stopAudio: "Stop Audio",
    disclaimer: "Speech audio generated using browser neural synthesis",
    sections: {
      intro: "Welcome to this sacred Buddhist sanctuary of Sikkim.",
      historyPrefix: "Historical Lineage & Founding:",
      attire: "Please maintain mindful silence, turn prayer wheels clockwise, and remove shoes before entering the inner sanctum."
    }
  },
  hi: {
    label: "हिन्दी (Hindi)",
    code: "hi-IN",
    audioTitle: "पवित्र ऑडियो गाइड (Audio Guide)",
    playAudio: "ऑडियो गाइड सुनें",
    stopAudio: "ऑडियो रोकें",
    disclaimer: "ब्राउज़र वोकल सिंथेसिस द्वारा प्रस्तुत पवित्र मार्गदर्शिका",
    sections: {
      intro: "सिक्किम के इस पावन बौद्ध मठ में आपका स्वागत है।",
      historyPrefix: "ऐतिहासिक वंश एवं स्थापना:",
      attire: "कृपया गर्भगृह में प्रवेश से पूर्व जूते उतारें, शांत रहें और प्रार्थना चक्रों को घड़ी की सुई की दिशा (दक्षिणावर्त) में घुमाएं।"
    }
  },
  ne: {
    label: "नेपाली (Nepali)",
    code: "ne-NP",
    audioTitle: "पवित्र अडियो गाइड (Audio Guide)",
    playAudio: "अडियो गाइड सुन्नुहोस्",
    stopAudio: "अडियो बन्द गर्नुहोस्",
    disclaimer: "ब्राउजर भोकल सिन्थेसिसद्वारा प्रस्तुत अडियो गाइड",
    sections: {
      intro: "सिक्किमको यस पवित्र बौद्ध गुम्बामा यहाँलाई स्वागत छ।",
      historyPrefix: "ऐतिहासिक पृष्ठभूमि र स्थापना:",
      attire: "कृपया गुम्बा भित्र प्रवेश गर्दा जुत्ता फुकाल्नुहोस्, मौन रहनुहोस् र माने (प्रार्थना पाङ्ग्रा) लाई घडीको दिशामा घुमाउनुहोस्।"
    }
  }
};

export default function MultilingualAudioGuide({ monastery }) {
  const [lang, setLang] = useState('en');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const t = TRANSLATIONS[lang];

  // Dynamic text synthesis based on language
  const getGuideText = () => {
    if (lang === 'hi') {
      return `${monastery.name}। ${t.sections.intro} यह पावन मठ ${monastery.sect} संप्रदाय से संबंधित है, जिसकी स्थापना ${monastery.era} में हुई थी। यह ${monastery.address} में स्थित है और दर्शन का समय ${monastery.timings} है। ${monastery.description} ${t.sections.historyPrefix} ${monastery.history} ${t.sections.attire}`;
    }
    if (lang === 'ne') {
      return `${monastery.name}। ${t.sections.intro} यो पवित्र गुम्बा ${monastery.sect} सम्प्रदाय अन्तर्गत पर्दछ, जसको स्थापना ${monastery.era} मा भएको थियो। यो ${monastery.address} मा अवस्थित छ र दर्शनको समय ${monastery.timings} हो। ${monastery.description} ${t.sections.historyPrefix} ${monastery.history} ${t.sections.attire}`;
    }
    return `${monastery.name}. ${t.sections.intro} This holy seat belongs to the ${monastery.sect} order, established in ${monastery.era}. Located at ${monastery.address}, open daily ${monastery.timings}. ${monastery.description} ${t.sections.historyPrefix} ${monastery.history} ${t.sections.attire}`;
  };

  const handleToggleSpeech = () => {
    if (!window.speechSynthesis) {
      alert("Speech synthesis is not supported on this device/browser.");
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();

    const textToSpeak = getGuideText();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = t.code;
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    // Try finding matching voice
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(v => v.lang.startsWith(t.code.slice(0, 2)));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  return (
    <div className="bg-[#161210] border border-[#d4af37]/40 rounded-2xl p-6 shadow-xl space-y-4">
      {/* Header & Language Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#241e18]">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#d4af37]" />
          <div>
            <h3 className="font-heading font-bold text-sm text-white">
              Multilingual Audio & Text Guide
            </h3>
            <p className="text-[11px] text-[#a89b8d]">
              English • हिन्दी • नेपाली
            </p>
          </div>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
          {Object.keys(TRANSLATIONS).map((k) => (
            <button
              key={k}
              onClick={() => {
                if (isPlaying) window.speechSynthesis.cancel();
                setIsPlaying(false);
                setLang(k);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                lang === k
                  ? 'bg-[#6b1426] text-white border border-[#d4af37]/40 shadow-sm'
                  : 'text-[#a89b8d] hover:text-white'
              }`}
            >
              {TRANSLATIONS[k].label}
            </button>
          ))}
        </div>
      </div>

      {/* Audio Playback Controls */}
      <div className="flex items-center justify-between bg-black/30 p-3.5 rounded-xl border border-white/5">
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleSpeech}
            className={`p-3 rounded-xl flex items-center justify-center transition shadow-lg ${
              isPlaying
                ? 'bg-red-900 text-white animate-pulse'
                : 'bg-gradient-to-r from-[#6b1426] to-[#85182f] text-white hover:brightness-110'
            }`}
          >
            {isPlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-[#d4af37] text-[#d4af37]" />}
          </button>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{isPlaying ? t.stopAudio : t.playAudio}</span>
              {isPlaying && (
                <span className="flex gap-0.5 items-end h-3">
                  <span className="w-0.5 h-3 bg-[#d4af37] animate-bounce" />
                  <span className="w-0.5 h-2 bg-[#d4af37] animate-bounce delay-100" />
                  <span className="w-0.5 h-3 bg-[#d4af37] animate-bounce delay-200" />
                </span>
              )}
            </div>
            <p className="text-[10px] text-[#7d7164]">{t.disclaimer}</p>
          </div>
        </div>

        <Volume2 className={`w-5 h-5 ${isPlaying ? 'text-[#d4af37]' : 'text-[#7d7164]'}`} />
      </div>

      {/* Translated Narrative Display */}
      <div className="text-xs leading-relaxed text-[#d8cfc4] space-y-2 bg-[#120f0e] p-4 rounded-xl border border-white/5">
        <p className="font-semibold text-white">{t.sections.intro}</p>
        <p className="text-[#a89b8d]">{monastery.description}</p>
        <p className="text-[#d8cfc4]"><strong className="text-[#d4af37]">{t.sections.historyPrefix}</strong> {monastery.history}</p>
        <p className="pt-2 border-t border-white/5 text-[11px] text-[#e6ca65] italic">
          🙏 {t.sections.attire}
        </p>
      </div>
    </div>
  );
}
