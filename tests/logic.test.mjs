import { test } from 'node:test';
import assert from 'node:assert/strict';
import { programInfo, scheduledDayKey, buildWorkout, buildSteps, DAY_KEYS } from '../js/logic/program.js';
import { aggregateByDate, dayStatus, streak, heatLevel, excessReport, progressFor, volumeByMuscle, monthRange } from '../js/logic/stats.js';
import { monthGrid, weekdayIndex, addDays } from '../js/logic/dates.js';

test('faze i tjedni po datumu', () => {
  assert.equal(programInfo('2026-11-29'), null);
  assert.deepEqual(programInfo('2026-12-01').week, 1);
  assert.equal(programInfo('2026-12-01').label, 'Faza 1 · tjedan 1');
  assert.equal(programInfo('2026-12-14').progWeek, 3);
  assert.equal(programInfo('2026-12-27').progWeek, 4);
  assert.equal(programInfo('2026-12-28').progWeek, 'light');
  assert.equal(programInfo('2027-01-04').phase, 'faza2');
  assert.equal(programInfo('2027-01-15'), null);
});

test('raspored dana', () => {
  assert.equal(scheduledDayKey('2026-12-01'), 'uto');
  assert.equal(scheduledDayKey('2026-12-06'), null); // nedjelja
  assert.equal(scheduledDayKey('2026-12-07'), 'pon');
  assert.equal(weekdayIndex('2026-12-07'), 0);
});

test('svi dani se mogu izgraditi za svaki tjedan', () => {
  for (const d of ['2026-12-01', '2026-12-08', '2026-12-15', '2026-12-22', '2026-12-29', '2027-01-05']) {
    for (const k of DAY_KEYS) {
      const w = buildWorkout(k, d);
      assert.ok(w.exercises.length > 0, `${k} ${d}`);
      assert.ok(w.plannedSets > 0);
      const steps = buildSteps(w);
      assert.equal(steps.filter((s) => s.type === 'set').length, w.plannedSets);
      assert.equal(steps.at(-1).type, 'summary');
    }
  }
});

test('napredovanje zgibova i nordijskih', () => {
  const pull = (d) => buildWorkout('sri', d).exercises.find((e) => e.id === 'pullup');
  assert.equal(pull('2026-12-02').sets, 5);
  assert.equal(pull('2026-12-02').repsMax, 4);
  assert.equal(pull('2026-12-09').repsMax, 5);
  assert.equal(pull('2026-12-16').sets, 6);
  assert.equal(pull('2026-12-23').kind, 'max');
  const nordic = (d) => buildWorkout('uto', d).exercises.find((e) => e.id === 'nordic');
  assert.equal(nordic('2026-12-01').repsMax, 4);
  assert.equal(nordic('2026-12-15').repsMax, 6);
  assert.equal(nordic('2026-12-29'), undefined); // lakši tjedan bez nordijskih
  const vol = buildWorkout('pet', '2026-12-04').exercises[0];
  assert.equal(vol.total, 25);
  assert.equal(vol.sets, 7);
  const box = (d) => buildWorkout('uto', d).exercises.find((e) => e.id === 'box_jump');
  assert.equal(box('2026-12-08').repsMax, 5);
  assert.equal(box('2026-12-15').sets, 5);
  assert.equal(box('2026-12-29').sets, 2);
});

test('blok koljena samo utorkom i četvrtkom, core krugovi', () => {
  assert.ok(buildWorkout('uto', '2026-12-01').knee);
  assert.equal(buildWorkout('pon', '2026-12-07').knee, null);
  assert.equal(buildWorkout('pon', '2026-12-07').core.rounds, 3);
  assert.equal(buildWorkout('pon', '2026-12-14').core.rounds, 4);
});

