export const createSession = () => ({
  messages: [],
  createdAt: new Date().toISOString(),
});

export const addUserMessage = (session, text) => {
  session.messages.push({ role: 'user', text, timestamp: new Date().toISOString() });
  return session;
};

export const addAiMessage = (session, text) => {
  session.messages.push({ role: 'ai', text, timestamp: new Date().toISOString() });
  return session;
};

export const getConversation = (session) => session.messages.map((msg) => `${msg.role === 'user' ? 'You' : 'AI'}: ${msg.text}`).join('\n');
