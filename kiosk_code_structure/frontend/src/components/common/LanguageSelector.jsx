import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Volume2, Mic } from 'lucide-react';

// New folder paths
import { startListening } from '../../ai/listen';
import { speak, speakSequentially } from '../../ai/speak';
import translations from '../../assets/i18n/translation.json';
import images from '../../assets/images/images.png';

const languages = [
  { name: 'English', key: 'en', code: 'GB' },
  { name: 'हिंदी', key: 'hi', code: 'IN' },
  { name: 'मराठी', key: 'mr', code: 'IN' },
  { name: 'தமிழ்', key: 'ta', code: 'IN' },
  { name: 'বাংলা', key: 'bn', code: 'IN' },
  { name: 'ગુજરાતી', key: 'gu', code: 'IN' },
  { name: 'ਪੰਜਾਬੀ', key: 'pa', code: 'IN' },
  { name: 'తెలుగు', key: 'te', code: 'IN' },
];

// Support all languages listed in the `languages` array by default.
const supportedLanguages = languages.map((l) => l.key);
// Keep an explicit unsupported list empty so selections are allowed for all.
const unsupportedLanguages = [];

const languageNames = {
  en: ['english', 'english language'],
  hi: ['हिंदी', 'hindi', 'hindi language'],
  mr: ['मराठी', 'marathi', 'marathi language'],
  ta: ['தமிழ்', 'tamil', 'tamil language'],
  bn: ['বাংলা', 'bengali', 'bengali language'],
  gu: ['ગુજરાતી', 'gujarati', 'gujarati language'],
  pa: ['ਪੰਜਾਬੀ', 'punjabi', 'punjabi language'],
  te: ['తెలుగు', 'telugu', 'telugu language'],
};

