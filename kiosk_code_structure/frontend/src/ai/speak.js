// src/ai/speak.js

// Log available voices on page load
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const logAvailableVoices = () => {
    try {
      const voices = window.speechSynthesis.getVoices();
      const availableLangs = [...new Set(voices.map((v) => v.lang))].sort();
      // eslint-disable-next-line no-console
      console.log('=== AVAILABLE SPEECH SYNTHESIS VOICES ===');
      // eslint-disable-next-line no-console
      console.log('Languages:', availableLangs.join(', '));
      // eslint-disable-next-line no-console
      console.log(`Total voices: ${voices.length}`);
      // eslint-disable-next-line no-console
      console.log('Tamil (ta) available?', availableLangs.some((l) => l.includes('ta')));
      // eslint-disable-next-line no-console
      console.log('Hindi (hi) available?', availableLangs.some((l) => l.includes('hi')));
      // eslint-disable-next-line no-console
      console.log('English (en) available?', availableLangs.some((l) => l.includes('en')));
      // eslint-disable-next-line no-console
      console.log('=====================================');
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Error logging voices:', e);
    }
  };
  
  // Expose a global function to manually check voices
  window.checkAvailableVoices = logAvailableVoices;
  
  // Try logging immediately
  setTimeout(() => {
    if (window.speechSynthesis.getVoices().length > 0) {
      logAvailableVoices();
    }
  }, 100);
  
  // Also log when voices change
  window.speechSynthesis.onvoiceschanged = logAvailableVoices;
}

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
    // Include multiple fallbacks for languages that may have limited browser support
    const languageMap = {
      'en': ['en-IN', 'en-GB', 'en'],
      'hi': ['hi-IN', 'hi'],
      'mr': ['mr-IN', 'mr'],
      'ta': ['ta-IN', 'ta'], // Tamil: try ta-IN first, fallback to ta
      'bn': ['bn-IN', 'bn'],
      'gu': ['gu-IN', 'gu'],
      'pa': ['pa-IN', 'pa'],
      'te': ['te-IN', 'te']
    };
    
    // Get language codes to try, in priority order
    const langCodesToTry = languageMap[langCode] || [langCode];
    
    let utteranceIndex = 0;
    
    const attemptSpeak = () => {
      if (utteranceIndex >= langCodesToTry.length) {
        // All language codes exhausted, give up
        // eslint-disable-next-line no-console
        console.warn(`Could not speak text in language "${langCode}" - no supported language variant found`);
        if (onEndCallback) onEndCallback();
        resolve();
        return;
      }
      
      const currentLangCode = langCodesToTry[utteranceIndex];
      const newUtterance = new SpeechSynthesisUtterance(text);
      newUtterance.lang = currentLangCode;
      
      // eslint-disable-next-line no-console
      console.debug(`Attempting to speak [${langCode}] with lang="${currentLangCode}": ${text.substring(0, 50)}...`);

      newUtterance.onend = () => {
        // eslint-disable-next-line no-console
        console.debug(`Successfully spoke in lang="${currentLangCode}"`);
        if (onEndCallback) onEndCallback();
        resolve();
      };

      newUtterance.onerror = (e) => {
        // eslint-disable-next-line no-console
        console.warn(`Speech synthesis error for lang "${currentLangCode}":`, e.error);
        utteranceIndex++;
        attemptSpeak(); // Try next language code
      };

      window.speechSynthesis.speak(newUtterance);
    };
    
    attemptSpeak();
  });
};

export const speakSequentially = async (phrases) => {
  for (const phrase of phrases) {
    // eslint-disable-next-line no-console
    console.debug(`Starting to speak phrase in ${phrase.lang}`);
    await speak(phrase.text, phrase.lang);
    // Small delay between phrases to ensure clean handoff
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
};