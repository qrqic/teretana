import { PROGRAM, DAYS, WEEK, WARMUP, WARMUP_UPPER, WARMUP_SHORT, KNEE_BLOCK, BLOK_K, BLOK_K_SHORT } from '../data/plan.js';
import { EXERCISES, ITEMS } from '../data/exercises.js';
import { daysBetween, weekdayIndex } from './dates.js';

// Dani iz rasporeda, pa dani koje biraš sam (npr. Full body).
export const DAY_KEYS = [...WEEK.filter(Boolean), ...Object.keys(DAYS).filter((k) => !WEEK.includes(k))];

// Faza, tjedan i oznaka za datum. null izvan programa.
export function programInfo(date) {
  if (date < PROGRAM.start || date > PROGRAM.end) return null;
  const phase = PROGRAM.phases.find((p) => date >= p.from && date <= p.to);
  const week = Math.floor(daysBetween(PROGRAM.start, date) / 7) + 1;
  if (phase.key === 'faza1') return { phase: phase.key, week, progWeek: week, label: `Faza 1 · tjedan ${week}` };
  if (phase.key === 'lagani') return { phase: phase.key, week, progWeek: 'light', label: 'Lakši tjedan' };
  return { phase: phase.key, week, progWeek: 3, label: 'Faza 2' };
}

// Dan iz plana po rasporedu (null = nedjelja ili izvan programa).
export function scheduledDayKey(date) {
  if (!programInfo(date)) return null;
  return WEEK[weekdayIndex(date)];
}

export function isPlannedDay(date) {
  return scheduledDayKey(date) != null;
}

const SIDE_LABEL = { nozi: 'po nozi', strani: 'po strani', ruci: 'po ruci' };

// Primijeni napredovanje po tjednu na jednu vježbu iz plana. null = vježba se taj tjedan ne radi.
export function applyProgression(ex, progWeek) {
  let sets = ex.sets ?? 0;
  let repsMin = ex.reps ? ex.reps[0] : null;
  let repsMax = ex.reps ? ex.reps[1] : null;
  let sec = ex.sec ?? null;
  let total = ex.total ?? null;
  let kind = sec != null ? 'time' : 'reps';
  let extraNote = null;
  const w = progWeek === 'light' ? null : Math.min(Math.max(progWeek, 1), 4);

  switch (ex.prog) {
    case 'plyo':
      if (w >= 2) { repsMin += 1; repsMax += 1; }
      if (w >= 3) sets += 1;
      break;
    case 'pullup_heavy':
      if (w === 2) { sets = 5; repsMin = repsMax = 5; }
      if (w === 3) { sets = 6; repsMin = repsMax = 5; }
      if (w === 4) { sets = 1; repsMin = repsMax = null; kind = 'max'; extraNote = 'Test: maksimalan broj punih zgibova.'; }
      break;
    case 'nordic':
      if (w) repsMin = repsMax = [4, 5, 6, 6][w - 1];
      if (w === 4) extraNote = 'Spuštaj se još sporije.';
      break;
    case 'copenhagen':
      if (w) sec = [20, 25, 20, 25][w - 1];
      extraNote = w && w >= 3 ? 'Duga verzija: stopalo na klupi.' : 'Kratka verzija: koljeno na klupi.';
      break;
    case 'pullup_volume':
      if (w) total = [25, 30, 35, 30][w - 1];
      break;
    default:
      break;
  }

  if (progWeek === 'light') {
    if (ex.prog === 'nordic') return null;
    if (ex.prog === 'plyo') sets = 2;
    else if (ex.prog === 'pullup_volume') total = 15;
    else sets = Math.ceil(sets / 2);
    if (ex.prog === 'copenhagen') extraNote = 'Kratka verzija: koljeno na klupi.';
  }

  if (total != null) sets = Math.ceil(total / 4);

  return { sets, repsMin, repsMax, sec, total, kind, extraNote };
}

export function targetText(ex) {
  const side = ex.side ? ` ${SIDE_LABEL[ex.side]}` : '';
  if (ex.kind === 'time') return `${ex.sec} s${side}`;
  if (ex.kind === 'max') return 'maksimalno';
  const r = ex.repsMin === ex.repsMax ? `${ex.repsMin}` : `${ex.repsMin}–${ex.repsMax}`;
  return `${r} ponavljanja${side}`;
}

