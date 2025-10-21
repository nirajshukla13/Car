// Format amount in INR
export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

// Format number with Indian numbering system
export function formatNumber(num) {
  return new Intl.NumberFormat('en-IN').format(num);
}
