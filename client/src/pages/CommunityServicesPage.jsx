import React, { useState, useEffect } from 'react';
import { 
  Users, Home, Compass, ShoppingBag, Car, Heart, Star, Phone, 
  MapPin, CheckCircle, ArrowRight, ShieldCheck, Sparkles, Send, X 
} from 'lucide-react';
import { api } from '../services/api';

export default function CommunityServicesPage() {
  const [activeTab, setActiveTab] = useState('homestays');
  const [data, setData] = useState({ homestays: [], guides: [], artisans: [], transport: [] });
  const [loading, setLoading] = useState(true);

  // Inquiry Modal State
  const [inquiryModal, setInquiryModal] = useState({ open: false, item: null, type: '' });
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', phone: '', dates: '', guests: 1, notes: '' });
  const [inquirySuccess, setInquirySuccess] = useState(null);
  const [inquiryLoading, setInquiryLoading] = useState(false);

  // Donation State
  const [donationAmount, setDonationAmount] = useState('1000');
  const [donorName, setDonorName] = useState('');
  const [donorCause, setDonorCause] = useState('Mural Restoration & Preservation');
  const [donationSuccess, setDonationSuccess] = useState(false);

  useEffect(() => {
    api.getCommunityAll()
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const openInquiry = (item, type) => {
    setInquiryModal({ open: true, item, type });
    setInquirySuccess(null);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryLoading(true);
    try {
      const res = await api.submitCommunityInquiry({
        name: inquiryForm.name,
        email: inquiryForm.email,
        phone: inquiryForm.phone,
        serviceType: inquiryModal.type,
        targetId: inquiryModal.item?.id,
        notes: `Dates: ${inquiryForm.dates}, Guests: ${inquiryForm.guests}. Notes: ${inquiryForm.notes}`
      });
      setInquirySuccess(res.message);
      setTimeout(() => {
        setInquiryModal({ open: false, item: null, type: '' });
        setInquirySuccess(null);
      }, 3500);
    } catch (err) {
      alert(err.message);
    } finally {
      setInquiryLoading(false);
    }
  };

  const handleDonationSubmit = (e) => {
    e.preventDefault();
    setDonationSuccess(true);
    setTimeout(() => {
      setDonationSuccess(false);
      setDonorName('');
    }, 5000);
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#d4af37]/30 bg-gradient-to-r from-[#1c1214] via-[#24171a] to-[#161210] p-8 sm:p-12 shadow-2xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#6b1426] text-[#d4af37] text-xs font-bold uppercase tracking-widest border border-[#d4af37]/30">
            <Users className="w-3.5 h-3.5 text-[#d4af37]" />
            Community Empowerment & Sustainable Tourism
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-white tracking-wide leading-tight">
            Connecting Conscious Travelers <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f59e0b] to-[#d4af37]">
              with Local Sikkim Communities
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#d8cfc4] leading-relaxed max-w-2xl">
            Monastery360 ensures that digital heritage directly benefits the people living in monastery shadows. Book authentic village homestays, hire certified indigenous guides, and purchase ethical Himalayan artisan crafts.
          </p>
        </div>
      </section>

      {/* Navigation Pills */}
      <div className="flex border-b border-[#2c241c] gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'homestays', label: `Village Homestays (${data.homestays.length})`, icon: Home },
          { id: 'guides', label: `Certified Local Guides (${data.guides.length})`, icon: Compass },
          { id: 'artisans', label: `Artisan Cooperatives (${data.artisans.length})`, icon: ShoppingBag },
          { id: 'transport', label: `Eco-Transport & Cabs (${data.transport.length})`, icon: Car },
          { id: 'fund', label: 'Cultural Preservation Fund', icon: Heart }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold rounded-t-xl transition border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#d4af37] text-[#d4af37] bg-white/5'
                  : 'border-transparent text-[#a89b8d] hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Village Homestays */}
      {activeTab === 'homestays' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-heading font-bold text-white">Monastery Village Homestays</h2>
              <p className="text-xs text-[#a89b8d]">Stay with local Bhutia and Lepcha host families within walking distance of sacred sanctuaries.</p>
            </div>
            <span className="text-xs text-[#d4af37] font-semibold">100% Revenue Goes Directly to Hosts</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.homestays.map((hs) => (
              <div
                key={hs.id}
                className="bg-[#151210] border border-[#2a221b] hover:border-[#d4af37]/40 rounded-2xl overflow-hidden shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div className="h-56 relative overflow-hidden">
                  <img
                    src={hs.image}
                    alt={hs.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80";
                    }}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 bg-[#6b1426] text-white text-xs font-bold rounded-lg border border-[#d4af37]/30">
                    {hs.monasteryName}
                  </span>
                  <span className="absolute bottom-3 right-3 px-3 py-1 bg-black/75 backdrop-blur-md text-[#d4af37] text-xs font-bold rounded-lg border border-white/10">
                    {hs.pricePerNight} / night
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading font-bold text-lg text-white">{hs.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-[#d4af37] font-bold">
                        <Star className="w-3.5 h-3.5 fill-[#d4af37]" />
                        <span>{hs.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#a89b8d]">
                      <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>{hs.location}</span>
                    </div>
                    <p className="text-xs text-[#d8cfc4] leading-relaxed pt-1">
                      {hs.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#241e18]">
                    <div className="flex flex-wrap gap-1.5">
                      {hs.amenities.map((am, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#a89b8d] border border-white/5">
                          ✓ {am}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="text-[11px] text-[#7d7164]">
                        Host: <span className="text-white font-medium">{hs.hostName}</span>
                      </div>
                      <button
                        onClick={() => openInquiry(hs, 'Village Homestay')}
                        className="px-4 py-2 bg-[#6b1426] hover:bg-[#85182f] text-white text-xs font-semibold rounded-xl border border-[#d4af37]/30 shadow transition"
                      >
                        Reserve / Inquire Stay
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Certified Local Guides */}
      {activeTab === 'guides' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">Certified Local Heritage Guides</h2>
            <p className="text-xs text-[#a89b8d]">Native historians, translators, and cultural storytellers certified by Sikkim Tourism.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.guides.map((gd) => (
              <div
                key={gd.id}
                className="bg-[#151210] border border-[#2a221b] rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row gap-5 items-start"
              >
                <img
                  src={gd.image}
                  alt={gd.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80";
                  }}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-[#d4af37]/40 shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-bold text-base text-white">{gd.name}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                        {gd.badge}
                      </span>
                    </div>
                    <span className="text-xs text-[#d4af37] font-semibold">{gd.experience}</span>
                  </div>

                  <p className="text-xs text-[#d8cfc4] leading-relaxed">
                    {gd.bio}
                  </p>

                  <div className="pt-2 text-[11px] space-y-1 text-[#a89b8d]">
                    <div><strong>Focus:</strong> {gd.expertise}</div>
                    <div><strong>Regions:</strong> {gd.region}</div>
                    <div><strong>Languages:</strong> {gd.languages.join(', ')}</div>
                  </div>

                  <div className="pt-3 flex items-center justify-between">
                    <span className="text-xs font-mono text-[#d4af37]">{gd.contact}</span>
                    <button
                      onClick={() => openInquiry(gd, 'Local Heritage Guide')}
                      className="px-4 py-1.5 bg-[#d4af37] hover:bg-[#e6ca65] text-[#140e0e] text-xs font-bold rounded-lg shadow transition"
                    >
                      Book Guide
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Artisan Crafts */}
      {activeTab === 'artisans' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">Monastery Crafts & Artisan Guilds</h2>
            <p className="text-xs text-[#a89b8d]">Traditional thangkas, backstrap loom carpets, and natural medicinal incense supporting rural weavers and lamas.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.artisans.map((art) => (
              <div
                key={art.id}
                className="bg-[#151210] border border-[#2a221b] rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between"
              >
                <div className="h-52 overflow-hidden bg-black">
                  <img
                    src={art.image}
                    alt={art.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80";
                    }}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#d4af37] uppercase font-bold tracking-wider">{art.community}</span>
                    <h3 className="font-heading font-bold text-base text-white">{art.title}</h3>
                    <p className="text-xs text-[#a89b8d] leading-relaxed">{art.description}</p>
                  </div>

                  <div className="pt-2 border-t border-[#241e18] space-y-2">
                    <div className="text-[11px] text-emerald-400">
                      💚 <em>{art.impact}</em>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{art.priceRange}</span>
                      <button
                        onClick={() => openInquiry(art, 'Artisan Craft Order')}
                        className="px-3 py-1.5 bg-[#6b1426] hover:bg-[#85182f] text-white text-xs font-semibold rounded-lg"
                      >
                        Inquire Order
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Transport */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-heading font-bold text-white">Monastery Transit & Shared Jeeps</h2>
            <p className="text-xs text-[#a89b8d]">Community-run taxi unions, shared jeep routes, and mountain transport between Sikkim's monasteries.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.transport.map((tr) => (
              <div
                key={tr.id}
                className="bg-[#151210] border border-[#2a221b] rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
                    <Car className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-white">{tr.route}</h3>
                  <div className="text-xs text-[#d4af37] font-semibold">{tr.type}</div>
                  <p className="text-xs text-[#a89b8d]">{tr.tips}</p>
                </div>

                <div className="pt-3 border-t border-[#241e18] space-y-1 text-xs">
                  <div><strong>Standard Fare:</strong> <span className="text-white">{tr.fare}</span></div>
                  <div><strong>Schedule:</strong> <span className="text-[#a89b8d]">{tr.frequency}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Cultural Preservation Fund */}
      {activeTab === 'fund' && (
        <div className="max-w-2xl mx-auto bg-[#161210] border border-[#d4af37]/40 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center mx-auto text-[#d4af37]">
              <Heart className="w-6 h-6 fill-[#d4af37]" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-white">
              Sikkim Monastic Preservation Fund
            </h2>
            <p className="text-xs text-[#a89b8d] max-w-md mx-auto">
              Direct voluntary donations to repair centuries-old moisture leaks, restore mineral-pigment wall frescoes, and support junior monks’ monastic education.
            </p>
          </div>

          {donationSuccess && (
            <div className="p-4 bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>Thank you {donorName || 'generous patron'}! Your merit pledge has been recorded for the Sikkim Monastic Heritage Trust.</span>
            </div>
          )}

          <form onSubmit={handleDonationSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Select Donation Tier (INR)</label>
              <div className="grid grid-cols-4 gap-2">
                {['500', '1000', '2500', '5000'].map((amt) => (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => setDonationAmount(amt)}
                    className={`py-2 text-center rounded-xl font-bold transition border ${
                      donationAmount === amt
                        ? 'bg-[#d4af37] text-[#140e0e] border-[#d4af37]'
                        : 'bg-white/5 text-[#a89b8d] border-white/5 hover:text-white'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Select Sacred Cause</label>
              <select
                value={donorCause}
                onChange={(e) => setDonorCause(e.target.value)}
                className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              >
                <option value="Mural Restoration & Preservation">Mural & Ancient Fresco Restoration</option>
                <option value="Manuscript Archiving & Digitization">Rare Daphne Paper Woodblock Digitization</option>
                <option value="Monastic Schooling & Novice Monks">Education & Supplies for Young Monks</option>
                <option value="Heritage Trail Sanitation & Waste Cleanups">Eco-Pilgrim Trail Trash Cleanups</option>
              </select>
            </div>

            <div>
              <label className="block text-[#d8cfc4] font-semibold mb-1">Your Name / Dedicated In Memory Of</label>
              <input
                type="text"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g. Tenzing & Family / Anonymous"
                className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#6b1426] hover:bg-[#85182f] text-white font-bold rounded-xl border border-[#d4af37]/40 shadow-lg transition flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Make Sacred Offering of ₹{donationAmount}</span>
            </button>
          </form>
        </div>
      )}

      {/* Booking / Inquiry Modal */}
      {inquiryModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#151210] border border-[#d4af37]/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setInquiryModal({ open: false, item: null, type: '' })}
              className="absolute top-4 right-4 p-2 text-[#a89b8d] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] text-[#d4af37] font-bold uppercase">{inquiryModal.type} Inquiry</span>
              <h3 className="font-heading font-bold text-lg text-white">
                {inquiryModal.item?.name || inquiryModal.item?.title}
              </h3>
            </div>

            {inquirySuccess ? (
              <div className="p-4 bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs rounded-xl">
                {inquirySuccess}
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#d8cfc4] font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={inquiryForm.email}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                      className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#d8cfc4] font-semibold mb-1">WhatsApp / Phone</label>
                    <input
                      type="tel"
                      required
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                      className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Dates & Party Size</label>
                  <input
                    type="text"
                    placeholder="e.g. 15th to 18th Oct, 2 adults"
                    value={inquiryForm.dates}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, dates: e.target.value })}
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Special Notes / Dietary / Questions</label>
                  <textarea
                    rows={2}
                    value={inquiryForm.notes}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })}
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={inquiryLoading}
                  className="w-full py-2.5 bg-[#6b1426] hover:bg-[#85182f] text-white font-semibold rounded-xl border border-[#d4af37]/30 shadow"
                >
                  {inquiryLoading ? 'Sending Inquiry...' : 'Submit Inquiry directly to Local Host'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