function item([id, dose]) {
  const it = ITEMS[id];
  if (!it) throw new Error(`Nepoznata stavka: ${id}`);
  return { id, name: it.name, dose, anim: it.anim, how: it.how };
}

function coreRounds(progWeek) {
  if (progWeek === 'light') return 3;
  return progWeek >= 3 ? 4 : 3;
}

// Cijeli trening za dan iz plana na određeni datum (datum određuje tjedan i fazu).
export function buildWorkout(dayKey, date) {
  const day = DAYS[dayKey];
  if (!day) throw new Error(`Nepoznat dan: ${dayKey}`);
  const info = programInfo(date) ?? { phase: null, week: null, progWeek: 4, label: 'Izvan programa' };

  const exercises = [];
  for (const ex of day.exercises) {
    const meta = EXERCISES[ex.id];
    if (!meta) throw new Error(`Nepoznata vježba: ${ex.id}`);
    const p = applyProgression(ex, info.progWeek);
    if (!p) continue;
    const resolved = {
      id: ex.id,
      name: meta.name,
      muscles: meta.muscles,
      load: meta.load,
      side: meta.side ?? null,
      anim: meta.anim,
      note: [ex.note, p.extraNote, meta.note].filter(Boolean).join(' '),
      rest: ex.rest,
      group: ex.group ?? null,
      ...p,
      kind: meta.kind === 'time' ? 'time' : p.kind,
    };
    resolved.targetText = targetText(resolved);
    if (resolved.total != null) resolved.targetText = `ukupno ${resolved.total} (serije po ${ex.reps[0]}–${ex.reps[1]})`;
    exercises.push(resolved);
  }

  const warmup = (day.compact ? WARMUP_SHORT : [...WARMUP, ...(day.upper ? WARMUP_UPPER : [])]).map(item);
  const knee = day.knee ? KNEE_BLOCK.map(item) : null;
  const rounds = day.compact ? 2 : coreRounds(info.progWeek);
  const core = { rounds, items: day.core.map(item) };
  const mobility = [...(day.compact ? BLOK_K_SHORT : BLOK_K), ...day.mobility].map(item);
  const plannedSets = exercises.reduce((n, e) => n + e.sets, 0);

  const workSec = exercises.reduce((n, e) => n + e.sets * ((e.kind === 'time' ? e.sec : 40) + (e.group ? e.rest / 2 : e.rest)), 0);
  const extraMin = day.compact ? 5 + 5 + 6 : 10 + (knee ? 10 : 0) + 12 + (day.longMobility ? 18 : 12);
  const estMinutes = Math.round(workSec / 60 + extraMin);

  return {
    dayKey,
    date,
    name: day.name,
    short: day.short,
    title: day.title,
    info,
    warmup,
    knee,
    exercises,
    core,
    mobility,
    longMobility: !!day.longMobility,
    plannedSets,
    estMinutes,
  };
}

// Koraci vođenog treninga: popisi, serije (superset izmjenično), sažetak.
export function buildSteps(plan) {
  const steps = [{ type: 'checklist', block: 'warmup', title: 'Zagrijavanje', items: plan.warmup }];
  if (plan.knee) steps.push({ type: 'checklist', block: 'knee', title: 'Blok koljena', items: plan.knee });

  const exs = plan.exercises;
  let i = 0;
  while (i < exs.length) {
    const g = exs[i].group;
    let j = i + 1;
    if (g) while (j < exs.length && exs[j].group === g) j++;
    const members = [];
    for (let k = i; k < j; k++) members.push(k);
    const maxSets = Math.max(...members.map((k) => exs[k].sets));
    for (let s = 0; s < maxSets; s++) {
      const inRound = members.filter((k) => s < exs[k].sets);
      inRound.forEach((k, idx) => {
        const last = idx === inRound.length - 1;
        steps.push({ type: 'set', exIndex: k, setIndex: s, restAfter: last ? exs[k].rest : 0, superset: members.length > 1 });
      });
    }
    i = j;
  }

  steps.push({ type: 'checklist', block: 'core', title: `Core · ${plan.core.rounds} kruga`, items: plan.core.items });
  steps.push({
    type: 'checklist',
    block: 'mobility',
    title: plan.longMobility ? 'Mobilnost (Blok K 1,5× duže)' : 'Mobilnost',
    items: plan.mobility,
  });
  steps.push({ type: 'summary' });
  return steps;
}
