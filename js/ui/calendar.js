import { DAYS, PROGRAM } from '../data/plan.js';
import { EXERCISES } from '../data/exercises.js';
import { buildWorkout, scheduledDayKey } from '../logic/program.js';
import { aggregateByDate, dayStatus, completion } from '../logic/stats.js';
import { monthGrid, MONTHS, formatLong, formatDuration, parseISO } from '../logic/dates.js';
import { esc, icon, openSheet, fmtKg, pct } from './dom.js';

const STATUS_LABEL = { done: 'Odrađeno', partial: 'Djelomično', missed: 'Propušteno', rest: 'Odmor', today: 'Danas', future: 'Planirano', none: '' };

let viewMonth = null; // { y, m } pamti se dok je aplikacija otvorena

function setLine(s) {
  if (s.skipped) return '<span class="pill pill-red">preskočeno</span>';
  if (s.seconds != null) return `<span class="pill">${s.seconds} s</span>`;
  return `<span class="pill">${s.weight_kg != null ? `${fmtKg(s.weight_kg)} × ` : ''}${s.reps ?? '–'}</span>`;
}

export function showDay(ctx, date, { agg, sets }) {
  const today = ctx.today();
  const st = dayStatus(date, agg, today);
  const a = agg.get(date);
  let body = '';

  if (a && a.workouts.length) {
    body = a.workouts.map((w) => {
      const mine = sets.filter((s) => s.workout_id === w.id).sort((x, y) => (x.exercise_order ?? 0) - (y.exercise_order ?? 0) || x.set_index - y.set_index);
      const byEx = new Map();
      for (const s of mine) {
        if (!byEx.has(s.exercise_id)) byEx.set(s.exercise_id, []);
        byEx.get(s.exercise_id).push(s);
      }
      const rows = [...byEx.entries()].map(([exId, list]) => `
        <div class="list-row" style="align-items:flex-start">
          <span class="grow">${esc(EXERCISES[exId]?.name ?? exId)}</span>
          <span style="display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:55%">${list.map(setLine).join('')}</span>
        </div>`).join('');
      const pctW = w.planned_sets ? w.done_sets / w.planned_sets : 0;
      return `
        <div class="card" style="margin-top:12px">
          <div class="row between"><b>${esc(DAYS[w.day_key]?.short ?? w.day_key)}</b><span class="pill ${pctW >= 0.75 ? 'pill-green' : 'pill-yellow'}">${pct(pctW)}</span></div>
          <p class="muted small" style="margin-top:2px">${w.manual ? 'Naknadni upis' : formatDuration(w.duration_sec)} · ${w.done_sets}/${w.planned_sets} serija${w.status === 'in_progress' ? ' · u tijeku' : ''}</p>
          <div style="margin-top:6px">${rows || '<p class="empty">Nema upisanih serija.</p>'}</div>
        </div>`;
    }).join('');
    if (date <= today) body += `<button class="btn btn-outline btn-block" id="addManual" style="margin-top:12px">Upiši još jedan trening</button>`;
  } else if (date > today) {
    const k = scheduledDayKey(date);
    if (k) {
      const plan = buildWorkout(k, date);
      body = `
        <div class="card" style="margin-top:12px">
          <b>${esc(plan.title)}</b>
          <p class="muted small" style="margin-top:2px">${plan.exercises.length} vježbi · ${plan.plannedSets} serija · ~${plan.estMinutes} min</p>
          <div style="margin-top:6px">${plan.exercises.map((e) => `<div class="list-row"><span class="grow">${esc(e.name)}</span><span class="pill">${e.sets} × ${esc(e.targetText.replace(' ponavljanja', ''))}</span></div>`).join('')}</div>
        </div>`;
    } else body = '<p class="empty" style="margin-top:12px">Dan za odmor.</p>';
  } else {
    body = `<p class="empty" style="margin-top:12px">${date < PROGRAM.appStart ? 'Prije početka plana.' : 'Nema upisanog treninga.'}</p>`;
    if (date >= PROGRAM.start) body += `<button class="btn btn-primary btn-block" id="addManual" style="margin-top:12px">Upiši trening</button>`;
  }

  const { el, close } = openSheet(`
    <div class="row between">
      <div><h3>${esc(formatLong(date))}</h3><p class="muted small">${esc(STATUS_LABEL[st] ?? '')}${a && a.planned ? ` · ${pct(completion(a))} serija` : ''}</p></div>
      <button class="icon-btn" data-close aria-label="Zatvori">${icon('x')}</button>
    </div>
    ${body}
  `);
  el.querySelector('#addManual')?.addEventListener('click', () => { close(); ctx.go(`#/upis/${date}`); });
}

