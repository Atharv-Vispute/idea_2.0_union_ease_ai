// src/utils/timeHelpers.js

/**
 * Converts seconds into a formatted MM:SS string.
 * Example: 600 -> "10:00", 45 -> "00:45"
 */
export const formatTimeLeft = (seconds) => {
  if (seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};
