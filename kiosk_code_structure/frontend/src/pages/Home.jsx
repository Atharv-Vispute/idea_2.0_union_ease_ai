import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Landmark, Volume2, Mic, Eye, EyeOff, Home as HomeIcon, 
  ShieldCheck, ArrowLeft, LogOut, MessageCircle, 
  X, Download, Printer, Calendar, ArrowRight, AlertCircle, CheckCircle2, ShieldAlert, Lock
} from 'lucide-react';

// New folder paths
import translations from '../assets//i18n/translation.json';
import VoiceAssistant from '../components/features/ai/VoiceAssistant';
import { speak } from '../ai/speak';
import images from '../assets/images/images.png';
import AccountSummary from '../components/features/banking/AccountSummary';
import FundTransfer from '../components/features/banking/FundTransfer';
import MiniStatement from '../components/features/banking/MiniStatement';
import BlockCard from '../components/features/requests/BlockCard';
import OpenFD from '../components/features/requests/OpenFD';
import Loans from '../components/features/banking/Loans';
import Complaints from '../components/features/requests/Complaints';
import AccountModification from '../components/features/banking/AccountModification';
import DashboardGrid from '../components/features/Dashboard/DashboardGrid';
import Topbar from '../components/layout/Topbar';
import  useInactive  from '../hooks/useInactive';
import useAuth from '../hooks/useAuth';
import Footer from '../components/layout/Footer';
import { formatTimeLeft } from '../utils/timeHelpers';
import { useBanking } from '../hooks/useBanking';

export default function Home({ lang }) {

 
  const navigate = useNavigate();
  const t = translations[lang] || translations['en']; 
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  // --- 1. GLOBAL DASHBOARD STATES ---
  const [showBalance, setShowBalance] = useState(true);
  const [activeModal, setActiveModal] = useState(null); 
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [currentAccount, setCurrentAccount] = useState('')

  // --- 3. OTHER COMPONENT STATES ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [transactions, setTransactions] = useState([])
  const [fullLoading, setFullLoading] = useState(false)
  const [transferData, setTransferData] = useState({ name: '', account: '', ifsc: '', amount: '', remarks: '', isImps: true });
  const [transferLoading, setTransferLoading] = useState(false)
  const [userCards, setUserCards] = useState([
    { id: 1, type: 'Premium Debit', network: 'RuPay', number: 'XXXX XXXX XXXX 4521', expiry: '12/28', status: 'Active', bg: 'from-blue-700 to-blue-900' },
    { id: 2, type: 'Rewards Credit', network: 'Visa', number: 'XXXX XXXX XXXX 8901', expiry: '05/27', status: 'Active', bg: 'from-gray-800 to-black' }
  ]);
  const [confirmBlockId, setConfirmBlockId] = useState(null);
  const [confirmUnblockId, setConfirmUnblockId] = useState(null);
  const [blockLoadingId, setBlockLoadingId] = useState(null);
  const [fdData, setFdData] = useState({ amount: '50000', tenure: 1 });
  const [complaintData, setComplaintData] = useState({ category: 'Transaction Issue', subject: '', details: '', contact: '' });
  const [complaintResponse, setComplaintResponse] = useState(null);
  const [myComplaints, setMyComplaints] = useState([])
  const [complaintsLoading, setComplaintsLoading] = useState(false)
  const [trackTicket, setTrackTicket] = useState('')
  const [trackResult, setTrackResult] = useState(null)
  const [trackLoading, setTrackLoading] = useState(false)

  // FD states
  const [fdRatesServer, setFdRatesServer] = useState(null)
  const [fdLoading, setFdLoading] = useState(false)
  const [fdsList, setFdsList] = useState([])
  const [confirmBreakFd, setConfirmBreakFd] = useState(null)
  const [breakLoading, setBreakLoading] = useState(false)
  // Loan states
  const [loanType, setLoanType] = useState('personal')
  const [loanAmount, setLoanAmount] = useState('')
  const [loanTenure, setLoanTenure] = useState(12)
  const [loanEligibility, setLoanEligibility] = useState(null)
  const [loanLoading, setLoanLoading] = useState(false)
  const [loanResult, setLoanResult] = useState(null)
  const [loansList, setLoansList] = useState([])
  //helper function
  
 const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3500);
  };
//hooks
 
