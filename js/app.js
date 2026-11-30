import { createMemoryStore } from './store/memory.js';
import { todayISO } from './logic/dates.js';
import { icon, toast } from './ui/dom.js';
import { renderPin } from './ui/pin.js';
import { renderToday } from './ui/today.js';
import { renderCalendar } from './ui/calendar.js';
import { renderStats } from './ui/stats.js';
import { renderWorkout } from './ui/workout.js';
import { renderManual } from './ui/manual.js';

const params = new URLSearchParams(location.search);
const demo = params.has('demo');
const fixedToday = params.get('today'); // za testiranje: ?today=2026-12-01

const app = document.getElementById('app');
const tabbar = document.getElementById('tabbar');

const ctx = {
  store: null,
  today: () => fixedToday || todayISO(),
  now: () => (fixedToday ? new Date(`${fixedToday}T${new Date().toTimeString().slice(0, 8)}`) : new Date()),
  go: (hash) => { if (location.hash === hash) route(); else location.hash = hash; },
  toast,
};

const TABS = [
  { hash: '#/danas', label: 'Danas', icon: 'today' },
  { hash: '#/kalendar', label: 'Kalendar', icon: 'calendar' },
  { hash: '#/statistika', label: 'Statistika', icon: 'chart' },
];

function renderTabbar(active) {
  tabbar.innerHTML = `<div class="tabs">${TABS.map((t) => `<a href="${t.hash}" class="${t.hash === active ? 'active' : ''}">${icon(t.icon)}<span>${t.label}</span></a>`).join('')}</div>`;
}

let cleanup = null;
let routeSeq = 0;

async function route() {
  const seq = ++routeSeq;
  cleanup?.();
  cleanup = null;
  const [, name = 'danas', param] = (location.hash || '#/danas').split('/');
  const full = name === 'trening' || name === 'upis';
  document.body.classList.toggle('no-nav', full);
  renderTabbar(`#/${name}`);
  window.scrollTo(0, 0);
  const views = { danas: renderToday, kalendar: renderCalendar, statistika: renderStats, trening: renderWorkout, upis: renderManual };
  const view = views[name] ?? renderToday;
  try {
    const c = await view(app, ctx, param ? decodeURIComponent(param) : null);
    if (seq === routeSeq) cleanup = c ?? null;
    else c?.();
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="card" style="margin-top:24px"><b>Nešto nije u redu.</b><p class="muted small" style="margin-top:6px">${String(err.message || err)}</p><button class="btn btn-block" style="margin-top:14px" onclick="location.reload()">Učitaj ponovno</button></div>`;
  }
}

async function start() {
  ctx.store = demo ? createMemoryStore() : await (await import('./store/supabase.js')).createSupabaseStore();
  if (await ctx.store.needsPin()) {
    document.body.classList.add('no-nav');
    renderPin(app, ctx, () => {
      window.addEventListener('hashchange', route);
      route();
    });
    return;
  }
  window.addEventListener('hashchange', route);
  route();
}

start().catch((err) => {
  console.error(err);
  app.innerHTML = `<div class="card" style="margin-top:24px"><b>Aplikacija se ne može spojiti.</b><p class="muted small" style="margin-top:6px">Provjeri internet i pokušaj ponovno.</p><button class="btn btn-block" style="margin-top:14px" onclick="location.reload()">Pokušaj ponovno</button></div>`;
});
