// src/api/services.service.js
import { fetchWithAuth } from './apiClient';

export const blockCard = (cardNumber, reason) => {
  return fetchWithAuth('/api/services/block-card', {
    method: 'POST',
    body: JSON.stringify({ card_number: cardNumber, reason }),
  });
};

export const openFD = (fdData) => {
  return fetchWithAuth('/api/services/open-fd', {
    method: 'POST',
    body: JSON.stringify(fdData),
  });
};

export const submitComplaint = (complaintData) => {
  return fetchWithAuth('/api/services/complaint', {
    method: 'POST',
    body: JSON.stringify(complaintData),
  });
};