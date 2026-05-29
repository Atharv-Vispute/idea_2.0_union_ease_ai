import React, { useState, useEffect } from 'react';

export default function ComplaintsList({ adminToken, API_BASE }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/admin/complaints`, { 
          headers: { Authorization: `Bearer ${adminToken}` } 
        });
        if (!res.ok) throw new Error('Failed');
        const d = await res.json();
        setComplaints(d.complaints || []);
      } catch (e) { 
        console.error(e); 
      }
      setLoading(false);
    };

    if (adminToken) fetchComplaints();
  }, [API_BASE, adminToken]);

  return (
    <div>
      <h3 className="font-bold mb-4 text-gray-800">Support Tickets</h3>
      {loading && <div className="text-center py-10 font-bold text-gray-500 animate-pulse">Loading data...</div>}
      
      {!loading && (
        <div className="grid gap-4">
          {complaints.length ? complaints.map(c => (
            <div key={c.id} className="p-4 border rounded-xl bg-white shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-gray-800">{c.ticket_number}</span>
                <span className="text-xs font-bold bg-gray-200 text-gray-700 px-2 py-1 rounded uppercase">{c.category}</span>
              </div>
              <p className="text-gray-600 text-sm">{c.description}</p>
              <div className="mt-2 text-xs text-gray-400">From A/C: {c.account_number}</div>
            </div>
          )) : (
            <div className="text-center py-10 text-gray-500">No active complaints.</div>
          )}
        </div>
      )}
    </div>
  );
}