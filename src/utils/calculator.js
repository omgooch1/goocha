export function calcDays(dateFrom, dateTo) {
  if (!dateFrom || !dateTo) return 0;
  const start = new Date(dateFrom);
  const end = new Date(dateTo);
  if (end < start) return 0;
  const diff = end - start;
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
}

export function calcFull(pricePerDay, deposit, dateFrom, dateTo) {
  const days = calcDays(dateFrom, dateTo);
  const rentalTotal = pricePerDay * days;
  return { days, rentalTotal, deposit, grandTotal: rentalTotal + deposit };
}

export function pluralDays(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return 'суток';
  if (mod10 === 1) return 'сутки';
  if (mod10 >= 2 && mod10 <= 4) return 'суток';
  return 'суток';
}
