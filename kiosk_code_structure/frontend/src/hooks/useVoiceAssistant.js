import { useState, useRef } from 'react';
import { startListening } from '../ai/listen';
import { speak } from '../ai/speak';
import { handleVoiceQuery } from '../ai/aiHandler';
import { createChatSession } from '../ai/chatbot';
import { aiText } from '../ai/translations';
import { detectIntent } from '../ai/intents';
import { sendOtp, verifyOtp } from '../api/auth.service';
import { transferFunds } from '../api/account.service';

const numberWordMap = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19',
  twenty: '20', thirty: '30', forty: '40', fifty: '50', sixty: '60', seventy: '70', eighty: '80', ninety: '90'
};

const convertWordsToDigits = (text) => {
  return text
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/g, (match) => numberWordMap[match] || match)
    .replace(/\s+/g, ' ')
    .trim();
};

const normalizeAccountNumber = (raw) => {
  const cleaned = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (/^[0-9]{9}$/.test(cleaned)) {
    return `UB${cleaned}`;
  }
  return cleaned;
};

const extractAccountNumber = (text) => {
  const normalized = convertWordsToDigits(text);
  const match = normalized.match(/(?:account(?: number)?|acct|a\/c|to|transfer to|beneficiary|recipient|number)\s*([A-Za-z0-9 ]{6,})/i);
  if (match && match[1]) return normalizeAccountNumber(match[1].replace(/\s+/g, '').trim());

  const digitsOnly = normalized.replace(/[^0-9]/g, '');
  const looseDigits = digitsOnly.match(/([0-9]{9})/);
  if (looseDigits) return `UB${looseDigits[1]}`;

  const fallbackDigits = normalized.match(/([0-9]{6,})/);
  return fallbackDigits ? fallbackDigits[1] : '';
};

const extractAmount = (text) => {
  const match = text.match(/([\d,]+(?:\.\d{1,2})?)/);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ''));
};

const extractOtp = (text) => {
  const match = text.match(/\b(\d{4,6})\b/);
  return match ? match[1] : '';
};

