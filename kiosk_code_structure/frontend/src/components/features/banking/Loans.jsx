import React from 'react';
import { X } from 'lucide-react';

export default function Loans({
  isOpen,
  onClose,
  loanType,
  setLoanType,
  loanAmount,
  setLoanAmount,
  loanTenure,
  setLoanTenure,
  loanEligibility,
  loanResult,
  setLoanResult,
  loansList,
  setLoansList,
  loanLoading,
  setLoanLoading,
  formatDateTime,
  API_BASE,
  showToast
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏦</span>
            <h2 className="text-xl font-extrabold text-gray-800">Loans</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2">Loan Type</label>
              <select value={loanType} onChange={e=>setLoanType(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none">
                <option value="personal">Personal</option>
                <option value="home">Home</option>
                <option value="education">Education</option>
                <option value="vehicle">Vehicle</option>
                <option value="business">Business</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2">Amount (₹)</label>
              <input type="number" value={loanAmount} onChange={e=>setLoanAmount(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2">Tenure (months)</label>
              <input type="number" value={loanTenure} onChange={e=>setLoanTenure(Number(e.target.value))} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2">Eligibility</label>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm">
                {loanEligibility ? `Max eligible: ₹${Number(loanEligibility.eligible_amount).toLocaleString('en-IN')}` : 'Loading...'}
              </div>
            </div>
          </div>

          {/* Loan Info */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="font-bold mb-2">Loan Info</p>
            {loanEligibility && (
              <div className="text-sm text-gray-600">
                {loanEligibility.available_loans.map(l => (
                  <div key={l.type} className="mb-2"><strong>{l.type}</strong>: {l.interest_rate}% — Max ₹{Number(l.max_amount).toLocaleString('en-IN')} ({l.tenure_range})</div>
                ))}
              </div>
            )}
          </div>

          {/* Application Result */}
          {loanResult && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="font-bold">Application Submitted</div>
              <div className="text-sm">Status: {loanResult.loan_details.status}</div>
              <div className="text-sm">EMI: ₹{Number(loanResult.loan_details.emi).toLocaleString('en-IN')}</div>
            </div>
          )}

          {/* My Loans List */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold">My Loans</div>
              <button onClick={async () => {
                const token = localStorage.getItem('token')
                if (!token) { showToast('Please login', 'error'); return }
                try {
                  const res = await fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                  if (!res.ok) { showToast('Failed to load loans', 'error'); return }
                  const d = await res.json()
                  setLoansList(d.loans || [])
                } catch (e) { console.error(e); showToast('Error loading loans', 'error') }
              }} className="text-sm text-indigo-600 underline">Refresh</button>
            </div>

            {loansList.length === 0 ? (
              <div className="text-sm text-gray-500">No loan applications found.</div>
            ) : (
              <div className="space-y-3">
                {loansList.map(l => (
                  <div key={l.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-gray-800">{l.loan_type} — ₹{Number(l.amount).toLocaleString('en-IN')}</div>
                        <div className="text-xs text-gray-500">Tenure: {l.tenure_months} months • Interest: {Number(l.interest_rate).toFixed(2)}%</div>
                      </div>
                      <div className={`text-sm font-bold ${l.status === 'active' ? 'text-green-600' : 'text-yellow-600'}`}>{l.status}</div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">Applied: {formatDateTime(l.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-white border-t border-gray-100 shrink-0">
          <button onClick={async () => {
              if (!loanAmount || Number(loanAmount) <= 0) { showToast('Enter a valid loan amount', 'error'); return }
              setLoanLoading(true)
              try {
                const token = localStorage.getItem('token')
                if (!token) { showToast('Please login to apply for loans', 'error'); setLoanLoading(false); return }
                const res = await fetch(`${API_BASE}/api/loan/apply`, {
                  method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                  body: JSON.stringify({ loan_type: loanType, amount: Number(loanAmount), tenure_months: Number(loanTenure) })
                })
                const text = await res.text().catch(()=>'')
                let payload = {}
                try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
                if (!res.ok) { showToast(payload.message || 'Loan application failed', 'error'); setLoanLoading(false); return }
                setLoanResult(payload)
                showToast(payload.message || 'Loan applied', 'success')
                
                try {
                  const r2 = await fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                  if (r2.ok) {
                    const d2 = await r2.json()
                    setLoansList(d2.loans || [])
                  }
                } catch(e) { console.error('Failed to refresh loans', e) }
                onClose()
              } catch (err) {
                console.error('Loan apply error', err)
                showToast('Error applying for loan', 'error')
              } finally { setLoanLoading(false) }
            }} className={`w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition flex items-center justify-center gap-2 ${loanLoading ? 'opacity-60 cursor-wait' : ''}`}>
            {loanLoading ? 'Processing...' : 'Apply for Loan'}
          </button>
        </div>

      </div>
    </div>
  );
}