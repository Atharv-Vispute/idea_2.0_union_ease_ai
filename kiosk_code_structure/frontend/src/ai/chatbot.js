const translations = {

  en: {
    balance: "Your available balance is",
    transfer: "Redirecting to Fund Transfer...",
    block: "Redirecting to Card Block service...",
    fd: "Current FD interest rate is 7.5% per annum.",
    human: "Connecting you to a human agent...",
    help: "How can I help you today?",
    server: "Server connection failed."
  },

  hi: {
    balance: "आपका उपलब्ध बैलेंस है",
    transfer: "फंड ट्रांसफर सेवा पर भेजा जा रहा है",
    block: "कार्ड ब्लॉक सेवा खोली जा रही है",
    fd: "वर्तमान FD ब्याज दर 7.5% है",
    human: "आपको मानव एजेंट से जोड़ा जा रहा है",
    help: "मैं आपकी कैसे मदद कर सकता हूँ?",
    server: "सर्वर कनेक्शन विफल हुआ"
  },

  mr: {
    balance: "तुमच्या खात्यातील शिल्लक आहे",
    transfer: "फंड ट्रान्सफर सेवा सुरू करत आहे",
    block: "कार्ड ब्लॉक सेवा सुरू करत आहे",
    fd: "सध्याचा FD व्याजदर 7.5% आहे",
    human: "तुम्हाला ग्राहक प्रतिनिधीशी जोडत आहे",
    help: "मी तुमची कशी मदत करू शकतो?",
    server: "सर्व्हर कनेक्शन अयशस्वी"
  },

  ta: {
    balance: "உங்கள் கணக்கு இருப்பு",
    transfer: "பணம் பரிமாற்ற சேவைக்கு மாற்றப்படுகிறது",
    block: "கார்டு பிளாக் சேவை திறக்கப்படுகிறது",
    fd: "தற்போதைய FD வட்டி விகிதம் 7.5%",
    human: "மனித உதவியாளருடன் இணைக்கப்படுகிறது",
    help: "நான் எப்படி உதவலாம்?",
    server: "சர்வர் இணைப்பு தோல்வியடைந்தது"
  },

  te: {
    balance: "మీ ఖాతా బ్యాలెన్స్",
    transfer: "ఫండ్ ట్రాన్స్‌ఫర్ సేవకు తీసుకెళ్తున్నాము",
    block: "కార్డ్ బ్లాక్ సేవ తెరవబడుతోంది",
    fd: "ప్రస్తుత FD వడ్డీ రేటు 7.5%",
    human: "మానవ ప్రతినిధికి కనెక్ట్ చేస్తున్నాము",
    help: "నేను మీకు ఎలా సహాయం చేయగలను?",
    server: "సర్వర్ కనెక్షన్ విఫలమైంది"
  }

};

const intents = {

  balance: [
    "balance",
    "bal",
    "money",

    "बैलेंस",
    "शिल्लक",
    "पैसे",

    "బ్యాలెన్స్",
    "డబ్బు",

    "இருப்பு"
  ],

  statement: [
    "statement",
    "transaction",
    "history",

    "स्टेटमेंट",
    "व्यवहार",

    "లావాదేవీలు",

    "பரிவர்த்தனை"
  ],

  transfer: [
    "transfer",
    "send money",

    "पैसे पाठव",
    "ट्रान्सफर",

    "డబ్బు పంపు",

    "பணம் அனுப்பு"
  ],

  block: [
    "block card",
    "block",

    "कार्ड बंद",
    "कार्ड ब्लॉक",

    "కార్డ్ బ్లాక్",

    "கார்டு தடை"
  ],

  fd: [
    "fd",
    "fixed deposit",

    "एफडी",
    "ठेव",

    "ఫిక్స్‌డ్ డిపాజిట్",

    "நிலையான வைப்பு"
  ],

  human: [
    "human",
    "agent",

    "माणूस",
    "प्रतिनिधी",

    "ఏజెంట్",

    "உதவியாளர்"
  ]

};

const hasIntent = (message, words) => {
  return words.some(word =>
    message.includes(word.toLowerCase())
  );
};

export const getAIReply = async (
  message,
  token,
  lang = "en"
) => {

  const API = "http://localhost:5000";

  const lower = message.toLowerCase();

  const t = translations[lang] || translations.en;

  try {

    // BALANCE
    if (hasIntent(lower, intents.balance)) {

      const response = await fetch(
        `${API}/api/account/balance`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      return {
        message: `${t.balance} ₹${data.balance}`,
      };
    }

    // STATEMENT
    if (hasIntent(lower, intents.statement)) {

      const response = await fetch(
        `${API}/api/account/transactions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      const txnText = data.transactions
        .slice(0, 5)
        .map(
          (txn, index) =>
            `${index + 1}. ${txn.description} ₹${txn.amount}`
        )
        .join("\n");

      return {
        message: txnText,
      };
    }

    // TRANSFER
    if (hasIntent(lower, intents.transfer)) {

      return {
        message: t.transfer,
        action: "transfer",
      };
    }

    // BLOCK CARD
    if (hasIntent(lower, intents.block)) {

      return {
        message: t.block,
        action: "block_card",
      };
    }

    // FD
    if (hasIntent(lower, intents.fd)) {

      return {
        message: t.fd,
      };
    }

    // HUMAN
    if (hasIntent(lower, intents.human)) {

      return {
        message: t.human,
      };
    }

    return {
      message: t.help,
    };

  } catch (error) {

    return {
      message: t.server,
    };

  }

};