// SVG figurica: poze (kutovi zglobova) → točke → crtež, s animacijom između ključnih poza.
// Kutovi udova su apsolutni: 0 = ravno dolje, 90 = naprijed (desno), 180 = gore, -90 = natrag (lijevo).
// tor = nagib trupa od uspravnog (pozitivno = naprijed).
import { PATTERNS } from './patterns.js';

export const VIEW = { w: 240, h: 200, ground: 180, cx: 120, box: '0 -28 240 228' };
const L = { torso: 50, neck: 7, head: 11, ua: 29, fa: 27, th: 45, sh: 43, ft: 13, shW: 13, hipW: 8 };
const COLORS = { near: '#8C97FF', torso: '#B4BBFF', far: '#434B7C', prop: '#2A3152', propLine: '#5D679E', cable: '#5C6494', ground: '#262B42', ball: '#34D399' };

const rad = (d) => (d * Math.PI) / 180;
const seg = (p, a, len) => ({ x: p.x + len * Math.sin(rad(a)), y: p.y + len * Math.cos(rad(a)) });

function fkSide(p) {
  const hip = { x: 0, y: 0 };
  const tor = p.tor ?? 0;
  const sh = { x: Math.sin(rad(tor)) * L.torso, y: -Math.cos(rad(tor)) * L.torso };
  const hd = tor + (p.head ?? 0);
  const head = { x: sh.x + Math.sin(rad(hd)) * (L.neck + L.head), y: sh.y - Math.cos(rad(hd)) * (L.neck + L.head) };
  const arm = (a) => { const e = seg(sh, a[0], L.ua); return [e, seg(e, a[1], L.fa)]; };
  const leg = (l) => { const k = seg(hip, l[0], L.th); const an = seg(k, l[1], L.sh); return [k, an, seg(an, l[2] ?? l[1] + 90, L.ft)]; };
  const [ne, nh] = arm(p.n ?? [5, 5]);
  const [fe, fh] = arm(p.f ?? [-5, -5]);
  const [nk, na, nt] = leg(p.nl ?? [0, 0]);
  const [fk, fa, ft] = leg(p.fl ?? [0, 0]);
  return { hip, sh, head, ne, nh, fe, fh, nk, na, nt, fk, fa, ft, nsh: sh, fsh: sh, nhip: hip, fhip: hip };
}

// Prednji pogled: desna strana figure (desno na ekranu) je "near", lijeva "far".
function fkFront(p) {
  const tilt = p.tilt ?? 0;
  const ux = Math.sin(rad(tilt));
  const uy = -Math.cos(rad(tilt));
  const px = -uy; // okomito na trup
  const py = ux;
  const hip = { x: 0, y: 0 };
  const sh = { x: ux * L.torso, y: uy * L.torso };
  const head = { x: sh.x + ux * (L.neck + L.head), y: sh.y + uy * (L.neck + L.head) };
  const rsh = { x: sh.x + px * L.shW, y: sh.y + py * L.shW };
  const lsh = { x: sh.x - px * L.shW, y: sh.y - py * L.shW };
  const rhip = { x: px * L.hipW, y: py * L.hipW };
  const lhip = { x: -px * L.hipW, y: -py * L.hipW };
  const limb = (o, a, l1, l2, s) => { const m = seg(o, s * a[0] + tilt, l1); return [m, seg(m, s * a[1] + tilt, l2)]; };
  const [ne, nh] = limb(rsh, p.ra ?? [8, 8], L.ua, L.fa, 1);
  const [fe, fh] = limb(lsh, p.la ?? [8, 8], L.ua, L.fa, -1);
  const [nk, na] = limb(rhip, p.rl ?? [4, 4], L.th, L.sh, 1);
  const [fk, fa] = limb(lhip, p.ll ?? [4, 4], L.th, L.sh, -1);
  const nt = { x: na.x + 9, y: na.y + 1 };
  const ft = { x: fa.x - 9, y: fa.y + 1 };
  return { hip, sh, head, ne, nh, fe, fh, nk, na, nt, fk, fa, ft, nsh: rsh, fsh: lsh, nhip: rhip, fhip: lhip, front: true };
}

