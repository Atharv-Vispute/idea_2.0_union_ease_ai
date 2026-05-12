import React, { useState, useEffect } from 'react';
import { X, PhoneCall, MessageSquare } from 'lucide-react';

const translations = {
  en: {
    helpCall: 'Help Call',
    listening: 'Listening...',
    thinking: 'Thinking...',
    speaking: 'Speaking...',
    tapMic: 'Tap the call button and speak',
    close: 'Close',
    greeting: "Hello! Welcome back to Union Bank. I'm UnionEase AI, your customer care assistant. How can I help you today?",
    loginRequired: 'Please login first to use the voice assistant.',
    needsMoreInfo: 'Please tell me what you need. I can check your balance, show recent transactions, transfer funds, or register a complaint.',
    transferAskDetails: 'Please tell me the beneficiary account number and amount to transfer.',
    transferAskAmount: 'How much would you like to transfer?',
    transferAskAccount: 'What is the beneficiary account number?',
    complaintAsk: 'Please describe your issue so I can raise a complaint for you.',
    transferConfirm: (to, amount) => `Confirm transfer of Rs.${amount.toFixed(2)} to ${to}? Say yes to confirm or no to cancel.`,
    transferCancelled: 'Transfer cancelled.',
    transferConfirmed: 'Transfer confirmed. Processing...',
    transferSuccess: (to, amount) => `Transfer of Rs.${amount.toFixed(2)} to ${to} is successful. Your updated balance is shown on the screen.`,
    complaintSuccess: (ticket) => `Your complaint has been registered successfully. Your ticket number is ${ticket}.`,
    fetchError: 'I could not process that request right now. Please try again in a moment.',
  },
  hi: {
    helpCall: 'Help Call',
    listening: 'Listening...',
    thinking: 'Thinking...',
    speaking: 'Speaking...',
    tapMic: 'Tap the call button and speak',
    close: 'Close',
    greeting: "Hello! Welcome back to Union Bank. I'm UnionEase AI, your customer care assistant. How can I help you today?",
    loginRequired: 'Please login first to use the voice assistant.',
    needsMoreInfo: 'Please tell me what you need. I can check your balance, show recent transactions, transfer funds, or register a complaint.',
    transferAskDetails: 'Please tell me the beneficiary account number and amount to transfer.',
    transferAskAmount: 'How much would you like to transfer?',
    transferAskAccount: 'What is the beneficiary account number?',
    transferConfirm: (to, amount) => `Confirm transfer of Rs.${amount.toFixed(2)} to ${to}? Say yes to confirm or no to cancel.`,
    transferCancelled: 'Transfer cancelled.',
    transferConfirmed: 'Transfer confirmed. Processing...',
    complaintAsk: 'Please describe your issue so I can raise a complaint for you.',
    transferSuccess: (to, amount) => `Transfer of Rs.${amount.toFixed(2)} to ${to} is successful. Your updated balance is shown on the screen.`,
    complaintSuccess: (ticket) => `Your complaint has been registered successfully. Your ticket number is ${ticket}.`,
    fetchError: 'I could not process that request right now. Please try again in a moment.',
  }
};

