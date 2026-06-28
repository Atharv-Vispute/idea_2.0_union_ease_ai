// src/ai/speak.js

let speechGeneration = 0;

const logAvailableVoices = () => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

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

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.checkAvailableVoices = logAvailableVoices;

  setTimeout(() => {
    if (window.speechSynthesis.getVoices().length > 0) {
      logAvailableVoices();
    }
  }, 100);

  window.speechSynthesis.onvoiceschanged = logAvailableVoices;
}

export const stopSpeech = async () => {
  speechGeneration += 1;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  await new Promise((resolve) => setTimeout(resolve, 60));
};

export const isSpeaking = () => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  return window.speechSynthesis.speaking || window.speechSynthesis.pending;
};

export const speak = async (text, langCode = 'en', onEndCallback) => {
  if (!text || typeof text !== 'string') {
    if (onEndCallback) onEndCallback();
    return;
  }

  await stopSpeech();
  const requestGeneration = ++speechGeneration;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis is not supported in this browser.');
    if (onEndCallback) onEndCallback();
    return;
  }

  const languageMap = {
    en: ['en-IN', 'en-GB', 'en'],
    hi: ['hi-IN', 'hi'],
    mr: ['mr-IN', 'mr'],
    ta: ['ta-IN', 'ta'],
    bn: ['bn-IN', 'bn'],
    gu: ['gu-IN', 'gu'],
    pa: ['pa-IN', 'pa'],
    te: ['te-IN', 'te']
  };

  const langCodesToTry = languageMap[langCode] || [langCode];
  let utteranceIndex = 0;

  return new Promise((resolve) => {
    const attemptSpeak = () => {
      if (requestGeneration !== speechGeneration) {
        resolve();
        return;
      }

      if (utteranceIndex >= langCodesToTry.length) {
        console.warn(`Could not speak text in language "${langCode}" - no supported language variant found`);
        if (onEndCallback) onEndCallback();
        resolve();
        return;
      }

      const currentLangCode = langCodesToTry[utteranceIndex];
      const newUtterance = new SpeechSynthesisUtterance(text);
      newUtterance.lang = currentLangCode;

      newUtterance.onend = () => {
        if (requestGeneration !== speechGeneration) {
          resolve();
          return;
        }
        if (onEndCallback) onEndCallback();
        resolve();
      };

      newUtterance.onerror = (e) => {
        if (requestGeneration !== speechGeneration) {
          resolve();
          return;
        }
        console.warn(`Speech synthesis error for lang "${currentLangCode}":`, e.error);
        utteranceIndex += 1;
        attemptSpeak();
      };

      window.speechSynthesis.speak(newUtterance);
    };

    attemptSpeak();
  });
};

export const speakSequentially = async (phrases) => {
  for (const phrase of phrases) {
    await speak(phrase.text, phrase.lang);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
};