function transform(pts, fn) {
  const out = {};
  for (const [k, v] of Object.entries(pts)) out[k] = v && typeof v === 'object' && 'x' in v ? fn(v) : v;
  return out;
}

export function solve(pose) {
  let pts = pose.view === 'front' ? fkFront(pose) : fkSide(pose);
  if (pose.rot) {
    const c = Math.cos(rad(pose.rot));
    const s = Math.sin(rad(pose.rot));
    pts = transform(pts, (p) => ({ x: p.x * c - p.y * s, y: p.x * s + p.y * c }));
  }
  let dx;
  let dy;
  if (pose.apt) {
    const ref = pts[pose.apt];
    dx = pose.ax - ref.x;
    dy = pose.ay - ref.y;
  } else {
    const ys = Object.values(pts).filter((v) => v && typeof v === 'object' && 'y' in v).map((v) => v.y);
    dx = VIEW.cx - pts.hip.x;
    dy = (pose.floor ?? VIEW.ground) - Math.max(...ys);
  }
  dx += pose.dx ?? 0;
  dy += (pose.dy ?? 0) - (pose.lift ?? 0);
  return transform(pts, (p) => ({ x: p.x + dx, y: p.y + dy }));
}

function lerp(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i] ?? v, t));
  return t < 0.5 ? a : b;
}

export function blend(a, b, t) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(k in a)) out[k] = b[k];
    else if (!(k in b)) out[k] = a[k];
    else out[k] = lerp(a[k], b[k], t);
  }
  return out;
}

