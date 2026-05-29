// src/api/ai.service.js
import { fetchWithAuth } from './apiClient';

export const askVoiceAI = (textQuery) => {
  return fetchWithAuth('/api/voice/query', {
    method: 'POST',
    body: JSON.stringify({ query: textQuery }),
  });
};