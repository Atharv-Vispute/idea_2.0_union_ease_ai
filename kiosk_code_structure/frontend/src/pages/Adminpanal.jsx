// src/pages/AdminPage.jsx
import React, { useState } from 'react';
import { ShieldAlert, GitMerge, Users, Activity, ShieldCheck, Database } from 'lucide-react';
import translations from '../assets/i18n/translation.json';

// Layout
import PageLayout from '../components/layout/PageLayout';

// Admin Feature Modals
import FundFlow from '../components/features/admin/FundFlow';
import ThreatReport from '../components/features/admin/ThreatReport';
import ComplaintsList from '../components/features/admin/ComplaintsList';

export default function AdminPage({ lang = 'en' }) {
  const t = translations[lang] || translations['en'];
  const [activeModal, setActiveModal] = useState(null);

  // Render the correct modal based on state
  const renderActiveModal = () => {
    switch (activeModal) {
      case 'fund_flow': return <FundFlow isOpen={true} onClose={() => setActiveModal(null)} />;
      case 'threats': return <ThreatReport isOpen={true} onClose={() => setActiveModal(null)} />;
      case 'complaints': return <ComplaintsList isOpen={true} onClose={() => setActiveModal(null)} />;
      default: return null;
    }
  };

  return (
    // We use PageLayout, but we don't pass the AI Voice button here since admins don't need the customer bot
    <PageLayout t={t} showBack={false}>
      
      {/* Admin Command Center Banner */}
      <div className="mb-8 bg-gradient-to-r from-red-900/20 via-gray-900 to-transparent p-6 md:p-8 rounded-3xl border border-red-900/30 shadow-2xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-8 h-8 text-red-500" />
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Command Center</h1>
          </div>
          <p className="text-gray-400 text-lg font-medium">System status: <span className="text-green-400">Secure & Online</span></p>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-black/50 rounded-lg border border-gray-800">
          <Activity className="w-5 h-5 text-green-500 animate-pulse" />
          <span className="font-mono text-sm text-gray-300">SERVER UPTIME: 99.9%</span>
        </div>
      </div>

      {/* Quick Stats Row (Looks amazing for demos) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#1a1a1a] p-4 rounded-2xl border border-gray-800">
          <p className="text-gray-500 text-sm font-bold mb-1">Active Users</p>
          <p className="text-2xl font-black text-white">24,592</p>
        </div>
        <div className="bg-[#1a1a1a] p-4 rounded-2xl border border-gray-800">
          <p className="text-gray-500 text-sm font-bold mb-1">Daily Volume</p>
          <p className="text-2xl font-black text-white">₹1.2Cr</p>
        </div>
        <div className="bg-[#1a1a1a] p-4 rounded-2xl border border-red-900/30">
          <p className="text-red-400 text-sm font-bold mb-1">Threats Blocked</p>
          <p className="text-2xl font-black text-white">142</p>
        </div>
        <div className="bg-[#1a1a1a] p-4 rounded-2xl border border-gray-800">
          <p className="text-gray-500 text-sm font-bold mb-1">Open Tickets</p>
          <p className="text-2xl font-black text-white">12</p>
        </div>
      </div>

      {/* Admin Action Grid */}
      <h2 className="text-xl font-bold text-gray-300 mb-4 px-2">Core Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        
        {/* Fund Flow Button */}
        <button 
          onClick={() => setActiveModal('fund_flow')} 
          className="bg-[#1a1a1a] border border-gray-800 hover:border-blue-500 p-8 rounded-3xl flex flex-col items-center gap-4 hover:bg-[#222] transition-all group shadow-xl relative overflow-hidden"
        >
          <div className="w-16 h-16 rounded-full bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <GitMerge className="w-8 h-8 text-blue-400" />
          </div>
          <div className="text-center">
            <span className="font-bold text-lg text-white block mb-1">Live Fund Flow</span>
            <span className="text-xs text-gray-500 font-medium">Track macro transactions via React Flow</span>
          </div>
        </button>

        {/* Threat Intelligence Button */}
        <button 
          onClick={() => setActiveModal('threats')} 
          className="bg-[#1a1a1a] border border-gray-800 hover:border-red-500 p-8 rounded-3xl flex flex-col items-center gap-4 hover:bg-[#222] transition-all group shadow-xl"
        >
          <div className="w-16 h-16 rounded-full bg-red-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-8 h-8 text-red-400" />
          </div>
          <div className="text-center">
            <span className="font-bold text-lg text-white block mb-1">Threat Intelligence</span>
            <span className="text-xs text-gray-500 font-medium">Monitor AI-flagged system anomalies</span>
          </div>
        </button>

        {/* Support Tickets Button */}
        <button 
          onClick={() => setActiveModal('complaints')} 
          className="bg-[#1a1a1a] border border-gray-800 hover:border-yellow-500 p-8 rounded-3xl flex flex-col items-center gap-4 hover:bg-[#222] transition-all group shadow-xl"
        >
          <div className="w-16 h-16 rounded-full bg-yellow-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="text-center">
            <span className="font-bold text-lg text-white block mb-1">Support Queue</span>
            <span className="text-xs text-gray-500 font-medium">Resolve customer portal tickets</span>
          </div>
        </button>

      </div>

      {/* Render whatever admin modal is currently active */}
      {renderActiveModal()}

    </PageLayout>
  );
}