/**
 * Session Manager - Handles:
 * 1. Session timeout (10 minutes)
 * 2. Idle lock (10-15 seconds of silence)
 * 3. MPIN verification
 * 4. AI voice announcements
 */

import { speak } from "./speak";

class SessionManager {
  constructor() {
    this.sessionTimeout = 10 * 60 * 1000; // 10 minutes
    this.idleTimeout = 12 * 1000; // 12 seconds
    this.sessionTimer = null;
    this.idleTimer = null;
    this.isSessionActive = false;
    this.isIdleLocked = false;
    this.lang = "en";
    this.onSessionEnd = null;
    this.onIdleLock = null;
    this.onIdleUnlock = null;
    this.lastActivityTime = Date.now();
  }

  /**
   * Start session with timeout
   */
  startSession(lang = "en", onSessionEnd = null) {
    this.lang = lang;
    this.onSessionEnd = onSessionEnd;
    this.isSessionActive = true;
    this.lastActivityTime = Date.now();

    console.log("⏱️ Session started");

    // Session timeout (10 minutes)
    this.sessionTimer = setTimeout(() => {
      this.endSession();
    }, this.sessionTimeout);

    // Start idle lock monitoring
    this.startIdleMonitoring();
  }

  /**
   * Start monitoring for idle/inactivity
   */
  startIdleMonitoring() {
    // Listen for user activity
    const activityEvents = [
      "mousedown",
      "keydown",
      "touchstart",
      "click",
      "focus",
    ];

    activityEvents.forEach((event) => {
      document.addEventListener(event, () => this.recordActivity(), true);
    });

    // Check for silence/inactivity periodically
    setInterval(() => {
      if (this.isSessionActive && !this.isIdleLocked) {
        const timeSinceLastActivity = Date.now() - this.lastActivityTime;

        if (timeSinceLastActivity > this.idleTimeout) {
          this.lockDueToInactivity();
        }
      }
    }, 1000);
  }

  /**
   * Record user activity (resets idle timer)
   */
  recordActivity() {
    this.lastActivityTime = Date.now();

    // Unlock if was locked
    if (this.isIdleLocked) {
      console.log("🔓 Activity detected, unlocking...");
      // Don't auto-unlock, just reset timer for next lock
    }
  }

  /**
   * Lock screen due to inactivity
   */
  lockDueToInactivity() {
    if (this.isIdleLocked) return;

    this.isIdleLocked = true;
    console.log("🔒 Screen locked due to inactivity");

    // Announce lock in user's language
    const lockMessages = {
      en: "Your session has been locked due to inactivity. Please enter your MPIN to unlock. Your MPIN is the last 4 digits of your account number.",
      hi: "आपके सत्र को निष्क्रियता के कारण लॉक कर दिया गया है। अनलॉक करने के लिए कृपया अपना MPIN दर्ज करें। आपका MPIN आपके खाता नंबर के अंतिम 4 अंक हैं।",
      mr: "तुमचा सत्र निष्क्रियतेमुळे लॉक केला गेला आहे. अनलॉक करण्यासाठी कृपया तुमचा MPIN प्रविष्ट करा. तुमचा MPIN तुमच्या खाते क्रमांकाचे शेवटचे 4 अंक आहेत.",
      ta: "உங்கள் அமர்வு செயல்பாடு இல்லாத காரணத்தால் பூட்டப்பட்டுள்ளது. அनलॉक செய்ய உங்கள் MPIN ஐ உள்ளிடவும். உங்கள் MPIN உங்கள் खाত்यা எண்ணின் கடைசி 4 இலக்கங்கள் ஆகும்.",
      bn: "আপনার সেশন নিষ্ক্রিয়তার কারণে লক করা হয়েছে। আনলক করতে আপনার MPIN প্রবেश করুন। আপনার MPIN হল আপনার অ্যাকাউন্ট নম্বরের শেষ 4 সংখ্যা।",
      gu: "તમારું સેશન નિષ્ક્રિયતાના કારણે લૉક કરવામાં આવ્યું છે. અનલૉક કરવા માટે કૃપया તમારો MPIN દાખલ કરો. તમારો MPIN તમારા ખાતા નંબરના છેલ્લા 4 અંક છે.",
      pa: "ਤੁਹਾਡਾ ਸੈਸ਼ਨ ਨਿ਷্ਕ੍ਰਿਆ ਕਾਰਨ ਲਾਕ ਹੋ ਗਿਆ ਹੈ। ਅਨਲਾਕ ਕਰਨ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ MPIN ਦਰਜ ਕਰੋ। ਆਪਣਾ MPIN ਆਪਣੇ ਖਾਤਾ ਨੰਬਰ ਦੇ ਆਖਰੀ 4 ਅੰਕ ਹਨ।",
      te: "మీ సెషన్ నిష్క్రియ కारణంగా లాక్ చేయబడింది. అన్‌లాక్ చేయడానికి దయచేసి మీ MPIN ను నమోదు చేయండి. మీ MPIN మీ ఖాతా సంఖ్య యొక్క చివరి 4 అంకెలు.",
    };

    const message = lockMessages[this.lang] || lockMessages.en;
    speak(message, this.lang);

    if (this.onIdleLock) {
      this.onIdleLock();
    }
  }

