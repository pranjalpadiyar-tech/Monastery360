import React, { useState } from 'react';
import { MessageSquare, Sparkles, Send, X, Bot, User, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';

export default function AiHeritageChat({ monasterySlug, monasteryName }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Tashi Delek! I am your AI Heritage Guide for ${monasteryName || "Sikkim's sacred monasteries"}. Ask me anything about its historical founding, lineage, sacred Cham mask dances, or holy relics.`,
      sources: []
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestedQuestions = [
    `Who founded ${monasteryName || 'this monastery'} and when?`,
    `What sacred mask dances (Cham) and festivals happen here?`,
    `What rare relics or manuscripts are preserved here?`,
    `What are the visiting timings and exact address?`
  ];

  const handleSend = async (questionText) => {
    const q = (questionText || inputValue).trim();
    if (!q || loading) return;

    const userMsg = { role: 'user', content: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const res = await api.sendChatQuery(q, monasterySlug);
      const assistantMsg = {
        role: 'assistant',
        content: res.answer || "I could not retrieve specific archives for this inquiry.",
        sources: res.sources || []
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the heritage AI service. Please try again shortly.',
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
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-[#6b1426] via-[#85182f] to-[#d4af37] text-white rounded-full shadow-2xl hover:scale-105 transition-all duration-200 border border-[#d4af37]/40 group"
        >
          <Sparkles className="w-5 h-5 text-[#d4af37] group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            AI Heritage Guide
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[420px] h-[550px] bg-[#12100f] border border-[#d4af37]/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1c1416] to-[#26181b] p-4 border-b border-[#2c241c] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#d4af37]" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xs text-white tracking-wider">
                  AI Heritage Assistant
                </h3>
                <p className="text-[10px] text-[#d4af37]">
                  {monasteryName ? `${monasteryName} Guide` : "Sikkim Monasteries RAG"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-[#a89b8d] hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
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
                  className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#d4af37] text-[#140e0e] font-medium rounded-br-none'
                      : 'bg-[#1e1a17] text-[#f4efe6] border border-[#2e261f] rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>

                  {/* Sources citation */}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] space-y-1">
                      <div className="flex items-center gap-1 text-[#d4af37] font-semibold">
                        <BookOpen className="w-3 h-3" />
                        <span>Verified Historical Sources:</span>
                      </div>
                      {m.sources.map((s, sIdx) => (
                        <div key={sIdx} className="bg-black/30 p-1.5 rounded text-[#d8cfc4]">
                          • {s.monastery || monasteryName || 'Monastic Record'}
                          {s.topic ? ` — ${s.topic}` : ''}
                          {s.era ? ` (${s.era})` : ''}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-[#d4af37] text-xs">
                <div className="w-6 h-6 rounded-full bg-[#6b1426] flex items-center justify-center shrink-0 animate-pulse">
                  <Bot className="w-3.5 h-3.5 text-[#d4af37]" />
                </div>
                <span>Retrieving sacred archives & generating answer...</span>
              </div>
            )}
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
              placeholder="Ask a question about this monastery..."
              className="flex-1 bg-[#1e1a17] text-white text-xs px-3 py-2 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37] placeholder-[#7d7164]"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="p-2 bg-[#6b1426] hover:bg-[#85182f] text-white rounded-xl disabled:opacity-50 transition border border-[#d4af37]/30"
            >
              <Send className="w-4 h-4 text-[#d4af37]" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
