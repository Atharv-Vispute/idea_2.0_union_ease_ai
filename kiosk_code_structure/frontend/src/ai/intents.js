const languageMap = {
  'en-IN': 'en',
  'hi-IN': 'hi',
  'mr-IN': 'mr',
  'ta-IN': 'ta',
  'bn-IN': 'bn',
  'gu-IN': 'gu',
  'pa-IN': 'pa',
  'te-IN': 'te',
};

const intentDefinitions = [
  {
    name: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
    responses: {
      en: [
        'Hello! I am UnionEase AI. How can I help you today?',
        'Hi there! Ask me anything about your account, card, loans or complaints.',
      ],
      hi: ['नमस्ते! मैं आपकी किस प्रकार मदद कर सकता हूँ?', 'हेलो! आप मुझसे अपने खाते के बारे में पूछ सकते हैं।'],
    },
  },
  {
    name: 'balance',
    keywords: ['balance', 'available balance', 'how much money', 'account balance'],
    responses: {
      en: ['Your balance is visible on the dashboard. Let me know if you want help with a transfer or statement.'],
      hi: ['आपका बैलेंस डैशबोर्ड पर दिख रहा है। बताइए क्या आप ट्रांसफर या स्टेटमेंट चाहते हैं?'],
    },
  },
  {
    name: 'transfer',
    keywords: ['transfer', 'transfer fund', 'fund transfer', 'send money', 'send funds', 'pay', 'payment'],
    responses: {
      en: ['I can help you transfer funds. Open the transfer screen and enter the recipient details to continue.', 'To transfer money, use the Transfer option and fill in the account details, IFSC, and amount.'],
      hi: ['मैं आपकी फंड ट्रांसफर में मदद कर सकता हूँ। ट्रांसफर स्क्रीन खोलें और प्राप्तकर्ता के विवरण भरें।'],
    },
  },
  {
    name: 'card',
    keywords: ['block card', 'block', 'unblock card', 'unblock', 'freeze card', 'card status', 'card block'],
    responses: {
      en: ['I can help you block or unblock your card. Which action would you like? Block or unblock?'],
      hi: ['मैं आपके कार्ड को ब्लॉक या अनब्लॉक करने में मदद कर सकता हूँ। आप क्या करना चाहते हैं?'],
    },
  },
  {
    name: 'loan',
    keywords: ['loan', 'eligibility', 'apply loan', 'loan amount', 'loan status'],
    responses: {
      en: ['Loan options and eligibility are shown in the Loan section. I can help you start a loan application.'],
      hi: ['लोन विकल्प और पात्रता लोन सेक्शन में दिखती है। मैं लोन आवेदन शुरू करने में मदद कर सकता हूँ।'],
    },
  },
  {
    name: 'complaint',
    keywords: ['complaint', 'issue', 'problem', 'support', 'help'],
    responses: {
      en: ['You can register a complaint in the Complaints section. Tell me the issue and I will guide you.'],
      hi: ['आप शिकायत शिकायत खंड में दर्ज कर सकते हैं। मुझे समस्या बताएं और मैं मार्गदर्शन करूंगा।'],
    },
  },
  {
    name: 'thankyou',
    keywords: ['thank you', 'thanks', 'thankyou', 'thank u'],
    responses: {
      en: ['You are welcome! I am always here to help.', 'Anytime! Let me know if you need anything else.'],
      hi: ['आपका स्वागत है! मैं हमेशा मदद के लिए तैयार हूँ।'],
    },
  },
];

const fallbackResponses = {
  en: [
    'I am here to help with your banking needs. You can ask about balance, transfer, card block/unblock, loans, or complaint registration.',
    'Sorry, I did not understand that. Ask me about your account, card, transfer, loan, or complaints.',
  ],
  hi: ['मुझे समझ नहीं आया। आप खाते, कार्ड, लोन, या शिकायत के बारे में पूछ सकते हैं।'],
};

export const normalizeText = (text) => text.toLowerCase().trim();

export const detectIntent = (text, langCode = 'en-IN') => {
  const normalizedText = normalizeText(text);
  const shortLang = languageMap[langCode] || 'en';

  for (const intent of intentDefinitions) {
    const match = intent.keywords.some((keyword) => normalizedText.includes(keyword));
    if (match) return { name: intent.name, lang: shortLang };
  }

  return { name: 'fallback', lang: shortLang };
};

export const getResponseForIntent = (intentName, langCode = 'en-IN') => {
  const shortLang = languageMap[langCode] || 'en';
  const intent = intentDefinitions.find((item) => item.name === intentName);

  if (intent && intent.responses && intent.responses[shortLang]) {
    const responses = intent.responses[shortLang];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  const fallbacks = fallbackResponses[shortLang] || fallbackResponses.en;
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
};
