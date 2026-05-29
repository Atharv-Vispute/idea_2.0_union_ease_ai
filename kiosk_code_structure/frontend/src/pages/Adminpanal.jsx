import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FundFlow from '../components/features/admin/FundFlow';
import ThreatReport from '../components/features/admin/ThreatReport';
import ComplaintsList from '../components/features/admin/ComplaintsList';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('fundflow');
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(false);

  const adminToken = localStorage.getItem('admin_token')?.replace(/"/g, '');
  
  useEffect(() => {
    if (!adminToken) navigate('/verify');
  }, [adminToken, navigate]);

  const fetchLoans = async () => {
    setLoadingLoans(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/loans`, { headers: { Authorization: `Bearer ${adminToken}` } });
      if (res.ok) {
        const d = await res.json();
        setLoans(d.loans || []);
      }
    } catch (e) {
      console.error(e);
    }
    setLoadingLoans(false);
  };

  useEffect(() => {
    if (tab === 'loans') fetchLoans();
  }, [tab]);

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gray-900 text-white p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">UnionTrust Security Center (Admin)</h2>
          <button 
            onClick={() => { localStorage.removeItem('admin_token'); navigate('/verify'); }} 
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition"
          >
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-200">
          {['fundflow', 'threat', 'loans', 'complaints'].map((t) => (
            <button 
              key={t}
              onClick={() => setTab(t)} 
              className={`flex-1 py-4 font-bold text-center transition ${tab === t ? 'bg-white text-blue-600 border-b-4 border-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              {t === 'fundflow' ? 'Fund Flow Graph' : t === 'threat' ? 'Threat Detection' : t === 'loans' ? 'All Loans' : 'Complaints'}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* TAB CONTENTS */}
          {tab === 'fundflow' && <FundFlow adminToken={adminToken} API_BASE={API_BASE} />}
          {tab === 'threat' && <ThreatReport adminToken={adminToken} API_BASE={API_BASE} />}
          {tab === 'complaints' && <ComplaintsList adminToken={adminToken} API_BASE={API_BASE} />}
          
          {/* LOANS TAB (Kept inline as per your original file) */}
          {tab === 'loans' && (
            <div>
              {loadingLoans && <div className="text-center py-10 font-bold text-gray-500 animate-pulse">Loading data...</div>}
              {!loadingLoans && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {loans.length ? loans.map(l => (
                    <div key={l.id} className="p-4 border rounded-xl bg-white shadow-sm">
                      <div className="text-xs font-bold text-blue-600 uppercase mb-1">{l.loan_type} LOAN</div>
                      <div className="font-black text-2xl text-gray-800 mb-2">₹{String(l.amount)}</div>
                      <div className="text-sm text-gray-600">A/C: {l.account_number}</div>
                      <div className="mt-3 inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">STATUS: {l.status}</div>
                    </div>
                  )) : <div className="col-span-2 text-center py-10 text-gray-500">No loan applications found.</div>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}