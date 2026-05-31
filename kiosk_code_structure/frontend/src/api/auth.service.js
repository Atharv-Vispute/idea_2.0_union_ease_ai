// src/api/auth.service.js
import { fetchWithAuth } from './apiClient';

export const sendOtp = (accountNumber) => {
  return fetchWithAuth('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ account_number: accountNumber }),
  });
};

export const verifyOtp = (accountNumber, otp) => {
  return fetchWithAuth('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ account_number: accountNumber, otp }),
  });
};

export const adminLogin = (username, password) => {
  return fetchWithAuth('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
};