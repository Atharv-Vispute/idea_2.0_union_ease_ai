// src/ai/speak.js

export const speak = (text, langCode = 'en', onEndCallback) => {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis is not supported in this browser.');
      if (onEndCallback) onEndCallback();
      resolve();
      return;
    }

    // Stop any currently playing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Map basic language codes to proper BCP 47 tags for the browser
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
    
    utterance.lang = languageMap[langCode] || langCode;

    utterance.onend = () => {
      if (onEndCallback) onEndCallback();
      resolve();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      if (onEndCallback) onEndCallback();
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
};

export const speakSequentially = async (phrases) => {
  for (const phrase of phrases) {
    await speak(phrase.text, phrase.lang);
  }
};