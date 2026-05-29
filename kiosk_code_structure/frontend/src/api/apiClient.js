// src/api/apiClient.js
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const fetchWithAuth = async (endpoint, options = {}) => {
  // Grab both tokens and strip any accidental JSON stringify quotes
  const adminToken = localStorage.getItem('admin_token')?.replace(/"/g, '');
  const customerToken = localStorage.getItem('token')?.replace(/"/g, '');
  
  // Smart routing: Admin routes get admin token, everything else gets customer token
  const token = endpoint.includes('/api/admin') ? adminToken : customerToken;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    
    // If the backend throws a 401/403/500, we catch it beautifully here
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'API request failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error(`[API Error] ${endpoint}:`, error.message);
    throw error; 
  }
};