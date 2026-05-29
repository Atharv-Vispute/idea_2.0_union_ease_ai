// src/utils/validators.js

/**
 * Checks if a phone number is exactly 10 digits.
 */
export const validatePhone = (phone) => {
  return /^[0-9]{10}$/.test(phone);
};

/**
 * Basic Aadhar/ID validation (adjust length rules as needed).
 */
export const validateAadhar = (aadhar) => {
  return aadhar && aadhar.trim().length >= 6; 
};

/**
 * Standard email format validation.
 */
export const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};