// In Home.jsx
const { isIdleLocked, unlockStep, setUnlockStep, mpin, setMpin, handleMpinSubmit, timeLeft, handleLogout } = useInactive(currentAccount, showToast);

  const { 
  acctLoading, accountProfile, editName, setEditName, editPhone, setEditPhone, 
  acctModView, setAcctModView, ekycAadhar, setEkycAadhar, ekycPan, setEkycPan, 
  ekycStatus, ekycLoading, loadAccountProfile, handleUpdateAccount, 
  fetchEKYCStatus, handleSubmitEKYC 
} = useAuth(API_BASE, showToast, setCurrentAccount, setCustomerName, setCustomerPhone, setBalance);

const { 
  miniStatement, 
  miniLoading, 
  balance, 
  setBalance, 
  fetchMiniStatement 
} = useBanking(API_BASE, showToast, currentAccount);


  const formatDate = (val) => {
    try {
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
    } catch (e) {
      return '';
    }
  };

  const formatDateTime = (val) => {
    try {
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
    } catch (e) {
      return '';
    }
  };

  // Fetch all complaints for current account
  const fetchMyComplaints = async () => {
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to view complaints', 'error'); return }
    setComplaintsLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/complaint/all`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!res.ok) { showToast('Failed to load complaints', 'error'); setMyComplaints([]); return }
      const d = await res.json()
      setMyComplaints(d.complaints || [])
      // open separate complaints window
      setActiveModal('complaint-list')
    } catch (err) {
      console.error('Error fetching complaints', err)
      showToast('Error loading complaints', 'error')
      setMyComplaints([])
    } finally { setComplaintsLoading(false) }
  }

  // Track a single complaint by ticket number
  const handleTrackTicket = async () => {
    const ticket = trackTicket.trim()
    if (!ticket) { showToast('Enter a ticket number', 'error'); return }
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to track ticket', 'error'); return }
    setTrackLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/complaint/track/${encodeURIComponent(ticket)}`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!res.ok) { const txt = await res.text().catch(()=>''); showToast(txt || 'Ticket not found', 'error'); setTrackResult(null); return }
      const d = await res.json()
      setTrackResult(d.complaint || d)
      // open separate track window
      setActiveModal('complaint-track')
    } catch (err) {
      console.error('Error tracking ticket', err)
      showToast('Error tracking ticket', 'error')
      setTrackResult(null)
    } finally { setTrackLoading(false) }
  }

  // Download full statement as CSV
  const handleDownloadStatement = () => {
    const rows = (fullStatement || []).map(tx => ([tx.id || '', tx.created_at || tx.date || '', tx.type || '', tx.amount || '', tx.description || '']))
    const header = ['id', 'date', 'type', 'amount', 'description']
    const csv = [header, ...rows].map(r => r.map(f => `"${String(f).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `statement_${currentAccount || 'account'}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const handleEndSession = () => navigate('/'); 

  // Unified tile click handler to avoid fragile inline conditionals
  const handleTileClick = (id) => {
    const map = {
      'Account Summary': 'account-summary',
      'statement': 'statement',
      'transfer': 'transfer',
      'block': 'block',
      'fd': 'fd',
      'complaint': 'complaint',
      'Loan': 'loan',
      'Account Modification': 'account-modify'
    }
    const modal = map[id] || null
    setActiveModal(modal)
  }



  // load current account saved at login
  useEffect(() => {
    try {
      const acct = localStorage.getItem('current_account') || ''
      setCurrentAccount(acct)
    } catch (e) {
      setCurrentAccount('')
    }
  }, [])

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Mini Statement Logic
  const handleDateFilter = () => {
    if (startDate && endDate) {
      const diffDays = Math.ceil(Math.abs(new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)); 
      if (diffDays > 90) showToast("Maximum statement limit is 3 months.", "error");
      else showToast("Fetching records from database...", "success");
    } else { showToast("Please select both start and end dates.", "error"); }
  };


// Remove loadAccountProfile and fetchEKYCStatus from the dependency array 
// to prevent them from causing this initialization crash
useEffect(() => {
  if (activeModal === 'account-modify') {
    loadAccountProfile(); 
    fetchEKYCStatus();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeModal]);

  // Fund Transfer Logic
  const handleConfirmTransfer = async () => {
    const transferAmount = parseFloat(transferData.amount);
    if (!transferData.account || !transferData.amount) { showToast("Please enter the Account Number and Amount.", "error"); return; }
    if (String(transferData.account).length < 6) { showToast("Incorrect Account Number. Beneficiary not found.", "error"); return; }
    if (transferAmount > balance) { showToast(`Insufficient Balance. You only have ₹${balance}.`, "error"); return; }

    const token = localStorage.getItem('token')
    if (!token) { showToast('You must login to perform transfers', 'error'); return }
    // normalize beneficiary account: trim and uppercase (supports alphanumeric IDs)
    const toAccount = String(transferData.account || '').trim().toUpperCase()
    if (!toAccount) { showToast("Please enter the Account Number and Amount.", "error"); return; }

    setTransferLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/account/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ to_account: toAccount, amount: transferAmount, description: transferData.remarks || '' })
      })

      const payloadText = await res.text().catch(() => '')
      let payload = {}
      try { payload = payloadText ? JSON.parse(payloadText) : {} } catch(e) { payload = { message: payloadText } }

      if (!res.ok) {
        const msg = payload.message || payloadText || 'Transfer failed'
        showToast(msg, 'error')
        setTransferLoading(false)
        return
      }

      showToast(payload.message || 'Transfer successful', 'success')

      // refresh account summary to get updated balance
      try {
        const sres = await fetch(`${API_BASE}/api/account/summary`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (sres.ok) {
          const data = await sres.json()
          if (data.account && data.account.balance !== undefined && data.account.balance !== null) {
            const bal = Number(data.account.balance)
            if (!Number.isNaN(bal)) setBalance(bal)
          }
        }
      } catch (e) {
        console.error('Failed to refresh summary after transfer', e)
      }

      setTransferData({name: '', account: '', ifsc: '', amount: '', remarks: '', isImps: true});
      setActiveModal(null);
    } catch (err) {
      console.error('Error performing transfer', err)
      showToast('Error performing transfer', 'error')
    } finally {
      setTransferLoading(false)
    }
  };

  // Block / Unblock Card Logic (calls backend)
  const handleBlockCard = async (id) => {
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to manage cards', 'error'); return }
    setBlockLoadingId(id)
    try {
      const res = await fetch(`${API_BASE}/api/card/block`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast(data.message || 'Failed to block card', 'error')
        return
      }
      // mark all cards as blocked (backend stores single card_status per account)
      setUserCards(prevCards => prevCards.map(card => ({ ...card, status: 'Blocked', bg: 'from-gray-300 to-gray-400' })))
      showToast(data.message || 'Card blocked successfully', 'success')
      setConfirmBlockId(null)
    } catch (err) {
      console.error('Error blocking card', err)
      showToast('Error blocking card', 'error')
    } finally {
      setBlockLoadingId(null)
    }
  }

  // Toggle balance visibility and refresh balance from backend when possible
  const handleToggleBalance = async () => {
    // toggle UI immediately
    setShowBalance(prev => !prev)

    // attempt to refresh balance from server if token present
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const res = await fetch(`${API_BASE}/api/account/balance`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!res.ok) return
      const data = await res.json()
      if (data.balance !== undefined && data.balance !== null) {
        const bal = Number(data.balance)
        if (!Number.isNaN(bal)) setBalance(bal)
      }
    } catch (err) {
      console.error('Error fetching balance', err)
    }
  }

  const handleUnblockCard = async (id) => {
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to manage cards', 'error'); return }
    setBlockLoadingId(id)
    try {
      const res = await fetch(`${API_BASE}/api/card/unblock`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast(data.message || 'Failed to unblock card', 'error')
        return
      }
      setUserCards(prevCards => prevCards.map(card => ({ ...card, status: 'Active', bg: 'from-blue-700 to-blue-900' })))
      showToast(data.message || 'Card unblocked successfully', 'success')
      setConfirmUnblockId(null)
    } catch (err) {
      console.error('Error unblocking card', err)
      showToast('Error unblocking card', 'error')
    } finally {
      setBlockLoadingId(null)
    }
  }

  // Open FD Logic (calls backend)
  const handleOpenFD = async () => {
    const amount = Number(fdData.amount)
    const tenure = Number(fdData.tenure)
    if (isNaN(amount) || amount < 1000) { showToast("Minimum FD amount is ₹1,000", "error"); return; }
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to create FD', 'error'); return }
    setFdLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/fd/create`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ amount, tenure_months: tenure })
      })
      const text = await res.text().catch(() => '')
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
      if (!res.ok) { showToast(payload.message || 'Failed to create FD', 'error'); setFdLoading(false); return }

      // Refresh balance and FD list
      try {
        const sres = await fetch(`${API_BASE}/api/account/summary`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (sres.ok) {
          const sdata = await sres.json()
          if (sdata.account && sdata.account.balance !== undefined && sdata.account.balance !== null) {
            const bal = Number(sdata.account.balance)
            if (!Number.isNaN(bal)) setBalance(bal)
          }
        }
      } catch(e) { console.error('Failed to refresh summary after FD', e) }

      // refresh FDs
      try {
        const r2 = await fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (r2.ok) {
          const d2 = await r2.json()
          setFdsList(d2.fds || [])
        }
      } catch(e) { console.error('Failed to refresh FDs', e) }

      showToast(payload.message || 'FD created successfully', 'success')
      setActiveModal(null)
    } catch (err) {
      console.error('Error creating FD', err)
      showToast('Error creating FD', 'error')
    } finally {
      setFdLoading(false)
    }
  };

  // Break FD logic
  const handleConfirmBreak = async (fdNumber) => {
    setBreakLoading(true)
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login', 'error'); setBreakLoading(false); setConfirmBreakFd(null); return }
    try {
      const res = await fetch(`${API_BASE}/api/fd/break`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ fd_number: fdNumber })
      })
      const text = await res.text().catch(() => '')
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
      if (!res.ok) { showToast(payload.message || 'Failed to break FD', 'error'); setBreakLoading(false); setConfirmBreakFd(null); return }
      showToast(payload.message || 'FD broken', 'success')
      // Refresh FDs and balance
      try {
        const r2 = await fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (r2.ok) {
          const d2 = await r2.json()
          setFdsList(d2.fds || [])
        }
        const sres = await fetch(`${API_BASE}/api/account/summary`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (sres.ok) {
          const sdata = await sres.json()
          if (sdata.account && sdata.account.balance !== undefined && sdata.account.balance !== null) {
            const bal = Number(sdata.account.balance)
            if (!Number.isNaN(bal)) setBalance(bal)
          }
        }
      } catch (e) { console.error('Failed to refresh after breaking FD', e) }
    } catch (err) {
      console.error('Error breaking FD', err)
      showToast('Error breaking FD', 'error')
    } finally {
      setBreakLoading(false)
      setConfirmBreakFd(null)
    }
  }

  // Register Complaint Logic (uses backend)
  const handleSubmitComplaint = async () => {
    if (!complaintData.subject || !complaintData.details || !complaintData.contact) {
      showToast("Please fill in all the details to register your complaint.", "error");
      return;
    }
    if (complaintData.contact.replace(/\D/g, '').length !== 10) {
      showToast("Please enter a valid 10-digit mobile number.", "error");
      return;
    }

    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login to register a complaint', 'error'); return }

    try {
      const res = await fetch(`${API_BASE}/api/complaint/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ description: complaintData.details })
      })

      const text = await res.text().catch(() => '')
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch (e) { payload = { message: text } }

      if (!res.ok) {
        showToast(payload.message || 'Failed to register complaint', 'error')
        return
      }

      setComplaintResponse(payload)
      showToast(payload.message || 'Complaint registered', 'success')
      setComplaintData({ category: 'Transaction Issue', subject: '', details: '', contact: '' })
      setActiveModal(null)
    } catch (err) {
      console.error('Error registering complaint', err)
      showToast('Error registering complaint', 'error')
    }
  };
  //new code
 

 

  return (
    <div className="min-h-screen w-screen bg-gray-200 flex items-center justify-center font-sans relative">
      <div className="w-screen bg-gray-50 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col h-screen">
        
        {/* ========================================= */}
        {/* NEW: THE IDLE LOCK SCREEN OVERLAY         */}
        {/* ========================================= */}
        {isIdleLocked && (
          <div className="absolute inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full mx-4">
              <div className="mb-4">
                <Lock className="w-12 h-12 text-[#d11c1c]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Screen Locked</h2>
              <p className="text-gray-500 mb-8">For your security, this session was hidden due to inactivity.</p>

              {unlockStep === 'prompt' ? (
                <button onClick={() => setUnlockStep('pin')} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Tap to Unlock</button>
              ) : (
                <div className="w-full flex flex-col gap-4">
                  <p className="text-sm font-bold">Enter M-PIN</p>
                  <input type="password" maxLength="4" value={mpin} onChange={(e)=>setMpin(e.target.value.replace(/\D/g,''))} className="text-center text-4xl font-bold border-b-4 border-gray-300 bg-transparent w-full" autoFocus />
                  <button onClick={handleMpinSubmit} className="mt-4 w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Unlock Session</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FLOATING TOAST UI */}
        <div className={`absolute top-6 left-1/2 transform -translate-x-1/2 z-[1000] transition-all duration-500 ease-out ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}>
          <div className={`flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl text-white font-bold tracking-wide ${toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
            {toast.type === 'error' ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            {toast.message}
          </div>
        </div>

        {/* HEADER */}
{/* TOPBAR COMPONENT */}
<Topbar 
  t={t} 
/>

        {/* MIDDLE WRAPPER */}
        <div className="flex-1 relative flex flex-col overflow-hidden">
          
          {/* DASHBOARD CONTENT */}
          <main className="flex-1 overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">{customerName ? `Welcome, ${customerName}` : t.welcome_name} 👋</h2>

            <div className="bg-red-700 rounded-2xl p-8 text-white relative shadow-lg mb-8">
              <p className="text-red-200 mb-1 font-medium">{t.avail_bal}</p>
              <h1 className="text-4xl font-bold tracking-widest mb-4">
                {showBalance ? `₹ ${balance.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : '₹ ••••••••'}
              </h1>
              <p className="text-sm text-red-200">A/C: {currentAccount ? `XXXX XXXX ${currentAccount.slice(-4)}` : 'XXXX XXXX 4521'} • {t.savings_acc}</p>
              <button onClick={handleToggleBalance} className="absolute top-1/2 transform -translate-y-1/2 right-6 bg-white bg-opacity-20 p-3 rounded-full hover:bg-opacity-40 transition-all cursor-pointer z-20">
                {showBalance ? <EyeOff className="w-6 h-6 text-white" /> : <Eye className="w-6 h-6 text-white" />}
              </button>
            </div>

            {/* MINI STATEMENT WIDGET */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="font-bold">Recent Activity</div>
                <button onClick={() => setActiveModal('statement')} className="text-sm text-indigo-600 underline">View Full Statement</button>
              </div>
              {miniLoading ? (
                <div className="text-sm text-gray-500">Loading recent transactions...</div>
              ) : miniStatement.length === 0 ? (
                <div className="text-sm text-gray-500">No recent transactions.</div>
              ) : (
                <div className="grid gap-2">
                  {miniStatement.slice(0,5).map((txn, i) => (
                    <div key={txn.id || i} className="flex items-center justify-between text-sm">
                      <div className="text-gray-700">{txn.description || 'Transaction'}</div>
                      <div className={`font-bold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>{txn.type === 'credit' ? '+' : '-'}₹{Number(txn.amount).toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mb-6 bg-white p-3 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium px-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" /> {t.ai_active}
              </div>
              <div className="flex gap-2">
                <button className="bg-red-100 text-red-700 p-2 rounded-lg hover:bg-red-700 hover:text-white transition"><Mic className="w-5 h-5" /></button>
                <button className="bg-red-100 text-red-700 p-2 rounded-lg hover:bg-red-700 hover:text-white transition"><Volume2 className="w-5 h-5" /></button>
              </div>
            </div>

        <DashboardGrid handleTileClick={handleTileClick} t={t} />
       </main>

          {/* ========================================= */}
          {/* MODALS SECTION                            */}
          {/* ========================================= */}


<VoiceAssistant 
  isOpen={activeModal === 'voice-help'} 
  onClose={() => setActiveModal(null)} 
  t={t}
  languageCode={lang === 'hi' ? 'hi-IN' : 'en-IN'}
  showToast={showToast}
/>


          <AccountSummary 
  isOpen={activeModal === 'account-summary'} 
  onClose={() => setActiveModal(null)} 
  onViewStatement={() => setActiveModal('statement')}
  currentAccount={currentAccount}
  customerName={customerName}
  balance={balance}
  customerPhone={customerPhone}
/>
          <MiniStatement 
  isOpen={activeModal === 'statement'}
  onClose={() => setActiveModal(null)}
  currentAccount={currentAccount}
  startDate={startDate}
  setStartDate={setStartDate}
  endDate={endDate}
  setEndDate={setEndDate}
  handleDateFilter={handleDateFilter}
  transactions={transactions}
  formatDate={formatDate}
  handleDownloadStatement={handleDownloadStatement}
/>

          <FundTransfer 
  isOpen={activeModal === 'transfer'}
  onClose={() => setActiveModal(null)}
  transferData={transferData}
  setTransferData={setTransferData}
  handleConfirmTransfer={handleConfirmTransfer}
  transferLoading={transferLoading}
/>

          <BlockCard 
  isOpen={activeModal === 'block'}
  onClose={() => {
    setActiveModal(null);
    setConfirmBlockId(null);
  }}
  userCards={userCards}
  confirmBlockId={confirmBlockId}
  setConfirmBlockId={setConfirmBlockId}
  handleBlockCard={handleBlockCard}
  confirmUnblockId={confirmUnblockId}
  setConfirmUnblockId={setConfirmUnblockId}
  handleUnblockCard={handleUnblockCard}
  blockLoadingId={blockLoadingId}
/>

          <OpenFD 
  isOpen={activeModal === 'fd'}
  onClose={() => setActiveModal(null)}
  fdData={fdData}
  setFdData={setFdData}
  fdRatesServer={fdRatesServer}
  fdsList={fdsList}
  setFdsList={setFdsList}
  confirmBreakFd={confirmBreakFd}
  setConfirmBreakFd={setConfirmBreakFd}
  breakLoading={breakLoading}
  handleOpenFD={handleOpenFD}
  handleConfirmBreak={handleConfirmBreak}
  formatDate={formatDate}
  API_BASE={API_BASE}
  showToast={showToast}
/>

          <Loans 
  isOpen={activeModal === 'loan'}
  onClose={() => setActiveModal(null)}
  loanType={loanType}
  setLoanType={setLoanType}
  loanAmount={loanAmount}
  setLoanAmount={setLoanAmount}
  loanTenure={loanTenure}
  setLoanTenure={setLoanTenure}
  loanEligibility={loanEligibility}
  loanResult={loanResult}
  setLoanResult={setLoanResult}
  loansList={loansList}
  setLoansList={setLoansList}
  loanLoading={loanLoading}
  setLoanLoading={setLoanLoading}
  formatDateTime={formatDateTime}
  API_BASE={API_BASE}
  showToast={showToast}
/>
<Complaints 
  activeModal={activeModal}
  setActiveModal={setActiveModal}
  complaintData={complaintData}
  setComplaintData={setComplaintData}
  handleSubmitComplaint={handleSubmitComplaint}
  fetchMyComplaints={fetchMyComplaints}
  myComplaints={myComplaints}
  complaintsLoading={complaintsLoading}
  formatDateTime={formatDateTime}
  trackTicket={trackTicket}
  setTrackTicket={setTrackTicket}
  handleTrackTicket={handleTrackTicket}
  trackResult={trackResult}
  trackLoading={trackLoading}
/>

<AccountModification 
  isOpen={activeModal === 'account-modify'}
  onClose={() => setActiveModal(null)}
  acctModView={acctModView}
  setAcctModView={setAcctModView}
  editName={editName}
  setEditName={setEditName}
  editPhone={editPhone}
  setEditPhone={setEditPhone}
  handleUpdateAccount={handleUpdateAccount}
  loadAccountProfile={loadAccountProfile}
  ekycAadhar={ekycAadhar}
  setEkycAadhar={setEkycAadhar}
  ekycPan={ekycPan}
  setEkycPan={setEkycPan}
  handleSubmitEKYC={handleSubmitEKYC}
  fetchEKYCStatus={fetchEKYCStatus}
  ekycStatus={ekycStatus}
  ekycLoading={ekycLoading}
  formatDateTime={formatDateTime}
/>

        </div>

        {/* FOOTER */}
      <Footer 
  t={t}
  onOpenVoice={() => setActiveModal('voice-help')}
  navigate={navigate}
  onLogout={handleLogout}
  timeLeft={timeLeft} // Ensure this is being passed!
/>

      </div>
    </div>
  );
}