// src/pages/WelcomePage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Globe } from 'lucide-react';
import { APP_LANGUAGES } from '../config/constants';

export default function WelcomePage({ setLang }) {
  const navigate = useNavigate();

  const handleLanguageSelect = (langCode) => {
    setLang(langCode);
    // Save to localStorage so if they refresh, the app remembers!
    localStorage.setItem('app_lang', langCode);
    navigate('/verify');
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col items-center justify-center p-6 text-white relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-900/20 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>

      <div className="w-full max-w-lg z-10 flex flex-col items-center">
        
        {/* Massive Brand Header */}
        <div className="flex flex-col items-center mb-12 animate-in slide-in-from-bottom-5 fade-in duration-700">
          <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/30 mb-6">
            <Landmark className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter mb-3">Union<span className="text-blue-500">Ease</span></h1>
          <p className="text-xl text-gray-400 font-medium flex items-center gap-2">
            <Globe className="w-5 h-5" /> Select your preferred language
          </p>
        </div>

        {/* The Language Grid */}
        <div className="grid grid-cols-2 gap-4 w-full animate-in slide-in-from-bottom-10 fade-in duration-1000">
          {APP_LANGUAGES.map((language) => (
            <button
              key={language.key}
              onClick={() => handleLanguageSelect(language.key)}
              className="bg-[#111111] hover:bg-blue-600 border border-gray-800 hover:border-blue-500 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 group shadow-xl hover:shadow-blue-500/25 hover:-translate-y-1"
            >
              <span className="text-2xl font-bold text-gray-200 group-hover:text-white transition-colors">
                {language.name}
              </span>
              {language.isSupportedByAI && (
                <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-full group-hover:text-blue-100 group-hover:bg-blue-800 transition-colors mt-2">
                  Voice Supported 🎤
                </span>
              )}
            </button>
          ))}
        </div>

        <p className="mt-12 text-gray-600 text-sm font-bold uppercase tracking-widest">Secure Banking Kiosk v2.0</p>
      </div>
    </div>
  );
}