export default function VoiceAssistant({ lang, onClose }) {
  const [recognition, setRecognition] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [currentLang, setCurrentLang] = useState(lang);
  const t = translations?.[currentLang] || translations?.en;
  const [greetingPlayed, setGreetingPlayed] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [transferPayload, setTransferPayload] = useState({ toAccount: '', amount: null });

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const VOICE_API_URL = import.meta.env.VITE_VOICE_API_URL || 'http://127.0.0.1:8000/api/voice/query';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const queryVoiceAssistant = async (query) => {
    try {
      const res = await fetch(VOICE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();
      if (!res.ok) {
        const message = data.detail || data.message || `Voice API error ${res.status}`;
        return { success: false, message };
      }

      return { success: true, response: data.response || t.fetchError };
    } catch (err) {
      console.error('Voice assistant backend error:', err);
      return { success: false, message: t.fetchError };
    }
  };

  useEffect(() => {
    setCurrentLang(lang);
  }, [lang]);

  useEffect(() => {
    initRecognition();
    return () => {
      if (recognition && recognition.stop) {
        recognition.stop();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLang]);

  function initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech Recognition not supported');
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = currentLang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;

    rec.onstart = () => setIsListening(true);

    rec.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptText = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptText;
        } else {
          interimTranscript += transcriptText;
        }
      }

      setTranscript(interimTranscript || finalTranscript);

      if (finalTranscript) {
        handleUserQuery(finalTranscript.trim());
      }
    };

    rec.onerror = (event) => {
      console.error('Speech error:', event.error);
      setIsListening(false);
    };

    rec.onend = () => setIsListening(false);

    setRecognition(rec);
    return rec;
  }

  const speakText = (text) => {
    setResponse(text);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 1;
    utterance.pitch = 1;

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const fetchBalance = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/account/balance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('balance fetch failed');
      const data = await res.json();
      return Number(data.balance);
    } catch (err) {
      console.error(err);
      throw new Error(t.fetchError);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/account/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('transactions fetch failed');
      const data = await res.json();
      return data.transactions || [];
    } catch (err) {
      console.error(err);
      throw new Error(t.fetchError);
    }
  };

  const sendTransfer = async (toAccount, amount) => {
    try {
      const res = await fetch(`${API_BASE}/api/account/transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ to_account: toAccount, amount, description: 'Voice assistant transfer' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Transfer failed');
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const registerComplaint = async (description) => {
    try {
      const res = await fetch(`${API_BASE}/api/complaint/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Complaint failed');
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const parseIntent = (text) => {
    const lower = text.toLowerCase();

    const complaintKeywords = /(complaint|issue|problem|fraud|dispute)/i;
    const transactionKeywords = /(transaction|statement|recent|history|mini)/i;
    const transferKeywords = /(transfer|send|pay|fund|deposit)/i;
    const transferContext = /(to|account|beneficiary|UB|rupees|amount|pay)/i;
    const balanceKeywords = /(balance|how much|remaining|left|available)/i;

    if (complaintKeywords.test(lower)) return 'complaint';
    if (transactionKeywords.test(lower)) return 'transactions';
    if (transferKeywords.test(lower) && transferContext.test(lower)) return 'transfer';
    if (balanceKeywords.test(lower)) return 'balance';

    return null;
  };

  const parseAmountFromText = (text) => {
    const cleaned = text.replace(/,/g, '').toLowerCase();
    const currencyMatch = cleaned.match(/(?:rs\.?|rupees?)\s*([0-9]+(?:\.[0-9]+)?)/i) || cleaned.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:rs\.?|rupees?)/i);
    let amount = currencyMatch ? Number(currencyMatch[1]) : null;

    if (!amount) {
      const wordMatch = cleaned.match(/([0-9]+(?:\.[0-9]+)?)\s*(thousand|k|lakh|lac)/i);
      if (wordMatch) {
        amount = Number(wordMatch[1]);
        const unit = wordMatch[2].toLowerCase();
        if (unit === 'thousand' || unit === 'k') amount *= 1000;
        if (unit === 'lakh' || unit === 'lac') amount *= 100000;
      }
    }

    // Fallback: extract any number as amount
    if (!amount) {
      const plainNumber = cleaned.match(/(\d+(?:\.\d{1,2})?)/);
      amount = plainNumber ? Number(plainNumber[0]) : null;
    }

    return amount;
  };

  const normalizeAccountNumber = (raw) => {
    if (!raw) return '';
    return raw.replace(/\s+/g, '').toUpperCase();
  };

  const parseTransferDetails = (text) => {
    const accountPatterns = [
      /\bUB[0-9]{6,}\b/i,
      /\b(?:account|acc|a\/c|a c)\s*(?:number|no\.?|nº|n)?\s*[:\-]?\s*([A-Za-z0-9]+)/i,
      /\bto\s*(?:account|acc|a\/c|a c)\s*([A-Za-z0-9]+)/i,
      /\bbeneficiary\s*(?:account)?\s*(?:number|no\.?|n)?\s*[:\-]?\s*([A-Za-z0-9]+)/i
    ];

    let toAccount = '';
    for (const pattern of accountPatterns) {
      const match = text.match(pattern);
      if (match) {
        toAccount = match[1] || match[0];
        break;
      }
    }
    toAccount = normalizeAccountNumber(toAccount);
    const amount = parseAmountFromText(text);

    return { toAccount, amount };
  };

  const handleUserQuery = async (query) => {
    setTranscript(query);
    setResponse('');
    setPendingAction(null);
    setTransferPayload({ toAccount: '', amount: null });

    if (!token) {
      speakText(t.loginRequired);
      return;
    }

    // First try backend voice assistant for real AI support
    const aiReply = await queryVoiceAssistant(query);
    if (aiReply.success) {
      setResponse(aiReply.response);
      speakText(aiReply.response);
      return;
    }

    // If backend is reachable but failed, show the actual problem.
    const errorText = aiReply.message || t.fetchError;
    console.error('AI backend response error:', errorText);
    speakText(errorText);
    return;

    const intent = parseIntent(query);
    if (!intent) {
      speakText(t.needsMoreInfo);
      return;
    }

    try {
      if (intent === 'balance') {
        const balance = await fetchBalance();
        const text = currentLang === 'hi'
          ? `आपका वर्तमान उपलब्ध बैलेंस ₹${balance.toFixed(2)} है।`
          : `Your current available balance is ₹${balance.toFixed(2)}.`;
        speakText(text);
        return;
      }

      if (intent === 'transactions') {
        const transactions = await fetchTransactions();
        if (transactions.length === 0) {
          const text = currentLang === 'hi'
            ? 'आपके पास कोई हाल की लेनदेन रिकॉर्ड नहीं हैं।'
            : 'You have no recent transactions.';
          speakText(text);
          return;
        }

        const latest = transactions.slice(0, 3).map((tx) => {
          const type = tx.type === 'credit' ? (currentLang === 'hi' ? 'क्रेडिट' : 'credit') : (currentLang === 'hi' ? 'डेबिट' : 'debit');
          return `${type} ₹${Number(tx.amount).toFixed(2)}: ${tx.description}`;
        });

        const summary = currentLang === 'hi'
          ? `आपके हाल के लेनदेन: ${latest.join(', ')}.`
          : `Your recent transactions are: ${latest.join(', ')}.`;
        speakText(summary);
        return;
      }

      if (intent === 'complaint') {
        const complaintText = query;
        const isDescriptive = complaintText.length > 35;
        if (!isDescriptive) {
          setPendingAction('complaint');
          speakText(t.complaintAsk);
          return;
        }

        const result = await registerComplaint(complaintText);
        speakText(t.complaintSuccess(result.ticket_number));
        return;
      }

      if (intent === 'transfer') {
        const details = parseTransferDetails(query);
        const accountSpecified = Boolean(details.toAccount);
        const amountSpecified = details.amount != null;

        if (accountSpecified && amountSpecified) {
          setPendingAction('confirm_transfer');
          setTransferPayload({ toAccount: details.toAccount, amount: details.amount });
          speakText(t.transferConfirm(details.toAccount, details.amount));
          return;
        }

        setPendingAction('transfer');
        setTransferPayload((prev) => ({
          toAccount: details.toAccount || prev.toAccount,
          amount: details.amount || prev.amount
        }));

        if (!accountSpecified) {
          speakText(t.transferAskAccount);
          return;
        }

        if (!amountSpecified) {
          speakText(t.transferAskAmount);
          return;
        }
      }
    } catch (err) {
      const errorText = err?.message || t.fetchError;
      speakText(errorText);
    }
  };

  const handleFollowup = async (query) => {
    if (!pendingAction) {
      await handleUserQuery(query);
      return;
    }

    if (pendingAction === 'confirm_transfer') {
      const lowerQuery = query.toLowerCase();
      const isYes = /(yes|yeah|yep|confirm|sure|okay|ok)/i.test(lowerQuery);
      const isNo = /(no|nope|cancel|stop)/i.test(lowerQuery);

      if (isYes) {
        setPendingAction(null);
        speakText(t.transferConfirmed);
        try {
          await sendTransfer(transferPayload.toAccount, transferPayload.amount);
          speakText(t.transferSuccess(transferPayload.toAccount, transferPayload.amount));
        } catch (err) {
          speakText(err.message || t.fetchError);
        }
        return;
      }

      if (isNo) {
        setPendingAction(null);
        setTransferPayload({ toAccount: '', amount: null });
        speakText(t.transferCancelled);
        return;
      }

      speakText(t.transferConfirm(transferPayload.toAccount, transferPayload.amount));
      return;
    }

    if (pendingAction === 'transfer') {
      const details = parseTransferDetails(query);
      const toAccount = transferPayload.toAccount || details.toAccount;
      const amount = transferPayload.amount || details.amount;

      if (!toAccount || !amount) {
        setTransferPayload((prev) => ({
          toAccount: toAccount || prev.toAccount,
          amount: amount || prev.amount
        }));

        if (!toAccount) {
          speakText(t.transferAskAccount);
          return;
        }

        if (!amount) {
          speakText(t.transferAskAmount);
          return;
        }
      }

      setPendingAction(null);
      try {
        await sendTransfer(toAccount, amount);
        speakText(t.transferSuccess(toAccount, amount));
      } catch (err) {
        speakText(err.message || t.fetchError);
      }
      return;
    }

    await handleUserQuery(query);
  };

  const handleMicClick = () => {
    if (!greetingPlayed) {
      setGreetingPlayed(true);
      speakText(t.greeting);
      return;
    }

    if (!isListening) {
      let rec = recognition;
      if (!rec) {
        rec = initRecognition();
      }
      if (!rec) {
        speakText('Speech recognition is unavailable in this browser.');
        return;
      }
      try {
        rec.lang = currentLang === 'hi' ? 'hi-IN' : 'en-IN';
        rec.start();
        setIsListening(true);
      } catch (error) {
        console.warn('Recognition start error:', error);
      }
    } else {
      if (recognition && recognition.stop) recognition.stop();
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (!isListening || !recognition) return;
    const handleResult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptText = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptText;
        } else {
          interimTranscript += transcriptText;
        }
      }

      setTranscript(interimTranscript || finalTranscript);
      if (finalTranscript) {
        handleFollowup(finalTranscript.trim());
      }
    };

    recognition.onresult = handleResult;
    return () => {
      if (recognition) recognition.onresult = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, recognition, pendingAction, transferPayload]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-700">
          <div className="flex items-center gap-3">
            <PhoneCall className="text-cyan-400" size={24} />
            <div>
              <h2 className="text-2xl font-bold text-white">{t.helpCall}</h2>
              <p className="text-sm text-slate-400">{currentLang === 'hi' ? 'कस्टमर केयर वॉइस असिस्टेंट' : 'Customer care voice assistant'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 bg-slate-800 hover:bg-slate-700 transition">
            <X size={20} className="text-slate-200" />
          </button>

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setCurrentLang('en')}
            className={`py-2 rounded-xl text-sm font-semibold ${currentLang === 'en' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >English</button>
          <button
            type="button"
            onClick={() => setCurrentLang('hi')}
            className={`py-2 rounded-xl text-sm font-semibold ${currentLang === 'hi' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >हिंदी</button>
        </div>

        {transcript && (
          <div className="mb-4 p-4 rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 text-sm">
            <strong className="block text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">{currentLang === 'hi' ? 'कहा गया' : 'You said'}</strong>
            <p>{transcript}</p>
          </div>
        )}

        {response && (
          <div className="mb-5 p-4 rounded-2xl bg-cyan-950 border border-cyan-700 text-cyan-100 text-sm">
            <strong className="block text-xs uppercase tracking-[0.2em] text-cyan-200 mb-2">{currentLang === 'hi' ? 'सहायता' : 'Assistant'}</strong>
            <p>{response}</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleMicClick}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-transform ${isListening ? 'scale-105 bg-red-600 shadow-red-500/40 shadow-lg' : 'bg-cyan-500 shadow-cyan-500/30 hover:scale-105'}`}
          >
            <PhoneCall size={36} className="text-white" />
          </button>
          <p className="text-sm text-slate-400 text-center">{isListening ? t.listening : t.tapMic}</p>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700 text-xs text-slate-500 text-center">
          {currentLang === 'hi'
            ? 'कृपया स्पष्ट रूप से बोलें और छोटी वाक्य इस्तेमाल करें।'
            : 'Please speak clearly and use short sentences.'}
        </div>
      </div>
    </div>
  );
}
