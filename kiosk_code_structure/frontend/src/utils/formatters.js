// src/utils/formatters.js

/**
 * Formats a number into Indian Rupee currency.
 * Example: 123456.78 -> "₹1,23,456.78"
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

/**
 * Masks an account number for security, showing only the last 4 digits.
 * Example: "1234567890" -> "XXXX-XXXX-7890"
 */
export const maskAccountNumber = (accountNumber) => {
  if (!accountNumber || accountNumber.length < 4) return accountNumber;
  const last4 = String(accountNumber).slice(-4);
  return `XXXX-XXXX-${last4}`;
};

/**
 * Formats a date string into a readable standard format.
 * Example: "2026-05-28T15:19:47Z" -> "28 May 2026, 03:19 PM"
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
};