import { useState } from 'react';

export const useFD = (API_BASE, showToast, token, fdData, setActiveModal, setBalance) => {
  const [fdRatesServer, setFdRatesServer] = useState(null);
  const [fdsList, setFdsList] = useState([]);
  const [fdLoading, setFdLoading] = useState(false);
  const [breakLoading, setBreakLoading] = useState(false);
  const [confirmBreakFd, setConfirmBreakFd] = useState(null);

  const fetchFDData = async () => {
    if (!token) return;
    try {
      const [r1, r2] = await Promise.all([
        fetch(`${API_BASE}/api/fd/rates`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      if (r1.ok) setFdRatesServer(await r1.json());
      if (r2.ok) {
        const d2 = await r2.json();
        setFdsList(d2.fds || []);
      }
    } catch (err) {
      console.error('Error fetching FD data', err);
    }
  };

  const createFD = async (amount, tenure) => {
    setFdLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/fd/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ amount, tenure_months: tenure })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.message || 'Failed to create FD');

      // Refresh FDs and balance
      await fetchFDData();
      try {
        const sres = await fetch(`${API_BASE}/api/account/balance`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (sres.ok) {
          const data = await sres.json();
          if (setBalance && data.balance !== undefined) setBalance(Number(data.balance));
        }
      } catch (e) { console.error('Failed to refresh balance after FD create', e); }

      showToast('FD created successfully', 'success');
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to create FD', 'error');
      return false;
    } finally {
      setFdLoading(false);
    }
  };

  const handleOpenFD = async () => {
    // fdData contains amount and tenure
    if (!fdData || !fdData.amount) { showToast('Enter deposit amount', 'error'); return; }
    const ok = await createFD(Number(fdData.amount), Number(fdData.tenure));
    if (ok) {
      if (setActiveModal) setActiveModal(null);
    }
  };

  const handleConfirmBreak = async (fd_number) => {
    if (!fd_number) return;
    setBreakLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/fd/break`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ fd_number })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.message || 'Failed to break FD');

      // Refresh list and balance
      await fetchFDData();
      try {
        const sres = await fetch(`${API_BASE}/api/account/balance`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (sres.ok) {
          const data = await sres.json();
          if (setBalance && data.balance !== undefined) setBalance(Number(data.balance));
        }
      } catch (e) { console.error('Failed to refresh balance after breaking FD', e); }

      showToast(payload.message || 'FD broken successfully', 'success');
      setConfirmBreakFd(null);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to break FD', 'error');
      return false;
    } finally {
      setBreakLoading(false);
    }
  };

  return { fdRatesServer, fdsList, setFdsList, fdLoading, breakLoading, confirmBreakFd, setConfirmBreakFd, fetchFDData, handleOpenFD, handleConfirmBreak };
};