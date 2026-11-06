import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import MonasteriesPage from './pages/MonasteriesPage';
import MonasteryDetailPage from './pages/MonasteryDetailPage';
import VirtualToursPage from './pages/VirtualToursPage';
import InteractiveMapPage from './pages/InteractiveMapPage';
import ArchivePage from './pages/ArchivePage';
import CommunityServicesPage from './pages/CommunityServicesPage';
import AboutProjectPage from './pages/AboutProjectPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AiHeritageChat from './components/AiHeritageChat';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#0c0b0b] text-[#f4efe6]">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/monasteries" element={<MonasteriesPage />} />
            <Route path="/monasteries/:slug" element={<MonasteryDetailPage />} />
            <Route path="/virtual-tours" element={<VirtualToursPage />} />
            <Route path="/map" element={<InteractiveMapPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/community-services" element={<CommunityServicesPage />} />
            <Route path="/about-project" element={<AboutProjectPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        {/* Global Floating AI Heritage Assistant with Web Search */}
        <AiHeritageChat isGlobal={true} />
      </div>
    </Router>
  );
}
