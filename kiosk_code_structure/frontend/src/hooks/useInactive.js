import { useState, useEffect } from 'react';

export default function useInactive(currentAccount, showToast) {
  const [isIdleLocked, setIsIdleLocked] = useState(false);
  const [unlockStep, setUnlockStep] = useState('prompt'); // 'prompt' or 'pin'
  const [mpin, setMpin] = useState('');

  useEffect(() => {
    let idleTimer;

    const handleUserActivity = () => {
      // If the screen is already locked, don't keep resetting the timer
      if (!isIdleLocked) {
        clearTimeout(idleTimer);
        // Set lock timer for 20 seconds (20000 ms)
        idleTimer = setTimeout(() => {
          setIsIdleLocked(true);
          setUnlockStep('prompt'); // Reset to the "Tap to unlock" screen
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

  const handleMpinSubmit = () => {
    // Use last 4 digits of `currentAccount` if available, otherwise fall back to demo 4521
    const last4 = (currentAccount || '').slice(-4) || '4521';
    if (mpin === last4) {
      setIsIdleLocked(false);
      setMpin('');
      setUnlockStep('prompt');
      showToast("Session Unlocked Successfully", "success");
    } else {
      showToast(`Incorrect M-PIN. Try ${last4} for this demo.`, "error");
      setMpin('');
    }
  };

  // Return the states and functions so Home.jsx can use them!
  return {
    isIdleLocked,
    unlockStep,
    setUnlockStep,
    mpin,
    setMpin,
    handleMpinSubmit
  };
}