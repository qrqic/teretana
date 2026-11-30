import { PROGRAM } from '../data/plan.js';
import { EXERCISES } from '../data/exercises.js';
import { isPlannedDay, programInfo } from './program.js';
import { addDays, startOfWeek, weekdayIndex } from './dates.js';

export const GREEN_THRESHOLD = 0.75;

// Zbroj po datumu: { planned, done, duration, finished, manual, workouts }
export function aggregateByDate(workouts) {
  const map = new Map();
  for (const w of workouts) {
    const a = map.get(w.date) ?? { planned: 0, done: 0, duration: 0, finished: false, manual: false, workouts: [] };
    a.planned += w.planned_sets || 0;
    a.done += w.done_sets || 0;
    a.duration += w.duration_sec || 0;
    a.finished = a.finished || w.status === 'finished';
    a.manual = a.manual || !!w.manual;
    a.workouts.push(w);
    map.set(w.date, a);
  }
  return map;
}

export function completion(a) {
  if (!a || !a.planned) return 0;
  return Math.min(1, a.done / a.planned);
}

// Stanje dana za kalendar:
// done (zeleno), partial (žuto), missed (crveno), rest (sivo), today, future, none.
export function dayStatus(date, agg, today) {
  const a = agg.get(date);
  if (a && a.done > 0) return completion(a) >= GREEN_THRESHOLD ? 'done' : 'partial';
  if (date < PROGRAM.appStart) return 'none';
  const inProgram = !!programInfo(date);
  const planned = isPlannedDay(date);
  if (date > today) return planned ? 'future' : inProgram ? 'rest' : 'none';
  if (date === today) return planned ? 'today' : inProgram ? 'rest' : 'none';
  if (planned) return 'missed';
  return inProgram ? 'rest' : 'none';
}

// Nijansa za mrežu aktivnosti prema trajanju treninga (0–4).
export function heatLevel(a) {
  if (!a || a.done === 0) return 0;
  if (!a.duration) return 2; // naknadni upis bez trajanja
  const m = a.duration / 60;
  if (m < 40) return 1;
  if (m < 70) return 2;
  if (m < 100) return 3;
  return 4;
}

// Tjedni stupci za mrežu aktivnosti koja završava tjednom u kojem je endDate.
export function heatmapWeeks(endDate, nWeeks) {
  const lastMonday = startOfWeek(endDate);
  const weeks = [];
  for (let w = nWeeks - 1; w >= 0; w--) {
    const monday = addDays(lastMonday, -7 * w);
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  }
  return weeks;
}

// Niz uzastopnih planiranih dana s treningom (nedjelje ne prekidaju niz).
export function streak(agg, today) {
  let n = 0;
  let d = today;
  const a0 = agg.get(today);
  if (isPlannedDay(today) && !(a0 && a0.done > 0)) d = addDays(today, -1);
  while (d >= PROGRAM.appStart) {
    const a = agg.get(d);
    if (a && a.done > 0) n++;
    else if (isPlannedDay(d)) break;
    d = addDays(d, -1);
  }
  return n;
}

export function summary(agg, from, to) {
  let workouts = 0;
  let duration = 0;
  let planned = 0;
  let done = 0;
  for (const [date, a] of agg) {
    if (date < from || date > to || a.done === 0) continue;
    workouts += a.workouts.length;
    duration += a.duration;
    planned += a.planned;
    done += a.done;
  }
  return { workouts, duration, planned, done, pct: planned ? done / planned : 0 };
}

// Serije po glavnoj mišićnoj skupini. sets: [{date, exercise_id, skipped}]
export function volumeByMuscle(sets, from, to) {
  const out = {};
  for (const s of sets) {
    if (s.skipped || s.date < from || s.date > to) continue;
    const m = EXERCISES[s.exercise_id]?.muscles?.[0];
    if (!m) continue;
    out[m] = (out[m] || 0) + 1;
  }
  return out;
}

// Najbolja serija po treningu za jednu vježbu, kronološki.
export function progressFor(exerciseId, sets) {
  const byDate = new Map();
  for (const s of sets) {
    if (s.exercise_id !== exerciseId || s.skipped) continue;
    const cur = byDate.get(s.date);
    const score = (x) => [x.seconds ?? 0, x.weight_kg ?? 0, x.reps ?? 0];
    if (!cur) { byDate.set(s.date, s); continue; }
    const [a1, a2, a3] = score(s);
    const [b1, b2, b3] = score(cur);
    if (a1 > b1 || (a1 === b1 && (a2 > b2 || (a2 === b2 && a3 > b3)))) byDate.set(s.date, s);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, s]) => ({ date, weight: s.weight_kg, reps: s.reps, seconds: s.seconds }));
}

// Izvještaj "Višak" za zadnjih `days` dana.
export function excessReport(sets, today, days = 30) {
  const from = addDays(today, -days + 1);
  const per = new Map();
  for (const s of sets) {
    if (s.date < from || s.date > today) continue;
    const e = per.get(s.exercise_id) ?? { id: s.exercise_id, total: 0, skipped: 0, logged: 0, below: 0, above: 0 };
    e.total++;
    if (s.skipped) e.skipped++;
    else {
      e.logged++;
      if (s.target_sec != null && s.seconds != null) {
        if (s.seconds < s.target_sec) e.below++;
        else if (s.seconds > s.target_sec * 1.2) e.above++;
      } else if (s.target_min != null && s.reps != null) {
        if (s.reps < s.target_min) e.below++;
        else if (s.reps > s.target_max) e.above++;
      }
    }
    per.set(s.exercise_id, e);
  }
  const all = [...per.values()].map((e) => ({ ...e, name: EXERCISES[e.id]?.name ?? e.id, skipRate: e.total ? e.skipped / e.total : 0 }));
  const skipped = all.filter((e) => e.skipped > 0).sort((a, b) => b.skipRate - a.skipRate || b.skipped - a.skipped);
  const below = all.filter((e) => e.logged >= 3 && e.below / e.logged >= 0.5).sort((a, b) => b.below / b.logged - a.below / a.logged);
  const above = all.filter((e) => e.logged >= 3 && e.above / e.logged >= 0.5).sort((a, b) => b.above / b.logged - a.above / a.logged);
  return { from, skipped, below, above };
}

export function weekRange(today) {
  const from = startOfWeek(today);
  return { from, to: addDays(from, 6) };
}

export function monthRange(today) {
  const from = today.slice(0, 8) + '01';
  const [y, m] = today.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  return { from, to: today.slice(0, 8) + String(last).padStart(2, '0') };
}

export { weekdayIndex };
