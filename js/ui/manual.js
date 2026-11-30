import { DAYS, PROGRAM } from '../data/plan.js';
import { buildWorkout, scheduledDayKey, DAY_KEYS } from '../logic/program.js';
import { formatLong, weekdayIndex } from '../logic/dates.js';
import { esc, icon, parseNum, fmtKg } from './dom.js';

// Naknadni upis treninga za prošli dan (bez vođenja i vremena).
export async function renderManual(root, ctx, date) {
  const today = ctx.today();
  if (!date || date > today || date < PROGRAM.start) {
    ctx.go('#/kalendar');
    return null;
  }
  let dayKey = scheduledDayKey(date) ?? DAY_KEYS[Math.min(weekdayIndex(date), 5)];

  async function draw() {
    const plan = buildWorkout(dayKey, date);
    const prev = await ctx.store.lastSetsFor([...new Set(plan.exercises.map((e) => e.id))], null).catch(() => new Map());

    const blocks = plan.exercises.map((ex, ei) => {
      const prevSets = prev.get(ex.id) ?? [];
      const showKg = ex.load !== 'none';
      const valLabel = ex.kind === 'time' ? 'sek.' : 'pon.';
      const rows = Array.from({ length: ex.sets }, (_, si) => {
        const p = prevSets.find((s) => s.set_index === si) ?? prevSets[prevSets.length - 1];
        const kg = p?.weight_kg ?? null;
        const val = ex.kind === 'time' ? p?.seconds ?? ex.sec : p?.reps ?? (ex.kind === 'max' ? '' : ex.repsMax);
        return `
          <span class="idx">${si + 1}</span>
          ${showKg ? `<input type="text" inputmode="decimal" data-kg="${ei}-${si}" value="${esc(fmtKg(kg))}" placeholder="kg" aria-label="Kilaža, serija ${si + 1}">` : '<span class="faint small" style="text-align:center">–</span>'}
          <input type="text" inputmode="numeric" data-val="${ei}-${si}" value="${esc(val ?? '')}" placeholder="${valLabel}" aria-label="${ex.kind === 'time' ? 'Sekunde' : 'Ponavljanja'}, serija ${si + 1}">
          <button class="skip-toggle" data-skip="${ei}-${si}" aria-pressed="false" aria-label="Preskočeno, serija ${si + 1}">Presk.</button>`;
      }).join('');
      return `
        <div class="manual-ex">
          <b>${esc(ex.name)}</b>
          <p class="muted small">Cilj: ${esc(ex.targetText)}</p>
          <div class="set-grid">
            <span class="h">#</span><span class="h">${ex.load === 'bw' ? '+kg' : 'kg'}</span><span class="h">${valLabel}</span><span class="h"></span>
            ${rows}
          </div>
        </div>`;
    }).join('');

    root.innerHTML = `
      <div class="wk-top">
        <button class="icon-btn" id="close" aria-label="Natrag">${icon('left')}</button>
        <div class="title"><b>Upis treninga</b><span class="muted small">${esc(formatLong(date))}</span></div>
      </div>
      <div class="section">
        <label class="muted small" for="day">Trening</label>
        <select id="day" style="margin-top:6px">${DAY_KEYS.map((k) => `<option value="${k}" ${k === dayKey ? 'selected' : ''}>${esc(DAYS[k].short)} · ${esc(DAYS[k].title)}</option>`).join('')}</select>
      </div>
      <p class="muted small" style="margin-top:12px">Popunjeno je onim što si napravio prošli put. Ispravi brojke i označi preskočene serije.</p>
      <div class="section" style="margin-top:14px">${blocks}</div>
      <div class="actions section"><button class="btn btn-primary btn-lg btn-block" id="save">Spremi trening</button></div>
    `;

    root.querySelector('#close').addEventListener('click', () => history.length > 1 ? history.back() : ctx.go('#/kalendar'));
    root.querySelector('#day').addEventListener('change', (e) => { dayKey = e.target.value; draw(); });
    root.querySelectorAll('[data-skip]').forEach((b) => b.addEventListener('click', () => {
      const on = !b.classList.contains('on');
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    }));

    root.querySelector('#save').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const rows = [];
      for (const [ei, ex] of plan.exercises.entries()) {
        for (let si = 0; si < ex.sets; si++) {
          const k = `${ei}-${si}`;
          const skipped = root.querySelector(`[data-skip="${k}"]`).classList.contains('on');
          const val = parseNum(root.querySelector(`[data-val="${k}"]`).value);
          const kgEl = root.querySelector(`[data-kg="${k}"]`);
          const kg = kgEl ? parseNum(kgEl.value) : null;
          if (!skipped && val == null) {
            ctx.toast(`Upiši ${ex.kind === 'time' ? 'sekunde' : 'ponavljanja'}: ${ex.name}, serija ${si + 1} (ili je označi kao preskočenu).`, { error: true });
            root.querySelector(`[data-val="${k}"]`).focus();
            return;
          }
          rows.push({
            exercise_id: ex.id,
            exercise_order: ei,
            set_index: si,
            target_min: ex.repsMin,
            target_max: ex.repsMax,
            target_sec: ex.sec,
            weight_kg: skipped ? null : kg,
            reps: skipped || ex.kind === 'time' ? null : Math.round(val),
            seconds: skipped || ex.kind !== 'time' ? null : Math.round(val),
            skipped,
          });
        }
      }
      btn.disabled = true;
      btn.textContent = 'Spremam…';
      try {
        const done = rows.filter((r) => !r.skipped).length;
        const w = await ctx.store.createWorkout({
          date,
          day_key: dayKey,
          phase: plan.info.phase,
          week: plan.info.week,
          manual: true,
          status: 'in_progress',
          planned_sets: plan.plannedSets,
          done_sets: 0,
        });
        for (const r of rows) await ctx.store.saveSet(w.id, r);
        await ctx.store.updateWorkout(w.id, { status: 'finished', done_sets: done, current_step: 0 });
        ctx.toast('Trening upisan');
        ctx.go('#/kalendar');
      } catch (err) {
        console.error(err);
        ctx.toast('Spremanje nije uspjelo. Pokušaj ponovno.', { error: true });
        btn.disabled = false;
        btn.textContent = 'Spremi trening';
      }
    });
  }

  await draw();
  return null;
}
