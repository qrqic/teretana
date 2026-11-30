import { DAYS } from '../data/plan.js';
import { EXERCISES, MUSCLES } from '../data/exercises.js';
import { aggregateByDate, heatmapWeeks, heatLevel, summary, streak, volumeByMuscle, progressFor, excessReport, weekRange, monthRange } from '../logic/stats.js';
import { addDays, formatDuration, formatShort, MONTHS } from '../logic/dates.js';
import { esc, icon, pct, fmtKg } from './dom.js';

let period = 'week';
let chosenEx = null;

const PLAN_EXERCISES = [...new Set(Object.values(DAYS).flatMap((d) => d.exercises.map((e) => e.id)))];

function chartSvg(points, unit) {
  const W = 340;
  const H = 170;
  const pl = 34;
  const pr = 12;
  const pt = 16;
  const pb = 26;
  const vals = points.map((p) => p.v);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15;
  min = Math.max(0, min - pad);
  max += pad;
  const x = (i) => (points.length === 1 ? pl + (W - pl - pr) / 2 : pl + (i * (W - pl - pr)) / (points.length - 1));
  const y = (v) => pt + (1 - (v - min) / (max - min)) * (H - pt - pb);
  const ticks = [min, (min + max) / 2, max];
  const grid = ticks.map((t) => `<line x1="${pl}" x2="${W - pr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" stroke="#262B42" stroke-width="1"/><text x="${pl - 6}" y="${(y(t) + 4).toFixed(1)}" fill="#8A8FA8" font-size="10" text-anchor="end">${Math.round(t)}</text>`).join('');
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const dots = points.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.5" fill="#6C7BFF"/>`).join('');
  const step = Math.max(1, Math.ceil(points.length / 5));
  const labels = points.map((p, i) => (i % step === 0 || i === points.length - 1 ? `<text x="${x(i).toFixed(1)}" y="${H - 8}" fill="#8A8FA8" font-size="10" text-anchor="middle">${formatShort(p.date)}</text>` : '')).join('');
  const last = points.at(-1);
  const lastLbl = `<text x="${Math.min(x(points.length - 1), W - pr - 2).toFixed(1)}" y="${(y(last.v) - 9).toFixed(1)}" fill="#EEF0FA" font-size="11" font-weight="600" text-anchor="end">${esc(last.label)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Napredak u ${unit}">${grid}<path d="${path}" fill="none" stroke="#6C7BFF" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labels}${lastLbl}</svg>`;
}

