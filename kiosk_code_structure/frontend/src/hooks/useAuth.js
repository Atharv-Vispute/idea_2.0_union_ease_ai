import { useState } from 'react';

export default function useAuth(API_BASE, showToast, setCurrentAccount, setCustomerName, setCustomerPhone, setBalance) {
  const [acctLoading, setAcctLoading] = useState(false);
  const [accountProfile, setAccountProfile] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [acctModView, setAcctModView] = useState('profile');
  const [ekycAadhar, setEkycAadhar] = useState('');
  const [ekycPan, setEkycPan] = useState('');
  const [ekycStatus, setEkycStatus] = useState(null);
  const [ekycLoading, setEkycLoading] = useState(false);

  const loadAccountProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) { showToast('Please login', 'error'); return; }
    setAcctLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/customer/profile`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!res.ok) { showToast('Failed to load profile', 'error'); setAcctLoading(false); return; }
      const d = await res.json();
      setAccountProfile(d.profile || null);
      setEditName(d.profile?.name || '');
      setEditPhone(d.profile?.phone || '');
      if (d.profile) {
        if (d.profile.name) setCustomerName(d.profile.name);
        if (d.profile.phone) setCustomerPhone(d.profile.phone);
        if (d.profile.account_number) {
            setCurrentAccount(d.profile.account_number);
            localStorage.setItem('current_account', d.profile.account_number);
        }
        if (d.profile.balance !== undefined) setBalance(Number(d.profile.balance));
      }
    } catch (e) { showToast('Error loading profile', 'error'); } finally { setAcctLoading(false); }
  };

  const handleUpdateAccount = async () => {
    const token = localStorage.getItem('token');
    if (!token) { showToast('Please login', 'error'); return; }
    try {
      const res = await fetch(`${API_BASE}/api/customer/update`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: editName, phone: editPhone })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(data.message || 'Update failed', 'error'); return; }
      showToast('Account updated', 'success');
      setCustomerName(editName);
      setCustomerPhone(editPhone);
      loadAccountProfile();
    } catch (err) { showToast('Error updating account', 'error'); }
  };

  const fetchEKYCStatus = async () => {
    const token = localStorage.getItem('token');
    if (!token) { setEkycStatus(null); return; }
    try {
      const res = await fetch(`${API_BASE}/api/ekyc/status`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!res.ok) { setEkycStatus(null); return; }
      const d = await res.json();
      setEkycStatus(d.ekyc || { verification_status: d.verification_status });
    } catch (e) { setEkycStatus(null); }
  };

  const handleSubmitEKYC = async () => {
    if (!/^[0-9]{12}$/.test(ekycAadhar)) { showToast('Enter valid 12-digit Aadhaar', 'error'); return; }
    const token = localStorage.getItem('token');
    if (!token) { showToast('Please login', 'error'); return; }
    setEkycLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/ekyc/submit`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ aadhar_number: ekycAadhar, pan_number: ekycPan || null })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(data.message || 'eKYC failed', 'error'); setEkycLoading(false); return; }
      showToast('eKYC submitted', 'success');
      fetchEKYCStatus();
    } catch (err) { showToast('Error submitting eKYC', 'error'); } finally { setEkycLoading(false); }
  };

  return { acctLoading, accountProfile, editName, setEditName, editPhone, setEditPhone, acctModView, setAcctModView, ekycAadhar, setEkycAadhar, ekycPan, setEkycPan, ekycStatus, ekycLoading, loadAccountProfile, handleUpdateAccount, fetchEKYCStatus, handleSubmitEKYC };
}