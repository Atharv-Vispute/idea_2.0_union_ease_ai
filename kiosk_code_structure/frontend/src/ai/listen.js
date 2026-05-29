// src/ai/listen.js

export const startListening = (callbacks, langCode = 'en', options = {}) => {
  // Support both standard and webkit prefixed APIs (for Chrome/Safari)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert('Speech recognition is not supported in this browser. Please use Chrome.');
    if (callbacks.onError) callbacks.onError(new Error('Browser not supported'));
    return null;
  }

  const recognition = new SpeechRecognition();
  
  // Map basic language codes to proper BCP 47 tags
  const languageMap = {
    'en': 'en-IN',
    'hi': 'hi-IN',
    'mr': 'mr-IN',
    'ta': 'ta-IN',
    'bn': 'bn-IN',
    'gu': 'gu-IN',
    'pa': 'pa-IN',
    'te': 'te-IN'
  };

  recognition.lang = languageMap[langCode] || langCode;
  recognition.continuous = options.continuous || false;
  recognition.interimResults = options.interimResults || false;

  // Bind the callbacks
  if (callbacks.onStart) {
    recognition.onstart = callbacks.onStart;
  }
  
  if (callbacks.onEnd) {
    recognition.onend = callbacks.onEnd;
  }

  recognition.onerror = (event) => {
    if (callbacks.onError) callbacks.onError(event.error);
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (callbacks.onResult) {
      callbacks.onResult(transcript, langCode); // Passing back detected language as requested by your code
    }
  };

  try {
    recognition.start();
  } catch (error) {
    console.error("Failed to start listening:", error);
    if (callbacks.onError) callbacks.onError(error);
  }

  // Return the recognition object so the UI can manually stop it if needed
  return recognition;
};