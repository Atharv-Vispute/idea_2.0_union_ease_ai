import { getAIReply } from './chatbot';

export const handleVoiceQuery = async (text, langCode = 'en-IN', state = {}) => {
  return getAIReply(text, langCode, state);
};
