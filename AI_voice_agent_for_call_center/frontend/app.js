const GREETING = "Hello! Welcome to Union Bank. I'm UnionEase AI, your voice assistant. How can I help you today?";
const GREETING_HI = "नमस्ते! यूनियन बैंक में आपका स्वागत है। मैं UnionEase एआई, आपका वॉइस असिस्टेंट हूँ। मैं आपकी कैसे मदद कर सकता हूँ?";

let recognition = null;
let isListening = false;
let greetingPlayed = false;
let currentLanguage = "en"; // 'en' or 'hi'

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
      handleUserQuery(finalTranscript.trim());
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
    if (isListening) {
      stopListening();
    }
  };
}

function speakText(text) {
  responseBox.textContent = text;
  setStatus("speaking");

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = currentLanguage === "hi" ? "hi-IN" : "en-IN";
  utterance.rate = 1;
  utterance.pitch = 1;

  utterance.onend = () => {
    setStatus("ready");
    micBtn.classList.remove("active");
  };

  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function getAssistantReply(text) {
  const normalized = text.toLowerCase();

  // English responses
  if (currentLanguage === "en") {
    if (normalized.includes("balance") || normalized.includes("bal")) {
      return "Your current available balance is ₹24,850. Would you like to hear your recent transaction summary?";
    }
    if (normalized.includes("transfer") || normalized.includes("send money") || normalized.includes("fund")) {
      return "I can help with fund transfers. Please tell me the beneficiary name and amount, and you can complete it through the bank app.";
    }
    if (normalized.includes("loan")) {
      return "Your home loan rate is 7.5 percent per annum. If you need EMI details, I can help with that too.";
    }
    if (normalized.includes("fixed deposit") || normalized.includes("fd")) {
      return "Fixed deposit rates start at 6.8 percent. The tenured plans are available for 1 year, 2 years, and 5 years.";
    }
    if (normalized.includes("branch") || normalized.includes("atm") || normalized.includes("near me")) {
      return "The nearest Union Bank branch is 1.2 kilometers away at MG Road. There is also an ATM nearby open 24/7.";
    }
    if (normalized.includes("thanks") || normalized.includes("thank you")) {
      return "You are welcome! If you need anything else, just ask.";
    }
    return "I'm sorry, I don't have that information in this demo version. Please use the bank app or visit a branch for more details.";
  }

  // Hindi responses
  if (currentLanguage === "hi") {
    if (normalized.includes("balance") || normalized.includes("bal")) {
      return "आपका वर्तमान उपलब्ध शेष राशि ₹24,850 है। क्या आप अपना हाल का लेनदेन सारांश सुनना चाहते हैं?";
    }
    if (normalized.includes("transfer") || normalized.includes("send") || normalized.includes("fund")) {
      return "मैं धन हस्तांतरण में मदद कर सकता हूँ। कृपया लाभार्थी का नाम और राशि बताएं, और आप इसे बैंक ऐप के माध्यम से पूरा कर सकते हैं।";
    }
    if (normalized.includes("loan") || normalized.includes("ऋण")) {
      return "आपकी होम लोन की दर वार्षिक 7.5 प्रतिशत है। यदि आपको ईएमआई विवरण की आवश्यकता है, मैं इसमें भी मदद कर सकता हूँ।";
    }
    if (normalized.includes("fixed deposit") || normalized.includes("fd")) {
      return "सावधि जमा की दरें 6.8 प्रतिशत से शुरू होती हैं। अवधि योजनाएं 1 वर्ष, 2 वर्ष और 5 वर्ष के लिए उपलब्ध हैं।";
    }
    if (normalized.includes("branch") || normalized.includes("atm") || normalized.includes("near")) {
      return "निकटतम यूनियन बैंक शाखा एमजी रोड पर 1.2 किलोमीटर दूर है। पास में एक एटीएम भी है जो 24/7 खुला है।";
    }
    if (normalized.includes("thanks") || normalized.includes("धन्यवाद")) {
      return "आपका स्वागत है! यदि आपको कुछ और चाहिए, तो बस पूछें।";
    }
    return "मुझे खेद है, इस डेमो संस्करण में मेरे पास वह जानकारी नहीं है। कृपया बैंक ऐप का उपयोग करें या शाखा पर जाएं।";
  }

  return "Information not available.";
}

function handleUserQuery(query) {
  const youLabel = currentLanguage === "hi" ? "आप:" : "You:";
  transcriptBox.textContent = `${youLabel} ${query}`;
  stopListening();
  const reply = getAssistantReply(query);
  speakText(reply);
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
    recognition.stop();
  }
  isListening = false;
  animateWaveform(false);
  setStatus("thinking");
}

micBtn.addEventListener("click", () => {
  if (!greetingPlayed) {
    greetingPlayed = true;
    const greeting = currentLanguage === "hi" ? GREETING_HI : GREETING;
    speakText(greeting);
    return;
  }

  if (!isListening) {
    startListening();
  } else {
    stopListening();
    micBtn.classList.remove("active");
  }
});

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

initRecognition();