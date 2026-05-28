import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import { speak } from './ai/speak';
import { 
  Landmark, ArrowLeft, Loader2, UserCircle2, CheckCircle2, 
  XCircle, Smartphone, Phone, AlertCircle, Briefcase, 
  Wallet, Building2, GraduationCap, Users, FileText, Upload
} from 'lucide-react';
import translations from './translation.json';

export default function Verification({ lang }) {
  const navigate = useNavigate();
  const t = translations[lang] || translations['en']; 

  useEffect(() => {
    if (t.verify_face) {
      speak(t.verify_face, lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // API base (vite env or fallback)
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  // --- EXISTING STATES ---
  const [status, setStatus] = useState('idle');
  // 1. UPDATED: Changed from 'mobile' to 'accountNumber'
  const [accountNumber, setAccountNumber] = useState('');
  const [otp, setOtp] = useState('');
  const webcamRef = useRef(null);

  // --- NEW STATES FOR ACCOUNT CREATION ---
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [uploadedDocs, setUploadedDocs] = useState({});
  const [applicant, setApplicant] = useState({ name: '', phone: '', aadhar: '' })
  const [createdAccount, setCreatedAccount] = useState(null)
    const [jointHolder, setJointHolder] = useState({ name: '', aadhar: '' })

  // --- TOAST NOTIFICATION SYSTEM ---
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3500);
  };

  const FORCE_SUCCESS = false; 

  // --- DYNAMIC ACCOUNT DATA ---
  const accountTypes = [
     { id: 'savings', name: 'Savings Account', icon: <Wallet className="w-8 h-8 text-blue-600"/>, desc: 'For individuals & daily use', docs: ['Aadhaar Card', 'PAN Card', 'Recent Photograph'], min_balance: 500 },
     { id: 'current', name: 'Current Account', icon: <Building2 className="w-8 h-8 text-purple-600"/>, desc: 'For businesses & firms', docs: ['Business Registration Proof', 'GST Certificate', 'Owner PAN Card'], min_balance: 5000 },
     { id: 'salary', name: 'Salary Account', icon: <Users className="w-8 h-8 text-green-600"/>, desc: 'For corporate employees', docs: ['Company ID / HR Letter', 'Aadhaar Card', 'PAN Card'], min_balance: 0 },
     { id: 'student', name: 'Student Account', icon: <GraduationCap className="w-8 h-8 text-orange-600"/>, desc: 'Zero balance for students', docs: ['Valid College ID', 'Aadhaar Card', 'Age Proof'], min_balance: 0 },
     { id: 'nri', name: 'NRI Account', icon: <Briefcase className="w-8 h-8 text-teal-600"/>, desc: 'For Non-Resident Indians', docs: ['Passport', 'Overseas Address Proof', 'PAN Card'], min_balance: 1000 },
     { id: 'joint', name: 'Joint Account', icon: <Users className="w-8 h-8 text-indigo-600"/>, desc: 'Shared account for two holders', docs: ['Aadhaar Card (both holders)', 'PAN Card (primary)', 'Recent Photograph'], min_balance: 500 }
  ];

  // --- CORE LOGIC ---
  const handleStartScan = () => {
    setStatus('scanning');
    setTimeout(() => {
      if (FORCE_SUCCESS) {
        setStatus('success');
        setTimeout(() => navigate('/home'), 1000);
      } else {
        setStatus('failed');
        if (t.verification_failed_options) {
          speak(t.verification_failed_options, lang);
        }
      }
    }, 3000); 
  };

  // 2. UPDATED: call backend to send & verify OTP
  const [loading, setLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [last4Input, setLast4Input] = useState('');
  const inactivityRef = useRef(null);
  const [demoOtp, setDemoOtp] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminUser, setAdminUser] = useState('')
  const [adminPass, setAdminPass] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const adminUserRef = useRef(null)

  // autofocus and ESC-to-close for admin modal
  useEffect(() => {
    if (showAdminModal) {
      setTimeout(() => adminUserRef.current?.focus(), 50)
      const onKey = (e) => { if (e.key === 'Escape') setShowAdminModal(false) }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
  }, [showAdminModal])

  const handleSendOTP = async () => {
    if (accountNumber.trim().length < 6) {
      showToast('Please enter a valid Account Number.', 'error')
      if (t.invalid_account_number) {
        speak(t.invalid_account_number, lang);
      }
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_number: accountNumber })
      })
      

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to send OTP')

      // For development the backend returns otp in response; log it (do not display in production)
      console.log('OTP (dev):', data.otp)

      // show demo OTP modal for local testing
      if (data.otp) {
        setDemoOtp(data.otp)
        setShowOtpModal(true)
      }

      setStatus('otp_entry')
      showToast(data.message || 'OTP sent to the registered mobile number.', 'success')
      if (t.otp_sent) {
        speak(t.otp_sent, lang);
      }
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Server error while sending OTP', 'error')
      if (t.invalid_account_number) {
        speak(t.invalid_account_number, lang);
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (status === 'account_entry' && t.enter_account_number) {
      speak(t.enter_account_number, lang)
    }
  }, [status, lang, t])

  const handleOTPVerification = async () => {
    if (otp.trim().length < 4) {
      showToast('Please enter the OTP', 'error')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_number: accountNumber, otp })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'OTP verification failed')

      // store JWT and navigate
      if (data.token) {
        localStorage.setItem('token', data.token)
      }

      showToast(data.message || 'OTP verified successfully', 'success')
      // remember current account (used for unlock) and mark success
      try { localStorage.setItem('current_account', accountNumber) } catch (e) { /* ignore */ }
      setStatus('success')
      if (t.verification_successful) {
        speak(t.verification_successful, lang, () => {
          setTimeout(() => navigate('/home'), 1000);
        });
      } else {
        setTimeout(() => navigate('/home'), 1000);
      }
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Invalid OTP', 'error')
      if (t.invalid_otp) {
        speak(t.invalid_otp, lang);
      }
    } finally {
      setLoading(false)
    }
  };

  const handleAdminLogin = async () => {
    if (!adminUser || !adminPass) { showToast('Enter admin credentials', 'error'); return }
    setAdminLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: adminUser, password: adminPass })
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.message || 'Admin login failed')
      // store admin token and navigate
      if (d.token) localStorage.setItem('admin_token', d.token)
      showToast(d.message || 'Admin login successful', 'success')
      setShowAdminModal(false)
      setAdminUser('')
      setAdminPass('')
      setTimeout(() => navigate('/adminpanal'), 300)
    } catch (e) {
      console.error(e)
      showToast(e.message || 'Admin login error', 'error')
    } finally { setAdminLoading(false) }
  }

  // --- Inactivity / Auto-lock logic ---
  const clearInactivityTimer = () => {
    if (inactivityRef.current) {
      clearTimeout(inactivityRef.current)
      inactivityRef.current = null
    }
  }

  const startInactivityTimer = () => {
    clearInactivityTimer()
    inactivityRef.current = setTimeout(() => {
      setIsLocked(true)
      showToast('Session locked due to inactivity', 'error')
    }, 20000) // 20 seconds
  }

  const resetInactivityTimer = () => {
    if (!isLocked) startInactivityTimer()
  }

  useEffect(() => {
    if (status === 'success') {
      const events = ['mousemove', 'keydown', 'click', 'touchstart']
      const handler = () => resetInactivityTimer()
      events.forEach(e => window.addEventListener(e, handler))
      startInactivityTimer()

      return () => {
        clearInactivityTimer()
        events.forEach(e => window.removeEventListener(e, handler))
      }
    }
    // clear timer if leaving success state
    return () => clearInactivityTimer()
  }, [status, isLocked])

  const handleUnlock = () => {
    const stored = localStorage.getItem('current_account') || accountNumber || ''
    const last4 = stored.slice(-4)
    if (last4Input === last4) {
      setIsLocked(false)
      setLast4Input('')
      showToast('Unlocked', 'success')
      resetInactivityTimer()
    } else {
      showToast('Incorrect last 4 digits', 'error')
    }
  }

  // --- ACCOUNT LOGIC ---
  const handleSelectAccount = (acc) => {
    setSelectedAccount(acc);
    setUploadedDocs({}); 
    setStatus('document_upload');
  };

  const handleMockUpload = (doc) => {
    setUploadedDocs(prev => ({ ...prev, [doc]: true }));
    showToast(`${doc} verified successfully!`, "success");
  };

  const handleSubmitAccountRequest = async () => {
    if (!selectedAccount) return
    const requiredDocs = selectedAccount.docs || [];
    const allUploaded = requiredDocs.every(doc => uploadedDocs[doc]);

    if (!allUploaded) {
      showToast("Please upload all required documents to proceed.", "error");
      return;
    }

    // validate applicant fields
    if (!applicant.name || applicant.name.trim().length < 3) { showToast('Please enter applicant full name', 'error'); return }
    if (!/^[0-9]{10}$/.test(applicant.phone || '')) { showToast('Please enter a valid 10-digit mobile number', 'error'); return }
    if (!applicant.aadhar || applicant.aadhar.trim().length < 6) { showToast('Please enter Aadhar / ID number', 'error'); return }

    // Prepare payload for backend create
    const payload = {
      name: applicant.name.trim(),
      phone: applicant.phone.trim(),
      email: null,
      aadhar_number: applicant.aadhar.trim(),
      account_type: selectedAccount.id,
      joint_holder_name: selectedAccount.id === 'joint' ? (jointHolder.name.trim() || null) : null,
      joint_holder_aadhar: selectedAccount.id === 'joint' ? (jointHolder.aadhar.trim() || null) : null
    }

    // Call backend
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE}/api/customer/create`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast(data.message || 'Account creation failed', 'error')
        return
      }

      // show created account details
      setCreatedAccount({ account_number: data.account_number, minimum_balance: data.minimum_balance, account_type: data.account_type, name: data.name })
      showToast('Account created successfully', 'success')
    } catch (err) {
      console.error('Account creation error', err)
      showToast('Server error during account creation', 'error')
    } finally {
      setLoading(false)
    }
  };

  // --- VISUAL RENDERING LOGIC ---
  let containerClasses = "";
  let iconContent = null;
  let statusTextKey = "align_face"; 
  let circleSize = "w-64 h-64"; 

  if (status === 'idle') {
    containerClasses = "border-[8px] border-red-600 bg-white";
    iconContent = <UserCircle2 className="w-20 h-20 text-blue-500 opacity-60" />;
    statusTextKey = "align_face";
  } else if (status === 'scanning') {
    containerClasses = "border-[8px] border-red-600 bg-black overflow-hidden";
    iconContent = <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" className="w-full h-full object-cover transform scale-x-[-1]" />;
    statusTextKey = "scanning_face";
  } else if (status === 'success') {
    containerClasses = "border-[8px] border-green-600 bg-white shadow-[0_0_20px_rgba(22,163,74,0.4)]";
    iconContent = <CheckCircle2 className="w-20 h-20 text-green-600" />;
    statusTextKey = "scan_complete";
  } else if (status === 'failed') {
    containerClasses = "border-[8px] border-red-700 bg-red-50";
    iconContent = <XCircle className="w-20 h-20 text-red-700" />;
    statusTextKey = "verify_failed";
  } else if (status === 'account_entry') { // 3. UPDATED STATE NAME
    containerClasses = "border-[8px] border-gray-300 bg-gray-50";
    iconContent = <Landmark className="w-16 h-16 text-gray-400" />; // Changed to Bank Icon
    statusTextKey = "Enter Account Number";
  } else if (status === 'otp_entry') {
    containerClasses = "border-[8px] border-gray-300 bg-gray-50";
    iconContent = <Smartphone className="w-16 h-16 text-gray-600" />;
    statusTextKey = "Enter OTP"; 
  } else if (status === 'account_types') {
    circleSize = "w-24 h-24"; 
    containerClasses = "border-4 border-blue-200 bg-blue-50";
    iconContent = <Briefcase className="w-10 h-10 text-blue-600" />;
    statusTextKey = "Choose Account Type";
  } else if (status === 'document_upload') {
    circleSize = "w-24 h-24"; 
    containerClasses = "border-4 border-indigo-200 bg-indigo-50";
    iconContent = <FileText className="w-10 h-10 text-indigo-600" />;
    statusTextKey = `Opening ${selectedAccount?.name}`;
  }

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center font-sans py-4 relative">
      <div className="w-full max-w-4xl bg-gray-50 flex flex-col rounded-3xl overflow-hidden shadow-2xl relative h-[90vh] min-h-[800px]">
        
        {/* FLOATING TOAST UI */}
        <div className={`absolute top-6 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-500 ease-out ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}>
          <div className={`flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl text-white font-bold tracking-wide ${toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
            {toast.type === 'error' ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            {toast.message}
          </div>
        </div>

        {/* HEADER */}
        <header className="bg-red-700 text-white p-4 flex justify-between items-center shadow-md z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-full"><Landmark className="text-red-700 w-6 h-6" /></div>
            <div>
              <h2 className="font-bold text-lg leading-tight m-0">Union Bank of India</h2>
              <p className="text-xs text-red-100 m-0">UnionTrust | AI Self-Service</p>
            </div>
          </div>
          <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 border border-white/30">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" /> LIVE DEMO
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowAdminModal(true)} className="ml-4 bg-white/90 text-sm text-gray-700 px-3 py-1 rounded-lg flex items-center gap-2 border border-gray-200 hover:shadow">
              <UserCircle2 className="w-4 h-4" /> Admin
            </button>
          </div>
        </header>

        {/* LOCK OVERLAY */}
        {isLocked && (
          <div className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center p-6">
            <h4 className="text-2xl font-bold mb-2">Session Locked</h4>
            <p className="text-sm text-gray-600 mb-4">Enter last 4 digits of the account to unlock.</p>
            <input
              type="text"
              maxLength="4"
              value={last4Input}
              onChange={(e) => setLast4Input(e.target.value.replace(/\D/g, ''))}
              placeholder="0000"
              className="text-center text-2xl font-bold border px-4 py-2 mb-4 w-40"
            />
            <div className="flex gap-3">
              <button onClick={handleUnlock} className="bg-green-600 text-white px-6 py-2 rounded">Unlock</button>
              <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('current_account'); navigate('/'); }} className="bg-red-100 text-red-700 px-6 py-2 rounded">Logout</button>
            </div>
          </div>
        )}

        {/* DEMO OTP MODAL */}
        {showOtpModal && demoOtp && (
          <div className="absolute inset-0 z-50 flex items-start justify-center pt-24 pointer-events-none">
            <div className="pointer-events-auto bg-white rounded-xl shadow-2xl p-4 w-[320px]">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-bold">Demo OTP</h4>
                  <p className="text-sm text-gray-500">This OTP is shown for demo/testing only.</p>
                </div>
                <button onClick={() => { setShowOtpModal(false); setDemoOtp(null); }} className="text-gray-400 hover:text-gray-700">✕</button>
              </div>
              <div className="mt-4 mb-3 flex items-center justify-between">
                <div className="text-3xl font-bold tracking-widest">{demoOtp}</div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => { navigator.clipboard?.writeText(demoOtp); showToast('OTP copied to clipboard', 'success') }} className="bg-gray-100 text-gray-800 px-3 py-1 rounded">Copy</button>
                  <button onClick={() => setShowOtpModal(false)} className="bg-red-600 text-white px-3 py-1 rounded">Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto flex flex-col items-center p-6 text-center">
          
          <div className={`flex items-center justify-center p-2 transition-all duration-500 ${status === 'account_types' || status === 'document_upload' ? 'mb-4 mt-2' : 'mb-8 mt-10'}`}>
            <div className={`${circleSize} rounded-full flex items-center justify-center transition-all duration-500 ${containerClasses}`}>
              {iconContent}
            </div>
          </div>

          <h3 className={`text-2xl font-bold mb-3 ${status === 'scanning' ? 'text-red-600 animate-pulse' : 'text-gray-800'}`}>
            {t[statusTextKey] || statusTextKey} 
          </h3>
          
          {/* 4. UPDATED SUBTITLES */}
          {status === 'failed' && <p className="text-gray-500 mb-6 max-w-sm">{t.try_again}</p>}
          {status === 'account_entry' && <p className="text-gray-500 mb-6">Enter your account number to receive an OTP.</p>}
          {status === 'otp_entry' && <p className="text-gray-500 mb-6">Enter the code sent to the mobile linked to A/C ******{accountNumber.slice(-4)}</p>}
          {status === 'account_types' && <p className="text-gray-500 mb-6">Select the best account for your needs.</p>}
          {status === 'document_upload' && <p className="text-gray-500 mb-6">Please provide the required KYC documents below.</p>}

          <div className={`flex flex-col gap-4 w-full ${status === 'account_types' || status === 'document_upload' ? 'max-w-2xl' : 'max-w-xs'} mx-auto`}>
            
            {status === 'idle' && (
              <button onClick={handleStartScan} className="bg-red-700 text-white px-10 py-3 rounded-full font-bold text-lg shadow-md hover:bg-red-800 transition">
                {t.scan_start}
              </button>
            )}

            {status === 'success' && (
              <button onClick={() => navigate('/home')} className="bg-green-600 text-white px-10 py-3 rounded-full font-bold text-lg shadow-md hover:bg-green-700 transition">
                {t.proceed_btn}
              </button>
            )}

            {status === 'failed' && (
              <>
                <button onClick={() => setStatus('idle')} className="bg-red-100 text-red-700 px-10 py-3 rounded-full font-bold text-lg hover:bg-red-200 transition">
                  Scan Again
                </button>
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-gray-300"></div>
                  <span className="flex-shrink-0 mx-4 text-gray-400 font-bold text-sm">OR</span>
                  <div className="flex-grow border-t border-gray-300"></div>
                </div>
                {/* POINT TO NEW STATE */}
                <button onClick={() => setStatus('account_entry')} className="bg-gray-800 text-white px-10 py-3 rounded-full font-bold text-lg hover:bg-gray-900 transition">
                  Authenticate via OTP
                </button>
                
                <button onClick={() => setStatus('account_types')} className="mt-4 bg-blue-50 border-2 border-blue-200 text-blue-700 px-10 py-3 rounded-full font-bold text-lg hover:bg-blue-100 transition shadow-sm">
                  Open New Account
                </button>
              </>
            )}

            {/* 5. UPDATED INPUT FIELD: Removed +91, centered text */}
            {status === 'account_entry' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center border-b-4 border-gray-300 focus-within:border-red-700 transition-colors py-2 px-4 bg-white">
                  <input 
                    type="text" 
                    maxLength="20" // Accounts can be alphanumeric up to 20 chars
                    value={accountNumber} 
                    onChange={(e) => setAccountNumber(e.target.value.replace(/\s/g, ''))} 
                    placeholder="Enter Account Number" 
                    className="flex-1 text-xl tracking-[0.2em] font-bold outline-none bg-transparent text-center"
                  />
                </div>
                <button onClick={handleSendOTP} className="bg-gray-800 text-white px-10 py-3 rounded-full font-bold text-lg shadow-md hover:bg-gray-900 transition mt-2">
                  Get OTP
                </button>
              </div>
            )}

            {status === 'otp_entry' ? (
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  className="text-center text-3xl tracking-[1em] font-bold border-b-4 border-gray-300 focus:border-red-700 outline-none bg-transparent py-2 transition-colors"
                />
                <button onClick={handleOTPVerification} className="bg-red-700 text-white px-10 py-3 rounded-full font-bold text-lg shadow-md hover:bg-red-800 transition">
                  Submit OTP
                </button>
              </div>
            ) : null}

            {status === 'account_types' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accountTypes.map(acc => (
                  <button 
                    key={acc.id} 
                    onClick={() => handleSelectAccount(acc)}
                    className="flex items-center text-left p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group"
                  >
                    <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-blue-50 transition-colors mr-4">
                      {acc.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg">{acc.name}</h4>
                      <p className="text-sm text-gray-500">{acc.desc}</p>
                      <p className="text-xs text-yellow-700 font-semibold mt-2">Min initial balance: ₹{acc.min_balance}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {status === 'document_upload' && selectedAccount && (
              <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                    <div>
                      <label className="block text-sm font-bold mb-1">Applicant Name</label>
                      <input value={applicant.name} onChange={(e) => setApplicant(prev => ({ ...prev, name: e.target.value }))} className="w-full border rounded px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold mb-1">Mobile (for OTP)</label>
                      <input value={applicant.phone} onChange={(e) => setApplicant(prev => ({ ...prev, phone: e.target.value.replace(/\D/g,'').slice(0,10) }))} className="w-full border rounded px-3 py-2" placeholder="10-digit mobile" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold mb-1">Aadhar / ID</label>
                      <input value={applicant.aadhar} onChange={(e) => setApplicant(prev => ({ ...prev, aadhar: e.target.value }))} className="w-full border rounded px-3 py-2" />
                    </div>
                  </div>
                  {/* Show joint-holder inputs when joint account selected */}
                  {selectedAccount.id === 'joint' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                      <div>
                        <label className="block text-sm font-bold mb-1">Joint Holder Name</label>
                        <input value={jointHolder.name} onChange={(e) => setJointHolder(prev => ({ ...prev, name: e.target.value }))} className="w-full border rounded px-3 py-2" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold mb-1">Joint Holder Aadhar / ID</label>
                        <input value={jointHolder.aadhar} onChange={(e) => setJointHolder(prev => ({ ...prev, aadhar: e.target.value }))} className="w-full border rounded px-3 py-2" />
                      </div>
                    </div>
                  )}

                  {/* Show minimum balance prominently */}
                  <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-sm text-yellow-800 font-bold">
                    Minimum initial balance required for this account: ₹{selectedAccount.min_balance}
                  </div>
                  {selectedAccount.docs.map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-white border-2 border-gray-100 rounded-xl">
                      <span className="font-bold text-gray-700">{doc}</span>
                      {uploadedDocs[doc] ? (
                        <span className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-3 py-1.5 rounded-lg">
                          <CheckCircle2 className="w-5 h-5" /> Verified
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleMockUpload(doc)}
                          className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors"
                        >
                          <Upload className="w-4 h-4" /> Upload
                        </button>
                      )}
                  </div>
                ))}
                  <div className="flex justify-end mt-2">
                    <button onClick={() => { const newDocs = {}; selectedAccount.docs.forEach(d => newDocs[d]=true); setUploadedDocs(prev => ({...prev, ...newDocs})); showToast('All documents mock-verified', 'success') }} className="text-sm text-indigo-600 underline">Mock verify all</button>
                  </div>
                  </div>

                  {createdAccount ? (
                    <div className="p-4 bg-green-50 rounded-lg border border-green-100 mt-4">
                      <h4 className="font-bold text-lg">Account Created</h4>
                      <p className="mt-2">Account Number: <span className="font-mono">{createdAccount.account_number}</span></p>
                      <p>Account Type: {createdAccount.account_type}</p>
                      <p>Holder: {createdAccount.name}</p>
                      <p>Minimum Balance: ₹{createdAccount.minimum_balance}</p>
                      <div className="mt-4 flex gap-3">
                        <button onClick={() => { try { localStorage.setItem('current_account', createdAccount.account_number) } catch(e){}; setAccountNumber(createdAccount.account_number); setStatus('account_entry') }} className="bg-gray-800 text-white px-4 py-2 rounded">Proceed to OTP</button>
                        <button onClick={() => navigate('/home')} className="bg-green-600 text-white px-4 py-2 rounded">Go to Dashboard</button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={handleSubmitAccountRequest}
                      className={`mt-6 w-full py-4 rounded-xl font-bold text-lg shadow-md transition-colors ${
                        (selectedAccount.docs.every(doc => uploadedDocs[doc]) && applicant.name && /^[0-9]{10}$/.test(applicant.phone) && applicant.aadhar && (selectedAccount.id !== 'joint' || (jointHolder.name && jointHolder.aadhar))) 
                          ? 'bg-green-600 hover:bg-green-700 text-white' 
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      disabled={!(selectedAccount.docs.every(doc => uploadedDocs[doc]) && applicant.name && /^[0-9]{10}$/.test(applicant.phone) && applicant.aadhar && (selectedAccount.id !== 'joint' || (jointHolder.name && jointHolder.aadhar)))}
                    >
                      Submit Account Request
                    </button>
                  )}
              </div>
            )}
            
          </div>
        </main>

        {/* ADMIN LOGIN MODAL (persistent) */}
        {showAdminModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Admin Login</h3>
                <button onClick={() => setShowAdminModal(false)} className="text-gray-400 hover:text-gray-700">✕</button>
              </div>
              <p className="text-sm text-gray-600 mb-3">Enter admin credentials to access the admin panel.</p>
              <input ref={adminUserRef} value={adminUser} onChange={e=>setAdminUser(e.target.value)} placeholder="Username" className="w-full border px-3 py-2 rounded mb-2" />
              <input value={adminPass} onChange={e=>setAdminPass(e.target.value)} placeholder="Password" type="password" className="w-full border px-3 py-2 rounded mb-4" />
              <div className="flex gap-3">
                <button onClick={handleAdminLogin} className="flex-1 bg-red-600 text-white px-4 py-2 rounded font-bold">{adminLoading ? 'Signing in...' : 'Sign in'}</button>
                <button onClick={() => setShowAdminModal(false)} className="flex-1 bg-gray-100 border rounded">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="p-4 border-t border-gray-200 bg-white z-10 shrink-0">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-xs font-bold uppercase text-gray-500 hover:text-red-700 transition-colors">
            <ArrowLeft className="w-5 h-5"/> Back
          </button>
        </footer>

      </div>
    </div>
  );
}
