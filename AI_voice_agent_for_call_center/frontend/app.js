const GREETING = "Hello! Welcome to Union Bank. I'm UnionEase AI, your voice assistant. How can I help you today?";
const GREETING_HI = "नमस्ते! यूनियन बैंक में आपका स्वागत है। मैं UnionEase एआई, आपका वॉइस असिस्टेंट हूँ। मैं आपकी कैसे मदद कर सकता हूँ?";
const PROMPT_CHOOSE_LANG_EN = "Please choose your language. Say English or Hindi.";
const PROMPT_CHOOSE_LANG_HI = "कृपया अपनी भाषा चुनें। अंग्रेजी या हिंदी बोलें।";
const BACKEND_API_URL = "http://127.0.0.1:8000/api/voice/query";

let recognition = null;
let isListening = false;
let greetingPlayed = false;
let currentLanguage = "en"; // 'en' or 'hi'
let awaitingLanguageSelection = false;

const sessionStatus = document.getElementById("sessionStatus");
const otpDisplay = document.getElementById("otpDisplay");
const sessionId = getOrCreateSessionId();

function getOrCreateSessionId() {
  let id = localStorage.getItem("voiceSessionId");
  if (!id && typeof crypto !== "undefined" && crypto.randomUUID) {
    id = crypto.randomUUID();
    localStorage.setItem("voiceSessionId", id);
  }
  return id || "anonymous";
}

function setSessionStatus(message, otp = null) {
  if (sessionStatus) {
    sessionStatus.textContent = message;
  }
  if (otpDisplay) {
    if (otp !== null && otp !== undefined && otp !== "") {
      otpDisplay.textContent = `Demo OTP: ${otp}`;
      otpDisplay.classList.remove("hidden");
      otpDisplay.hidden = false;
    } else {
      otpDisplay.textContent = "";
      otpDisplay.classList.add("hidden");
      otpDisplay.hidden = true;
    }
  }
}

setSessionStatus("Speak to start. The assistant will ask for your account number when needed.");

const micBtn = document.getElementById("micBtn");
const statusText = document.getElementById("statusText");
const transcriptBox = document.getElementById("transcriptBox");
const responseBox = document.getElementById("responseBox");
const waveform = document.getElementById("waveform");
const langSelector = document.getElementById("langSelector");

function setLanguage(lang) {
  currentLanguage = lang;
  greetingPlayed = false; // Reset greeting so it plays in new language on next click
  console.log(`Language switched to: ${lang}`);

  // If recognition already exists, apply language immediately and restart if listening
  if (recognition) {
    recognition.lang = currentLanguage === "hi" ? "hi-IN" : "en-IN";
    if (isListening) {
      try {
        recognition.stop();
      } catch (e) {}
      // Restart after brief delay so browser applies new lang
      setTimeout(() => {
        startListening();
      }, 250);
    }
  }
}

function initRecognition() {
  window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!window.SpeechRecognition) {
    responseBox.textContent = "Speech recognition is not supported in this browser. Please use Chrome or Edge.";
    setStatus("disconnected");
    micBtn.disabled = true;
    return;
  }

  recognition = new window.SpeechRecognition();
  recognition.lang = currentLanguage === "hi" ? "hi-IN" : "en-IN";
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  // Use short single-shot recognition and restart when needed to keep flow reliable
  recognition.continuous = false;

  recognition.onstart = () => {
    isListening = true;
    setStatus("listening");
    animateWaveform(true);
    micBtn.classList.add("active");
  };

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    const listeningLabel = currentLanguage === "hi" ? "सुन रहे हैं:" : "Listening:";
    const youLabel = currentLanguage === "hi" ? "आप:" : "You:";

    transcriptBox.textContent = interimTranscript
      ? `${listeningLabel} ${interimTranscript}`
      : finalTranscript
      ? `${youLabel} ${finalTranscript}`
      : transcriptBox.textContent;

    if (finalTranscript) {
      // If we were waiting for language selection, handle specially
      if (awaitingLanguageSelection) {
        processLanguageChoice(finalTranscript.trim());
      } else {
        handleUserQuery(finalTranscript.trim());
      }
    }
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      responseBox.textContent = currentLanguage === "hi" 
        ? "माइक्रोफोन की अनुमति नहीं दी गई।"
        : "Microphone permission denied. Please allow access and refresh.";
      setStatus("disconnected");
    } else {
      responseBox.textContent = currentLanguage === "hi"
        ? "मुझे समझ नहीं आया। कृपया पुनः प्रयास करें।"
        : "I didn't catch that. Please try again.";
      setStatus("ready");
    }
    stopListening();
  };

  recognition.onend = () => {
    // If user didn't explicitly stop, restart to keep conversation interactive
    if (isListening) {
      // short delay to avoid rapid restarts
      setTimeout(() => {
        try {
          startListening();
        } catch (e) {
          console.warn('Restart listen failed', e);
        }
      }, 200);
    }
  };
}

