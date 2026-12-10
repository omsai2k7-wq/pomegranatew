import { ANCHOR_DATE, CONSERVATIVE_DONATION_INTERVAL_DAYS } from './constants.js';

export function getAnchorTimestamp() {
  return new Date(ANCHOR_DATE).getTime();
}

export function daysFromAnchor(offsetDays) {
  const ms = getAnchorTimestamp() + offsetDays * 24 * 60 * 60 * 1000;
  return new Date(ms).toISOString();
}

export function addDaysISO(isoDate, days) {
  if (!isoDate) return null;
  const ms = new Date(isoDate).getTime();
  if (Number.isNaN(ms)) return null;
  return new Date(ms + days * 24 * 60 * 60 * 1000).toISOString();
}

export function daysBetween(earlierIso, laterIso = ANCHOR_DATE) {
  if (!earlierIso) return Infinity;
  const a = new Date(earlierIso).getTime();
  const b = new Date(laterIso).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return Infinity;
  return Math.floor((b - a) / (24 * 60 * 60 * 1000));
}

export function isWithinRecentDonationWindow(lastDonationDate, referenceIso = new Date().toISOString()) {
  if (!lastDonationDate) return false;
  const refTime = Math.max(new Date(referenceIso).getTime(), getAnchorTimestamp());
  const days = daysBetween(lastDonationDate, new Date(refTime).toISOString());
  return days >= 0 && days < CONSERVATIVE_DONATION_INTERVAL_DAYS;
}

export function formatDateShort(iso) {
  if (!iso) return 'Not recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Invalid date';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return 'Not recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Invalid date';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isSameDay(aIso, bIso) {
  if (!aIso || !bIso) return false;
  return String(aIso).slice(0, 10) === String(bIso).slice(0, 10);
}
