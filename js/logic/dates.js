// Datumi kao 'YYYY-MM-DD' u lokalnom vremenu (bez UTC pomaka).

export const MONTHS = ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'];
export const MONTHS_GEN = ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
export const WEEKDAYS = ['Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota', 'Nedjelja'];
export const WEEKDAYS_SHORT = ['P', 'U', 'S', 'Č', 'P', 'S', 'N'];

const pad = (n) => String(n).padStart(2, '0');

export function toISO(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISO(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function todayISO(now = new Date()) {
  return toISO(now);
}

export function addDays(s, n) {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

// 0 = ponedjeljak ... 6 = nedjelja
export function weekdayIndex(s) {
  return (parseISO(s).getDay() + 6) % 7;
}

export function startOfWeek(s) {
  return addDays(s, -weekdayIndex(s));
}

export function daysBetween(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / 86400000);
}

export function formatLong(s) {
  const d = parseISO(s);
  return `${WEEKDAYS[weekdayIndex(s)]}, ${d.getDate()}. ${MONTHS_GEN[d.getMonth()]}`;
}

export function formatShort(s) {
  const d = parseISO(s);
  return `${d.getDate()}.${d.getMonth() + 1}.`;
}

// Mreža mjeseca: niz tjedana, svaki 7 datuma (ponedjeljak prvi), uključuje dane susjednih mjeseci.
export function monthGrid(year, month) {
  const first = toISO(new Date(year, month, 1, 12));
  let cur = startOfWeek(first);
  const weeks = [];
  do {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(cur);
      cur = addDays(cur, 1);
    }
    weeks.push(week);
  } while (parseISO(cur).getMonth() === month);
  return weeks;
}

export function formatDuration(sec) {
  if (sec == null) return '–';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

export function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}
