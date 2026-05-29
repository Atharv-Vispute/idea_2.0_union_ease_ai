export const createContext = () => ({
  lastIntent: null,
  history: [],
});

export const updateContext = (context, intentName, userText) => {
  const nextContext = {
    ...context,
    lastIntent: intentName,
    history: [...context.history, { role: 'user', text: userText, intent: intentName }],
  };
  return nextContext;
};

export const addAiReply = (context, replyText) => ({
  ...context,
  history: [...context.history, { role: 'ai', text: replyText }],
});
