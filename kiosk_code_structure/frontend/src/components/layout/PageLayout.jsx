// src/components/layout/PageLayout.jsx
import React from 'react';
import Topbar from './Topbar';

export default function PageLayout({ children, t, onOpenVoice, showBack = true }) {
  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white font-sans flex flex-col transition-colors duration-500">
      
      {/* The Universal Navigation Header */}
      <Topbar t={t} onOpenVoice={onOpenVoice} showBack={showBack} />

      {/* The specific content for whatever page we are on */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative z-0">
        <div className="max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>
      
    </div>
  );
}