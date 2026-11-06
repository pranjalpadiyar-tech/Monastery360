import React, { useState, useEffect } from 'react';
import { Star, ShieldAlert, Heart, CheckCircle2, MessageSquare, Send, Award, Compass } from 'lucide-react';
import { api } from '../services/api';

export default function ResponsibleTourismAndFeedback({ monasterySlug, monasteryName }) {
  const [feedbacks, setFeedbacks] = useState([]);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [pledgeChecked, setPledgeChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(null);

  const loadFeedbacks = () => {
    api.getFeedbacks(monasterySlug)
      .then((res) => setFeedbacks(res.feedbacks || []))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadFeedbacks();
  }, [monasterySlug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      await api.submitFeedback({
        name,
        email,
        monasterySlug,
        rating,
        comment,
        visitDate: new Date().toISOString().split('T')[0]
      });
      setSubmittedMessage("Thank you for submitting your reflection and taking the Sacred Heritage Pledge!");
      setName('');
      setEmail('');
      setComment('');
      loadFeedbacks();
      setTimeout(() => setSubmittedMessage(null), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Responsible Tourism Guidelines Box */}
      <div className="bg-gradient-to-r from-[#1c1214] via-[#24171a] to-[#1a1411] border border-[#d4af37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-white">
              Responsible Tourism & Sacred Monastic Guidelines
            </h3>
            <p className="text-xs text-[#d4af37]">
              Code of Conduct for Pilgrims & Conscious Travelers in Sikkim
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#d8cfc4]">
          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
              Clockwise Kora Circumambulation
            </span>
            <p className="text-[#a89b8d] leading-relaxed">
              Always walk around stupas (chortens), mani prayer walls, and temples in a clockwise direction. Turn prayer wheels clockwise while reciting compassionate thoughts.
            </p>
          </div>

          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
              Mindful Sanctum Etiquette
            </span>
            <p className="text-[#a89b8d] leading-relaxed">
              Remove footwear before stepping onto prayer hall floorings. Dress respectfully with covered shoulders and knees. Keep phones on silent mode during meditation and chanting.
            </p>
          </div>

          <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
              Zero-Waste & Sacred Nature
            </span>
            <p className="text-[#a89b8d] leading-relaxed">
              Never step on or walk over sacred prayer flags (lungta). Carry all plastic packaging and waste back with you. Help keep Sikkim's Himalayan trails pristine.
            </p>
          </div>
        </div>
      </div>

      {/* User Feedback & Community Guestbook */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Feedback Form */}
        <div className="lg:col-span-2 bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-xl">
          <h4 className="font-heading font-bold text-base text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#d4af37]" />
            Pilgrim Guestbook & Reflections
          </h4>
          <p className="text-xs text-[#a89b8d]">
            Share your mindful experience visiting {monasteryName || 'this monastery'} to help fellow travelers.
          </p>

          {submittedMessage && (
            <div className="p-3 bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{submittedMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {/* Star Rating */}
            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Your Sacred Rating</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setRating(s)}
                    className="p-1 hover:scale-110 transition"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        s <= rating
                          ? 'fill-[#d4af37] text-[#d4af37]'
                          : 'text-[#3e3833]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-[#d4af37] font-bold ml-2">
                  {rating} of 5 Stars
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karma Wangchuk"
                className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Reflection / Traveler Tip</label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your spiritual impressions or tips on timings and nearby stops..."
                className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="pledge"
                checked={pledgeChecked}
                onChange={(e) => setPledgeChecked(e.target.checked)}
                className="mt-0.5 rounded accent-[#d4af37]"
              />
              <label htmlFor="pledge" className="text-[11px] text-[#a89b8d] cursor-pointer">
                I take the <strong className="text-white">Responsible Heritage Pledge</strong>: to respect monks, maintain quiet, and leave zero plastic behind.
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !pledgeChecked}
              className="w-full py-2.5 px-4 bg-[#6b1426] hover:bg-[#85182f] text-white font-semibold rounded-xl border border-[#d4af37]/40 shadow disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Submitting...' : 'Post to Guestbook'}</span>
              <Send className="w-3.5 h-3.5 text-[#d4af37]" />
            </button>
          </form>
        </div>

        {/* Existing Guestbook Reviews */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-sm text-white">
              Community Reflections & Testimonials ({feedbacks.length})
            </h4>
            <span className="text-[11px] text-[#d4af37] font-semibold">
              ⭐ 5.0 Average Pilgrim Rating
            </span>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {feedbacks.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#a89b8d] bg-[#14110f] rounded-xl border border-[#2a221b]">
                Be the first pilgrim to leave a reflection for this sanctuary!
              </div>
            ) : (
              feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="bg-[#151210] border border-[#2a221b] p-4 rounded-xl space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-xs mr-2">{fb.name}</span>
                      <span className="text-[10px] text-[#7d7164]">
                        {fb.visitDate ? `Visited: ${fb.visitDate}` : 'Pilgrim'}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(fb.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-[#d8cfc4] leading-relaxed">
                    {fb.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
