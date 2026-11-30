import { DAYS } from '../data/plan.js';
import { buildWorkout, buildSteps } from '../logic/program.js';
import { formatClock } from '../logic/dates.js';
import { mountFigure } from '../anim/figure.js';
import { esc, icon, showExerciseInfo, parseNum, fmtKg, pct } from './dom.js';

function restText(sec) {
  if (sec < 120) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}

function setText(s) {
  if (!s) return '';
  if (s.seconds != null) return `${s.seconds} s`;
  const kg = s.weight_kg != null ? `${fmtKg(s.weight_kg)} kg × ` : '';
  return `${kg}${s.reps ?? '–'}`;
}

export async function renderWorkout(root, ctx, id) {
  const data = await ctx.store.getWorkout(id);
  if (!data) {
    root.innerHTML = `<div class="card" style="margin-top:24px"><b>Trening nije pronađen.</b><a class="btn btn-block" href="#/danas" style="margin-top:14px">Natrag</a></div>`;
    return null;
  }
  const { workout } = data;
  if (workout.status === 'finished') {
    ctx.go('#/danas');
    return null;
  }

  const plan = buildWorkout(workout.day_key, workout.date);
  const steps = buildSteps(plan);
  const setLogs = new Map(data.sets.map((s) => [`${s.exercise_id}|${s.set_index}`, s]));
  const checks = new Map(data.checklist.map((c) => [`${c.block}|${c.item_id}`, c.done]));
  const prev = await ctx.store.lastSetsFor([...new Set(plan.exercises.map((e) => e.id))], workout.id).catch(() => new Map());
  const started = workout.started_at ? new Date(workout.started_at) : ctx.now();
  const dayName = DAYS[workout.day_key]?.short ?? workout.day_key;

  let idx = Math.min(Math.max(workout.current_step || 0, 0), steps.length - 1);
  let stopFig = null;
  let timerInt = 0;
  let busy = false;

  const elapsed = () => Math.max(0, Math.round((ctx.now() - started) / 1000));
  const doneCount = () => [...setLogs.values()].filter((s) => !s.skipped).length;
  const keyOf = (step) => `${plan.exercises[step.exIndex].id}|${step.setIndex}`;

  // Sljedeći korak, preskačući serije koje su već označene kao preskočene.
  function nextIndex(from) {
    let j = from;
    while (j < steps.length - 1 && steps[j].type === 'set' && setLogs.get(keyOf(steps[j]))?.skipped) j++;
    return Math.min(j, steps.length - 1);
  }

  async function goTo(newIdx) {
    idx = newIdx;
    render();
    try {
      await ctx.store.updateWorkout(workout.id, { current_step: idx, done_sets: doneCount() });
    } catch {
      ctx.toast('Napredak nije spremljen. Provjeri internet.', { error: true });
    }
  }

  async function saveSet(step, rec) {
    const ex = plan.exercises[step.exIndex];
    const row = {
      exercise_id: ex.id,
      exercise_order: step.exIndex,
      set_index: step.setIndex,
      target_min: ex.repsMin,
      target_max: ex.repsMax,
      target_sec: ex.sec,
      weight_kg: null,
      reps: null,
      seconds: null,
      skipped: false,
      ...rec,
    };
    const saved = await ctx.store.saveSet(workout.id, row);
    setLogs.set(keyOf(step), saved);
  }

  async function guarded(fn) {
    if (busy) return;
    busy = true;
    root.querySelectorAll('.actions .btn').forEach((b) => { b.disabled = true; });
    try {
      await fn();
    } catch (err) {
      if (!err.quiet) {
        console.error(err);
        ctx.toast('Spremanje nije uspjelo. Pokušaj ponovno.', { error: true });
      }
      root.querySelectorAll('.actions .btn').forEach((b) => { b.disabled = false; });
    } finally {
      busy = false;
    }
  }

  function header() {
    const progress = Math.round((idx / (steps.length - 1)) * 100);
    return `
      <div class="wk-top">
        <button class="icon-btn" id="back" aria-label="Natrag" ${idx === 0 ? 'disabled style="opacity:.35"' : ''}>${icon('left')}</button>
        <div class="title"><b>${esc(dayName)}</b><span class="muted small">Korak ${idx + 1} od ${steps.length}</span></div>
        <span class="clock" id="clock">${formatClock(elapsed())}</span>
        <button class="icon-btn" id="close" aria-label="Zatvori">${icon('x')}</button>
      </div>
      <div class="progress"><div style="width:${progress}%"></div></div>`;
  }

  function restNote() {
    const p = steps[idx - 1];
    if (!p || p.type !== 'set' || steps[idx].type !== 'set') return '';
    if (p.restAfter > 0) return `<div class="rest-note">${icon('clock')}<span>Pauza ${restText(p.restAfter)}</span></div>`;
    if (p.superset) return `<div class="rest-note">${icon('right')}<span>Odmah sljedeća vježba (superset)</span></div>`;
    return '';
  }

  function renderChecklist(step) {
    const rows = step.items.map((it) => {
      const on = checks.get(`${step.block}|${it.id}`) === true;
      return `
        <div class="check-row ${on ? 'on' : ''}" data-id="${it.id}" role="checkbox" aria-checked="${on}" tabindex="0">
          <div class="box">${icon('check')}</div>
          <div class="txt"><b>${esc(it.name)}</b><span>${esc(it.dose)}</span></div>
          <button class="info" data-info="${it.id}" aria-label="Kako se radi">${icon('info')}</button>
        </div>`;
    }).join('');
    return `
      <h2 class="ex-name">${esc(step.title)}</h2>
      <p class="muted small" style="margin-top:4px">Odkvači što si napravio. Gumb (i) pokazuje animaciju.</p>
      <div class="check-list">${rows}</div>
      <button class="link" id="all">Označi sve</button>
      <div class="actions"><button class="btn btn-primary btn-lg btn-block" id="next">Dalje</button></div>`;
  }

  function bindChecklist(step) {
    const toggle = (row, force) => {
      const on = force ?? !row.classList.contains('on');
      row.classList.toggle('on', on);
      row.setAttribute('aria-checked', String(on));
      checks.set(`${step.block}|${row.dataset.id}`, on);
      ctx.store.saveChecklist(workout.id, step.block, row.dataset.id, on).catch(() => ctx.toast('Oznaka nije spremljena.', { error: true }));
    };
    root.querySelectorAll('.check-row').forEach((row) => {
      row.addEventListener('click', (e) => { if (!e.target.closest('.info')) toggle(row); });
      row.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(row); } });
    });
    root.querySelectorAll('[data-info]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const it = step.items.find((x) => x.id === b.dataset.info);
      showExerciseInfo(it);
    }));
    root.querySelector('#all').addEventListener('click', () => root.querySelectorAll('.check-row').forEach((r) => toggle(r, true)));
    root.querySelector('#next').addEventListener('click', () => goTo(nextIndex(idx + 1)));
  }

  function renderSet(step) {
    const ex = plan.exercises[step.exIndex];
    const logged = setLogs.get(keyOf(step));
    const prevSets = prev.get(ex.id) ?? [];
    const p = prevSets.find((s) => s.set_index === step.setIndex) ?? prevSets[prevSets.length - 1];
    const useLogged = logged && !logged.skipped;
    const showKg = ex.load !== 'none';
    const kg0 = useLogged ? logged.weight_kg : p?.weight_kg ?? null;
    const reps0 = useLogged ? logged.reps : p?.reps ?? (ex.kind === 'max' ? '' : ex.repsMax);
    const sec0 = useLogged ? logged.seconds : p?.seconds ?? ex.sec;
    const kgLabel = ex.load === 'bw' ? 'Dodatni teret (kg)' : 'Kilaža (kg)';

    const fields = [];
    if (showKg) fields.push(`<div class="field"><label for="kg">${kgLabel}</label><div class="ctl"><button class="step-btn" data-step="kg" data-d="-2.5" aria-label="Manje">−</button><input id="kg" inputmode="decimal" value="${esc(fmtKg(kg0))}" placeholder="–"><button class="step-btn" data-step="kg" data-d="2.5" aria-label="Više">+</button></div></div>`);
    if (ex.kind === 'time') fields.push(`<div class="field"><label for="sec">Održano (s)</label><div class="ctl"><button class="step-btn" data-step="sec" data-d="-5" aria-label="Manje">−</button><input id="sec" inputmode="numeric" value="${esc(sec0 ?? '')}"><button class="step-btn" data-step="sec" data-d="5" aria-label="Više">+</button></div></div>`);
    else fields.push(`<div class="field"><label for="reps">Ponavljanja</label><div class="ctl"><button class="step-btn" data-step="reps" data-d="-1" aria-label="Manje">−</button><input id="reps" inputmode="numeric" value="${esc(reps0 ?? '')}" placeholder="–"><button class="step-btn" data-step="reps" data-d="1" aria-label="Više">+</button></div></div>`);

    const timer = ex.kind === 'time'
      ? `<div class="timer" id="timer"><div class="t num">${formatClock(ex.sec)}</div><button class="btn btn-primary" id="tbtn" style="margin-top:8px;min-width:140px">${icon('play')} Start</button></div>`
      : '';

    return `
      ${restNote()}
      <div class="figure-box"><div class="fig"></div></div>
      <h2 class="ex-name">${esc(ex.name)}</h2>
      <div class="ex-sub">
        <span class="pill pill-accent">Serija ${step.setIndex + 1}/${ex.sets}</span>
        <span class="pill">Cilj: ${esc(ex.targetText)}</span>
        ${p ? `<span class="pill">Prošli put: ${esc(setText(p))}</span>` : ''}
        ${step.superset ? '<span class="pill pill-yellow">Superset</span>' : ''}
      </div>
      ${ex.note ? `<p class="ex-note">${esc(ex.note)}</p>` : ''}
      ${timer}
      <div class="inputs ${fields.length === 1 ? 'one' : ''}">${fields.join('')}</div>
      <div class="actions">
        <button class="btn btn-primary btn-lg btn-block" id="done">Gotovo</button>
        <div class="row">
          <button class="btn btn-outline" id="skipSet">Preskoči seriju</button>
          <button class="btn btn-outline" id="skipEx">Preskoči vježbu</button>
        </div>
      </div>`;
  }

  function bindSet(step) {
    const ex = plan.exercises[step.exIndex];
    stopFig = mountFigure(root.querySelector('.fig'), ex.anim);

    root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const input = root.querySelector(`#${b.dataset.step}`);
      const d = Number(b.dataset.d);
      const cur = parseNum(input.value) ?? 0;
      const v = Math.max(0, Math.round((cur + d) * 100) / 100);
      input.value = b.dataset.step === 'kg' ? fmtKg(v) : String(v);
    }));

    const tbtn = root.querySelector('#tbtn');
    if (tbtn) {
      const box = root.querySelector('#timer');
      const t = box.querySelector('.t');
      let running = false;
      let t0 = 0;
      let buzzed = false;
      tbtn.addEventListener('click', () => {
        if (!running) {
          running = true;
          buzzed = false;
          t0 = Date.now();
          box.classList.add('running');
          tbtn.innerHTML = `${icon('pause')} Stop`;
          timerInt = setInterval(() => {
            const el = (Date.now() - t0) / 1000;
            const remain = ex.sec - el;
            t.textContent = remain > 0 ? formatClock(Math.ceil(remain)) : `+${formatClock(-remain)}`;
            if (remain <= 0 && !buzzed) {
              buzzed = true;
              box.classList.add('over');
              navigator.vibrate?.([200, 100, 200]);
            }
          }, 200);
        } else {
          running = false;
          clearInterval(timerInt);
          box.classList.remove('running');
          tbtn.innerHTML = `${icon('play')} Start`;
          root.querySelector('#sec').value = String(Math.round((Date.now() - t0) / 1000));
        }
      });
    }

    root.querySelector('#done').addEventListener('click', () => guarded(async () => {
      const weight = ex.load !== 'none' ? parseNum(root.querySelector('#kg').value) : null;
      let reps = null;
      let seconds = null;
      if (ex.kind === 'time') {
        seconds = parseNum(root.querySelector('#sec').value);
        if (seconds == null || seconds < 0) { ctx.toast('Upiši koliko sekundi si održao.', { error: true }); throw Object.assign(new Error('val'), { quiet: true }); }
      } else {
        reps = parseNum(root.querySelector('#reps').value);
        if (reps == null || reps < 0) { ctx.toast('Upiši broj ponavljanja.', { error: true }); throw Object.assign(new Error('val'), { quiet: true }); }
      }
      await saveSet(step, { weight_kg: weight, reps: reps != null ? Math.round(reps) : null, seconds: seconds != null ? Math.round(seconds) : null });
      await goTo(nextIndex(idx + 1));
    }));

    root.querySelector('#skipSet').addEventListener('click', () => guarded(async () => {
      await saveSet(step, { skipped: true });
      await goTo(nextIndex(idx + 1));
    }));

    root.querySelector('#skipEx').addEventListener('click', () => guarded(async () => {
      const rest = steps.map((s, j) => [s, j]).filter(([s, j]) => j >= idx && s.type === 'set' && s.exIndex === step.exIndex);
      for (const [s] of rest) await saveSet(s, { skipped: true });
      await goTo(nextIndex(idx + 1));
    }));
  }

  function renderSummary() {
    const skipped = new Map();
    for (const s of setLogs.values()) if (s.skipped) skipped.set(s.exercise_id, (skipped.get(s.exercise_id) ?? 0) + 1);
    const done = doneCount();
    const skippedRows = [...skipped.entries()].map(([exId, n]) => {
      const ex = plan.exercises.find((e) => e.id === exId);
      return `<div class="list-row"><span>${esc(ex?.name ?? exId)}</span><span class="pill pill-red">${n} ${n === 1 ? 'serija' : n < 5 ? 'serije' : 'serija'}</span></div>`;
    }).join('');
    return `
      <h2 class="ex-name">Kraj treninga</h2>
      <div class="summary-big"><div class="v" id="dur">${formatClock(elapsed())}</div><div class="muted">trajanje</div></div>
      <div class="metrics section">
        <div class="metric"><div class="v">${done}/${plan.plannedSets}</div><div class="l">Odrađene serije</div></div>
        <div class="metric"><div class="v">${pct(plan.plannedSets ? done / plan.plannedSets : 0)}</div><div class="l">Od plana</div></div>
      </div>
      ${skippedRows ? `<div class="section"><div class="section-title">Preskočeno</div><div class="card" style="padding:4px 14px">${skippedRows}</div></div>` : ''}
      <div class="actions section"><button class="btn btn-primary btn-lg btn-block" id="finish">Završi trening</button></div>`;
  }

  function bindSummary() {
    root.querySelector('#finish').addEventListener('click', () => guarded(async () => {
      await ctx.store.updateWorkout(workout.id, {
        status: 'finished',
        finished_at: ctx.now().toISOString(),
        duration_sec: elapsed(),
        done_sets: doneCount(),
        planned_sets: plan.plannedSets,
        current_step: idx,
      });
      ctx.toast('Trening spremljen');
      ctx.go('#/danas');
    }));
  }

  function render() {
    stopFig?.();
    stopFig = null;
    clearInterval(timerInt);
    const step = steps[idx];
    const body = step.type === 'checklist' ? renderChecklist(step) : step.type === 'set' ? renderSet(step) : renderSummary();
    root.innerHTML = header() + body;
    root.querySelector('#close').addEventListener('click', () => ctx.go('#/danas'));
    root.querySelector('#back').addEventListener('click', () => { if (idx > 0) goTo(idx - 1); });
    if (step.type === 'checklist') bindChecklist(step);
    else if (step.type === 'set') bindSet(step);
    else bindSummary();
    window.scrollTo(0, 0);
  }

  render();
  const clockInt = setInterval(() => {
    const c = root.querySelector('#clock');
    if (c) c.textContent = formatClock(elapsed());
    const d = root.querySelector('#dur');
    if (d) d.textContent = formatClock(elapsed());
  }, 1000);

  return () => {
    clearInterval(clockInt);
    clearInterval(timerInt);
    stopFig?.();
  };
}
