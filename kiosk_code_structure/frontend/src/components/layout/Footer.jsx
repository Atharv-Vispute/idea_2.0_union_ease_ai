import React from 'react';
import { ArrowLeft, Home as HomeIcon, ShieldCheck, LogOut, Mic } from 'lucide-react';
import { formatTimeLeft } from '../../utils/timeHelpers';

export default function Footer({ t, onOpenVoice, navigate, onLogout, timeLeft }) {
  // Graceful fallback to prevent NaN:NaN if timeLeft is undefined/null
  const safeTime = (typeof timeLeft === 'number' && !isNaN(timeLeft)) ? timeLeft : 0;

  return (
    <footer className="bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center text-xs uppercase font-bold text-gray-500 z-20 shrink-0">
      
      {/* AI Voice Trigger */}
      <button 
        onClick={onOpenVoice} 
        className="flex flex-col items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors"
      >
        <Mic className="w-5 h-5" /> AI Help
      </button>

      {/* Navigation: Back */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex flex-col items-center gap-1 hover:text-red-700 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />{t?.nav_back || 'Back'}
      </button>
      
      {/* Navigation: Home */}
      <button 
        onClick={() => navigate('/home')}
        className="flex flex-col items-center gap-1 text-red-700"
      >
        <HomeIcon className="w-5 h-5" />{t?.nav_home || 'Home'}
      </button>
      
      {/* Security Status */}
      <button className="flex flex-col items-center gap-1 text-green-600">
        <ShieldCheck className="w-5 h-5" />{t?.nav_secure || 'Secure'}
      </button>

      {/* Session Timer */}
      <div className="flex flex-col items-center gap-1 text-gray-400">
        <span className={`text-xs px-2 rounded font-mono ${safeTime < 60 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
          {formatTimeLeft(safeTime)}
        </span>
        {t?.nav_session || 'Session'}
      </div>
      
      {/* Logout */}
      <button 
        onClick={onLogout} 
        className="flex flex-col items-center gap-1 text-red-500 hover:text-red-700 transition-colors"
      >
        <LogOut className="w-5 h-5" />{t?.nav_logout || 'Logout'}
      </button>
    </footer>
  );
}