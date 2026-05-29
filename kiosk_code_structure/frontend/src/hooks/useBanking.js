import { useState } from 'react';
import { fetchWithAuth } from '../api/apiClient';

export const useBanking = (API_BASE, showToast, currentAccount, transferData, setTransferData, setActiveModal) => {
  // States for Balance & Mini Statement
  const [balance, setBalance] = useState(0);
  const [miniStatement, setMiniStatement] = useState([]);
  const [miniLoading, setMiniLoading] = useState(false);
  
  // States for Full Statement
  const [transactions, setTransactions] = useState([]);
  const [statementLoading, setStatementLoading] = useState(false);
  
  // State for Transfers
  const [transferLoading, setTransferLoading] = useState(false);

  // 1. Fetch Mini Statement (Last 5 transactions)
  const fetchMiniStatement = async () => {
    setMiniLoading(true);
    try {
      const d = await fetchWithAuth('/api/statement/mini');
      const miniRaw = (d?.mini_statement?.last_5_transactions || d?.transactions || d?.mini_statement || []);
      setMiniStatement(Array.isArray(miniRaw) ? miniRaw : [miniRaw]);
    } catch (err) {
      console.error('Failed to fetch mini statement', err);
    } finally {
      setMiniLoading(false);
    }
  };

  // 2. Fetch Full Statement (With optional date filters)
// 2. Fetch Full Statement (With optional date filters)
  const fetchTransactions = async (start = '', end = '') => {
    setStatementLoading(true);
    try {
      let endpoint = '/api/statement/full';
      if (start && end) {
        // backend expects from_date & to_date
        endpoint += `?from_date=${start}&to_date=${end}`;
      }

      const data = await fetchWithAuth(endpoint);
      console.log('Backend Statement Data:', data);
      const fetchedTxns = data.transactions || data.statement?.transactions || data.full_statement || data.data || data || [];
      setTransactions(Array.isArray(fetchedTxns) ? fetchedTxns : [fetchedTxns]);
    } catch (err) {
      console.error('Error fetching full statement', err);
      showToast('Failed to load transactions', 'error');
      setTransactions([]);
    } finally {
      setStatementLoading(false);
    }
  };

  // 3. Download Statement as CSV
  const handleDownloadStatement = () => {
    if (!transactions || transactions.length === 0) {
      showToast("No transactions to download", "error");
      return;
    }

    const rows = transactions.map(tx => ([
      tx.id || '', 
      tx.created_at || tx.date || '', 
      tx.type || '', 
      tx.amount || '', 
      tx.description || 'Transaction'
    ]));
    
    const header = ['Transaction ID', 'Date', 'Type', 'Amount', 'Description'];
    const csv = [header, ...rows].map(r => r.map(f => `"${String(f).replace(/"/g, '""')}"`).join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statement_${currentAccount || 'account'}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // 4. Handle Fund Transfers
  const handleConfirmTransfer = async () => {
    const transferAmount = parseFloat(transferData?.amount);
    
    if (!transferData?.account || !transferData?.amount) { 
      showToast("Please enter the Account Number and Amount.", "error"); 
      return; 
    }
    if (String(transferData.account).length < 6) { 
      showToast("Incorrect Account Number. Beneficiary not found.", "error"); 
      return; 
    }
    if (transferAmount > balance) { 
      showToast(`Insufficient Balance. You only have ₹${balance}.`, "error"); 
      return; 
    }

    const token = localStorage.getItem('token');
    if (!token) { showToast('You must login to perform transfers', 'error'); return; }
    
    const toAccount = String(transferData.account).trim().toUpperCase();

    setTransferLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/account/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ 
          to_account: toAccount, 
          amount: transferAmount, 
          description: transferData.remarks || 'Fund Transfer' 
        })
      });

      const payloadText = await res.text().catch(() => '');
      let payload = {};
      try { payload = payloadText ? JSON.parse(payloadText) : {}; } catch(e) { payload = { message: payloadText }; }

      if (!res.ok) {
        showToast(payload.message || 'Transfer failed', 'error');
        return;
      }

      showToast(payload.message || 'Transfer successful', 'success');

      // Refresh balance after successful transfer
      try {
        const sres = await fetch(`${API_BASE}/api/account/balance`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (sres.ok) {
          const data = await sres.json();
          if (data.balance !== undefined && data.balance !== null) {
            setBalance(Number(data.balance));
          }
        }
      } catch (e) {
        console.error('Failed to refresh balance after transfer', e);
      }

      // Reset form and close modal
      if (setTransferData) setTransferData({name: '', account: '', ifsc: '', amount: '', remarks: '', isImps: true});
      if (setActiveModal) setActiveModal(null);
      
      // Refresh mini statement to show the new transfer
      fetchMiniStatement();

    } catch (err) {
      console.error('Error performing transfer', err);
      showToast('Error performing transfer', 'error');
    } finally {
      setTransferLoading(false);
    }
  };

  return { 
    miniStatement, 
    miniLoading, 
    balance, 
    setBalance, 
    fetchMiniStatement, 
    transactions, 
    statementLoading,
    fetchTransactions, 
    handleDownloadStatement, 
    handleConfirmTransfer, 
    transferLoading 
  };
};