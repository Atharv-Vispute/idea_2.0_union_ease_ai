import React from 'react';
import { X, Calendar, Download, Printer } from 'lucide-react';

export default function MiniStatement({
  isOpen,
  onClose,
  currentAccount,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  handleDateFilter,
  transactions,
  formatDate,
  handleDownloadStatement
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <h2 className="text-xl font-extrabold text-gray-800">Mini Statement</h2>
              <p className="text-sm text-gray-500 font-medium">
                A/C: {currentAccount ? `XXXX XXXX ${currentAccount.slice(-4)}` : 'XXXX XXXX 4521'} • Last 10 transactions
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Date Filters */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between shrink-0">
          <div className="flex items-center gap-2 w-full">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)} 
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-red-500 flex-1"
            />
            <span className="text-gray-400 font-bold">to</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)} 
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-red-500 flex-1"
            />
          </div>
          <button 
            onClick={handleDateFilter} 
            className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-gray-900 transition w-full sm:w-auto"
          >
            Filter
          </button>
        </div>

        {/* Transactions List */}
        <div className="flex-1 overflow-y-auto p-2">
          <div className="border border-gray-100 rounded-2xl m-4 overflow-hidden shadow-sm bg-white">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No transactions available.</div>
            ) : (
              transactions.map((txn, idx) => (
                <div key={txn.id || idx} className={`flex justify-between items-center p-5 ${idx !== transactions.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div>
                    <h4 className="font-bold text-gray-800">{txn.description || txn.title || 'Transaction'}</h4>
                    <p className="text-sm text-gray-400 mt-1">{formatDate(txn.created_at || txn.date)}</p>
                  </div>
                  <div className={`text-lg font-extrabold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.type === 'credit' ? '+' : '-'}₹{Number(txn.amount).toLocaleString('en-IN')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-white border-t border-gray-100 flex gap-4 shrink-0">
          <button 
            onClick={handleDownloadStatement} 
            className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition"
          >
            <Download className="w-5 h-5" /> Download CSV
          </button>
          <button 
            onClick={() => window.print()} 
            className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition"
          >
            <Printer className="w-5 h-5" /> Print
          </button>
        </div>

      </div>
    </div>
  );
}