const formatCurrency = (value) => {
  const amount = Number(value || 0);
  if (Number.isNaN(amount)) return '₹0.00';
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function useVoiceAssistant(langCode = 'en-IN', showToast, accountNumber = null, balance = 0, onBlockCard = null, onUnblockCard = null, cardStatus = 'Active') {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState(aiText[langCode.split('-')[0]]?.initialGreeting || 'Hello! I am UnionEase AI.');
  const [isThinking, setIsThinking] = useState(false);
  const [transferStep, setTransferStep] = useState('idle');
  const [cardStep, setCardStep] = useState('idle');
  const [transferPayload, setTransferPayload] = useState({ beneficiaryAccount: '', amount: 0, otp: '' });
  const sessionRef = useRef(createChatSession());

  const resetTransferFlow = () => {
    setTransferStep('idle');
    setTransferPayload({ beneficiaryAccount: '', amount: 0, otp: '' });
  };

  const resetCardFlow = () => {
    setCardStep('idle');
  };

  const processCardRequest = async (text) => {
    if (cardStep === 'idle') {
      const isUnblock = /\bunblock\b|\bunlock\b|\bactivate\b|\bopen\b/i.test(text);
      const isBlock = /\bblock\b|\bfreeze\b/i.test(text) && !isUnblock;
      const isBlocked = /blocked|frozen/i.test(cardStatus);

      if (isBlock && isBlocked) {
        return { reply: 'Your card is already blocked. Would you like to unblock it instead?' };
      }

      if (isUnblock && !isBlocked) {
        return { reply: 'Your card is already active. Would you like to block it instead?' };
      }

      if (isBlock) {
        setCardStep('confirming_block');
        return { reply: 'Are you sure you want to block your card? This action is reversible. Just say "yes" or "confirm" to proceed.' };
      } else if (isUnblock) {
        setCardStep('confirming_unblock');
        return { reply: 'Are you sure you want to unblock your card? Say "yes" or "confirm" to proceed.' };
      }

      return { reply: 'Would you like to block or unblock your card?' };
    }

    if (cardStep === 'confirming_block') {
      const isConfirmed = /yes|confirm|sure|proceed/i.test(text);
      if (!isConfirmed) {
        resetCardFlow();
        return { reply: 'Okay, I have cancelled the card block operation.' };
      }

      try {
        if (onBlockCard) {
          await onBlockCard();
          resetCardFlow();
          return { reply: 'Your card has been blocked successfully. You can unblock it anytime.' };
        } else {
          resetCardFlow();
          return { reply: 'I am unable to process the block operation right now. Please use the card management screen.' };
        }
      } catch (error) {
        resetCardFlow();
        return { reply: `Failed to block card: ${error.message || 'Please try again.'}` };
      }
    }

    if (cardStep === 'confirming_unblock') {
      const isConfirmed = /yes|confirm|sure|proceed/i.test(text);
      if (!isConfirmed) {
        resetCardFlow();
        return { reply: 'Okay, I have cancelled the card unblock operation.' };
      }

      try {
        if (onUnblockCard) {
          await onUnblockCard();
          resetCardFlow();
          return { reply: 'Your card has been unblocked successfully. You can now use it for transactions.' };
        } else {
          resetCardFlow();
          return { reply: 'I am unable to process the unblock operation right now. Please use the card management screen.' };
        }
      } catch (error) {
        resetCardFlow();
        return { reply: `Failed to unblock card: ${error.message || 'Please try again.'}` };
      }
    }

    return { reply: 'Let me know how I can help with your card.' };
  };

  const processTransferRequest = async (text) => {
    if (!accountNumber) {
      return { reply: 'I need your account number to authorize transfers. Please login and open your account first.' };
    }

    if (transferStep === 'idle') {
      setTransferStep('awaiting_account');
      return { reply: 'Sure, I can help with that. Please tell me the beneficiary account number.' };
    }

    if (transferStep === 'awaiting_account') {
      const beneficiaryAccount = extractAccountNumber(text);
      if (!beneficiaryAccount) {
        return { reply: 'I did not catch the recipient account number. Please say the account number you want to transfer to.' };
      }

      setTransferPayload((prev) => ({ ...prev, beneficiaryAccount }));
      setTransferStep('awaiting_amount');
      return { reply: `Got it. How much would you like to transfer to account ${beneficiaryAccount}?` };
    }

    if (transferStep === 'awaiting_amount') {
      const amount = extractAmount(text);
      if (!amount || amount <= 0) {
        return { reply: 'Please tell me a valid transfer amount in rupees.' };
      }
      if (amount > balance) {
        return { reply: `Your available balance is ${formatCurrency(balance)}. Please choose a smaller amount.` };
      }

      setTransferPayload((prev) => ({ ...prev, amount }));
      setTransferStep('awaiting_otp');

      try {
        await sendOtp(accountNumber);
        return { reply: `I have sent an OTP to your registered phone. Please say the 4 to 6 digit OTP to confirm the transfer of ${formatCurrency(amount)}.` };
      } catch (error) {
        resetTransferFlow();
        return { reply: `I couldn't send the OTP right now. ${error.message || 'Please try again later.'}` };
      }
    }

    if (transferStep === 'awaiting_otp') {
      const otp = extractOtp(text);
      if (!otp) {
        return { reply: 'Please say the OTP you received on your phone.' };
      }

      try {
        const verifyResult = await verifyOtp(accountNumber, otp);
        if (verifyResult?.token) {
          localStorage.setItem('token', verifyResult.token);
        }

        const { beneficiaryAccount, amount } = transferPayload;
        const response = await transferFunds({
          to_account: beneficiaryAccount,
          amount,
          description: `Voice transfer to ${beneficiaryAccount}`,
        });

        resetTransferFlow();
        return { reply: `Transfer successful. ${formatCurrency(amount)} has been sent to account ${beneficiaryAccount}.` };
      } catch (error) {
        const message = error.message || 'OTP verification failed.';
        if (/invalid otp|otp expired|invalid code/i.test(message)) {
          return { reply: `That OTP did not match. Please try again with the correct OTP.` };
        }
        resetTransferFlow();
        return { reply: `Transfer failed: ${message}` };
      }
    }

    return { reply: 'Let me know how I can help with your transfer.' };
  };

  const toggleVoice = () => {
    // If already listening, stop (or do nothing)
    if (isListening) return;

    // Reset states for a new interaction
    setTranscript('');
    setAiResponse('');
    setIsListening(true);

    startListening(
      {
        onStart: () => setIsListening(true),
        onResult: async (text) => {
          setIsListening(false);
          setTranscript(text);
          await handleSendToAI(text);
        },
        onError: (err) => {
          setIsListening(false);
          if (showToast) showToast(`Voice error: ${err}`, 'error');
        },
        onEnd: () => setIsListening(false),
      },
      langCode,
      { continuous: false, interimResults: false }
    );
  };

  const handleSendToAI = async (text) => {
    setIsThinking(true);
    try {
      const intent = detectIntent(text, langCode);
      const shouldHandleTransfer = transferStep !== 'idle' || intent.name === 'transfer';
      const shouldHandleCard = cardStep !== 'idle' || intent.name === 'card';
      let result;

      if (shouldHandleTransfer) {
        result = await processTransferRequest(text);
      } else if (shouldHandleCard) {
        result = await processCardRequest(text);
      } else {
        result = await handleVoiceQuery(text, langCode, sessionRef.current, balance);
        if (result.session) {
          sessionRef.current = { session: result.session, context: result.context };
        }
      }

      const reply = result?.reply || "I'm sorry, I did not understand that.";
      setAiResponse(reply);
      await speak(reply, langCode.split('-')[0]);
    } catch (error) {
      const fallback = "I'm sorry, I am having trouble answering right now.";
      setAiResponse(fallback);
      if (showToast) showToast('AI processing error', 'error');
      await speak(fallback, langCode.split('-')[0]);
    } finally {
      setIsThinking(false);
    }
  };

  return {
    isListening,
    transcript,
    aiResponse,
    isThinking,
    toggleVoice
  };
}
