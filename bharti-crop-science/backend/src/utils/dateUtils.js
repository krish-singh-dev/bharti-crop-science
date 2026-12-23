import { env } from '../config/env.js';

const DEFAULT_TZ = env.companyTimezone || 'Asia/Kolkata';

/**
 * Returns YYYY-MM-DD in the company timezone (Asia/Kolkata by default).
 */
export function getBusinessDate(date = new Date(), timeZone = DEFAULT_TZ) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Validates YYYY-MM-DD format.
 */
export function isValidBusinessDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Returns an array of YYYY-MM-DD strings between startDate and endDate (inclusive).
 */
export function getDateRangeList(startDate, endDate) {
  if (!isValidBusinessDate(startDate) || !isValidBusinessDate(endDate)) {
    return [];
  }
  const result = [];
  let current = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  while (current <= end && result.length < 366) {
    result.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return result;
}

/**
 * Returns startDate (N-1 days ago) and endDate (today) in company timezone.
 */
export function getDefaultDateRange(days = 30) {
  const todayStr = getBusinessDate();
  const end = new Date(`${todayStr}T00:00:00Z`);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - Math.max(0, days - 1));
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: todayStr,
  };
}
