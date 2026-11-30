import { DAYS } from '../data/plan.js';
import { buildWorkout, programInfo, scheduledDayKey, DAY_KEYS } from '../logic/program.js';
import { aggregateByDate, dayStatus, completion, summary, weekRange, streak } from '../logic/stats.js';
import { addDays, formatLong, formatDuration, startOfWeek, WEEKDAYS_SHORT } from '../logic/dates.js';
import { esc, openSheet, pct } from './dom.js';

export async function startWorkout(ctx, dayKey) {
  const date = ctx.today();
  const plan = buildWorkout(dayKey, date);
  const w = await ctx.store.createWorkout({
    date,
    day_key: dayKey,
    phase: plan.info.phase,
    week: plan.info.week,
    started_at: ctx.now().toISOString(),
    planned_sets: plan.plannedSets,
    done_sets: 0,
    current_step: 0,
    status: 'in_progress',
  });
  ctx.go(`#/trening/${w.id}`);
}

export function chooseDay(ctx, { title = 'Odaberi trening', selected = null, onPick }) {
  const { el, close } = openSheet(`
    <h3>${esc(title)}</h3>
    <div style="margin-top:14px">
      ${DAY_KEYS.map((k) => `
        <button class="choice ${k === selected ? 'sel' : ''}" data-k="${k}">
          <span><b>${esc(DAYS[k].short)}</b><br><span class="muted small">${esc(DAYS[k].title)}</span></span>
          <span class="pill">${esc(DAYS[k].name)}</span>
        </button>`).join('')}
    </div>
    <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Odustani</button>
  `);
  el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { close(); onPick(b.dataset.k); }));
}

export async function renderToday(root, ctx) {
  const today = ctx.today();
  const info = programInfo(today);
  const weekStart = startOfWeek(today);
  const [inProgress, weekWorkouts, recent] = await Promise.all([
    ctx.store.findInProgress(),
    ctx.store.listWorkouts(weekStart, addDays(weekStart, 6)),
    ctx.store.listWorkouts(addDays(today, -60), today),
  ]);
  const agg = aggregateByDate(weekWorkouts);
  const todayAgg = agg.get(today);
  const dayKey = scheduledDayKey(today);

  let hero = '';
  if (inProgress) {
    const d = DAYS[inProgress.day_key];
    hero = `
      <div class="card card-hero">
        <div class="kicker">Trening u tijeku</div>
        <h2>${esc(d?.short ?? inProgress.day_key)}</h2>
        <div class="meta">${inProgress.done_sets} od ${inProgress.planned_sets} serija · ${inProgress.date === today ? 'danas' : esc(formatLong(inProgress.date))}</div>
        <button class="btn btn-primary btn-lg btn-block" id="resume" style="margin-top:16px">Nastavi trening</button>
        <button class="link btn-block" id="discard" style="color:var(--muted)">Odbaci ovaj trening</button>
      </div>`;
  } else if (todayAgg && todayAgg.done > 0) {
    const ws = todayAgg.workouts.filter((w) => w.done_sets > 0);
    const names = ws.map((w) => DAYS[w.day_key]?.short ?? w.day_key).join(' + ');
    hero = `
      <div class="card card-hero">
        <div class="kicker" style="color:var(--green)">Odrađeno</div>
        <h2>${esc(names)}</h2>
        <div class="meta">${formatDuration(todayAgg.duration || null)} · ${todayAgg.done} od ${todayAgg.planned} serija (${pct(completion(todayAgg))})</div>
        <button class="btn btn-outline btn-block" id="another" style="margin-top:16px">Odradi još jedan trening</button>
      </div>`;
  } else if (dayKey) {
    const plan = buildWorkout(dayKey, today);
    hero = `
      <div class="card card-hero">
        <div class="kicker">${esc(DAYS[dayKey].short)}</div>
        <h2>${esc(plan.title)}</h2>
        <div class="meta">${plan.exercises.length} vježbi · ${plan.plannedSets} serija · ~${plan.estMinutes} min</div>
        <button class="btn btn-primary btn-lg btn-block" id="start" style="margin-top:16px">Odradi trening</button>
        <button class="link btn-block" id="change">Promijeni trening</button>
      </div>`;
  } else if (info) {
    hero = `
      <div class="card card-hero">
        <div class="kicker" style="color:var(--muted)">Odmor</div>
        <h2>Nedjelja je za odmor</h2>
        <div class="meta">Napravi samo kratku rutinu mobilnosti ako želiš.</div>
        <button class="btn btn-outline btn-block" id="another" style="margin-top:16px">Ipak odradi trening</button>
      </div>`;
  } else {
    hero = `
      <div class="card card-hero">
        <div class="kicker" style="color:var(--muted)">Nema plana</div>
        <h2>Plan je završio 14.1.2027.</h2>
        <div class="meta">Javi Claudeu da složi novi raspored.</div>
        <button class="btn btn-outline btn-block" id="another" style="margin-top:16px">Odradi trening po starom planu</button>
      </div>`;
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekStrip = days.map((d, i) => {
    const st = dayStatus(d, agg, today);
    const k = scheduledDayKey(d);
    const cls = st === 'today' ? 'st-today' : st === 'future' || st === 'none' ? '' : `st-${st}`;
    const lbl = st === 'done' ? '✓' : k ? DAYS[k].mini : '–';
    return `<div class="d">${WEEKDAYS_SHORT[i]}<div class="b ${cls}">${esc(lbl)}</div></div>`;
  }).join('');

  const wr = weekRange(today);
  const s = summary(agg, wr.from, wr.to);
  const st = streak(aggregateByDate(recent), today);

  root.innerHTML = `
    <p class="eyebrow">${esc(info?.label ?? 'Izvan plana')}</p>
    <h1 class="page-title">${esc(formatLong(today))}</h1>
    ${hero}
    <div class="section">
      <div class="section-title">Ovaj tjedan <small>${s.workouts} treninga · ${formatDuration(s.duration)}</small></div>
      <div class="week">${weekStrip}</div>
    </div>
    <div class="section metrics">
      <div class="metric"><div class="v">${st}</div><div class="l">Niz treninga</div></div>
      <div class="metric"><div class="v">${s.planned ? pct(s.pct) : '–'}</div><div class="l">Serija ovaj tjedan</div></div>
    </div>
  `;

  root.querySelector('#resume')?.addEventListener('click', () => ctx.go(`#/trening/${inProgress.id}`));
  root.querySelector('#discard')?.addEventListener('click', async () => {
    if (!confirm('Odbaciti ovaj trening? Upisane serije će se obrisati.')) return;
    try {
      await ctx.store.deleteWorkout(inProgress.id);
      ctx.toast('Trening odbačen');
      renderToday(root, ctx);
    } catch (err) {
      ctx.toast(`Brisanje nije uspjelo: ${err.message}`, { error: true });
    }
  });
  root.querySelector('#start')?.addEventListener('click', async (e) => {
    e.currentTarget.disabled = true;
    await startWorkout(ctx, dayKey).catch((err) => { ctx.toast(`Trening se ne može pokrenuti: ${err.message}`, { error: true }); e.currentTarget.disabled = false; });
  });
  const pick = () => chooseDay(ctx, { selected: dayKey, onPick: (k) => startWorkout(ctx, k).catch((err) => ctx.toast(err.message, { error: true })) });
  root.querySelector('#change')?.addEventListener('click', pick);
  root.querySelector('#another')?.addEventListener('click', pick);
}
