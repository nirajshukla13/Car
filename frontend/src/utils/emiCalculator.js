// Calculate EMI
export function calculateEMI(principal, ratePercent, tenureMonths) {
  const rate = ratePercent / (12 * 100);
  const emi = (principal * rate * Math.pow(1 + rate, tenureMonths)) / (Math.pow(1 + rate, tenureMonths) - 1);
  return Math.round(emi);
}

// Calculate total payment and interest
export function calculateLoanDetails(principal, ratePercent, tenureMonths) {
  const emi = calculateEMI(principal, ratePercent, tenureMonths);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;
  
  return {
    emi,
    totalPayment,
    totalInterest,
    principal
  };
}
