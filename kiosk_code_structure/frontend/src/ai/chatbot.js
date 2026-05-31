import { detectIntent, getResponseForIntent } from './intents';
import { createSession, addUserMessage, addAiMessage } from './sessionManager';
import { createContext, updateContext, addAiReply } from './contextManager';

export const createChatSession = () => ({
  session: createSession(),
  context: updateContext(createContext(), 'greeting', 'hello'),
});

export const getAIReply = (text, langCode = 'en-IN', state, balance = 0) => {
  const session = state?.session || createSession();
  const context = state?.context || createContext();

  const intent = detectIntent(text, langCode);
  addUserMessage(session, text);

  let rawReply;
  if (intent.name === 'balance') {
    const formattedBalance = Number(balance || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    rawReply = `Your available balance is ₹${formattedBalance}.`;
  } else {
    rawReply = getResponseForIntent(intent.name, langCode);
  }

  addAiMessage(session, rawReply);
  const nextContext = addAiReply(updateContext(context, intent.name, text), rawReply);

  return {
    reply: rawReply,
    intent: intent.name,
    session,
    context: nextContext,
  };
};
