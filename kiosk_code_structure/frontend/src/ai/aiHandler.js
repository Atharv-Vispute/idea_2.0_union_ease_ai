import { getAIReply } from './chatbot';

export const handleVoiceQuery = async (text, langCode = 'en-IN', state = {}, balance = 0) => {
  return getAIReply(text, langCode, state, balance);
};
