import { useState, useEffect, useRef, useCallback } from 'react';
import { SECURITY_CONFIG } from '../config/constants';

const { SESSION_TIMEOUT_SECONDS } = SECURITY_CONFIG;

export default function useInactive(currentAccount, showToast) {
  const [isIdleLocked, setIsIdleLocked] = useState(false);
  const [unlockStep, setUnlockStep] = useState('prompt');
  const [mpin, setMpin] = useState('');
  const [timeLeft, setTimeLeft] = useState(SESSION_TIMEOUT_SECONDS);
  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);
  const showToastRef = useRef(showToast);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  // Single effect that runs once on mount and manages timers
  useEffect(() => {
    const clearTimers = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const lockSession = () => {
      clearTimers();
      setIsIdleLocked(true);
      setUnlockStep('prompt');
      setTimeLeft(0);
      showToastRef.current('Session locked due to inactivity', 'error');
    };

    // Countdown interval - runs every second regardless of activity
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          return 0;
        }
        return newTime;
      });
    }, 1000);

    // Initial timeout
    const resetTimeout = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(lockSession, SESSION_TIMEOUT_SECONDS * 1000);
    };

    resetTimeout();

    // User activity handler - only reset the timeout, not the countdown
    const handleUserActivity = () => {
      if (!isIdleLocked) {
        resetTimeout();
        setTimeLeft(SESSION_TIMEOUT_SECONDS);
      }
    };

    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('mousedown', handleUserActivity);
    window.addEventListener('keypress', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity);

    return () => {
      clearTimers();
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('mousedown', handleUserActivity);
      window.removeEventListener('keypress', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
    };
  }, []); // Empty dependency - run once on mount

  // Reset timer when user unlocks
  useEffect(() => {
    if (!isIdleLocked) {
      setTimeLeft(SESSION_TIMEOUT_SECONDS);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setIsIdleLocked(true);
        setUnlockStep('prompt');
        setTimeLeft(0);
        showToastRef.current('Session locked due to inactivity', 'error');
      }, SESSION_TIMEOUT_SECONDS * 1000);
    }
  }, [isIdleLocked]);

  const handleMpinSubmit = () => {
    const last4 = (currentAccount || '').slice(-4) || '4521';
    if (mpin === last4) {
      setIsIdleLocked(false);
      setMpin('');
      setUnlockStep('prompt');
      showToast('Session Unlocked Successfully', 'success');
    } else {
      showToast(`Incorrect M-PIN. Try ${last4} for this demo.`, 'error');
      setMpin('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('current_account');
    window.location.href = '/';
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
