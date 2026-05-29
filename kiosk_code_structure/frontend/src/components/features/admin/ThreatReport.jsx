import React, { useState, useEffect } from 'react';

export default function ThreatReport({ adminToken, API_BASE }) {
  const [attack, setAttack] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAttack = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/admin/attack-prediction`, { 
          headers: { Authorization: `Bearer ${adminToken}` } 
        });
        if (!res.ok) throw new Error('Failed');
        const d = await res.json();
        setAttack(d);
      } catch (e) { 
        console.error(e); 
      }
      setLoading(false);
    };

    if (adminToken) fetchAttack();
  }, [API_BASE, adminToken]);

  return (
    <div>
      <h3 className="font-bold mb-4 text-gray-800">High-Risk Accounts</h3>
      {loading && <div className="text-center py-10 font-bold text-gray-500 animate-pulse">Loading data...</div>}
      
      {!loading && (
        <div className="grid gap-4">
          {attack?.risk_report?.length ? attack.risk_report.map(r => (
            <div key={r.account_number} className={`p-4 border-l-4 rounded-lg bg-white shadow-sm ${r.risk_level === 'high' ? 'border-red-600' : 'border-yellow-400'}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-lg">{r.account_number}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${r.risk_level === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {r.risk_level.toUpperCase()} RISK (Score: {r.risk_score})
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <strong>Flags:</strong> {r.recent_events?.map(e => e.event_type).join(', ') || 'Failed login attempts'}
              </div>
            </div>
          )) : (
            <div className="p-4 bg-green-50 text-green-700 rounded-lg">No suspicious accounts found. System is secure.</div>
          )}
        </div>
      )}
    </div>
  );
}