import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, BookOpen, MapPin, Eye, Shield, LogOut, Menu, X, Users, Award } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
      isActive
        ? 'text-[#d4af37] bg-white/5 border border-[#d4af37]/30 shadow-inner'
        : 'text-[#d8cfc4] hover:text-white hover:bg-white/5'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-[#0c0b0b]/90 backdrop-blur-md border-b border-[#2c241c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6b1426] via-[#85182f] to-[#d4af37] flex items-center justify-center p-0.5 shadow-lg group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#140e0e] rounded-[10px] flex items-center justify-center">
                <Compass className="w-5 h-5 text-[#d4af37]" />
              </div>
            </div>
            <div>
              <div className="font-heading font-bold text-base tracking-wider text-white flex items-center gap-1">
                MONASTERY<span className="text-[#d4af37]">360</span>
              </div>
              <div className="text-[9px] tracking-widest text-[#a89b8d] uppercase">Sikkim Digital Heritage</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            <NavLink to="/monasteries" className={navLinkClass}>
              <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
              Monasteries
            </NavLink>
            <NavLink to="/virtual-tours" className={navLinkClass}>
              <Eye className="w-3.5 h-3.5 text-[#d4af37]" />
              360° Tours
            </NavLink>
            <NavLink to="/map" className={navLinkClass}>
              <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
              Interactive Map
            </NavLink>
            <NavLink to="/archive" className={navLinkClass}>
              <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
              Sacred Archive
            </NavLink>
            <NavLink to="/community-services" className={navLinkClass}>
              <Users className="w-3.5 h-3.5 text-[#d4af37]" />
              Local Services & Stays
            </NavLink>
            <NavLink to="/about-project" className={navLinkClass}>
              <Award className="w-3.5 h-3.5 text-[#d4af37]" />
              Project Vision
            </NavLink>
            {isAdmin() && (
              <NavLink to="/admin" className={navLinkClass}>
                <Shield className="w-3.5 h-3.5 text-[#d4af37]" />
                Admin
              </NavLink>
            )}
          </div>

          {/* User Auth Section */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-[#2c241c]">
                <div className="flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-full bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center text-xs font-semibold text-[#f4efe6]">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-xs">
                    <div className="font-medium text-white max-w-[100px] truncate">{user.name}</div>
                    <span className="inline-block px-1.5 py-0.2 text-[9px] uppercase font-bold rounded bg-[#d4af37]/20 text-[#d4af37]">
                      {user.role}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-1.5 text-[#a89b8d] hover:text-white hover:bg-white/5 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-medium text-[#d8cfc4] hover:text-white transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#140e0e] bg-gradient-to-r from-[#d4af37] to-[#e6ca65] hover:brightness-110 rounded-lg shadow-sm transition"
                >
                  Join
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#d8cfc4] hover:text-white hover:bg-white/5"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#12100f] border-b border-[#2c241c] px-4 pt-2 pb-4 space-y-1">
          <Link
            to="/monasteries"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-[#d8cfc4] hover:text-white"
          >
            Monasteries
          </Link>
          <Link
            to="/virtual-tours"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-[#d8cfc4] hover:text-white"
          >
            360° Tours
          </Link>
          <Link
            to="/map"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-[#d8cfc4] hover:text-white"
          >
            Interactive Map
          </Link>
          <Link
            to="/archive"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-[#d8cfc4] hover:text-white"
          >
            Sacred Archive
          </Link>
          <Link
            to="/community-services"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-[#d4af37] hover:text-white"
          >
            Local Services & Stays
          </Link>
          <Link
            to="/about-project"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-white"
          >
            Project Vision
          </Link>
          {isAdmin() && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-[#d4af37]"
            >
              Admin Portal
            </Link>
          )}

          <div className="pt-3 border-t border-[#2c241c]">
            {user ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{user.name}</div>
                  <div className="text-xs text-[#d4af37]">{user.role}</div>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs px-3 py-1.5 rounded bg-red-900/40 text-red-300"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm text-[#d8cfc4] bg-white/5 rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-semibold text-[#140e0e] bg-[#d4af37] rounded-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
