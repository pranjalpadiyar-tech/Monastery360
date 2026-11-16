import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Sparkles, Send, X, Bot, User, BookOpen, ExternalLink, Globe, Copy, Check } from 'lucide-react';
import { api } from '../services/api';

export default function AiHeritageChat({ monasterySlug, monasteryName, isGlobal = false }) {
  const location = useLocation();
  const pathMatch = location?.pathname?.match(/\/monasteries\/([a-zA-Z0-9_-]+)/);
  const activeSlug = monasterySlug || (pathMatch ? pathMatch[1] : null);

  const [isOpen, setIsOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Tashi Delek! I am your High-Efficiency AI Heritage Guide for ${
        monasteryName || "Sikkim's sacred monasteries"
      }. You can ask me anything about Sikkim monasteries, live weather, history, Cham mask dances, travel routes, or general facts in English, हिन्दी, or नेपाली. I provide instant, grounded answers with live sources!`,
      sources: []
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const handleCopy = (text, idx) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const suggestedQuestions = monasteryName ? [
    `Current live weather at ${monasteryName}?`,
    `Who founded ${monasteryName} and in what era?`,
    `What are the sacred visiting rules and photography etiquette?`,
    `What festivals take place here?`
  ] : [
    `🌤️ Gangtok live weather?`,
    `🏛️ Rumtek monastery history`,
    `🏔️ Kanchenjunga unchai kitni hai?`,
    `👑 Chogyal & Sikkim 1975 history`,
    `🌿 State animal of Sikkim?`,
    `🎭 Bhumchu holy water ceremony`,
    `🇮🇳 Bharat ke pradhan mantri?`,
    `🚗 Bagdogra to Gangtok distance?`
  ];

  const handleSend = async (questionText) => {
    const q = (questionText || inputValue).trim();
    if (!q || loading) return;

    const userMsg = { role: 'user', content: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.sendChatQuery(q, activeSlug, historyPayload);
      const assistantMsg = {
        role: 'assistant',
        content: res.answer || "I could not find a confirmed historical record for this inquiry.",
        sources: res.sources || []
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the live search AI service. Please check network connection.',
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 btn-primary rounded-full shadow-2xl hover:scale-105 transition-all duration-300 border border-[#d4af37]/60 group"
        >
          <Sparkles className="w-5 h-5 text-[#d4af37] group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            AI Heritage Guide
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[440px] h-[580px] bg-[#12100f] border border-[#d4af37]/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1c1416] via-[#24171a] to-[#26181b] p-4 border-b border-[#2c241c] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#d4af37]" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xs text-white tracking-wider flex items-center gap-1.5">
                  <span>AI Heritage Guide</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800">
                    🌐 Web Search Active
                  </span>
                </h3>
                <p className="text-[10px] text-[#d4af37]">
                  {monasteryName ? `${monasteryName} • Live RAG` : "Sikkim Digital Heritage & Web Intelligence"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-[#a89b8d] hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-[#6b1426] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-[#d4af37]" />
                  </div>
                )}
                <div
                  className={`p-3.5 rounded-2xl max-w-[85%] leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#d4af37] text-[#140e0e] font-medium rounded-br-none'
                      : 'bg-[#1e1a17] text-[#f4efe6] border border-[#2e261f] rounded-bl-none shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>

                  {/* Sources citation */}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] space-y-1">
                      <div className="flex items-center gap-1 text-[#d4af37] font-semibold">
                        <BookOpen className="w-3 h-3" />
                        <span>Sources & Grounded Citations:</span>
                      </div>
                      {m.sources.map((s, sIdx) => (
                        <div key={sIdx} className="bg-black/40 p-1.5 rounded text-[#d8cfc4] flex items-center justify-between gap-2">
                          <span className="truncate">
                            • {s.title || s.monastery || 'Monastic Record'}
                            {s.topic ? ` (${s.topic})` : ''}
                          </span>
                          {s.url && (
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#d4af37] hover:underline shrink-0 flex items-center gap-0.5"
                            >
                              <span>View</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Copy message button */}
                  {m.role === 'assistant' && (
                    <div className="mt-2 pt-1 flex justify-end">
                      <button
                        onClick={() => handleCopy(m.content, idx)}
                        className="text-[10px] text-[#a89b8d] hover:text-[#d4af37] flex items-center gap-1 transition"
                        title="Copy message"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-[#d4af37] text-xs bg-black/30 p-2.5 rounded-xl border border-white/5 animate-pulse">
                <div className="w-5 h-5 rounded-full bg-[#6b1426] flex items-center justify-center shrink-0 animate-spin">
                  <Globe className="w-3 h-3 text-[#d4af37]" />
                </div>
                <span>Searching real-world knowledge & neural index...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions */}
          <div className="px-3 py-2 bg-[#171412] border-t border-[#241e18] overflow-x-auto flex gap-1.5 scrollbar-none">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="shrink-0 text-[10px] px-2.5 py-1 bg-white/5 hover:bg-white/10 text-[#d8cfc4] hover:text-white rounded-full border border-white/5 transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#14110f] border-t border-[#2c241c] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything in English, हिन्दी, or नेपाली..."
              className="flex-1 bg-[#1e1a17] text-white text-xs px-3.5 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37] placeholder-[#7d7164]"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="p-2.5 btn-primary rounded-xl disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4 text-[#d4af37]" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