export default function LanguageSelector({ lang, setLang }) {
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [greetingsPlayed, setGreetingsPlayed] = useState(false);
  const t = translations[lang] || translations['en'];
  // Debug: log selected language and greeting used
  // (Remove after debugging)
  // eslint-disable-next-line no-console
  console.debug('LanguageSelector:', { lang, greeting: t.greeting });

  const handleLanguageSelect = (selectedKey) => {
    if (unsupportedLanguages.includes(selectedKey)) {
      const fallbackLang = lang === 'hi' ? 'hi' : 'en';
      const fallbackMessage = translations[fallbackLang]?.unsupported_language_message || translations.en.unsupported_language_message;
      speak(fallbackMessage, fallbackLang, () => {
        startLanguageSelectionListening();
      });
      return;
    }

    setLang(selectedKey);
    const announcement = translations[selectedKey]?.language_selected || translations.en.language_selected;
    speak(announcement, selectedKey, () => {
      navigate('/verify');
    });
  };

  const detectLanguageFromText = (text) => {
    if (!text) return null;
    const normalized = text.toLowerCase();
    return Object.entries(languageNames).find(([, names]) => names.some((name) => normalized.includes(name.toLowerCase())))?.[0] || null;
  };

  const startLanguageSelectionListening = () => {
    setListening(true);
    startListening(
      {
        onStart: () => setListening(true),
        onResult: (transcript) => {
          setListening(false);
          const selectedKey = detectLanguageFromText(transcript || '');
          if (selectedKey) {
            handleLanguageSelect(selectedKey);
          } else {
            speak(t.language_not_recognized || translations.en.language_not_recognized, lang);
          }
        },
        onError: () => {
          setListening(false);
          speak(t.language_not_recognized || translations.en.language_not_recognized, lang);
        },
        onEnd: () => setListening(false),
      },
      'en',
      { continuous: false, interimResults: false }
    );
  };

  useEffect(() => {
    // Auto-play greetings in all configured languages, then prompt and start listening.
    if (greetingsPlayed) return;

    // Wait a moment for page to be interactive, then attempt auto-play
    const timeoutId = setTimeout(() => {
      const greetings = languages.map((language) => ({
        text: translations[language.key]?.greeting || translations.en.greeting,
        lang: language.key,
      }));

      // Play greetings in the explicit order: English -> Hindi -> Tamil
      const order = ['en', 'hi', 'ta'];
      const orderedGreetings = order
        .map((k) => greetings.find((g) => g.lang === k))
        .filter(Boolean);

      // eslint-disable-next-line no-console
      console.debug('Auto-playing greetings:', orderedGreetings.map((g) => `${g.lang}: ${g.text.substring(0, 30)}...`));

      // Try to play greetings; whether or not speech is blocked, attempt to start listening afterwards.
      speakSequentially(orderedGreetings)
        .catch((e) => {
          // speaking may be blocked by browser autoplay policies; log and continue to listening attempt
          // eslint-disable-next-line no-console
          console.warn('Auto-speak blocked or failed:', e);
        })
        .then(() => {
          // Announce language selection prompt in English, then start listening for selection.
          const promptText = translations.en.select_lang || 'Select your language';
          // eslint-disable-next-line no-console
          console.debug('Speaking prompt in English:', promptText);
          return speak(promptText, 'en');
        })
        .catch((e) => {
          // eslint-disable-next-line no-console
          console.warn('Failed to speak prompt:', e);
        })
        .finally(() => {
          setGreetingsPlayed(true);
          // Attempt to start listening for language selection (best-effort; browser may require user gesture).
          startLanguageSelectionListening();
        });
    }, 500); // 500ms delay to ensure page is fully interactive

    return () => clearTimeout(timeoutId);
  }, [greetingsPlayed]);

  const playOrderedGreetings = async () => {
    // Play English -> Hindi -> Tamil greetings on explicit user action
    const greetings = ['en', 'hi', 'ta']
      .map((k) => ({ text: translations[k]?.greeting || translations.en.greeting, lang: k }))
      .filter(Boolean);

    try {
      await speakSequentially(greetings);
      await speak(translations.en.select_lang || 'Select your language', 'en');
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Failed playing ordered greetings:', e);
    } finally {
      setGreetingsPlayed(true);
      startLanguageSelectionListening();
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col items-center pt-16 px-4 relative font-sans">
      
      <div className="absolute top-6 right-6 bg-[#d11c1c] text-white px-3 py-1.5 rounded-full text-xs font-bold tracking-wider flex items-center gap-2 shadow-sm">
        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        LIVE DEMO
      </div>

      <div className="w-24 h-24 bg-[#d11c1c] rounded-full flex items-center justify-center shadow-lg mb-8">
        <img src={images} alt="Bank Logo" className="w-full h-full object-cover rounded-full" />
      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6 text-center tracking-tight">
        {t.greeting}
      </h1>

      <button
        type="button"
        onClick={playOrderedGreetings}
        className="bg-[#fce8e8] text-[#d11c1c] px-6 py-2.5 rounded-full flex items-center gap-2 text-sm font-semibold mb-10 hover:bg-[#fbd5d5] transition-colors"
      >
        <Volume2 className="w-4 h-4" />
        {t.tap_hear}
      </button>

      <p className="text-gray-500 text-lg font-medium mb-6 text-center">
        {t.select_lang}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl mb-16">
        {languages.map((l) => (
          <button 
            key={l.key}
            onClick={() => handleLanguageSelect(l.key)}
            className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-center gap-4 hover:border-[#d11c1c] hover:shadow-md transition-all duration-200"
          >
            <span className="text-xs font-bold text-gray-400">{l.code}</span>
            <span className="text-xl font-bold text-gray-800">{l.name}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4 mt-auto mb-12">
        <button
          type="button"
          onClick={startLanguageSelectionListening}
          className="w-16 h-16 bg-[#fce8e8] text-[#d11c1c] rounded-full flex items-center justify-center hover:bg-[#d11c1c] hover:text-white transition-all shadow-sm hover:shadow-md"
        >
          <Mic className="w-6 h-6" />
        </button>
        <p className="text-gray-500 text-sm font-medium">
          {listening ? t.listening : t.speak_tap}
        </p>
      </div>

    </div>
  );
}