test('superset se izmjenjuje po serijama', () => {
  const w = buildWorkout('pon', '2026-12-07');
  const steps = buildSteps(w).filter((s) => s.type === 'set');
  const a = w.exercises.findIndex((e) => e.id === 'lateral_raise');
  const seq = steps.filter((s) => s.superset).map((s) => [s.exIndex - a, s.setIndex, s.restAfter]);
  assert.deepEqual(seq.slice(0, 4), [[0, 0, 0], [1, 0, 60], [0, 1, 0], [1, 1, 60]]);
});

test('stanje dana u kalendaru', () => {
  const agg = aggregateByDate([
    { date: '2026-12-01', planned_sets: 40, done_sets: 35, duration_sec: 6000, status: 'finished' },
    { date: '2026-12-02', planned_sets: 40, done_sets: 10, duration_sec: 1800, status: 'finished' },
  ]);
  const today = '2026-12-05';
  assert.equal(dayStatus('2026-11-30', agg, today), 'none');
  assert.equal(dayStatus('2026-12-01', agg, today), 'done');
  assert.equal(dayStatus('2026-12-02', agg, today), 'partial');
  assert.equal(dayStatus('2026-12-03', agg, today), 'missed');
  assert.equal(dayStatus('2026-12-05', agg, today), 'today');
  assert.equal(dayStatus('2026-12-06', agg, today), 'rest');
  assert.equal(dayStatus('2026-12-07', agg, today), 'future');
  assert.equal(heatLevel(agg.get('2026-12-01')), 4);
  assert.equal(heatLevel(agg.get('2026-12-02')), 1);
});

test('niz uzastopnih treninga preskače nedjelju', () => {
  const ws = ['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-07'].map((date) => ({ date, planned_sets: 10, done_sets: 10 }));
  const agg = aggregateByDate(ws);
  assert.equal(streak(agg, '2026-12-07'), 4);
  assert.equal(streak(agg, '2026-12-08'), 4); // danas još nije odrađen
  assert.equal(streak(agg, '2026-12-09'), 0);
});

test('višak, napredak i volumen', () => {
  const sets = [];
  for (let i = 0; i < 4; i++) {
    sets.push({ date: addDays('2026-12-01', i * 7), exercise_id: 'hip_thrust', set_index: 0, reps: 6, target_min: 8, target_max: 10, weight_kg: 60 + i * 5, skipped: false });
    sets.push({ date: addDays('2026-12-01', i * 7), exercise_id: 'leg_curl', set_index: 0, skipped: true });
  }
  const r = excessReport(sets, '2026-12-25');
  assert.equal(r.skipped[0].id, 'leg_curl');
  assert.equal(r.below[0].id, 'hip_thrust');
  const p = progressFor('hip_thrust', sets);
  assert.equal(p.length, 4);
  assert.equal(p.at(-1).weight, 75);
  const v = volumeByMuscle(sets, '2026-12-01', '2026-12-31');
  assert.equal(v.gluteusi, 4);
  assert.equal(v.loza, undefined);
});

test('mreža mjeseca i raspon mjeseca', () => {
  const g = monthGrid(2026, 11);
  assert.equal(g[0][0], '2026-11-30');
  assert.ok(g.flat().includes('2026-12-31'));
  assert.deepEqual(monthRange('2026-12-15'), { from: '2026-12-01', to: '2026-12-31' });
});

test('Full body: kratki trening s više ponavljanja, može se odabrati', () => {
  assert.ok(DAY_KEYS.includes('full'));
  assert.equal(scheduledDayKey('2026-12-12'), 'sub'); // full nije u rasporedu
  const w = buildWorkout('full', '2026-12-12');
  assert.equal(w.plannedSets, 26);
  assert.ok(w.exercises.every((e) => e.repsMin >= 12));
  assert.equal(w.core.rounds, 2);
  assert.equal(w.knee, null);
  assert.ok(w.estMinutes >= 40 && w.estMinutes <= 65, `${w.estMinutes} min`);
  assert.equal(buildWorkout('full', '2026-12-29').plannedSets, 16); // lakši tjedan
});
