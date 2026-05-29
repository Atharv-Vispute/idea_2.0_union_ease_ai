// src/config/env.js

/**
 * Environment Configuration
 * Centralizes all environment variables so we only have to define fallback values once.
 */
export const ENV = {
  // The base URL for your backend server (FastAPI/Node.js)
  API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  
  // Checks if the app is running in 'development' or 'production' mode
  MODE: import.meta.env.MODE || 'development',
  
  // A handy flag you can use later to hide console.logs in production
  IS_PRODUCTION: import.meta.env.MODE === 'production',
};

export default ENV;