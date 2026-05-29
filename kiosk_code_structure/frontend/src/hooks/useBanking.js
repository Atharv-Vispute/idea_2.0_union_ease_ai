import { useState, useEffect } from 'react';

export const useBanking = (API_BASE, showToast, currentAccount) => {
  const [miniStatement, setMiniStatement] = useState([]);
  const [miniLoading, setMiniLoading] = useState(false);
  const [balance, setBalance] = useState(0);

  // Fetch Mini Statement
  const fetchMiniStatement = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    setMiniLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/statement/mini`, { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      if (!res.ok) throw new Error('Failed to fetch mini statement');
      
      const d = await res.json();
      const miniRaw = (d.mini_statement?.last_5_transactions || d.transactions || []);
      setMiniStatement(Array.isArray(miniRaw) ? miniRaw : [miniRaw]);
    } catch (err) {
      console.error(err);
      showToast('Error loading recent activity', 'error');
    } finally {
      setMiniLoading(false);
    }
  };

  // Refresh Balance
  const refreshBalance = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/account/balance`, { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      if (res.ok) {
        const data = await res.json();
        setBalance(Number(data.balance));
      }
    } catch (err) {
      console.error('Balance fetch error', err);
    }
  };

  return {
    miniStatement,
    miniLoading,
    balance,
    setBalance,
    fetchMiniStatement,
    refreshBalance
  };
};