// src/api/ai.service.js
import { fetchWithAuth } from './apiClient';

export const askVoiceAI = (textQuery, accountNumber = null) => {
  const payload = { query: textQuery };
  if (accountNumber) {
    payload.account_number = accountNumber;
  }
  // Include token in payload so backend can extract it for conversation tracking
  const token = localStorage.getItem('token');
  if (token) {
    payload.token = token;
  }
  return fetchWithAuth('/api/voice/query', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};