export async function renderStats(root, ctx) {
  const today = ctx.today();
  const from = addDays(today, -365);
  const [workouts, sets] = await Promise.all([ctx.store.listWorkouts(from, addDays(today, 60)), ctx.store.listSets(from, today)]);
  const agg = aggregateByDate(workouts);

  function draw() {
    const range = period === 'week' ? weekRange(today) : monthRange(today);
    const s = summary(agg, range.from, range.to);
    const vol = volumeByMuscle(sets, range.from, range.to);
    const maxVol = Math.max(1, ...Object.values(vol));
    const volRows = Object.keys(MUSCLES).filter((m) => vol[m]).sort((a, b) => vol[b] - vol[a])
      .map((m) => `<div class="bar-row"><span>${esc(MUSCLES[m])}</span><div class="track"><div class="fill" style="width:${(vol[m] / maxVol) * 100}%"></div></div><span class="val">${vol[m]}</span></div>`).join('');

    const weeks = heatmapWeeks(today, 20);
    const heat = weeks.flat().map((d) => `<div class="${d > today ? 'future' : `h${heatLevel(agg.get(d))}`}" title="${d}"></div>`).join('');

    const withData = PLAN_EXERCISES.filter((id) => sets.some((x) => x.exercise_id === id && !x.skipped));
    if (!chosenEx || !PLAN_EXERCISES.includes(chosenEx)) chosenEx = withData[0] ?? 'pullup';
    const meta = EXERCISES[chosenEx];
    const prog = progressFor(chosenEx, sets);
    const mode = meta.kind === 'time' ? 'sec' : meta.load === 'kg' ? 'kg' : 'reps';
    const points = prog.map((p) => {
      if (mode === 'sec') return { date: p.date, v: p.seconds ?? 0, label: `${p.seconds} s` };
      if (mode === 'kg') return { date: p.date, v: p.weight ?? 0, label: `${fmtKg(p.weight ?? 0)} kg × ${p.reps ?? '–'}` };
      return { date: p.date, v: p.reps ?? 0, label: `${p.reps} pon.${p.weight ? ` +${fmtKg(p.weight)} kg` : ''}` };
    });
    const unit = mode === 'sec' ? 'sekundama' : mode === 'kg' ? 'kilogramima' : 'ponavljanjima';
    const options = [...withData, ...PLAN_EXERCISES.filter((id) => !withData.includes(id))]
      .map((id) => `<option value="${id}" ${id === chosenEx ? 'selected' : ''}>${esc(EXERCISES[id].name)}${withData.includes(id) ? '' : ' (bez podataka)'}</option>`).join('');

    const ex = excessReport(sets, today, 30);
    const list = (items, render, empty) => (items.length ? items.slice(0, 6).map(render).join('') : `<p class="empty">${empty}</p>`);

    root.innerHTML = `
      <p class="eyebrow">Statistika</p>
      <h1 class="page-title">Napredak</h1>

      <div class="section">
        <div class="section-title">Aktivnost <small>zadnjih 20 tjedana</small></div>
        <div class="card"><div class="heat">${heat}</div>
          <div class="heat-legend">kraće<span style="background:var(--heat-1)"></span><span style="background:var(--heat-2)"></span><span style="background:var(--heat-3)"></span><span style="background:var(--heat-4)"></span>duže</div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">
          <span>Sažetak</span>
          <div class="seg" role="tablist"><button data-p="week" class="${period === 'week' ? 'on' : ''}">Tjedan</button><button data-p="month" class="${period === 'month' ? 'on' : ''}">${esc(MONTHS[Number(today.slice(5, 7)) - 1])}</button></div>
        </div>
        <div class="metrics">
          <div class="metric"><div class="v">${s.workouts}</div><div class="l">Treninga</div></div>
          <div class="metric"><div class="v">${s.duration ? formatDuration(s.duration) : '–'}</div><div class="l">Ukupno vrijeme</div></div>
          <div class="metric"><div class="v">${s.planned ? pct(s.pct) : '–'}</div><div class="l">Odrađenih serija</div></div>
          <div class="metric"><div class="v">${streak(agg, today)}</div><div class="l">Niz treninga</div></div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Volumen <small>serije po glavnoj mišićnoj skupini</small></div>
        <div class="card bars">${volRows || '<p class="empty">Još nema odrađenih serija u ovom razdoblju.</p>'}</div>
      </div>

      <div class="section">
        <div class="section-title">Napredak po vježbi</div>
        <select id="exSel" aria-label="Vježba">${options}</select>
        <div class="card chart" style="margin-top:10px">${points.length ? chartSvg(points, unit) : '<p class="empty">Za ovu vježbu još nema podataka.</p>'}</div>
      </div>

      <div class="section">
        <div class="section-title">Višak <small>zadnjih 30 dana</small></div>
        <div class="card">
          <b class="small">Najčešće preskačeš</b>
          ${list(ex.skipped, (e) => `<div class="list-row"><span class="grow">${esc(e.name)}</span><span class="pill pill-red">${e.skipped}/${e.total} serija</span></div>`, 'Ništa ne preskačeš.')}
        </div>
        <div class="card">
          <b class="small">Ispod cilja</b> <span class="muted small">(manje ponavljanja od plana)</span>
          ${list(ex.below, (e) => `<div class="list-row"><span class="grow">${esc(e.name)}</span><span class="pill pill-yellow">${e.below}/${e.logged} serija</span></div>`, 'Nema vježbi ispod cilja.')}
        </div>
        <div class="card">
          <b class="small">Iznad cilja</b> <span class="muted small">(vrijeme za veću težinu)</span>
          ${list(ex.above, (e) => `<div class="list-row"><span class="grow">${esc(e.name)}</span><span class="pill pill-green">${e.above}/${e.logged} serija</span></div>`, 'Nema vježbi iznad cilja.')}
        </div>
      </div>

      <div class="section">
        <button class="btn btn-outline btn-block" id="export">${icon('download')} Izvezi sve podatke</button>
        <p class="muted small" style="margin-top:8px;text-align:center">JSON datoteka koju možeš poslati Claudeu za analizu.</p>
      </div>
    `;

    root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { period = b.dataset.p; draw(); }));
    root.querySelector('#exSel').addEventListener('change', (e) => { chosenEx = e.target.value; draw(); });
    root.querySelector('#export').addEventListener('click', async () => {
      try {
        const all = await ctx.store.exportAll();
        const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), ...all }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `teretana-${today}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } catch (err) {
        ctx.toast(`Izvoz nije uspio: ${err.message}`, { error: true });
      }
    });
  }

  draw();
  return null;
}
