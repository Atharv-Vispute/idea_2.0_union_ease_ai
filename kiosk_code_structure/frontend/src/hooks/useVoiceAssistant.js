import { useState } from 'react';
import { startListening } from '../ai/listen';
import { speak } from '../ai/speak';
import { askVoiceAI } from '../api/ai.service';

export default function useVoiceAssistant(langCode = 'en-IN', showToast, accountNumber = null) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);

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
      const result = await askVoiceAI(text, accountNumber);
      const reply = result.reply || result.response || "I didn't catch that.";
      
      setAiResponse(reply);
      // Automatically speak the response
      await speak(reply, langCode);
    } catch (error) {
      setAiResponse("I'm sorry, I'm having trouble connecting to the bank's servers.");
      if (showToast) showToast('AI service error', 'error');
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