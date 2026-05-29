import React from 'react';
import { X } from 'lucide-react';

export default function AccountModification({
  isOpen,
  onClose,
  acctModView,
  setAcctModView,
  editName,
  setEditName,
  editPhone,
  setEditPhone,
  handleUpdateAccount,
  loadAccountProfile,
  ekycAadhar,
  setEkycAadhar,
  ekycPan,
  setEkycPan,
  handleSubmitEKYC,
  fetchEKYCStatus,
  ekycStatus,
  ekycLoading,
  formatDateTime
}) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚙️</span>
            <h2 className="text-xl font-extrabold text-gray-800">Account Modification</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex gap-3 items-center">
          <button 
            onClick={() => setAcctModView('profile')} 
            className={`px-4 py-2 rounded-lg font-bold ${acctModView === 'profile' ? 'bg-white border border-gray-200' : 'bg-transparent text-gray-600'}`}
          >
            Update Profile
          </button>
          <button 
            onClick={() => setAcctModView('ekyc')} 
            className={`px-4 py-2 rounded-lg font-bold ${acctModView === 'ekyc' ? 'bg-white border border-gray-200' : 'bg-transparent text-gray-600'}`}
          >
            eKYC
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {acctModView === 'profile' ? (
            <div className="space-y-4">
              <div className="text-sm text-gray-600">Update your account name or phone number.</div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Name</label>
                <input 
                  value={editName} 
                  onChange={e => setEditName(e.target.value)} 
                  placeholder="Full name" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" 
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Phone</label>
                <input 
                  value={editPhone} 
                  onChange={e => setEditPhone(e.target.value)} 
                  placeholder="10-digit phone" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" 
                />
              </div>
              <div className="flex gap-3">
                <button onClick={handleUpdateAccount} className="bg-[#d11c1c] text-white px-6 py-3 rounded-xl font-bold">Save</button>
                <button onClick={loadAccountProfile} className="bg-white border border-gray-200 px-6 py-3 rounded-xl">Reload</button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-sm text-gray-600">Submit your Aadhaar and optionally PAN for eKYC verification.</div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Aadhaar Number</label>
                <input 
                  value={ekycAadhar} 
                  onChange={e => setEkycAadhar(e.target.value.replace(/\D/g, ''))} 
                  maxLength={12} 
                  placeholder="12-digit Aadhaar" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" 
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">PAN (optional)</label>
                <input 
                  value={ekycPan} 
                  onChange={e => setEkycPan(e.target.value.toUpperCase())} 
                  maxLength={10} 
                  placeholder="ABCDE1234F" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" 
                />
              </div>
              <div className="flex gap-3">
                <button onClick={handleSubmitEKYC} disabled={ekycLoading} className="bg-[#d11c1c] text-white px-6 py-3 rounded-xl font-bold">
                  {ekycLoading ? 'Submitting...' : 'Submit eKYC'}
                </button>
                <button onClick={fetchEKYCStatus} className="bg-white border border-gray-200 px-6 py-3 rounded-xl">
                  Check Status
                </button>
              </div>
              {ekycStatus && (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  <div className="font-bold">Status: {ekycStatus.verification_status}</div>
                  <div className="text-sm text-gray-600">Verified at: {ekycStatus.verified_at ? formatDateTime(ekycStatus.verified_at) : '—'}</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-white border-t border-gray-100 shrink-0">
          <button onClick={onClose} className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold">
            Close
          </button>
        </div>

      </div>
    </div>
  );
}