export async function renderCalendar(root, ctx) {
  const today = ctx.today();
  if (!viewMonth) {
    const d = parseISO(today);
    viewMonth = { y: d.getFullYear(), m: d.getMonth() };
  }

  async function draw() {
    const weeks = monthGrid(viewMonth.y, viewMonth.m);
    const from = weeks[0][0];
    const to = weeks.at(-1)[6];
    const [workouts, sets] = await Promise.all([ctx.store.listWorkouts(from, to), ctx.store.listSets(from, to)]);
    const agg = aggregateByDate(workouts);

    const cells = weeks.flat().map((d) => {
      const other = parseISO(d).getMonth() !== viewMonth.m;
      const st = dayStatus(d, agg, today);
      const k = scheduledDayKey(d);
      const a = agg.get(d);
      let lbl = '';
      if (a && a.done > 0) lbl = a.workouts.filter((w) => w.done_sets > 0).map((w) => DAYS[w.day_key]?.mini ?? '').join('+');
      else if (k && (st === 'future' || st === 'today' || st === 'missed')) lbl = DAYS[k].mini;
      else if (st === 'rest') lbl = 'Odmor';
      const cls = ['cal-day', other ? 'other' : '', st === 'today' ? 'st-today' : ['done', 'partial', 'missed', 'rest'].includes(st) ? `st-${st}` : ''].join(' ');
      return `<button class="${cls}" data-d="${d}" aria-label="${esc(formatLong(d))}"><span class="n">${parseISO(d).getDate()}</span><span class="lbl">${esc(lbl)}</span></button>`;
    }).join('');

    root.innerHTML = `
      <p class="eyebrow">Kalendar</p>
      <div class="cal-head">
        <button class="icon-btn" id="prev" aria-label="Prethodni mjesec">${icon('left')}</button>
        <h2>${MONTHS[viewMonth.m]} ${viewMonth.y}</h2>
        <button class="icon-btn" id="next" aria-label="Sljedeći mjesec">${icon('right')}</button>
      </div>
      <div class="cal-grid">
        ${['P', 'U', 'S', 'Č', 'P', 'S', 'N'].map((w) => `<div class="cal-wd">${w}</div>`).join('')}
        ${cells}
      </div>
      <div class="legend">
        <span><i style="background:var(--green)"></i>Odrađeno (75 %+)</span>
        <span><i style="background:var(--yellow)"></i>Djelomično</span>
        <span><i style="background:var(--red)"></i>Propušteno</span>
        <span><i style="background:var(--rest)"></i>Odmor</span>
      </div>
      <button class="btn btn-outline btn-block section" id="todayBtn">Danas</button>
    `;
    root.querySelector('#prev').addEventListener('click', () => { shift(-1); });
    root.querySelector('#next').addEventListener('click', () => { shift(1); });
    root.querySelector('#todayBtn').addEventListener('click', () => {
      const d = parseISO(today);
      viewMonth = { y: d.getFullYear(), m: d.getMonth() };
      draw();
    });
    root.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => showDay(ctx, b.dataset.d, { agg, sets })));
  }

  function shift(n) {
    let m = viewMonth.m + n;
    let y = viewMonth.y;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    viewMonth = { y, m };
    draw();
  }

  await draw();
  return null;
}
