/**
 * Advanced Voice Recognition with Language Detection
 * Supports continuous listening, auto-language detection, and callbacks
 */

export const startListening = (callback, lang = "en", options = {}) => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error("🎤 Speech Recognition not supported");
    if (callback?.onError) callback.onError("not-supported");
    return null;
  }

  const recognition = new SpeechRecognition();

  // Language configuration
  const langMap = {
    en: "en-IN",
    hi: "hi-IN",
    mr: "mr-IN",
    ta: "ta-IN",
    bn: "bn-IN",
    gu: "gu-IN",
    pa: "pa-IN",
    te: "te-IN",
  };

  recognition.lang = langMap[lang] || "en-IN";
  recognition.continuous = options.continuous || false;
  recognition.interimResults = options.interimResults || false;
  recognition.maxAlternatives = 1;

  console.log("🎤 Starting microphone for language:", lang);

  // Track if listening is active
  let isListening = true;

  const languageDetectionMap = {
    english: "en", hindi: "hi", marathi: "mr", tamil: "ta",
    bengali: "bn", gujarati: "gu", punjabi: "pa", telugu: "te",
    "हिंदी": "hi", "मराठी": "mr", "தமிழ்": "ta",
    "বাংলা": "bn", "ગુજરાતી": "gu", "ਪੰਜਾਬੀ": "pa", "తెలుగు": "te",
  };

  try {
    recognition.start();
  } catch (e) {
    console.log("Recognition already started");
  }

  recognition.onstart = () => {
    console.log("✅ Listening started");
    if (callback?.onStart) callback.onStart();
  };

  recognition.onresult = (event) => {
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      
      if (event.results[i].isFinal) {
        finalTranscript += transcript.toLowerCase();
      }
    }

    console.log("✅ User Said:", finalTranscript.trim());

    if (finalTranscript.trim()) {
      // Check for language detection
      let detectedLang = null;
      for (const [key, value] of Object.entries(languageDetectionMap)) {
        if (finalTranscript.includes(key.toLowerCase())) {
          detectedLang = value;
          console.log("🌍 Language Detected:", detectedLang);
          break;
        }
      }

      // Call appropriate callback
      if (callback) {
        if (typeof callback === "function") {
          callback(finalTranscript.trim(), detectedLang);
        } else if (typeof callback === "object") {
          if (detectedLang && callback.onLanguageDetected) {
            callback.onLanguageDetected(detectedLang, finalTranscript.trim());
          } else if (callback.onResult) {
            callback.onResult(finalTranscript.trim(), detectedLang);
          }
        }
      }
    }
  };

  recognition.onerror = (event) => {
    console.log("❌ Speech Recognition Error:", event.error);

    if (event.error === "no-speech") {
      console.log("⚠️ No speech detected");
      if (callback?.onNoSpeech) callback.onNoSpeech();
      return;
    }

    if (event.error === "not-allowed") {
      console.error("🔒 Microphone permission denied");
      if (callback?.onError) callback.onError("permission-denied");
      return;
    }

    if (callback?.onError) callback.onError(event.error);
  };

  recognition.onend = () => {
    console.log("🎤 Listening stopped");
    isListening = false;
    if (callback?.onEnd) callback.onEnd();
  };

  // Return control object
  return {
    stop: () => {
      try {
        recognition.stop();
        isListening = false;
      } catch (e) {
        console.log("Recognition already stopped");
      }
    },
    abort: () => {
      try {
        recognition.abort();
        isListening = false;
      } catch (e) {
        console.log("Recognition abort error");
      }
    },
    isActive: () => isListening,
    changeLanguage: (newLang) => {
      recognition.lang = langMap[newLang] || "en-IN";
    }
  };
};