import React from 'react';
import { X } from 'lucide-react';

export default function OpenFD({
  isOpen,
  onClose,
  fdData,
  setFdData,
  fdRatesServer,
  fdsList,
  setFdsList,
  confirmBreakFd,
  setConfirmBreakFd,
  breakLoading,
  handleOpenFD,
  handleConfirmBreak,
  formatDate,
  API_BASE,
  showToast
}) {
  if (!isOpen) return null;

  // We moved your original math calculations here to keep Home.jsx clean!
  const fdRates = [
    { months: 12, rate: 7.10, label: '12 months' },
    { months: 24, rate: 7.25, label: '24 months' },
    { months: 36, rate: 7.30, label: '36 months' },
    { months: 60, rate: 7.50, label: '60 months' }
  ];
  const selectedRateObj = fdRates.find(r => r.months === Number(fdData.tenure)) || fdRates[0];
  const principal = parseFloat(fdData.amount) || 0;
  const yearsForCalc = (selectedRateObj.months || 12) / 12;
  const rateDecimal = selectedRateObj.rate / 100;
  const maturityAmount = principal * Math.pow(1 + rateDecimal, yearsForCalc);

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏛️</span>
            <h2 className="text-xl font-extrabold text-gray-800">Open Fixed Deposit</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div className="border border-gray-200 rounded-2xl p-4">
            <h3 className="font-bold text-gray-800 mb-3">Current FD Rates</h3>
            <div className="grid grid-cols-2 gap-3">
              {(fdRatesServer && fdRatesServer.fd_rates ? fdRatesServer.fd_rates.map(r => ({ months: r.tenure_months, rate: r.interest_rate, label: `${r.tenure_months} months` })) : fdRates).map(rate => (
                <button 
                  key={rate.months}
                  onClick={() => setFdData({...fdData, tenure: rate.months})}
                  className={`p-4 rounded-xl flex flex-col items-center justify-center transition border-2 
                    ${fdData.tenure === rate.months ? 'bg-red-50 border-[#d11c1c]' : 'bg-gray-50 border-transparent hover:border-gray-200'}`}
                >
                  <span className="text-sm text-gray-500 mb-1">{rate.label}</span>
                  <span className="font-black text-[#d11c1c] text-xl">{Number(rate.rate).toFixed(2)}%</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-2">Deposit Amount (₹)</label>
            <input 
              type="number" 
              value={fdData.amount} 
              onChange={e => setFdData({...fdData, amount: e.target.value})} 
              placeholder="e.g. 50000" 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 font-bold text-lg"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">Tenure</label>
            <select 
              value={fdData.tenure} 
              onChange={e => setFdData({...fdData, tenure: Number(e.target.value)})} 
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 bg-white"
            >
              {(fdRatesServer && fdRatesServer.fd_rates ? fdRatesServer.fd_rates.map(r => ({ months: r.tenure_months, rate: r.interest_rate, label: `${r.tenure_months} months` })) : fdRates).map(rate => (
                <option key={rate.months} value={rate.months}>{rate.label} — {Number(rate.rate).toFixed(2)}% p.a.</option>
              ))}
            </select>
          </div>

          {/* Maturity Calculation */}
          <div className="bg-[#fdf0f0] border border-red-100 rounded-xl p-5 mt-2 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 font-medium">Interest Rate</span>
              <span className="font-bold text-gray-900">{selectedRateObj.rate.toFixed(2)}% p.a.</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Maturity Amount (approx)</span>
              <span className="font-black text-lg text-gray-900">₹{maturityAmount.toLocaleString('en-IN', {maximumFractionDigits: 0})}</span>
            </div>
          </div>

          {/* My FDs List */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold">My FDs</div>
              <button onClick={async () => {
                const token = localStorage.getItem('token')
                if (!token) { showToast('Please login', 'error'); return }
                try {
                  const res = await fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                  if (!res.ok) { showToast('Failed to load FDs', 'error'); return }
                  const d = await res.json()
                  setFdsList(d.fds || [])
                } catch (e) { console.error(e); showToast('Error loading FDs', 'error') }
              }} className="text-sm text-indigo-600 underline">Refresh</button>
            </div>

            {fdsList.length === 0 ? (
              <div className="text-sm text-gray-500">No active Fixed Deposits.</div>
            ) : (
              <div className="space-y-3">
                {fdsList.map(fd => (
                  <div key={fd.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-gray-800">{fd.fd_number} — ₹{Number(fd.amount).toLocaleString('en-IN')}</div>
                        <div className="text-xs text-gray-500">Tenure: {fd.tenure_months} months • Rate: {Number(fd.interest_rate).toFixed(2)}%</div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-sm font-bold text-green-600">{fd.status}</div>
                        {fd.status === 'active' && (
                          <div className="mt-2">
                            {confirmBreakFd === fd.fd_number ? (
                              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
                                <button onClick={() => handleConfirmBreak(fd.fd_number)} disabled={breakLoading} className="bg-red-600 text-white px-3 py-1 rounded-lg font-bold">{breakLoading ? 'Processing...' : 'Confirm Break'}</button>
                                <button onClick={() => setConfirmBreakFd(null)} className="bg-white border border-gray-200 px-3 py-1 rounded-lg">Cancel</button>
                              </div>
                            ) : (
                              <button onClick={() => setConfirmBreakFd(fd.fd_number)} className="bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-lg hover:bg-red-50">Break FD</button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">Matures: {formatDate(fd.maturity_date)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-white border-t border-gray-100 shrink-0">
          <button onClick={handleOpenFD} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition shadow-md">
            Open FD
          </button>
        </div>

      </div>
    </div>
  );
}