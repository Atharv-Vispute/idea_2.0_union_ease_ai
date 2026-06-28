import { useState, useEffect, useRef } from 'react';
import { SECURITY_CONFIG } from '../config/constants';
import { stopSpeech, speak } from '../ai/speak';

const { SESSION_TIMEOUT_SECONDS } = SECURITY_CONFIG;
const INACTIVITY_TIMEOUT_SECONDS = 30;3

export default function useInactive(currentAccount, showToast) {
  const [isIdleLocked, setIsIdleLocked] = useState(false);
  const [unlockStep, setUnlockStep] = useState('prompt');
  const [mpin, setMpin] = useState('');
  const [timeLeft, setTimeLeft] = useState(SESSION_TIMEOUT_SECONDS);
  const visibleIntervalRef = useRef(null);
  const inactivityTimeoutRef = useRef(null);
  const showToastRef = useRef(showToast);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const clearVisibleTimer = () => {
    if (visibleIntervalRef.current) {
      clearInterval(visibleIntervalRef.current);
      visibleIntervalRef.current = null;
    }
  };

  const clearInactivityTimer = () => {
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
      inactivityTimeoutRef.current = null;
    }
  };

  const clearAllTimers = () => {
    clearVisibleTimer();
    clearInactivityTimer();
  };

  const handleLogout = () => {
    clearAllTimers();
    localStorage.removeItem('token');
    localStorage.removeItem('current_account');
    window.location.href = '/';
  };

  const lockSession = async () => {
    clearInactivityTimer();
    setIsIdleLocked(true);
    setUnlockStep('pin');
    showToastRef.current('Session locked due to inactivity', 'error');

    try {
      const storedLang = localStorage.getItem('app_lang') || navigator.language || 'en';
      const useHi = storedLang.startsWith('hi') || storedLang.startsWith('mr');
      const text = useHi ? 'सत्र सुरक्षा के कारण लॉक कर दिया गया है। कृपया MPIN दर्ज करें।' : 'The session has been locked for security. Please enter your MPIN to unlock.';
      await stopSpeech();
      await speak(text, useHi ? 'hi' : 'en');
    } catch (e) {
      console.warn('Speech synth not available', e);
    }
  };

  const startInactivityTimer = () => {
    clearInactivityTimer();
    inactivityTimeoutRef.current = setTimeout(lockSession, INACTIVITY_TIMEOUT_SECONDS * 1000);
  };

  const startVisibleTimer = () => {
    if (visibleIntervalRef.current) return;
    visibleIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearAllTimers();
          handleLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const isIdleLockedRef = useRef(isIdleLocked);

  useEffect(() => {
    isIdleLockedRef.current = isIdleLocked;
  }, [isIdleLocked]);

  useEffect(() => {
    startVisibleTimer();
    startInactivityTimer();

    const handleUserActivity = () => {
      if (!isIdleLockedRef.current) {
        startInactivityTimer();
      }
    };

    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('mousedown', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity);

    return () => {
      clearAllTimers();
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('mousedown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
    };
  }, []);

  const handleMpinSubmit = async () => {
    const last4 = (currentAccount || '').slice(-4) || '4521';
    const storedLang = localStorage.getItem('app_lang') || navigator.language || 'en';
    const langPref = storedLang.startsWith('hi') || storedLang.startsWith('mr') ? 'hi' : 'en';
    if (mpin === last4) {
      setIsIdleLocked(false);
      setUnlockStep('prompt');
      setMpin('');
      showToast('Session Unlocked Successfully', 'success');
      try {
        const text = langPref === 'hi' ? 'सत्र सफलतापूर्वक अनलॉक हुआ।' : 'Session unlocked successfully.';
        await stopSpeech();
        await speak(text, langPref);
      } catch (e) { console.warn('Speech synth error', e); }
      startInactivityTimer();
    } else {
      showToast(`Incorrect M-PIN. Try ${last4} for this demo.`, 'error');
      setMpin('');
      try {
        const text = langPref === 'hi' ? 'गलत MPIN है। कृपया पुनः प्रयास करें।' : 'Incorrect MPIN. Please try again.';
        await stopSpeech();
        await speak(text, langPref);
      } catch (e) { console.warn('Speech synth error', e); }
    }
  };

  return {
    isIdleLocked,
    unlockStep,
    setUnlockStep,
    mpin,
    setMpin,
    handleMpinSubmit,
    handleLogout,
    timeLeft
  };
}
