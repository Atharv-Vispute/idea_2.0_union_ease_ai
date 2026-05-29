import { useState } from 'react';

export const useLoans = (API_BASE, showToast, token) => {
  const [loanEligibility, setLoanEligibility] = useState(null);
  const [loansList, setLoansList] = useState([]);
  const [loanLoading, setLoanLoading] = useState(false);

  const fetchLoanData = async () => {
    if (!token) return;
    setLoanLoading(true);
    // Perform your fetch calls for eligibility and all loans
    setLoanLoading(false);
  };

  return { loanEligibility, loansList, loanLoading, fetchLoanData };
};