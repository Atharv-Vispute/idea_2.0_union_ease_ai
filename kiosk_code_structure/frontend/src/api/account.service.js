// src/api/account.service.js
import { fetchWithAuth } from './apiClient';

export const getAccountSummary = () => {
  return fetchWithAuth('/api/account/summary');
};

export const getMiniStatement = () => {
  return fetchWithAuth('/api/statement/mini');
};

export const transferFunds = (transferData) => {
  // transferData should be an object like: { to_account: "123", amount: 500 }
  return fetchWithAuth('/api/account/transfer', {
    method: 'POST',
    body: JSON.stringify(transferData),
  });
};