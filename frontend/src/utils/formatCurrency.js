export function formatCurrency(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return 'PKR 0';
  return 'PKR ' + Number(amount).toLocaleString('en-PK');
}

export function formatCompactCurrency(amount) {
  if (amount >= 1000000) {
    return `PKR ${(amount / 1000000).toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `PKR ${(amount / 1000).toFixed(1)}k`;
  }
  return formatCurrency(amount);
}
