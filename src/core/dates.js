// Calendar-day keys ("YYYY-MM-DD") in the configured timezone.

export function dayKey(date, timeZone) {
  const d = date instanceof Date ? date : new Date(date);
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(d);
    const get = (t) => parts.find((p) => p.type === t).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  } catch (e) {
    // Fallback: device local date (Intl timezone data missing)
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
}

const toUtc = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export function dayDiff(fromKey, toKey) {
  return Math.round((toUtc(toKey) - toUtc(fromKey)) / 86400000);
}

export function addDays(key, n) {
  const d = new Date(toUtc(key) + n * 86400000);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function dayIndex(key) {
  return Math.floor(toUtc(key) / 86400000);
}
