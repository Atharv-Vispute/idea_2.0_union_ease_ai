import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Volume2, Mic, Eye, EyeOff, Lock, AlertCircle, CheckCircle2 
} from 'lucide-react';

// Folder paths
import translations from '../assets/i18n/translation.json';
import VoiceAssistant from '../components/features/ai/VoiceAssistant';
import AccountSummary from '../components/features/banking/AccountSummary';
import FundTransfer from '../components/features/banking/FundTransfer';
import MiniStatement from '../components/features/banking/MiniStatement';
import BlockCard from '../components/features/requests/BlockCard';
import OpenFD from '../components/features/requests/OpenFD';
import Loans from '../components/features/banking/Loans';
import Complaints from '../components/features/requests/Complaints';
import AccountModification from '../components/features/banking/AccountModification';
import DashboardGrid from '../components/features/dashboard/DashboardGrid';
import Topbar from '../components/layout/Topbar';
import Footer from '../components/layout/Footer';

// Hooks
import useInactive from '../hooks/useInactive';
import useAuth from '../hooks/useAuth';
import { useBanking } from '../hooks/useBanking';
import { useCards } from '../hooks/useCards';
import { useFD } from '../hooks/useFD';
import { useLoans } from '../hooks/useLoans';
import { useComplaints } from '../hooks/useComplaints';

export default function Home({ lang }) {
  const navigate = useNavigate();
  const t = translations[lang] || translations['en']; 
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  // --- 1. GLOBAL & UI STATES ---
  const [showBalance, setShowBalance] = useState(true);
  const [activeModal, setActiveModal] = useState(null); 
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3500);
  };

  // --- 2. FORM STATES (Kept locally for UI binding) ---
  const [currentAccount, setCurrentAccount] = useState(localStorage.getItem('current_account') || '');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [transferData, setTransferData] = useState({ name: '', account: '', ifsc: '', amount: '', remarks: '', isImps: true });
  const [fdData, setFdData] = useState({ amount: '50000', tenure: 1 });
  const [complaintData, setComplaintData] = useState({ category: 'Transaction Issue', subject: '', details: '', contact: '' });
  const [trackTicket, setTrackTicket] = useState('');
  const [loanType, setLoanType] = useState('personal');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanTenure, setLoanTenure] = useState(12);

  // --- 3. CUSTOM HOOKS (The Brains) ---
  const { isIdleLocked, unlockStep, setUnlockStep, mpin, setMpin, handleMpinSubmit, timeLeft, handleLogout } = useInactive(currentAccount, showToast);

const { 
    miniStatement, miniLoading, balance, setBalance, fetchMiniStatement, 
    transactions, statementLoading, fetchTransactions, handleDownloadStatement, 
    handleConfirmTransfer, transferLoading 
  } = useBanking(API_BASE, showToast, currentAccount, transferData, setTransferData, setActiveModal);
  
  const { 
    accountProfile, editName, setEditName, editPhone, setEditPhone, 
    acctModView, setAcctModView, ekycAadhar, setEkycAadhar, ekycPan, setEkycPan, 
    ekycStatus, ekycLoading, loadAccountProfile, handleUpdateAccount, 
    fetchEKYCStatus, handleSubmitEKYC 
  } = useAuth(API_BASE, showToast, setCurrentAccount, setCustomerName, setCustomerPhone, setBalance); // Note: Assuming balance is managed in useBanking now


  const { 
    userCards, confirmBlockId, setConfirmBlockId, confirmUnblockId, setConfirmUnblockId, 
    blockLoadingId, handleBlockCard, handleUnblockCard, fetchCardStatus 
  } = useCards(API_BASE, showToast, token);

  const { 
    fdRatesServer, fdsList, setFdsList, fdLoading, breakLoading, 
    confirmBreakFd, setConfirmBreakFd, fetchFDData, handleOpenFD, handleConfirmBreak 
  } = useFD(API_BASE, showToast, token, fdData, setActiveModal, setBalance);

  const { 
    loanEligibility, loansList, setLoansList, loanLoading, setLoanLoading, 
    loanResult, setLoanResult, fetchLoanData 
  } = useLoans(API_BASE, showToast, token);

  const { 
    myComplaints, complaintsLoading, trackResult, trackLoading, 
    handleSubmitComplaint, fetchMyComplaints, handleTrackTicket 
  } = useComplaints(API_BASE, showToast, token, complaintData, setComplaintData, trackTicket, setActiveModal);

  // --- 4. HELPERS & RENDER LOGIC ---
  const formatDate = (val) => {
    try { const d = new Date(val); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(); } 
    catch (e) { return ''; }
  };

  const formatDateTime = (val) => {
    try { const d = new Date(val); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(); } 
    catch (e) { return ''; }
  };

  const handleTileClick = (id) => {
    const map = {
      'Account Summary': 'account-summary', 'statement': 'statement', 'transfer': 'transfer',
      'block': 'block', 'fd': 'fd', 'complaint': 'complaint', 'Loan': 'loan', 'Account Modification': 'account-modify'
    };
    setActiveModal(map[id] || null);
  };

  const handleDateFilter = () => {
    if (startDate && endDate) {
      const diffDays = Math.ceil(Math.abs(new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)); 
      if (diffDays > 90) {
        showToast("Maximum statement limit is 3 months.", "error");
      } else {
        showToast("Fetching records from database...", "success");
        fetchTransactions(startDate, endDate); // <-- This now calls the database!
      }
    } else { 
      showToast("Please select both start and end dates.", "error"); 
    }
  };

  const handleToggleBalance = () => setShowBalance(prev => !prev);

  // Voice-aware card operation wrappers
  const handleVoiceBlockCard = async () => {
    await handleBlockCard(1); // Block the first card (id === 1)
  };

  const handleVoiceUnblockCard = async () => {
    await handleUnblockCard(1); // Unblock the first card (id === 1)
  };

  // --- 5. INITIAL DATA LOAD (Runs once on mount) ---
  useEffect(() => {
    loadAccountProfile();
    fetchMiniStatement();
  }, []);