const f1 = (n) => Math.round(n * 10) / 10;
const line = (pts, color, w) => `<polyline points="${pts.map((p) => `${f1(p.x)},${f1(p.y)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function propSvg(pr, P, front) {
  const c = COLORS;
  switch (pr.t) {
    case 'bench':
      return `<rect x="${pr.x}" y="${pr.y}" width="${pr.w}" height="7" rx="3" fill="${c.prop}"/>` +
        (pr.legs === false ? '' : `<rect x="${pr.x + 6}" y="${pr.y + 7}" width="5" height="${VIEW.ground - pr.y - 7}" fill="${c.prop}"/><rect x="${pr.x + pr.w - 11}" y="${pr.y + 7}" width="5" height="${VIEW.ground - pr.y - 7}" fill="${c.prop}"/>`);
    case 'box':
      return `<rect x="${pr.x}" y="${VIEW.ground - pr.h}" width="${pr.w}" height="${pr.h}" rx="4" fill="${c.prop}"/>`;
    case 'wall':
      return `<rect x="${pr.x}" y="20" width="8" height="${VIEW.ground - 20}" fill="${c.prop}"/>`;
    case 'pole':
      return `<rect x="${pr.x}" y="30" width="6" height="${VIEW.ground - 30}" rx="2" fill="${c.prop}"/>`;
    case 'bar':
      return `<line x1="${pr.x1}" y1="${pr.y}" x2="${pr.x2}" y2="${pr.y}" stroke="${c.propLine}" stroke-width="5" stroke-linecap="round"/>`;
    case 'line':
      return `<line x1="${pr.x1}" y1="${pr.y1}" x2="${pr.x2}" y2="${pr.y2}" stroke="${c.prop}" stroke-width="${pr.w ?? 8}" stroke-linecap="round"/>`;
    case 'cable': {
      const to = P[pr.to ?? 'nh'];
      return `<line x1="${pr.x}" y1="${pr.y}" x2="${f1(to.x)}" y2="${f1(to.y)}" stroke="${c.cable}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    }
    case 'band': {
      const a = P[pr.from ?? 'nh'];
      const b = P[pr.to ?? 'fh'];
      return `<line x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke="#F87171" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    default:
      return '';
  }
}

function frontPropSvg(pr, P) {
  const c = COLORS;
  const at = (k) => P[k];
  switch (pr.t) {
    case 'db': {
      const keys = pr.only ? [pr.only] : ['nh', 'fh'];
      return keys.map((k) => { const h = at(k); return `<rect x="${f1(h.x - 9)}" y="${f1(h.y - 4)}" width="18" height="8" rx="3" fill="${c.propLine}"/>`; }).join('');
    }
    case 'plate': {
      const h = at(pr.at ?? 'nh');
      return `<circle cx="${f1(h.x)}" cy="${f1(h.y)}" r="${pr.r ?? 13}" fill="none" stroke="${c.propLine}" stroke-width="5"/>`;
    }
    case 'ball': {
      const h = at(pr.at ?? 'nh');
      return `<circle cx="${f1(h.x + (pr.ox ?? 0))}" cy="${f1(h.y + (pr.oy ?? -6))}" r="10" fill="${c.ball}" opacity="0.9"/>`;
    }
    default:
      return '';
  }
}

export function renderPose(pose, props = []) {
  const P = solve(pose);
  const c = COLORS;
  const back = props.filter((p) => !['db', 'plate', 'ball'].includes(p.t)).map((p) => propSvg(p, P)).join('');
  const front = props.filter((p) => ['db', 'plate', 'ball'].includes(p.t)).map((p) => frontPropSvg(p, P)).join('');
  const body =
    line([P.fhip, P.fk, P.fa, P.ft], c.far, 7) +
    line([P.fsh, P.fe, P.fh], c.far, 6.5) +
    line([P.hip, P.sh], c.torso, 10) +
    (P.front ? line([P.fhip, P.nhip], c.torso, 9) + line([P.fsh, P.nsh], c.torso, 8) : '') +
    `<circle cx="${f1(P.head.x)}" cy="${f1(P.head.y)}" r="${L.head}" fill="${c.torso}"/>` +
    line([P.nhip, P.nk, P.na, P.nt], c.near, 7) +
    line([P.nsh, P.ne, P.nh], c.near, 6.5);
  return `<line x1="8" y1="${VIEW.ground + 1}" x2="${VIEW.w - 8}" y2="${VIEW.ground + 1}" stroke="${c.ground}" stroke-width="2" stroke-linecap="round"/>${back}${body}${front}`;
}

const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

export function getPattern(key) {
  return PATTERNS[key] ?? PATTERNS.stand;
}

// Stanje animacije u trenutku t (ms) → poza.
export function poseAt(pattern, t) {
  const fr = pattern.frames;
  if (fr.length === 1) return fr[0];
  const order = pattern.mode === 'pingpong' ? [...fr.keys(), ...[...fr.keys()].slice(1, -1).reverse()] : [...fr.keys()];
  const segs = order.length;
  const dur = pattern.dur ?? 900;
  const hold = pattern.hold ?? 250;
  const per = dur + hold;
  const total = per * segs;
  const tt = ((t % total) + total) % total;
  const i = Math.floor(tt / per);
  const local = tt - i * per;
  const a = fr[order[i]];
  const nextIdx = order[(i + 1) % segs];
  if (pattern.reset && nextIdx === 0 && i === segs - 1) return a;
  const b = fr[nextIdx];
  const k = local < hold ? 0 : ease((local - hold) / dur);
  return blend(a, b, k);
}

export function mountFigure(el, key, { static: isStatic = false } = {}) {
  const pattern = getPattern(key);
  el.innerHTML = `<svg viewBox="${VIEW.box}" class="figure" role="img" aria-label="Animacija vježbe"></svg>`;
  const svg = el.firstChild;
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  let start = 0;
  const draw = (t) => { svg.innerHTML = renderPose(poseAt(pattern, t), pattern.props); };
  if (isStatic || reduce) {
    draw(0);
    return () => {};
  }
  const tick = (now) => {
    if (!start) start = now;
    if (!svg.isConnected) return;
    draw(now - start);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
