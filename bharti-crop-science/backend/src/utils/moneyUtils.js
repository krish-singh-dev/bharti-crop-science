/**
 * Convert rupees (number or numeric string) to integer paise (minor units).
 */
export function toMinorUnits(rupees) {
  const num = Number(rupees);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error('Invalid monetary amount');
  }
  return Math.round(num * 100);
}

/**
 * Convert integer paise to rupees number (for API display / exports).
 */
export function toMajorUnits(minorUnits) {
  return Number((Number(minorUnits || 0) / 100).toFixed(2));
}

/**
 * Format integer paise as INR currency string.
 */
export function formatINR(minorUnits) {
  const rupees = toMajorUnits(minorUnits);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}
