import React from 'react';
import { X, ArrowRight } from 'lucide-react';

export default function FundTransfer({
  isOpen,
  onClose,
  transferData,
  setTransferData,
  handleConfirmTransfer,
  transferLoading
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💸</span>
            <h2 className="text-xl font-extrabold text-gray-800">Fund Transfer</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Beneficiary Name</label>
            <input 
              type="text" 
              value={transferData.name} 
              onChange={e => setTransferData({...transferData, name: e.target.value})} 
              placeholder="e.g. Suresh Kumar" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">Account Number</label>
            <input 
              type="text" 
              value={transferData.account} 
              onChange={e => setTransferData({...transferData, account: e.target.value})} 
              placeholder="e.g. UB001234567" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 uppercase"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">IFSC Code</label>
            <input 
              type="text" 
              value={transferData.ifsc} 
              onChange={e => setTransferData({...transferData, ifsc: e.target.value})} 
              placeholder="UBIN0543210" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 uppercase"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">Amount (₹)</label>
            <input 
              type="number" 
              value={transferData.amount} 
              onChange={e => setTransferData({...transferData, amount: e.target.value})} 
              placeholder="2000" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 font-bold text-lg"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">Remarks</label>
            <input 
              type="text" 
              value={transferData.remarks} 
              onChange={e => setTransferData({...transferData, remarks: e.target.value})} 
              placeholder="Payment" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl bg-gray-50">
            <div>
              <p className="font-bold text-gray-800">Transfer Mode: IMPS (Instant)</p>
              <p className="text-sm text-gray-500">Money will be transferred instantly</p>
            </div>
            <div 
              className={`w-12 h-6 rounded-full cursor-pointer relative transition-colors duration-300 ${transferData.isImps ? 'bg-red-600' : 'bg-gray-300'}`} 
              onClick={() => setTransferData({...transferData, isImps: !transferData.isImps})}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${transferData.isImps ? 'left-6' : 'left-0.5'}`}></div>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="p-6 bg-white border-t border-gray-100 shrink-0">
          <button 
            onClick={handleConfirmTransfer} 
            disabled={transferLoading} 
            className={`w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition flex items-center justify-center gap-2 shadow-md ${transferLoading ? 'opacity-60 cursor-wait' : ''}`}
          >
            {transferLoading ? 'Processing...' : 'Confirm Transfer'} <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
}