import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Landmark, Volume2, Mic, Eye, EyeOff, Home as HomeIcon, 
  ShieldCheck, ArrowLeft, LogOut, MessageCircle, 
  X, Download, Printer, Calendar, ArrowRight, AlertCircle, CheckCircle2, ShieldAlert, Lock
} from 'lucide-react';
import translations from './translation.json';
import VoiceAssistant from './components/VoiceAssistant';
import { speak } from './ai/speak';
import images from './images.png'

export default function Home({ lang }) {
  const navigate = useNavigate();
  const t = translations[lang] || translations['en']; 
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  // --- 1. GLOBAL DASHBOARD STATES ---
  const [showBalance, setShowBalance] = useState(true);
  const [timeLeft, setTimeLeft] = useState(600);
  const [activeModal, setActiveModal] = useState(null);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [balance, setBalance] = useState(123456.78);
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [currentAccount, setCurrentAccount] = useState('')

  // --- 2. NEW: IDLE LOCK STATES ---
  const [isIdleLocked, setIsIdleLocked] = useState(false);
  const [unlockStep, setUnlockStep] = useState('prompt'); // 'prompt' or 'pin'
  const [mpin, setMpin] = useState('');

  // --- 3. OTHER COMPONENT STATES ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [transactions, setTransactions] = useState([])
  const [miniStatement, setMiniStatement] = useState([])
  const [miniLoading, setMiniLoading] = useState(false)
  const [fullStatement, setFullStatement] = useState([])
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
  const fdRates = [
    { months: 12, rate: 7.10, label: '12 months' },
    { months: 24, rate: 7.25, label: '24 months' },
    { months: 36, rate: 7.30, label: '36 months' },
    { months: 60, rate: 7.50, label: '60 months' }
  ];
  const selectedRateObj = fdRates.find(r => r.months === Number(fdData.tenure)) || fdRates[0];
  const principal = parseFloat(fdData.amount) || 0;
  const yearsForCalc = (selectedRateObj.months || 12) / 12;
  const rateDecimal = selectedRateObj.rate / 100;
  const maturityAmount = principal * Math.pow(1 + rateDecimal, yearsForCalc);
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
  // Account modification / eKYC states
  const [accountProfile, setAccountProfile] = useState(null)
  const [acctLoading, setAcctLoading] = useState(false)
  const [acctModView, setAcctModView] = useState('profile') // 'profile' | 'ekyc'
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [ekycAadhar, setEkycAadhar] = useState('')
  const [ekycPan, setEkycPan] = useState('')
  const [ekycStatus, setEkycStatus] = useState(null)
  const [ekycLoading, setEkycLoading] = useState(false)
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


  // --- HELPER FUNCTIONS ---
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3500);
  };

  // Safe date formatting helpers to avoid crashes when date values are missing/invalid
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

  const handleLogoutFromLock = () => {
    try { localStorage.removeItem('token'); } catch (e) {}
    try { localStorage.removeItem('current_account'); } catch (e) {}
    setIsIdleLocked(false);
    setUnlockStep('prompt');
    navigate('/');
  };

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

  // --- NEW: INACTIVITY TRACKER LOGIC ---
  useEffect(() => {
    let idleTimer;

    const handleUserActivity = () => {
      // If the screen is already locked, don't keep resetting the timer
      if (!isIdleLocked) {
        clearTimeout(idleTimer);
        // Set lock timer for 10 seconds (10000 ms)
        idleTimer = setTimeout(() => {
          setIsIdleLocked(true);
          setUnlockStep('prompt'); // Reset to the "Tap to unlock" screen
          if (t.session_locked) {
            speak(t.session_locked, lang);
          }
        }, 20000); 
      }
    };

    // Start the timer initially
    handleUserActivity();

    // Listen for ANY interaction to prove the user is still there
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('mousedown', handleUserActivity);
    window.addEventListener('keypress', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity);

    // Cleanup listeners when component unmounts
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('mousedown', handleUserActivity);
      window.removeEventListener('keypress', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
    };
  }, [isIdleLocked]); // Re-bind if lock state changes

  // load current account saved at login
  useEffect(() => {
    try {
      const acct = localStorage.getItem('current_account') || ''
      setCurrentAccount(acct)
    } catch (e) {
      setCurrentAccount('')
    }
  }, [])

  // Fetch account summary from backend when token is present
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return

    const fetchSummary = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/account/summary`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (!res.ok) {
          const errText = await res.text().catch(() => '')
          console.error('Failed to fetch account summary', errText)
          showToast('Failed to load account summary. Please login again.', 'error')
          return
        }
        const data = await res.json()
        if (data.account) {
          setCustomerName(data.account.name || '')
          // balance may arrive as string from Postgres, convert to number
          if (data.account.balance !== undefined && data.account.balance !== null) {
            const bal = Number(data.account.balance)
            if (!Number.isNaN(bal)) setBalance(bal)
          }
          if (data.account.account_number) setCurrentAccount(data.account.account_number)
          if (data.account.phone) setCustomerPhone(data.account.phone)
        }
      } catch (err) {
        console.error('Error fetching account summary', err)
      }
    }

    fetchSummary()
  }, [])

  // Fetch mini-statement for dashboard (last 5-10 txns)
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    const fetchMini = async () => {
      setMiniLoading(true)
      try {
        const res = await fetch(`${API_BASE}/api/statement/mini`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (!res.ok) { setMiniStatement([]); return }
        const d = await res.json()
        // Backend returns { mini_statement: { last_5_transactions: [...] } }
        const miniRaw = (d && (d.mini_statement?.last_5_transactions || d.last_5_transactions || d.transactions || d.statement?.transactions)) || []
        const mini = Array.isArray(miniRaw) ? miniRaw : (miniRaw ? [miniRaw] : [])
        setMiniStatement(mini)
      } catch (err) {
        console.error('Error fetching mini statement', err)
        setMiniStatement([])
      } finally { setMiniLoading(false) }
    }
    fetchMini()
  }, [])

  const handleMpinSubmit = () => {
    // Use last 4 digits of `current_account` if available, otherwise fall back to demo 4521
    const last4 = (currentAccount || '').slice(-4) || '4521'
    if (mpin === last4) {
      setIsIdleLocked(false);
      setMpin('');
      setUnlockStep('prompt');
      showToast("Session Unlocked Successfully", "success");
      if (t.session_unlocked) {
        speak(t.session_unlocked, lang);
      }
    } else {
      showToast(`Incorrect M-PIN. Try ${last4} for this demo.`, "error");
      setMpin('');
    }
  };


  // Timer Logic
  useEffect(() => {
    if (timeLeft <= 0) { handleEndSession(); return; }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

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

  // Fetch transactions when statement modal opens
  useEffect(() => {
    if (activeModal !== 'statement') return
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
    const token = localStorage.getItem('token')
    if (!token) return

    const fetchTransactions = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/statement/full`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (!res.ok) {
          const errText = await res.text().catch(() => '')
          console.error('Failed to fetch transactions', errText)
          showToast('Failed to load transactions', 'error')
          setFullStatement([])
          return
        }
        const data = await res.json()
        // Backend returns { statement: { transactions: [...] } }
        const fullRaw = (data && (data.statement?.transactions || data.transactions || data.statement || [])) || []
        const txnsArray = Array.isArray(fullRaw) ? fullRaw : (fullRaw ? (fullRaw.transactions ? (Array.isArray(fullRaw.transactions) ? fullRaw.transactions : [fullRaw.transactions]) : [fullRaw]) : [])
        setFullStatement(txnsArray)
        setTransactions(txnsArray)
        showToast('Transactions loaded', 'success')
      } catch (err) {
        console.error('Error fetching transactions', err)
        showToast('Error loading transactions', 'error')
        setFullStatement([])
        setTransactions([])
      }
    }

    fetchTransactions()
  }, [activeModal])

  // Fetch card status from backend when Card Management modal opens
  useEffect(() => {
    if (activeModal !== 'block') return
    const token = localStorage.getItem('token')
    if (!token) return

    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/card/status`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (!res.ok) return
        const data = await res.json()
        const status = (data.card_status || '').toLowerCase()
        if (status === 'blocked') {
          setUserCards(prev => prev.map(c => ({ ...c, status: 'Blocked', bg: 'from-gray-300 to-gray-400' })))
        } else {
          setUserCards(prev => prev.map((c, idx) => ({ ...c, status: 'Active', bg: idx === 1 ? 'from-gray-800 to-black' : 'from-blue-700 to-blue-900' })))
        }
      } catch (err) {
        console.error('Error fetching card status', err)
      }
    }

    fetchStatus()
  }, [activeModal])

  // Fetch FD rates and user's FDs when FD modal opens
  useEffect(() => {
    if (activeModal !== 'fd') return
    const token = localStorage.getItem('token')
    if (!token) return

    const fetchData = async () => {
      try {
        const [r1, r2] = await Promise.all([
          fetch(`${API_BASE}/api/fd/rates`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
        ])
        if (r1.ok) {
          const d1 = await r1.json()
          setFdRatesServer(d1)
        }
        if (r2.ok) {
          const d2 = await r2.json()
          setFdsList(d2.fds || [])
        }
      } catch (err) {
        console.error('Error fetching FD data', err)
      }
    }

    fetchData()
  }, [activeModal])

  // Load account profile and eKYC status when account-modify modal opens
  useEffect(() => {
    if (activeModal !== 'account-modify') return
    loadAccountProfile()
    fetchEKYCStatus()
  }, [activeModal])

  const loadAccountProfile = async () => {
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login', 'error'); return }
    setAcctLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/customer/profile`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!res.ok) { showToast('Failed to load profile', 'error'); setAcctLoading(false); return }
      const d = await res.json()
      setAccountProfile(d.profile || null)
      setEditName(d.profile?.name || '')
      setEditPhone(d.profile?.phone || '')
      // update top-level dashboard fields so changes reflect immediately
      if (d.profile) {
        if (d.profile.name) setCustomerName(d.profile.name)
        if (d.profile.phone) setCustomerPhone(d.profile.phone)
        if (d.profile.account_number) {
          setCurrentAccount(d.profile.account_number)
          try { localStorage.setItem('current_account', d.profile.account_number) } catch(e) {}
        }
        if (d.profile.balance !== undefined && d.profile.balance !== null) {
          const bal = Number(d.profile.balance)
          if (!Number.isNaN(bal)) setBalance(bal)
        }
      }
    } catch (e) {
      console.error('Error loading profile', e)
      showToast('Error loading profile', 'error')
    } finally { setAcctLoading(false) }
  }

  const handleUpdateAccount = async () => {
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login', 'error'); return }
    try {
      const res = await fetch(`${API_BASE}/api/customer/update`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: editName, phone: editPhone })
      })
      const text = await res.text().catch(()=>'')
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
      if (!res.ok) { showToast(payload.message || 'Update failed', 'error'); return }
      showToast(payload.message || 'Account updated', 'success')
      // Optimistically update dashboard fields immediately
      if (editName) setCustomerName(editName)
      if (editPhone) setCustomerPhone(editPhone)
      // Refresh local profile state
      loadAccountProfile()
      // Also refresh the account summary so the dashboard reflects changes immediately
      try {
        const sres = await fetch(`${API_BASE}/api/account/summary`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (sres.ok) {
          const sdata = await sres.json()
          if (sdata.account) {
            setCustomerName(sdata.account.name || '')
            setCustomerPhone(sdata.account.phone || '')
            if (sdata.account.balance !== undefined && sdata.account.balance !== null) {
              const bal = Number(sdata.account.balance)
              if (!Number.isNaN(bal)) setBalance(bal)
            }
            if (sdata.account.account_number) {
              setCurrentAccount(sdata.account.account_number)
              try { localStorage.setItem('current_account', sdata.account.account_number) } catch(e) {}
            }
          }
        }
      } catch (e) { console.error('Failed to refresh account summary after update', e) }
    } catch (err) {
      console.error('Error updating account', err)
      showToast('Error updating account', 'error')
    }
  }

  const fetchEKYCStatus = async () => {
    const token = localStorage.getItem('token')
    if (!token) { setEkycStatus(null); return }
    try {
      const res = await fetch(`${API_BASE}/api/ekyc/status`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!res.ok) { setEkycStatus(null); return }
      const d = await res.json()
      setEkycStatus(d.ekyc || { verification_status: d.verification_status })
    } catch (e) { console.error('Error fetching ekyc status', e); setEkycStatus(null) }
  }

  const handleSubmitEKYC = async () => {
    if (!/^[0-9]{12}$/.test(ekycAadhar)) { showToast('Enter valid 12-digit Aadhaar', 'error'); return }
    if (ekycPan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(ekycPan)) { showToast('Invalid PAN format', 'error'); return }
    const token = localStorage.getItem('token')
    if (!token) { showToast('Please login', 'error'); return }
    setEkycLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/ekyc/submit`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ aadhar_number: ekycAadhar, pan_number: ekycPan || null })
      })
      const text = await res.text().catch(()=>'')
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
      if (!res.ok) { showToast(payload.message || 'eKYC failed', 'error'); setEkycLoading(false); return }
      showToast(payload.message || 'eKYC submitted', 'success')
      fetchEKYCStatus()
    } catch (err) {
      console.error('Error submitting ekyc', err)
      showToast('Error submitting eKYC', 'error')
    } finally { setEkycLoading(false) }
  }

  // Fetch loan eligibility when loan modal opens
  useEffect(() => {
    if (activeModal !== 'loan') return
    const token = localStorage.getItem('token')
    if (!token) return

    const fetchEligibility = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/loan/eligibility`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (!res.ok) return
        const data = await res.json()
        setLoanEligibility(data)
      } catch (err) {
        console.error('Error fetching loan eligibility', err)
      }
    }

    const fetchLoans = async () => {
      try {
        const r = await fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
        if (!r.ok) return
        const d = await r.json()
        setLoansList(d.loans || [])
      } catch (err) {
        console.error('Error fetching loans', err)
      }
    }

    fetchEligibility()
    fetchLoans()
  }, [activeModal])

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
                <div className="flex flex-col gap-4">
                  <button onClick={() => setUnlockStep('pin')} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Tap to Unlock</button>
                  <button onClick={handleLogoutFromLock} className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl font-bold border border-gray-300 hover:bg-gray-200 transition">Logout / Exit</button>
                </div>
              ) : (
                <div className="w-full flex flex-col gap-4">
                  <p className="text-sm font-bold">Enter M-PIN</p>
                  <input type="password" maxLength="4" value={mpin} onChange={(e)=>setMpin(e.target.value.replace(/\D/g,''))} className="text-center text-4xl font-bold border-b-4 border-gray-300 bg-transparent w-full" autoFocus />
                  <button onClick={handleMpinSubmit} className="mt-4 w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Unlock Session</button>
                  <button onClick={handleLogoutFromLock} className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl font-bold border border-gray-300 hover:bg-gray-200 transition">Logout / Exit</button>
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
        <header className="w-full bg-red-700 text-white px-6 py-4 flex justify-between items-center shadow-md z-20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-full"><img src={images} alt="Bank Logo" className="w-12 h-12 object-cover rounded-full" />
            </div>
            <div>
              <h2 className="font-bold text-lg m-0 leading-tight">Union Bank of India</h2>
              <p className="text-xs text-red-200 m-0">UnionTrust | AI Self-Service</p>
            </div>
          </div>
          <div className="bg-white bg-opacity-20 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border border-white border-opacity-30 text-black">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-sm" /> LIVE DEMO
          </div>
        </header>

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
                {showBalance ? <EyeOff className="w-6 h-6 text-black" /> : <Eye className="w-6 h-6 text-black" />}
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

            <div className="grid grid-cols-2 gap-4">
              {[
                  { id: 'Account Summary', label: t.Account_Summary, icon: "💰" },
                { id: 'statement', label: t.mini_stmt, icon: "📋" },
                { id: 'transfer', label: t.fund_transfer, icon: "💸" },
                { id: 'block', label: t.block_card, icon: "🔒" },
                { id: 'fd', label: t.open_fd, icon: "🏛️" },
                { id: 'complaint', label: t.reg_complaint, icon: "📝" },
                { id: 'Loan', label: t.loan, icon: "🤖" },
                { id:'Account Modification', label: t.account_modification, icon: "⚙️" }
              ].map((item, idx) => (
                <button 
                  key={idx} 
                  onClick={() => handleTileClick(item.id)}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-red-200 transition-all"
                >
                  <span className="text-3xl">{item.icon}</span>
                  <span className="font-bold text-gray-700 text-center">{item.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-8 bg-white border-2 border-red-100 rounded-xl p-2 flex items-center shadow-sm">
              <div className="bg-red-50 p-2 rounded-lg ml-1">
                <MessageCircle className="text-red-700 w-6 h-6" />
              </div>
              <input type="text" placeholder={t.ask_ai} className="flex-1 px-4 outline-none text-gray-700 bg-transparent font-medium" />
            </div>
          </main>

          {/* ========================================= */}
          {/* MODALS SECTION                            */}
          {/* ========================================= */}
          {activeModal === 'account-summary' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-md rounded-t-3xl shadow-2xl flex flex-col h-[60%] animate-[slideUp_0.3s_ease-out]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">💼</span><div><h2 className="text-xl font-extrabold text-gray-800">Account Summary</h2><p className="text-sm text-gray-500 font-medium">A/C: {currentAccount ? `XXXX XXXX ${currentAccount.slice(-4)}` : 'XXXX XXXX 4521'}</p></div></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <h3 className="text-gray-600 text-sm">Account Holder</h3>
                    <div className="font-bold text-lg mt-1">{customerName || '—'}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <h3 className="text-gray-600 text-sm">Available Balance</h3>
                    <div className="font-black text-2xl mt-1">₹ {balance.toLocaleString('en-IN', {minimumFractionDigits:2})}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <h3 className="text-gray-600 text-sm">Registered Mobile</h3>
                    <div className="font-bold mt-1">{customerPhone ? `+91 ${customerPhone}` : '—'}</div>
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0 flex gap-3">
                  <button onClick={() => { setActiveModal('statement'); }} className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold">View Statement</button>
                  <button onClick={() => setActiveModal(null)} className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold">Close</button>
                </div>
              </div>
            </div>
          )}
          {activeModal === 'statement' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">📋</span><div><h2 className="text-xl font-extrabold text-gray-800">Mini Statement</h2><p className="text-sm text-gray-500 font-medium">A/C: {currentAccount ? `XXXX XXXX ${currentAccount.slice(-4)}` : 'XXXX XXXX 4521'} • Last 10 transactions</p></div></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>
                
                <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between shrink-0">
                  <div className="flex items-center gap-2 w-full">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-red-500 flex-1"/>
                    <span className="text-gray-400 font-bold">to</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-red-500 flex-1"/>
                  </div>
                  <button onClick={handleDateFilter} className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-gray-900 transition w-full sm:w-auto">Filter</button>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                  <div className="border border-gray-100 rounded-2xl m-4 overflow-hidden shadow-sm bg-white">
                    {transactions.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">No transactions available.</div>
                    ) : (
                      transactions.map((txn, idx) => (
                        <div key={txn.id || idx} className={`flex justify-between items-center p-5 ${idx !== transactions.length - 1 ? 'border-b border-gray-100' : ''}`}>
                          <div>
                            <h4 className="font-bold text-gray-800">{txn.description || txn.title || 'Transaction'}</h4>
                            <p className="text-sm text-gray-400 mt-1">{formatDate(txn.created_at || txn.date)}</p>
                          </div>
                          <div className={`text-lg font-extrabold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                            {txn.type === 'credit' ? '+' : '-'}₹{Number(txn.amount).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 flex gap-4 shrink-0">
                  <button onClick={handleDownloadStatement} className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition"><Download className="w-5 h-5" /> Download CSV</button>
                  <button onClick={() => window.print()} className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition"><Printer className="w-5 h-5" /> Print</button>
                </div>
              </div>
            </div>
          )}

          {activeModal === 'transfer' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
                
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">💸</span><h2 className="text-xl font-extrabold text-gray-800">Fund Transfer</h2></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                  <div><label className="block text-gray-700 font-bold mb-2">Beneficiary Name</label><input type="text" value={transferData.name} onChange={e => setTransferData({...transferData, name: e.target.value})} placeholder="e.g. Suresh Kumar" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"/></div>
                  <div><label className="block text-gray-700 font-bold mb-2">Account Number</label><input type="text" value={transferData.account} onChange={e => setTransferData({...transferData, account: e.target.value})} placeholder="e.g. UB001234567" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 uppercase"/></div>
                  <div><label className="block text-gray-700 font-bold mb-2">IFSC Code</label><input type="text" value={transferData.ifsc} onChange={e => setTransferData({...transferData, ifsc: e.target.value})} placeholder="UBIN0543210" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 uppercase"/></div>
                  <div><label className="block text-gray-700 font-bold mb-2">Amount (₹)</label><input type="number" value={transferData.amount} onChange={e => setTransferData({...transferData, amount: e.target.value})} placeholder="2000" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 font-bold text-lg"/></div>
                  <div><label className="block text-gray-700 font-bold mb-2">Remarks</label><input type="text" value={transferData.remarks} onChange={e => setTransferData({...transferData, remarks: e.target.value})} placeholder="Payment" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"/></div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl bg-gray-50">
                    <div>
                      <p className="font-bold text-gray-800">Transfer Mode: IMPS (Instant)</p>
                      <p className="text-sm text-gray-500">Money will be transferred instantly</p>
                    </div>
                    <div className={`w-12 h-6 rounded-full cursor-pointer relative transition-colors duration-300 ${transferData.isImps ? 'bg-red-600' : 'bg-gray-300'}`} onClick={() => setTransferData({...transferData, isImps: !transferData.isImps})}>
                      <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${transferData.isImps ? 'left-6' : 'left-0.5'}`}></div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0">
                  <button onClick={handleConfirmTransfer} disabled={transferLoading} className={`w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition flex items-center justify-center gap-2 shadow-md ${transferLoading ? 'opacity-60 cursor-wait' : ''}`}>
                    {transferLoading ? 'Processing...' : 'Confirm Transfer'} <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

              </div>
            </div>
          )}

          {activeModal === 'block' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">
                
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">🔒</span><div><h2 className="text-xl font-extrabold text-gray-800">Card Management</h2><p className="text-sm text-gray-500 font-medium">Temporarily or permanently block your cards</p></div></div>
                  <button onClick={() => { setActiveModal(null); setConfirmBlockId(null); }} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                  {userCards.slice(0,1).map(card => (
                    <div key={card.id} className="border border-gray-200 rounded-2xl p-4 bg-white shadow-sm">
                      <div className={`w-full h-44 rounded-xl p-6 text-white flex flex-col justify-between shadow-md bg-gradient-to-r ${card.bg} relative overflow-hidden`}>
                        {card.status === 'Blocked' && (
                          <div className="absolute inset-0 bg-white/40 flex items-center justify-center backdrop-blur-[2px]">
                            <span className="border-4 border-red-600 text-red-600 font-black text-3xl px-4 py-2 rounded-lg transform -rotate-12 tracking-widest bg-white/80">BLOCKED</span>
                          </div>
                        )}
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-lg opacity-90 tracking-wide">{card.type}</span>
                          <span className="font-extrabold italic text-xl">{card.network}</span>
                        </div>
                        <div>
                          <p className="font-mono text-xl tracking-[0.15em] mb-2">{card.number}</p>
                          <div className="flex justify-between text-sm opacity-80 uppercase font-bold tracking-wider">
                            <span>Valid Thru: {card.expiry}</span>
                            <span>{card.status}</span>
                          </div>
                        </div>
                      </div>

                      {card.status === 'Active' && (
                        <div className="mt-4">
                          {confirmBlockId === card.id ? (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-[fadeIn_0.2s_ease-in]">
                              <div className="flex items-center gap-2 text-red-700 font-bold mb-3"><ShieldAlert className="w-5 h-5" /> Are you sure you want to block this card?</div>
                              <div className="flex gap-3">
                                <button onClick={() => handleBlockCard(card.id)} disabled={blockLoadingId===card.id} className="flex-1 bg-red-600 text-white font-bold py-2 rounded-lg hover:bg-red-700 transition">{blockLoadingId===card.id ? 'Processing...' : 'Confirm Block'}</button>
                                <button onClick={() => setConfirmBlockId(null)} className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-50 transition">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmBlockId(card.id)} className="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-red-50 hover:text-red-700 transition border border-transparent hover:border-red-200">
                              Block this Card
                            </button>
                          )}
                        </div>
                      )}

                      {card.status !== 'Active' && (
                        <div className="mt-4">
                          {confirmUnblockId === card.id ? (
                            <div className="bg-green-50 border border-green-200 rounded-xl p-4 animate-[fadeIn_0.2s_ease-in]">
                              <div className="flex items-center gap-2 text-green-700 font-bold mb-3"><ShieldCheck className="w-5 h-5" /> Do you want to unblock this card?</div>
                              <div className="flex gap-3">
                                <button onClick={() => handleUnblockCard(card.id)} disabled={blockLoadingId===card.id} className="flex-1 bg-green-600 text-white font-bold py-2 rounded-lg hover:bg-green-700 transition">{blockLoadingId===card.id ? 'Processing...' : 'Confirm Unblock'}</button>
                                <button onClick={() => setConfirmUnblockId(null)} className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-50 transition">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmUnblockId(card.id)} className="w-full bg-white border border-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-green-50 hover:text-green-700 transition">Unblock this Card</button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            </div>
          )}

          {activeModal === 'fd' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
                
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">🏛️</span><h2 className="text-xl font-extrabold text-gray-800">Open Fixed Deposit</h2></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                  <div className="border border-gray-200 rounded-2xl p-4">
                    <h3 className="font-bold text-gray-800 mb-3">Current FD Rates</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {(fdRatesServer && fdRatesServer.fd_rates ? fdRatesServer.fd_rates.map(r => ({ months: r.tenure_months, rate: r.interest_rate, label: `${r.tenure_months} months` })) : fdRates).map(rate => (
                        <button 
                          key={rate.months}
                          onClick={() => setFdData({...fdData, tenure: rate.months})}
                          className={`p-4 rounded-xl flex flex-col items-center justify-center transition border-2 
                            ${fdData.tenure === rate.months ? 'bg-red-50 border-[#d11c1c]' : 'bg-gray-50 border-transparent hover:border-gray-200'}`}
                        >
                          <span className="text-sm text-gray-500 mb-1">{rate.label}</span>
                          <span className="font-black text-[#d11c1c] text-xl">{Number(rate.rate).toFixed(2)}%</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div><label className="block text-gray-700 font-bold mb-2">Deposit Amount (₹)</label><input type="number" value={fdData.amount} onChange={e => setFdData({...fdData, amount: e.target.value})} placeholder="e.g. 50000" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 font-bold text-lg"/></div>
                  
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">Tenure</label>
                    <select value={fdData.tenure} onChange={e => setFdData({...fdData, tenure: Number(e.target.value)})} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 bg-white">
                      {(fdRatesServer && fdRatesServer.fd_rates ? fdRatesServer.fd_rates.map(r => ({ months: r.tenure_months, rate: r.interest_rate, label: `${r.tenure_months} months` })) : fdRates).map(rate => (
                        <option key={rate.months} value={rate.months}>{rate.label} — {Number(rate.rate).toFixed(2)}% p.a.</option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-[#fdf0f0] border border-red-100 rounded-xl p-5 mt-2 shadow-sm">
                    <div className="flex justify-between items-center mb-2"><span className="text-gray-600 font-medium">Interest Rate</span><span className="font-bold text-gray-900">{selectedRateObj.rate.toFixed(2)}% p.a.</span></div>
                    <div className="flex justify-between items-center"><span className="text-gray-600 font-medium">Maturity Amount (approx)</span><span className="font-black text-lg text-gray-900">₹{maturityAmount.toLocaleString('en-IN', {maximumFractionDigits: 0})}</span></div>
                  </div>
                  <div className="bg-white border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold">My FDs</div>
                      <button onClick={async () => {
                        const token = localStorage.getItem('token')
                        if (!token) { showToast('Please login', 'error'); return }
                        try {
                          const res = await fetch(`${API_BASE}/api/fd/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                          if (!res.ok) { showToast('Failed to load FDs', 'error'); return }
                          const d = await res.json()
                          setFdsList(d.fds || [])
                        } catch (e) { console.error(e); showToast('Error loading FDs', 'error') }
                      }} className="text-sm text-indigo-600 underline">Refresh</button>
                    </div>

                      {fdsList.length === 0 ? (
                      <div className="text-sm text-gray-500">No active Fixed Deposits.</div>
                    ) : (
                      <div className="space-y-3">
                        {fdsList.map(fd => (
                          <div key={fd.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-gray-800">{fd.fd_number} — ₹{Number(fd.amount).toLocaleString('en-IN')}</div>
                                <div className="text-xs text-gray-500">Tenure: {fd.tenure_months} months • Rate: {Number(fd.interest_rate).toFixed(2)}%</div>
                              </div>
                              <div className="flex flex-col items-end">
                                <div className="text-sm font-bold text-green-600">{fd.status}</div>
                                {fd.status === 'active' && (
                                  <div className="mt-2">
                                    {confirmBreakFd === fd.fd_number ? (
                                      <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
                                        <button onClick={() => handleConfirmBreak(fd.fd_number)} disabled={breakLoading} className="bg-red-600 text-white px-3 py-1 rounded-lg font-bold">{breakLoading ? 'Processing...' : 'Confirm Break'}</button>
                                        <button onClick={() => setConfirmBreakFd(null)} className="bg-white border border-gray-200 px-3 py-1 rounded-lg">Cancel</button>
                                      </div>
                                    ) : (
                                      <button onClick={() => setConfirmBreakFd(fd.fd_number)} className="bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-lg hover:bg-red-50">Break FD</button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-xs text-gray-400 mt-2">Matures: {formatDate(fd.maturity_date)}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0">
                  <button onClick={handleOpenFD} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition shadow-md">Open FD</button>
                </div>

              </div>
            </div>
          )}

          {activeModal === 'loan' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">

                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">🏦</span><h2 className="text-xl font-extrabold text-gray-800">Loans</h2></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 font-bold mb-2">Loan Type</label>
                      <select value={loanType} onChange={e=>setLoanType(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none">
                        <option value="personal">Personal</option>
                        <option value="home">Home</option>
                        <option value="education">Education</option>
                        <option value="vehicle">Vehicle</option>
                        <option value="business">Business</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-2">Amount (₹)</label>
                      <input type="number" value={loanAmount} onChange={e=>setLoanAmount(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-2">Tenure (months)</label>
                      <input type="number" value={loanTenure} onChange={e=>setLoanTenure(Number(e.target.value))} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-2">Eligibility</label>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm">{loanEligibility ? `Max eligible: ₹${Number(loanEligibility.eligible_amount).toLocaleString('en-IN')}` : 'Loading...'}</div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <p className="font-bold mb-2">Loan Info</p>
                    {loanEligibility && (
                      <div className="text-sm text-gray-600">
                        {loanEligibility.available_loans.map(l => (
                          <div key={l.type} className="mb-2"><strong>{l.type}</strong>: {l.interest_rate}% — Max ₹{Number(l.max_amount).toLocaleString('en-IN')} ({l.tenure_range})</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {loanResult && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <div className="font-bold">Application Submitted</div>
                      <div className="text-sm">Status: {loanResult.loan_details.status}</div>
                      <div className="text-sm">EMI: ₹{Number(loanResult.loan_details.emi).toLocaleString('en-IN')}</div>
                    </div>
                  )}

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold">My Loans</div>
                      <button onClick={async () => {
                        const token = localStorage.getItem('token')
                        if (!token) { showToast('Please login', 'error'); return }
                        try {
                          const res = await fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                          if (!res.ok) { showToast('Failed to load loans', 'error'); return }
                          const d = await res.json()
                          setLoansList(d.loans || [])
                        } catch (e) { console.error(e); showToast('Error loading loans', 'error') }
                      }} className="text-sm text-indigo-600 underline">Refresh</button>
                    </div>

                    {loansList.length === 0 ? (
                      <div className="text-sm text-gray-500">No loan applications found.</div>
                    ) : (
                      <div className="space-y-3">
                        {loansList.map(l => (
                          <div key={l.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-gray-800">{l.loan_type} — ₹{Number(l.amount).toLocaleString('en-IN')}</div>
                                <div className="text-xs text-gray-500">Tenure: {l.tenure_months} months • Interest: {Number(l.interest_rate).toFixed(2)}%</div>
                              </div>
                              <div className="text-sm font-bold {l.status === 'active' ? 'text-green-600' : 'text-yellow-600'}">{l.status}</div>
                            </div>
                            <div className="text-xs text-gray-400 mt-2">Applied: {formatDateTime(l.created_at)}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0">
                  <button onClick={async () => {
                      if (!loanAmount || Number(loanAmount) <= 0) { showToast('Enter a valid loan amount', 'error'); return }
                      setLoanLoading(true)
                      try {
                        const token = localStorage.getItem('token')
                        if (!token) { showToast('Please login to apply for loans', 'error'); setLoanLoading(false); return }
                        const res = await fetch(`${API_BASE}/api/loan/apply`, {
                          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                          body: JSON.stringify({ loan_type: loanType, amount: Number(loanAmount), tenure_months: Number(loanTenure) })
                        })
                        const text = await res.text().catch(()=>'')
                        let payload = {}
                        try { payload = text ? JSON.parse(text) : {} } catch(e) { payload = { message: text } }
                        if (!res.ok) { showToast(payload.message || 'Loan application failed', 'error'); setLoanLoading(false); return }
                        setLoanResult(payload)
                        showToast(payload.message || 'Loan applied', 'success')
                        // Refresh loans list to include the new application
                        try {
                          const r2 = await fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
                          if (r2.ok) {
                            const d2 = await r2.json()
                            setLoansList(d2.loans || [])
                          }
                        } catch(e) { console.error('Failed to refresh loans', e) }
                        setActiveModal(null)
                      } catch (err) {
                        console.error('Loan apply error', err)
                        showToast('Error applying for loan', 'error')
                      } finally { setLoanLoading(false) }
                    }} className={`w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition flex items-center justify-center gap-2 ${loanLoading ? 'opacity-60 cursor-wait' : ''}`}>
                    {loanLoading ? 'Processing...' : 'Apply for Loan'}
                  </button>
                </div>

              </div>
            </div>
          )}

          {activeModal === 'complaint' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[95%] animate-[slideUp_0.3s_ease-out]">
                
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">📝</span><h2 className="text-xl font-extrabold text-gray-800">Register Complaint</h2></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">Complaint Category</label>
                    <select value={complaintData.category} onChange={e => setComplaintData({...complaintData, category: e.target.value})} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 bg-white">
                      <option value="Transaction Issue">Transaction Issue</option>
                      <option value="Card Issue">Card Issue</option>
                      <option value="Account Login Issue">Account Login Issue</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">Subject</label>
                    <input type="text" value={complaintData.subject} onChange={e => setComplaintData({...complaintData, subject: e.target.value})} placeholder="Brief description of your issue" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600"/>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">Details</label>
                    <textarea value={complaintData.details} onChange={e => setComplaintData({...complaintData, details: e.target.value})} placeholder="Explain your issue in detail..." rows="4" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-red-600 resize-none"></textarea>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-bold mb-2">Contact Number</label>
                    <div className="flex items-center border border-gray-300 rounded-xl px-4 py-3 focus-within:border-red-600 transition-colors bg-white">
                      <span className="text-gray-500 font-bold mr-2">+91</span>
                      <input type="text" maxLength="10" value={complaintData.contact} onChange={e => setComplaintData({...complaintData, contact: e.target.value.replace(/\D/g, '')})} placeholder="9876543210" className="flex-1 outline-none bg-transparent"/>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0">
                  <button onClick={handleSubmitComplaint} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold text-lg hover:bg-red-800 transition shadow-md">
                    Submit Complaint
                  </button>
                </div>
                <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <button onClick={fetchMyComplaints} className={`w-full py-3 rounded-xl font-bold ${complaintsLoading ? 'bg-gray-300 text-gray-700' : 'bg-white border border-gray-200 text-gray-800 hover:shadow-sm'}`}>
                      {complaintsLoading ? 'Loading...' : 'View My Complaints'}
                    </button>
                    <div className="flex gap-2">
                      <input value={trackTicket} onChange={e => setTrackTicket(e.target.value)} placeholder="Enter ticket #" className="flex-1 border border-gray-300 rounded-xl px-3 py-2 outline-none" />
                      <button onClick={handleTrackTicket} className={`px-4 py-2 rounded-xl font-bold bg-white border border-gray-200 ${trackLoading ? 'opacity-60' : 'hover:shadow-sm'}`}>{trackLoading ? 'Searching...' : 'Track'}</button>
                    </div>
                  </div>

                  <div className="text-sm text-gray-500">Use "View My Complaints" to open your complaints list, or use "Track" to open a ticket tracker window.</div>
                </div>
              </div>
            </div>
          )}

          {activeModal === 'complaint-list' && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[85%] overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-gray-100">
                  <h3 className="font-bold text-lg">My Complaints</h3>
                  <button onClick={() => setActiveModal(null)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"><X className="w-5 h-5 text-gray-600"/></button>
                </div>
                <div className="p-4 overflow-y-auto space-y-3">
                  {myComplaints.length === 0 ? (
                    <div className="text-sm text-gray-500">No complaints found. You can submit a new complaint from the Register Complaint screen.</div>
                  ) : (
                    myComplaints.map(c => (
                      <div key={c.id} className="p-3 bg-white rounded-lg border border-gray-100">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <div className="font-bold">{c.ticket_number} — {c.category}</div>
                            <div className="text-sm text-gray-600 mt-1">{c.description}</div>
                            <div className="text-xs text-gray-400 mt-2">Raised: {formatDateTime(c.created_at)}</div>
                          </div>
                          <div className="text-sm font-bold text-indigo-600">{c.status}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeModal === 'complaint-track' && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[70%] overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-gray-100">
                  <h3 className="font-bold text-lg">Track Complaint</h3>
                  <button onClick={() => setActiveModal(null)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"><X className="w-5 h-5 text-gray-600"/></button>
                </div>
                <div className="p-6">
                  {!trackResult ? (
                    <div className="text-sm text-gray-500">No ticket information found. Try searching a valid ticket number.</div>
                  ) : (
                    <div className="p-3 bg-white rounded-lg border border-gray-100">
                      <div className="font-bold">{trackResult.ticket_number} — {trackResult.category || ''}</div>
                      <div className="text-sm text-gray-600 mt-2">{trackResult.description || ''}</div>
                      <div className="text-xs text-gray-400 mt-3">Status: <span className="font-bold">{trackResult.status}</span></div>
                      <div className="text-xs text-gray-400">Raised: {formatDateTime(trackResult.created_at)}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeModal === 'account-modify' && (
            <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
              <div className="bg-white w-full max-w-2xl rounded-t-3xl shadow-2xl flex flex-col h-[90%] animate-[slideUp_0.3s_ease-out]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
                  <div className="flex items-center gap-3"><span className="text-2xl">⚙️</span><h2 className="text-xl font-extrabold text-gray-800">Account Modification</h2></div>
                  <button onClick={() => setActiveModal(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"><X className="w-6 h-6 text-gray-600" /></button>
                </div>

                <div className="p-4 bg-gray-50 border-b border-gray-100 flex gap-3 items-center">
                  <button onClick={() => setAcctModView('profile')} className={`px-4 py-2 rounded-lg font-bold ${acctModView === 'profile' ? 'bg-white border border-gray-200' : 'bg-transparent text-gray-600'}`}>Update Profile</button>
                  <button onClick={() => setAcctModView('ekyc')} className={`px-4 py-2 rounded-lg font-bold ${acctModView === 'ekyc' ? 'bg-white border border-gray-200' : 'bg-transparent text-gray-600'}`}>eKYC</button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  {acctModView === 'profile' ? (
                    <div className="space-y-4">
                      <div className="text-sm text-gray-600">Update your account name or phone number.</div>
                      <div>
                        <label className="block text-gray-700 font-bold mb-2">Name</label>
                        <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Full name" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-bold mb-2">Phone</label>
                        <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="10-digit phone" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                      </div>
                      <div className="flex gap-3">
                        <button onClick={handleUpdateAccount} className="bg-[#d11c1c] text-white px-6 py-3 rounded-xl font-bold">Save</button>
                        <button onClick={loadAccountProfile} className="bg-white border border-gray-200 px-6 py-3 rounded-xl">Reload</button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-sm text-gray-600">Submit your Aadhaar and optionally PAN for eKYC verification.</div>
                      <div>
                        <label className="block text-gray-700 font-bold mb-2">Aadhaar Number</label>
                        <input value={ekycAadhar} onChange={e => setEkycAadhar(e.target.value.replace(/\D/g, ''))} maxLength={12} placeholder="12-digit Aadhaar" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-bold mb-2">PAN (optional)</label>
                        <input value={ekycPan} onChange={e => setEkycPan(e.target.value.toUpperCase())} maxLength={10} placeholder="ABCDE1234F" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none" />
                      </div>
                      <div className="flex gap-3">
                        <button onClick={handleSubmitEKYC} disabled={ekycLoading} className="bg-[#d11c1c] text-white px-6 py-3 rounded-xl font-bold">{ekycLoading ? 'Submitting...' : 'Submit eKYC'}</button>
                        <button onClick={fetchEKYCStatus} className="bg-white border border-gray-200 px-6 py-3 rounded-xl">Check Status</button>
                      </div>
                      {ekycStatus && (
                        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                          <div className="font-bold">Status: {ekycStatus.verification_status}</div>
                          <div className="text-sm text-gray-600">Verified at: {ekycStatus.verified_at ? formatDateTime(ekycStatus.verified_at) : '—'}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-6 bg-white border-t border-gray-100 shrink-0">
                  <button onClick={() => setActiveModal(null)} className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold">Close</button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* FOOTER */}
        <footer className="bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center text-xs uppercase font-bold text-gray-500 z-20 shrink-0">
          <button onClick={() => navigate(-1)} className="flex flex-col items-center gap-1 hover:text-red-700"><ArrowLeft className="w-5 h-5" />{t.nav_back}</button>
          <button className="flex flex-col items-center gap-1 text-red-700"><HomeIcon className="w-5 h-5" />{t.nav_home}</button>
          <button type="button" onClick={() => setShowVoiceAssistant(true)} className="flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition">
            <Mic className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase">{t.help_call || 'Help Call'}</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-green-600"><ShieldCheck className="w-5 h-5" />{t.nav_secure}</button>
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <span className={`text-xs px-2 rounded font-mono ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>{formattedTime}</span>
            {t.nav_session}
          </div>
          <button onClick={handleEndSession} className="flex flex-col items-center gap-1 text-red-500 hover:text-red-700"><LogOut className="w-5 h-5" />{t.nav_end}</button>
        </footer>

        {/* Voice Assistant Modal */}
        {showVoiceAssistant && (
          <VoiceAssistant lang={lang} onClose={() => setShowVoiceAssistant(false)} />
        )}

      </div>
    </div>
  );
}