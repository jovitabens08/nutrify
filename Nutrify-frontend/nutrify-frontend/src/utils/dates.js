const pad = (n) => String(n).padStart(2, '0');

export const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// "2026-12-11" – the format <input type="date"> uses
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// "11/12/2026" (day/month/year, no zero padding) – exactly how your controller builds the date string
export const toTrackDate = (d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

// Local noon, so the server lands on the same calendar day whatever its timezone is
export const toApiDate = (d) => `${toKey(d)}T12:00:00`;

export const weekdayShort = (d) => d.toLocaleDateString('en-IN', { weekday: 'short' });
export const formatLong = (d) =>
  d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
export const formatShort = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export function relativeLabel(d) {
  const today = startOfDay();
  if (isSameDay(d, today)) return 'Today';
  if (isSameDay(d, addDays(today, -1))) return 'Yesterday';
  if (isSameDay(d, addDays(today, 1))) return 'Tomorrow';
  return formatShort(d);
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
