// src/api/admin.service.js
import { fetchWithAuth } from './apiClient';

// We fixed this URL earlier to include /graph!
export const getFundFlowGraph = () => {
  return fetchWithAuth('/api/admin/fund-flow/graph');
};

export const getThreatReport = () => {
  return fetchWithAuth('/api/admin/attack-prediction');
};

export const getAllLoans = () => {
  return fetchWithAuth('/api/admin/loans');
};

export const getAllComplaints = () => {
  return fetchWithAuth('/api/admin/complaints');
};