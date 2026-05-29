// src/hooks/useCards.js
import { useState, useEffect } from 'react';

export const useCards = (API_BASE, showToast, token) => {
  const [userCards, setUserCards] = useState([
    { id: 1, type: 'Premium Debit', network: 'RuPay', number: 'XXXX XXXX XXXX 4521', expiry: '12/28', status: 'Active', bg: 'from-blue-700 to-blue-900' },
    { id: 2, type: 'Rewards Credit', network: 'Visa', number: 'XXXX XXXX XXXX 8901', expiry: '05/27', status: 'Active', bg: 'from-gray-800 to-black' }
  ]);
  const [confirmBlockId, setConfirmBlockId] = useState(null);
  const [confirmUnblockId, setConfirmUnblockId] = useState(null);
  const [blockLoadingId, setBlockLoadingId] = useState(null);
  const [cardsLoading, setCardsLoading] = useState(false);

  // Fetch card status from backend
  const fetchCardStatus = async () => {
    if (!token) return;
    setCardsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/card/status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // Update card status with backend data
        const cardStatus = data.card_status || 'Active';
        setUserCards(prev => prev.map(c => c.id === 1 ? { ...c, status: cardStatus === 'blocked' ? 'Blocked' : 'Active', bg: cardStatus === 'blocked' ? 'from-gray-300 to-gray-400' : 'from-blue-700 to-blue-900' } : c));
      } else {
        showToast(data.message || 'Failed to load card status', 'error');
      }
    } catch (err) {
      console.error(err);
      // Silently fail - use default state
    } finally {
      setCardsLoading(false);
    }
  };

  // Fetch card status when modal opens or token changes
  useEffect(() => {
    fetchCardStatus();
  }, [token]);

  const handleBlockCard = async (id) => {
    if (!token) return showToast('Please login', 'error');
    setBlockLoadingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/card/block`, { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUserCards(prev => prev.map(c => c.id === id ? { ...c, status: 'Blocked', bg: 'from-gray-300 to-gray-400' } : c));
        showToast(data.message || 'Card blocked successfully', 'success');
        setConfirmBlockId(null);
        setConfirmUnblockId(null);
      } else {
        showToast(data.message || 'Failed to block card', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error blocking card', 'error');
    } finally {
      setBlockLoadingId(null);
    }
  };

  const handleUnblockCard = async (id) => {
    if (!token) return showToast('Please login', 'error');
    setBlockLoadingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/card/unblock`, { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUserCards(prev => prev.map(c => c.id === id ? { ...c, status: 'Active', bg: 'from-blue-700 to-blue-900' } : c));
        showToast(data.message || 'Card unblocked successfully', 'success');
        setConfirmUnblockId(null);
        setConfirmBlockId(null);
      } else {
        showToast(data.message || 'Failed to unblock card', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error unblocking card', 'error');
    } finally {
      setBlockLoadingId(null);
    }
  };

  return { 
    userCards, 
    confirmBlockId, 
    setConfirmBlockId, 
    confirmUnblockId, 
    setConfirmUnblockId, 
    blockLoadingId, 
    handleBlockCard, 
    handleUnblockCard,
    fetchCardStatus,
    cardsLoading
  };
};