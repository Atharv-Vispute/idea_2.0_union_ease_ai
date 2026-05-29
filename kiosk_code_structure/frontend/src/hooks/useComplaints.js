import { useState } from 'react';

export const useComplaints = (API_BASE, showToast, token, complaintData, setComplaintData, trackTicket, setActiveModal) => {
  const [myComplaints, setMyComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);

  const fetchMyComplaints = async () => {
    if (!token) return showToast('Please login to view complaints', 'error');
    setComplaintsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/complaint/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Failed to load complaints', 'error');
        return;
      }
      setMyComplaints(data.complaints || []);
      setActiveModal('complaint-list');
    } catch (err) {
      console.error(err);
      showToast('Error fetching complaints', 'error');
    } finally {
      setComplaintsLoading(false);
    }
  };

  const registerComplaint = async () => {
    if (!token) return showToast('Please login to submit a complaint', 'error');
    if (!complaintData.subject?.trim() && !complaintData.details?.trim()) {
      return showToast('Please enter a subject or details for the complaint', 'error');
    }

    setComplaintsLoading(true);
    try {
      const description = `${complaintData.category}: ${complaintData.subject || ''}\n${complaintData.details || ''}\nContact: +91 ${complaintData.contact || 'N/A'}`.trim();
      const res = await fetch(`${API_BASE}/api/complaint/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ description })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Complaint registration failed', 'error');
        return;
      }
      showToast(data.message || 'Complaint registered successfully', 'success');
      setComplaintData({ category: 'Transaction Issue', subject: '', details: '', contact: '' });
      fetchMyComplaints();
    } catch (err) {
      console.error(err);
      showToast('Error registering complaint', 'error');
    } finally {
      setComplaintsLoading(false);
    }
  };

  const trackComplaint = async () => {
    if (!token) return showToast('Please login to track a complaint', 'error');
    if (!trackTicket?.trim()) return showToast('Enter a ticket number to track', 'error');

    setTrackLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/complaint/track/${encodeURIComponent(trackTicket.trim())}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Complaint not found', 'error');
        setTrackResult(null);
        return;
      }
      setTrackResult(data.complaint || null);
      setActiveModal('complaint-track');
    } catch (err) {
      console.error(err);
      showToast('Error tracking complaint', 'error');
      setTrackResult(null);
    } finally {
      setTrackLoading(false);
    }
  };

  return {
    myComplaints,
    complaintsLoading,
    trackResult,
    trackLoading,
    fetchMyComplaints,
    handleSubmitComplaint: registerComplaint,
    handleTrackTicket: trackComplaint
  };
};