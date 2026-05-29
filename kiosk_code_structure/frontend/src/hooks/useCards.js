import { useState } from 'react';

export const useCards = (API_BASE, showToast, token) => {
  const [userCards, setUserCards] = useState([]); // Initialize with your default state
  const [blockLoading, setBlockLoading] = useState(null);

  const toggleCardStatus = async (action) => { // action: 'block' or 'unblock'
    if (!token) return;
    setBlockLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/card/${action}`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showToast(`Card ${action}ed successfully`, 'success');
        // Update local state accordingly
      }
    } catch (err) {
      showToast(`Error ${action}ing card`, 'error');
    } finally {
      setBlockLoading(false);
    }
  };

  return { userCards, blockLoading, toggleCardStatus };
};