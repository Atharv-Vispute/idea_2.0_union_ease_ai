// src/components/layout/Topbar.jsx
// Change this line in Topbar.jsx
import { Landmark, Mic, Home as HomeIcon, ShieldCheck, ArrowLeft, LogOut } from 'lucide-react';
export default function Topbar({ t }) {
  return (
    <header className="w-full bg-red-700 text-white px-6 py-4 flex justify-between items-center shadow-md z-20 shrink-0">
      <div className="flex items-center gap-3">
        <div className="bg-white p-2 rounded-full"><Landmark className="text-red-700 w-6 h-6" /></div>
        <div>
          <h2 className="font-bold text-lg leading-tight">Union Bank of India</h2>
          <p className="text-xs text-red-200">UnionTrust | AI Self-Service</p>
        </div>
      </div>
      <div className="bg-white bg-opacity-20 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border border-white border-opacity-30 text-white">
        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-sm" /> LIVE DEMO
      </div>
    </header>
  );
}