// src/api/auth.service.js
import { fetchWithAuth } from './apiClient';

export const sendOtp = (phoneOrAccount) => {
  return fetchWithAuth('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phoneOrAccount }),
  });
};

export const verifyOtp = (phoneOrAccount, otp) => {
  return fetchWithAuth('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phoneOrAccount, otp }),
  });
};

export const adminLogin = (username, password) => {
  return fetchWithAuth('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
};