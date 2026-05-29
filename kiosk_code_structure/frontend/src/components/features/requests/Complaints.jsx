import React from 'react';
import { X } from 'lucide-react';

export default function Complaints({
  activeModal,
  setActiveModal,
  complaintData,
  setComplaintData,
  handleSubmitComplaint,
  fetchMyComplaints,
  myComplaints,
  complaintsLoading,
  formatDateTime,
  trackTicket,
  setTrackTicket,
  handleTrackTicket,
  trackResult,
  trackLoading
}) {
  // If none of the complaint modals are active, don't render anything
  if (
    activeModal !== 'complaint' && 
    activeModal !== 'complaint-list' && 
    activeModal !== 'complaint-track'
  ) {
    return null;
  }

  return (
    <>
      {/* 1. MAIN REGISTER COMPLAINT MODAL */}
      {activeModal === 'complaint' && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
            
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📝</span>
                <h2 className="text-xl font-extrabold text-gray-800">Register Complaint</h2>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
              <div>
                <label className="block text-gray-700 font-bold mb-2">Complaint Category</label>
                <select 
                  value={complaintData.category} 
                  onChange={e => setComplaintData({...complaintData, category: e.target.value})} 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 bg-white"
                >
                  <option value="Transaction Issue">Transaction Issue</option>
                  <option value="Card Issue">Card Issue</option>
                  <option value="Account Login Issue">Account Login Issue</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Subject</label>
                <input 
                  type="text" 
                  value={complaintData.subject} 
                  onChange={e => setComplaintData({...complaintData, subject: e.target.value})} 
                  placeholder="Brief description of your issue" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Details</label>
                <textarea 
                  value={complaintData.details} 
                  onChange={e => setComplaintData({...complaintData, details: e.target.value})} 
                  placeholder="Explain your issue in detail..." 
                  rows="4" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 resize-none"
                ></textarea>
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2">Contact Number</label>
                <div className="flex items-center border border-gray-300 rounded-xl px-4 py-3 focus-within:border-red-600 transition-colors bg-white">
                  <span className="text-gray-500 font-bold mr-2">+91</span>
                  <input 
                    type="text" 
                    maxLength="10" 
                    value={complaintData.contact} 
                    onChange={e => setComplaintData({...complaintData, contact: e.target.value.replace(/\D/g, '')})} 
                    placeholder="9876543210" 
                    className="flex-1 outline-none bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border-t border-gray-100 shrink-0">
              <button 
                onClick={handleSubmitComplaint} 
                className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition shadow-md"
              >
                Submit Complaint
              </button>
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button 
                  onClick={fetchMyComplaints} 
                  className={`w-full py-3 rounded-xl font-bold ${complaintsLoading ? 'bg-gray-300 text-gray-700' : 'bg-white border border-gray-200 text-gray-800 hover:shadow-sm'}`}
                >
                  {complaintsLoading ? 'Loading...' : 'View My Complaints'}
                </button>
                <div className="flex gap-2">
                  <input 
                    value={trackTicket} 
                    onChange={e => setTrackTicket(e.target.value)} 
                    placeholder="Enter ticket #" 
                    className="flex-1 border border-gray-300 rounded-xl px-3 py-2 outline-none" 
                  />
                  <button 
                    onClick={handleTrackTicket} 
                    className={`px-4 py-2 rounded-xl font-bold bg-white border border-gray-200 ${trackLoading ? 'opacity-60' : 'hover:shadow-sm'}`}
                  >
                    {trackLoading ? 'Searching...' : 'Track'}
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Use "View My Complaints" to open your complaints list, or use "Track" to open a ticket tracker window.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY COMPLAINTS LIST MODAL */}
      {activeModal === 'complaint-list' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[85%] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg">My Complaints</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                <X className="w-5 h-5 text-gray-600"/>
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {myComplaints.length === 0 ? (
                <div className="text-sm text-gray-500">No complaints found. You can submit a new complaint from the Register Complaint screen.</div>
              ) : (
                myComplaints.map(c => (
                  <div key={c.id} className="p-3 bg-white rounded-lg border border-gray-100">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="font-bold">{c.ticket_number} — {c.category}</div>
                        <div className="text-sm text-gray-600 mt-1">{c.description}</div>
                        <div className="text-xs text-gray-400 mt-2">Raised: {formatDateTime(c.created_at)}</div>
                      </div>
                      <div className="text-sm font-bold text-indigo-600">{c.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. TRACK COMPLAINT MODAL */}
      {activeModal === 'complaint-track' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[70%] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg">Track Complaint</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                <X className="w-5 h-5 text-gray-600"/>
              </button>
            </div>
            <div className="p-6">
              {!trackResult ? (
                <div className="text-sm text-gray-500">No ticket information found. Try searching a valid ticket number.</div>
              ) : (
                <div className="p-3 bg-white rounded-lg border border-gray-100">
                  <div className="font-bold">{trackResult.ticket_number} — {trackResult.category || ''}</div>
                  <div className="text-sm text-gray-600 mt-2">{trackResult.description || ''}</div>
                  <div className="text-xs text-gray-400 mt-3">Status: <span className="font-bold">{trackResult.status}</span></div>
                  <div className="text-xs text-gray-400">Raised: {formatDateTime(trackResult.created_at)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}