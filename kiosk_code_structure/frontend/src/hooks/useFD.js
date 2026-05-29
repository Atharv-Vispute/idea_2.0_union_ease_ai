import { useState } from 'react';

export const useFD = (API_BASE, showToast, token) => {
  const [fdRates, setFdRates] = useState(null);
  const [fdsList, setFdsList] = useState([]);
  const [fdLoading, setFdLoading] = useState(false);

  const fetchFDData = async () => {
    if (!token) return;
    try {
      const [r1, r2] = await Promise.all([
        fetch(`${API_BASE}/api/fd/rates`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      if (r1.ok) setFdRates(await r1.json());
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
      if (!res.ok) throw new Error('Failed to create FD');
      await fetchFDData(); // Refresh list
      showToast('FD created successfully', 'success');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setFdLoading(false);
    }
  };

  return { fdRates, fdsList, fdLoading, fetchFDData, createFD };
};