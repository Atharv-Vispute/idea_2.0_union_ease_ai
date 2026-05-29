import { useState, useRef } from 'react';
import { startListening } from '../ai/listen';
import { speak } from '../ai/speak';
import { handleVoiceQuery } from '../ai/aiHandler';
import { createChatSession } from '../ai/chatbot';
import { aiText } from '../ai/translations';

export default function useVoiceAssistant(langCode = 'en-IN', showToast, accountNumber = null) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState(aiText[langCode.split('-')[0]]?.initialGreeting || 'Hello! I am UnionEase AI.');
  const [isThinking, setIsThinking] = useState(false);
  const sessionRef = useRef(createChatSession());

  const toggleVoice = () => {
    // If already listening, stop (or do nothing)
    if (isListening) return;

    // Reset states for a new interaction
    setTranscript('');
    setAiResponse('');
    setIsListening(true);

    startListening(
      {
        onStart: () => setIsListening(true),
        onResult: async (text) => {
          setIsListening(false);
          setTranscript(text);
          await handleSendToAI(text);
        },
        onError: (err) => {
          setIsListening(false);
          if (showToast) showToast(`Voice error: ${err}`, 'error');
        },
        onEnd: () => setIsListening(false),
      },
      langCode,
      { continuous: false, interimResults: false }
    );
  };

  const handleSendToAI = async (text) => {
    setIsThinking(true);
    try {
      const result = handleVoiceQuery(text, langCode, sessionRef.current);
      if (result.session) {
        sessionRef.current = { session: result.session, context: result.context };
      }

      const reply = result.reply || "I'm sorry, I did not understand that.";
      setAiResponse(reply);
      await speak(reply, langCode.split('-')[0]);
    } catch (error) {
      const fallback = "I'm sorry, I am having trouble answering right now.";
      setAiResponse(fallback);
      if (showToast) showToast('AI processing error', 'error');
      await speak(fallback, langCode.split('-')[0]);
    } finally {
      setIsThinking(false);
    }
  };

  return {
    isListening,
    transcript,
    aiResponse,
    isThinking,
    toggleVoice
  };
}