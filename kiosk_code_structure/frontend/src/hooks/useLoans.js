import { useState } from 'react';

export const useLoans = (API_BASE, showToast, token) => {
  const [loanEligibility, setLoanEligibility] = useState(null);
  const [loansList, setLoansList] = useState([]);
  const [loanLoading, setLoanLoading] = useState(false);
  const [loanResult, setLoanResult] = useState(null);

  const fetchLoanData = async () => {
    if (!token) return;
    setLoanLoading(true);
    try {
      const [eligibilityRes, loansRes] = await Promise.all([
        fetch(`${API_BASE}/api/loan/eligibility`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE}/api/loan/all`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const eligibilityData = await eligibilityRes.json();
      const loansData = await loansRes.json();

      if (!eligibilityRes.ok) {
        showToast(eligibilityData.message || 'Failed to load loan eligibility', 'error');
      } else {
        setLoanEligibility(eligibilityData);
      }

      if (!loansRes.ok) {
        showToast(loansData.message || 'Failed to load loans', 'error');
      } else {
        setLoansList(loansData.loans || []);
      }
    } catch (err) {
      console.error(err);
      showToast('Error fetching loan data', 'error');
    } finally {
      setLoanLoading(false);
    }
  };

  return {
    loanEligibility,
    loansList,
    loanLoading,
    loanResult,
    setLoansList,
    setLoanLoading,
    setLoanResult,
    fetchLoanData
  };
};