  /**
   * Verify MPIN and unlock
   */
  verifyMPIN(inputMPIN, accountNumber) {
    const last4Digits = accountNumber.slice(-4);

    if (inputMPIN === last4Digits) {
      this.isIdleLocked = false;
      console.log("🔓 MPIN verified, session unlocked");

      const unlockMessages = {
        en: "Session unlocked. Welcome back.",
        hi: "सत्र अनलॉक हो गया है। आपका स्वागत है।",
        mr: "सत्र अनलॉक झाले आहे. स्वागत आहे.",
        ta: "அமர்வு அनલॉक செய்யப்பட்டது. வரவேற்கிறோம்.",
        bn: "সেশন আনলক করা হয়েছে। স্বাগতম।",
        gu: "સેશન અનલૉક કર્યું. સ્વાગતમ.",
        pa: "ਸੈਸ਼ਨ ਅਨਲਾਕ ਹੋ ਗਿਆ। ਸੁਆਗਤ।",
        te: "సెషన్ అన్‌లాక్ చేయబడింది. సుస్వాగతం.",
      };

      const message = unlockMessages[this.lang] || unlockMessages.en;
      speak(message, this.lang);

      this.lastActivityTime = Date.now();
      if (this.onIdleUnlock) {
        this.onIdleUnlock();
      }

      return true;
    } else {
      const wrongMessages = {
        en: "Incorrect MPIN. Please try again.",
        hi: "गलत MPIN। कृपया पुनः प्रयास करें।",
        mr: "चुकीचा MPIN. कृपया पुन्हा प्रयत्न करा.",
        ta: "தவறான MPIN. மீண்டும் முயற்சிக்கவும்.",
        bn: "ভুল MPIN। আবার চেষ্টা করুন।",
        gu: "ખોટો MPIN. કૃપા કરીને ફરી પ્રયાસ કરો.",
        pa: "ਗਲਤ MPIN। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
        te: "తప్పు MPIN. దయచేసి మళ్లీ ప్రయత్నించండి.",
      };

      const message = wrongMessages[this.lang] || wrongMessages.en;
      speak(message, this.lang);

      return false;
    }
  }

  /**
   * End session after 10 minutes
   */
  endSession() {
    this.isSessionActive = false;
    console.log("⏱️ Session timeout - 10 minutes reached");

    const endMessages = {
      en: "Your session has ended. Thank you for using UnionTrust AI. Please take your card and visit again.",
      hi: "आपका सत्र समाप्त हो गया है। UnionTrust AI का उपयोग करने के लिए धन्यवाद। कृपया अपना कार्ड लें और फिर आएं।",
      mr: "तुमचा सत्र समाप्त झाला. UnionTrust AI वापरल्याबद्दल धन्यवाद. कृपया तुमचा कार्ड घ्या आणि पुन्हा या.",
      ta: "உங்கள் அமர்வு முடிந்துவிட்டது. UnionTrust AI ஐ பயன்படுத்தியதற்கு நன்றி. உங்கள் கார்டை எடுத்து மீண்டும் வாருங்கள்.",
      bn: "আপনার সেশন শেষ হয়ে গেছে। UnionTrust AI ব্যবহার করার জন্য ধন্যবাদ। আপনার কার্ড নিন এবং আবার আসুন।",
      gu: "તુમારું સેશન સમાપ્ત થઈ ગયું. UnionTrust AI નો ઉપયોગ કરવા બદલ આભાર. કૃપા કરીને તમારું કાર્ડ લો અને ફરી આવો.",
      pa: "ਤੁਹਾਡਾ ਸੈਸ਼ਨ ਖਤਮ ਹੋ ਗਿਆ। UnionTrust AI ਵਰਤਣ ਲਈ ਧੰਨਵਾਦ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਾਰਡ ਲਓ ਅਤੇ ਦੁਬਾਰਾ ਆਓ।",
      te: "మీ సెషన్ ముగిసింది. UnionTrust AI ను ఉపయోగించినందుకు ధన్యవాదాలు. దయచేసి మీ కార్డు తీసుకుని మళ్లీ రండి.",
    };

    const message = endMessages[this.lang] || endMessages.en;
    speak(message, this.lang);

    if (this.onSessionEnd) {
      setTimeout(() => {
        this.onSessionEnd();
      }, 3000); // Give time for speech to finish
    }
  }

  /**
   * Get remaining session time
   */
  getRemainingTime() {
    // This would need to track actual session start time
    return this.sessionTimeout;
  }

  /**
   * Stop session
   */
  stopSession() {
    clearTimeout(this.sessionTimer);
    clearTimeout(this.idleTimer);
    this.isSessionActive = false;
    console.log("⏹️ Session stopped");
  }
}

// Export singleton instance
export const sessionManager = new SessionManager();
