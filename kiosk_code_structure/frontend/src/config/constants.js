// src/config/constants.js

// 1. Account Configuration Rules
// Extracted from CreateAccount.jsx
export const ACCOUNT_RULES = {
  savings: { min_balance: 500, label: 'Savings' },
  current: { min_balance: 5000, label: 'Current' },
  salary: { min_balance: 0, label: 'Salary' },
  nri: { min_balance: 1000, label: 'NRI' },
  joint: { min_balance: 500, label: 'Joint' }
};

// 2. Security & Session Rules
// Extracted from your Dashboard logic
export const SECURITY_CONFIG = {
  SESSION_TIMEOUT_SECONDS: 10, // 10 seconds for testing (change to 600 for production = 10 min)
  WARNING_THRESHOLD_SECONDS: 60, // Warn user when 1 min remains
};

// 3. Language & Localization Options
// Extracted from LanguageSelector.jsx
export const APP_LANGUAGES = [
  { name: 'English', key: 'en', code: 'GB', isSupportedByAI: true },
  { name: 'हिंदी', key: 'hi', code: 'IN', isSupportedByAI: true },
  { name: 'मराठी', key: 'mr', code: 'IN', isSupportedByAI: false },
  { name: 'தமிழ்', key: 'ta', code: 'IN', isSupportedByAI: true },
  { name: 'বাংলা', key: 'bn', code: 'IN', isSupportedByAI: false },
  { name: 'ગુજરાતી', key: 'gu', code: 'IN', isSupportedByAI: false },
  { name: 'ਪੰਜਾਬੀ', key: 'pa', code: 'IN', isSupportedByAI: false },
  { name: 'తెలుగు', key: 'te', code: 'IN', isSupportedByAI: false },
];