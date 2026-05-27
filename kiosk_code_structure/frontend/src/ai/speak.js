/**
 * Advanced Text-to-Speech with Multi-language Support
 * Handles voice loading, fallbacks, and async callbacks
 */

let voicesReady = false;
let availableVoices = [];

// Preload voices when page loads
if (window.speechSynthesis) {
  const loadVoices = () => {
    availableVoices = window.speechSynthesis.getVoices();
    voicesReady = true;
    console.log("✅ Voices loaded:", availableVoices.length);
  };

  if (availableVoices.length === 0) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  } else {
    voicesReady = true;
  }
}

export const speak = (text, lang = "en", callback = null) => {
  return new Promise((resolve) => {
    if (!text || text.trim() === "") {
      console.log("⚠️ Empty text provided");
      if (callback) callback();
      resolve();
      return;
    }

    // Stop any previous speech
    window.speechSynthesis.cancel();

    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);

    // Language mapping
    const langMap = {
      en: "en-IN",
      hi: "hi-IN",
      mr: "mr-IN",
      ta: "ta-IN",
      bn: "bn-BD",
      gu: "gu-IN",
      pa: "pa-IN",
      te: "te-IN",
    };

    utterance.lang = langMap[lang] || "en-IN";

    // Voice settings for clarity
    utterance.rate = 0.9; // Slower for clarity
    utterance.pitch = 1;
    utterance.volume = 1;

    // Get available voices
    let voices = synth.getVoices();

    // If voices not loaded yet, wait for them
    if (voices.length === 0) {
      console.log("⏳ Voices not ready, waiting...");
      window.speechSynthesis.onvoiceschanged = () => {
        voices = synth.getVoices();
        selectBestVoice(utterance, voices, lang);
      };
    } else {
      selectBestVoice(utterance, voices, lang);
    }

    // Select best voice for the language
    function selectBestVoice(utterance, voices, lang) {
      const targetLang = langMap[lang] || "en-IN";

      // Try exact language match
      let selectedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === targetLang.toLowerCase() ||
          v.lang.toLowerCase().startsWith(targetLang.substring(0, 2).toLowerCase())
      );

      // If no voice for the language, fallback to English with a message
      if (!selectedVoice) {
        console.log(`⚠️ No voice for ${targetLang}, falling back to English`);
        utterance.lang = "en-IN";
        selectedVoice = voices.find((v) =>
          v.lang.toLowerCase().includes("en")
        );
      }

      // Last resort - use first available voice
      if (!selectedVoice && voices.length > 0) {
        selectedVoice = voices[0];
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log("🔊 Using voice:", selectedVoice.name);
      }

      speakNow(utterance);
    }

    function speakNow(utterance) {
      utterance.onstart = () => {
        console.log("🔊 Speaking:", text.substring(0, 50) + "...");
      };

      utterance.onend = () => {
        console.log("✅ Speech finished");
        if (callback) callback();
        resolve();
      };

      utterance.onerror = (event) => {
        console.error("❌ Speech error:", event.error);
        
        // Retry with English if current language fails
        if (utterance.lang !== "en-IN") {
          console.log("🔄 Falling back to English...");
          utterance.lang = "en-IN";
          utterance.onerror = null; // Prevent infinite loop
          synth.speak(utterance);
        } else {
          if (callback) callback();
          resolve();
        }
      };

      try {
        synth.speak(utterance);
      } catch (e) {
        console.error("❌ Error speaking:", e);
        if (callback) callback();
        resolve();
      }
    }
  });
};

/**
 * Speak multiple messages sequentially
 * @param {Array} messages - Array of {text, lang} objects
 * @param {Function} callback - Called when all done
 */
export const speakSequentially = async (messages, callback = null) => {
  for (const msg of messages) {
    await speak(msg.text || msg, msg.lang || "en");
  }
  if (callback) callback();
};

/**
 * Cancel current speech
 */
export const cancelSpeech = () => {
  window.speechSynthesis.cancel();
  console.log("🔇 Speech cancelled");
};