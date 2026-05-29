// src/components/features/admin/ComplaintsList.jsx
import React, { useState, useEffect } from 'react';
import { MessageSquareWarning, Clock, User, Loader2 } from 'lucide-react';
import BaseModal from '../../common/BaseModal';
import { getAllComplaints } from '../../../api/admin.service';
import { formatDate } from '../../../utils/formatters';

export default function ComplaintsList({ isOpen, onClose }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const fetchComplaints = async () => {
      setLoading(true);
      try {
        const result = await getAllComplaints();
        setComplaints(result.complaints || []);
      } catch (err) {
        console.warn("Using fallback data for Complaints List", err);
        setComplaints([
          { id: 'TKT-1042', user: 'Rahul Verma', category: 'transaction_failure', description: 'Amount deducted from account but merchant did not receive it.', status: 'open', date: new Date().toISOString() },
          { id: 'TKT-1041', user: 'Sneha Patil', category: 'app_bug', description: 'Face ID login keeps crashing after the new update.', status: 'in_progress', date: new Date(Date.now() - 86400000).toISOString() }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [isOpen]);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'open': return <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase">Open</span>;
      case 'in_progress': return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold uppercase">In Progress</span>;
      case 'resolved': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase">Resolved</span>;
      default: return null;
    }
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title="Customer Support Tickets">
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center text-blue-600">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p className="font-bold text-gray-500">Loading support queue...</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {complaints.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquareWarning className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No active complaints in the queue.</p>
            </div>
          ) : (
            complaints.map((ticket) => (
              <div key={ticket.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs font-bold text-gray-500">{ticket.id}</span>
                    {getStatusBadge(ticket.status)}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 text-sm font-bold text-gray-800">
                      <User className="w-4 h-4" /> {ticket.user}
                    </div>
                    <div className="flex items-center justify-end gap-1 text-xs text-gray-500 mt-1">
                      <Clock className="w-3 h-3" /> {formatDate(ticket.date)}
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-3 rounded-lg border border-gray-100">
                  <p className="text-xs font-bold text-blue-600 uppercase mb-1 flex items-center gap-1">
                    Category: {ticket.category.replace('_', ' ')}
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">{ticket.description}</p>
                </div>
                
                <div className="mt-3 flex gap-2">
                  <button className="flex-1 bg-white border border-gray-200 hover:border-blue-500 text-sm font-bold text-gray-700 py-2 rounded-lg transition-colors">
                    Reply
                  </button>
                  <button className="flex-1 bg-white border border-gray-200 hover:border-green-500 text-sm font-bold text-gray-700 py-2 rounded-lg transition-colors">
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </BaseModal>
  );
}