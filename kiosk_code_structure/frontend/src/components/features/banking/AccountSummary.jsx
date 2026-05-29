import React from 'react';
import { X } from 'lucide-react';

export default function AccountSummary({ 
  isOpen, 
  onClose, 
  onViewStatement, 
  currentAccount, 
  customerName, 
  balance, 
  customerPhone 
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl flex flex-col h-[60%] animate-[slideUp_0.3s_ease-out]">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💼</span>
            <div>
              <h2 className="text-xl font-extrabold text-gray-800">Account Summary</h2>
              <p className="text-sm text-gray-500 font-medium">
                A/C: {currentAccount ? `XXXX XXXX ${currentAccount.slice(-4)}` : 'XXXX XXXX 4521'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          <div className="bg-gray-50 p-4 rounded-xl">
            <h3 className="text-gray-600 text-sm">Account Holder</h3>
            <div className="font-bold text-lg mt-1">{customerName || '—'}</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <h3 className="text-gray-600 text-sm">Available Balance</h3>
            <div className="font-black text-2xl mt-1">
              ₹ {balance.toLocaleString('en-IN', {minimumFractionDigits:2})}
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <h3 className="text-gray-600 text-sm">Registered Mobile</h3>
            <div className="font-bold mt-1">{customerPhone ? `+91 ${customerPhone}` : '—'}</div>
          </div>
        </div>

        <div className="p-6 bg-white border-t border-gray-100 shrink-0 flex gap-3">
          <button onClick={onViewStatement} className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold">
            View Statement
          </button>
          <button onClick={onClose} className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold">
            Close
          </button>
        </div>

      </div>
    </div>
  );
}