function speakText(text, opts = {}) {
  responseBox.textContent = text;
  setStatus("speaking");

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = opts.lang || (currentLanguage === "hi" ? "hi-IN" : "en-IN");
  utterance.rate = 1;
  utterance.pitch = 1;

  utterance.onend = () => {
    setStatus("ready");
    micBtn.classList.remove("active");
    if (opts.afterEnd && typeof opts.afterEnd === 'function') {
      opts.afterEnd();
    }
  };

  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

async function queryAssistant(query) {
  try {
    const response = await fetch(BACKEND_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, session_id: sessionId }),
    });

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const data = await response.json();
    console.log("Voice query response:", data);
    const statusMessage = data.status;
    const otpCode = data.otp;

    if (otpCode) {
      const defaultOtpStatus = currentLanguage === "hi"
        ? "स्क्रीन पर दिखा OTP बोलें।"
        : "Please speak the OTP shown below.";
      setSessionStatus(statusMessage || defaultOtpStatus, otpCode);
    } else if (statusMessage) {
      setSessionStatus(statusMessage);
    } else {
      setSessionStatus("Connected. Continue speaking when you hear the assistant.");
    }

    return data.response || (currentLanguage === "hi"
      ? "मुझे खेद है, उत्तर उपलब्ध नहीं है। कृपया पुनः प्रयास करें।"
      : "Sorry, no response is available. Please try again.");
  } catch (error) {
    console.error("Assistant query error:", error);
    setSessionStatus("Unable to reach backend. Check the server.");
    return currentLanguage === "hi"
      ? "मुझे खेद है, बैकएंड से उत्तर प्राप्त करने में समस्या हो रही है। कृपया बाद में पुनः प्रयास करें।"
      : "Sorry, I could not reach the backend. Please try again later.";
  }
}

async function handleUserQuery(query) {
  const youLabel = currentLanguage === "hi" ? "आप:" : "You:";
  transcriptBox.textContent = `${youLabel} ${query}`;
  // keep listening while we process
  const reply = await queryAssistant(query);
  // speak reply and continue listening automatically after it finishes
  speakText(reply, { afterEnd: () => {
    // continue listening
    if (!isListening) startListening();
  }});
}

function startListening() {
  if (!recognition) {
    initRecognition();
  }
  try {
    recognition.lang = currentLanguage === "hi" ? "hi-IN" : "en-IN";
    recognition.start();
  } catch (error) {
    console.warn("Recognition start error:", error);
  }
}

function stopListening() {
  if (recognition && isListening) {
    try { recognition.stop(); } catch(e) {}
  }
  isListening = false;
  animateWaveform(false);
  setStatus("thinking");
}

micBtn.addEventListener("click", () => {
  // If greetings haven't run (autoplay may be blocked), play greetings then prompt for language
  if (!greetingPlayed) {
    greetingPlayed = true;
    playInitialGreetings();
    return;
  }

  if (!isListening) {
    startListening();
  } else {
    stopListening();
    micBtn.classList.remove("active");
  }
});

// Play greetings in supported languages, then ask user to pick one and open mic
function playInitialGreetings() {
  // Try to play English then Hindi sequentially, then prompt to choose language
  speakText(GREETING, { afterEnd: () => {
    // small pause then Hindi
    setTimeout(() => {
      speakText(GREETING_HI, { afterEnd: () => {
        // Prompt to choose language in both languages
        setTimeout(() => {
          // Prompt in currentLanguage first, then the alternate for clarity
          const promptEn = PROMPT_CHOOSE_LANG_EN;
          const promptHi = PROMPT_CHOOSE_LANG_HI;
          // speak both prompts (EN then HI) to help user
          speakText(promptEn, { afterEnd: () => {
            speakText(promptHi, { afterEnd: () => {
              // Start listening and wait for language choice
              awaitingLanguageSelection = true;
              startListening();
            }});
          }});
        }, 250);
      }});
    }, 250);
  }});
}

function processLanguageChoice(transcript) {
  const t = transcript.toLowerCase();
  // simple keyword matching
  if (t.includes('hindi') || t.includes('हिंदी') || t.includes('hi')) {
    setLanguage('hi');
    awaitingLanguageSelection = false;
    speakText('आपने हिन्दी चुनी है।', { lang: 'hi-IN', afterEnd: () => { startListening(); }});
    if (langSelector) langSelector.value = 'hi';
    return;
  }

  if (t.includes('marathi') || t.includes('मराठी') || t.includes('marathi')) {
    // fallback to Hindi for Marathi users if Marathi isn't supported
    setLanguage('hi');
    awaitingLanguageSelection = false;
    speakText('आपने मराठी/हिन्दी चुनी है।', { lang: 'hi-IN', afterEnd: () => { startListening(); }});
    if (langSelector) langSelector.value = 'hi';
    return;
  }

  if (t.includes('english') || t.includes('eng') || t.includes('english')) {
    setLanguage('en');
    awaitingLanguageSelection = false;
    speakText('You selected English.', { lang: 'en-IN', afterEnd: () => { startListening(); }});
    if (langSelector) langSelector.value = 'en';
    return;
  }

  // If unclear, ask again
  speakText(currentLanguage === 'hi' ? PROMPT_CHOOSE_LANG_HI : PROMPT_CHOOSE_LANG_EN, { afterEnd: () => startListening() });
}

// Language selector
if (langSelector) {
  langSelector.addEventListener("change", (e) => {
    setLanguage(e.target.value);
  });
}

function setStatus(state) {
  const states_en = {
    ready: "Tap the mic and speak",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
    disconnected: "Browser speech unsupported",
  };

  const states_hi = {
    ready: "माइक टैप करें और बोलें",
    listening: "सुन रहे हैं...",
    thinking: "सोच रहे हैं...",
    speaking: "बोल रहे हैं...",
    disconnected: "ब्राउज़र भाषण समर्थित नहीं है",
  };

  const states = currentLanguage === "hi" ? states_hi : states_en;
  statusText.textContent = states[state] || "";
  document.body.dataset.state = state;
}

function animateWaveform(active) {
  waveform.classList.toggle("active", active);
}

// Attempt to init recognition early; user gesture may be required later for mic access
initRecognition();

// If autoplay blocked, greet on first mic click (handled above)