// --- 5. CENTRALIZED EFFECT ---
  useEffect(() => {
    if (activeModal === 'account-modify') {
      loadAccountProfile(); 
      fetchEKYCStatus();
    } else if (activeModal === 'fd') {
      fetchFDData();
    } else if (activeModal === 'loan') {
      fetchLoanData();
    } else if (activeModal === 'statement') {
      fetchTransactions();
    } else if (activeModal === 'block') {
      fetchCardStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModal]);


  return (
    <div className="min-h-screen w-screen bg-gray-200 flex items-center justify-center font-sans relative">
      <div className="w-screen bg-gray-50 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col h-screen">
        
        {/* IDLE LOCK SCREEN */}
        {isIdleLocked && (
          <div className="absolute inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full mx-4">
              <div className="mb-4"><Lock className="w-12 h-12 text-[#d11c1c]" /></div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Screen Locked</h2>
              <p className="text-gray-500 mb-8">For your security, this session was hidden due to inactivity.</p>

              {unlockStep === 'prompt' ? (
                <button onClick={() => setUnlockStep('pin')} className="w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Tap to Unlock</button>
              ) : (
                <div className="w-full flex flex-col gap-4">
                  <p className="text-sm font-bold">Enter M-PIN</p>
                  <input type="password" maxLength="4" value={mpin} onChange={(e)=>setMpin(e.target.value.replace(/\D/g,''))} className="text-center text-4xl font-bold border-b-4 border-gray-300 bg-transparent w-full" autoFocus />
                  <button onClick={handleMpinSubmit} className="mt-4 w-full bg-[#d11c1c] text-white py-4 rounded-xl font-bold">Unlock Session</button>
                  <button onClick={handleLogout} className="w-full border border-gray-300 text-gray-700 py-4 rounded-xl font-bold">Logout</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FLOATING TOAST */}
        <div className={`absolute top-6 left-1/2 transform -translate-x-1/2 z-[1000] transition-all duration-500 ease-out ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}>
          <div className={`flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl text-white font-bold tracking-wide ${toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'}`}>
            {toast.type === 'error' ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            {toast.message}
          </div>
        </div>

        {/* LAYOUT */}
        <Topbar t={t} />

        <div className="flex-1 relative flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">{customerName ? `Welcome, ${customerName}` : t.welcome_name} 👋</h2>

            <div className="bg-red-700 rounded-2xl p-8 text-white relative shadow-lg mb-8">
              <p className="text-red-200 mb-1 font-medium">{t.avail_bal}</p>
              <h1 className="text-4xl font-bold tracking-widest mb-4">
                {showBalance ? `₹ ${Number(balance).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : '₹ ••••••••'}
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

          {/* MODALS SECTION */}
          <VoiceAssistant isOpen={activeModal === 'voice-help'} onClose={() => setActiveModal(null)} t={t} languageCode={lang === 'hi' ? 'hi-IN' : 'en-IN'} showToast={showToast} accountNumber={currentAccount} balance={balance} onBlockCard={handleVoiceBlockCard} onUnblockCard={handleVoiceUnblockCard} cardStatus={userCards.length > 0 ? userCards[0].status : 'Active'} />
          
          <AccountSummary isOpen={activeModal === 'account-summary'} onClose={() => setActiveModal(null)} onViewStatement={() => setActiveModal('statement')} currentAccount={currentAccount} customerName={customerName} balance={balance} customerPhone={customerPhone} />
          
          <MiniStatement isOpen={activeModal === 'statement'} onClose={() => setActiveModal(null)} currentAccount={currentAccount} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} handleDateFilter={handleDateFilter} transactions={transactions} formatDate={formatDate} handleDownloadStatement={handleDownloadStatement} />
          
          <FundTransfer isOpen={activeModal === 'transfer'} onClose={() => setActiveModal(null)} transferData={transferData} setTransferData={setTransferData} handleConfirmTransfer={handleConfirmTransfer} transferLoading={transferLoading} />
          
          <BlockCard isOpen={activeModal === 'block'} onClose={() => { setActiveModal(null); setConfirmBlockId(null); setConfirmUnblockId(null); }} userCards={userCards} confirmBlockId={confirmBlockId} setConfirmBlockId={setConfirmBlockId} handleBlockCard={handleBlockCard} confirmUnblockId={confirmUnblockId} setConfirmUnblockId={setConfirmUnblockId} handleUnblockCard={handleUnblockCard} blockLoadingId={blockLoadingId} />
          
          <OpenFD isOpen={activeModal === 'fd'} onClose={() => setActiveModal(null)} fdData={fdData} setFdData={setFdData} fdRatesServer={fdRatesServer} fdsList={fdsList} setFdsList={setFdsList} confirmBreakFd={confirmBreakFd} setConfirmBreakFd={setConfirmBreakFd} breakLoading={breakLoading} handleOpenFD={handleOpenFD} handleConfirmBreak={handleConfirmBreak} formatDate={formatDate} API_BASE={API_BASE} showToast={showToast} />
          
          <Loans isOpen={activeModal === 'loan'} onClose={() => setActiveModal(null)} loanType={loanType} setLoanType={setLoanType} loanAmount={loanAmount} setLoanAmount={setLoanAmount} loanTenure={loanTenure} setLoanTenure={setLoanTenure} loanEligibility={loanEligibility} loanResult={loanResult} setLoanResult={setLoanResult} loansList={loansList} setLoansList={setLoansList} loanLoading={loanLoading} setLoanLoading={setLoanLoading} formatDateTime={formatDateTime} API_BASE={API_BASE} showToast={showToast} />
          
          <Complaints activeModal={activeModal} setActiveModal={setActiveModal} complaintData={complaintData} setComplaintData={setComplaintData} handleSubmitComplaint={handleSubmitComplaint} fetchMyComplaints={fetchMyComplaints} myComplaints={myComplaints} complaintsLoading={complaintsLoading} formatDateTime={formatDateTime} trackTicket={trackTicket} setTrackTicket={setTrackTicket} handleTrackTicket={handleTrackTicket} trackResult={trackResult} trackLoading={trackLoading} />
          
          <AccountModification isOpen={activeModal === 'account-modify'} onClose={() => setActiveModal(null)} acctModView={acctModView} setAcctModView={setAcctModView} editName={editName} setEditName={setEditName} editPhone={editPhone} setEditPhone={setEditPhone} handleUpdateAccount={handleUpdateAccount} loadAccountProfile={loadAccountProfile} ekycAadhar={ekycAadhar} setEkycAadhar={setEkycAadhar} ekycPan={ekycPan} setEkycPan={setEkycPan} handleSubmitEKYC={handleSubmitEKYC} fetchEKYCStatus={fetchEKYCStatus} ekycStatus={ekycStatus} ekycLoading={ekycLoading} formatDateTime={formatDateTime} />
        </div>

        <Footer t={t} onOpenVoice={() => setActiveModal('voice-help')} navigate={navigate} onLogout={handleLogout} timeLeft={timeLeft} />
      </div>
    </div>
  );
}