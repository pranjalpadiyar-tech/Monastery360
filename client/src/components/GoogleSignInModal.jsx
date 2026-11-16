import React, { useState } from 'react';
import { X, ArrowRight, Check, Shield } from 'lucide-react';

export default function GoogleSignInModal({ isOpen, onClose, onSelectGoogleAccount }) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  if (!isOpen) return null;

  const quickGoogleAccounts = [
    {
      name: 'Traveler Sikkim',
      email: 'traveler.sikkim@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
    },
    {
      name: 'Pema Dorjee',
      email: 'pema.dorjee@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80'
    },
    {
      name: 'Administrator',
      email: 'admin@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80'
    }
  ];

  const handleSelect = (account) => {
    onSelectGoogleAccount({
      email: account.email,
      name: account.name,
      avatar: account.avatar
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail) return;
    const email = customEmail.includes('@') ? customEmail : `${customEmail}@gmail.com`;
    const name = customName || email.split('@')[0];
    onSelectGoogleAccount({ email, name });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-sm bg-[#1c1917] border border-[#38312b] rounded-3xl p-6 shadow-2xl space-y-5 text-left relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#a89b8d] hover:text-white hover:bg-white/10 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Google Header */}
        <div className="text-center space-y-1.5 pt-1">
          <svg className="w-8 h-8 mx-auto" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <h3 className="font-heading font-bold text-lg text-white">Sign in with Google</h3>
          <p className="text-xs text-[#a89b8d]">to continue to <span className="text-[#d4af37] font-semibold">Monastery360</span></p>
        </div>

        {!useCustom ? (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold text-[#8a7f72] uppercase tracking-wider">
              Choose an account
            </div>
            
            <div className="space-y-2">
              {quickGoogleAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => handleSelect(acc)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl bg-black/40 border border-white/5 hover:border-[#4285F4]/60 hover:bg-white/5 transition text-left group"
                >
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.name)}&background=6b1426&color=d4af37`;
                    }}
                    className="w-9 h-9 rounded-full object-cover border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-white group-hover:text-[#4285F4] transition truncate">
                      {acc.name}
                    </div>
                    <div className="text-[11px] text-[#a89b8d] truncate">{acc.email}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8a7f72] group-hover:text-white transition shrink-0" />
                </button>
              ))}
            </div>

            <button
              onClick={() => setUseCustom(true)}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#38312b] text-xs text-[#d4af37] hover:bg-white/5 transition flex items-center justify-center gap-1.5"
            >
              <span>Use another Google account</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="space-y-3">
            <div className="text-[11px] font-semibold text-[#8a7f72] uppercase tracking-wider">
              Enter your Google details
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-[11px] text-[#a89b8d] mb-1">Your Name</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-black/40 text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#4285F4]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#a89b8d] mb-1">Google Email / Gmail</label>
                <input
                  type="email"
                  required
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full bg-black/40 text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#4285F4]"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUseCustom(false)}
                className="w-1/3 py-2 px-3 rounded-xl border border-white/10 text-xs text-[#a89b8d] hover:text-white transition"
              >
                Back
              </button>
              <button
                type="submit"
                className="w-2/3 py-2 px-3 bg-[#4285F4] hover:bg-[#3367d6] text-white font-semibold text-xs rounded-xl shadow-lg transition"
              >
                Continue
              </button>
            </div>
          </form>
        )}

        <div className="pt-2 text-[10px] text-center text-[#7d7164]">
          To continue, Google will share your name, email address, and profile picture with Monastery360.
        </div>
      </div>
    </div>
  );
}
