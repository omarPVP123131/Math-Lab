// Pentagrama en SVG (Teoría musical): claves de sol, fa y do en cualquier línea, armadura, compás, notas con
// plica, corchetes, puntillos y líneas adicionales, acordes, silencios, alteraciones (según la armadura y las
// alteraciones previas del compás), barras de compás y textos bajo las notas. Sin fuentes musicales: todo
// se dibuja con trazos, así funciona sin conexión y en cualquier navegador.
import type { AudioSpec, Clef, Dur, StaffCol, StaffSpec } from '../../domain/types';
import { CLEF_BOTTOM, CLEF_LINE, keyPositions } from '../../domain/music/shared';
import { describeStaff } from '../../domain/music/describe';
import { P, keyAlt, type FullPitch } from '../../core/music/theory';
import { esc, notes as localize, rich } from '../adapters/katex';
import { h } from '../dom';
import { focusableWhenScrollable } from '../a11y';
import { AudioPlayer } from './audio-player';

const S = 10;            // separación entre líneas
const H = S / 2;         // media separación (una posición)
const dia = (p: FullPitch) => p.oct * 7 + p.step;

// ── Glifos ───────────────────────────────────────────────────────────────────

function clefGlyph(clef: Clef, x: number, yLine: (l: number) => number): string {
  const y = yLine(CLEF_LINE[clef].line);
  if (clef === 'treble' || clef === 'french') {
    return `<g class="clef" transform="translate(${x},${y})"><path d="M12.5,3.5 C6.5,4.5 4.8,-3.6 10.6,-5.4 C17.6,-7.2 21.4,0.8 16.8,6.4 C12.2,11.8 1.4,10.4 0.8,2 C0.2,-6.8 8.6,-11.2 13.2,-17.6 C17,-23 16.6,-32.4 12.6,-33.2 C8.6,-34 6.6,-26 7.6,-19.6 L12.8,17 C13.6,22.4 8.6,25.4 5.6,22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.4" cy="20.6" r="2.6" fill="currentColor"/></g>`;
  }
  if (clef === 'bass' || clef === 'baritone') {
    return `<g class="clef" transform="translate(${x},${y})"><circle cx="4.2" cy="0.4" r="3.4" fill="currentColor"/><path d="M2,-1.2 C2.8,-8.6 15.6,-10.4 17.6,-1.6 C19.4,7.2 10.6,17.6 0.6,23.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="23" cy="-4.4" r="1.6" fill="currentColor"/><circle cx="23" cy="4.4" r="1.6" fill="currentColor"/></g>`;
  }
  // Clave de do: dos barras y dos curvas que se juntan en la línea del Do (el glifo mide cuatro espacios,
  // centrado en esa línea, como en el grabado: en primera línea cuelga por debajo del pentagrama).
  const half = 2 * S;
  const lobe = (k: 1 | -1) => `M9,0 L12.6,${-4.6 * k} C14.2,${-3 * k} 16.6,${-2.2 * k} 19.2,${-3 * k} C23.6,${-4.6 * k} 25.2,${-9 * k} 24.8,${-12.6 * k} C24.3,${-17.6 * k} 20.8,${-20 * k} 17.2,${-20 * k} C14.6,${-20 * k} 12.8,${-18.8 * k} 12.6,${-16.6 * k}`;
  return `<g class="clef" transform="translate(${x},${y})"><rect x="0" y="${-half}" width="4.6" height="${2 * half}" fill="currentColor"/><rect x="6.4" y="${-half}" width="1.7" height="${2 * half}" fill="currentColor"/>`
    + `<path d="${lobe(1)} ${lobe(-1)}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="15.4" cy="-16" r="2.9" fill="currentColor"/><circle cx="15.4" cy="16" r="2.9" fill="currentColor"/></g>`;
}
function accGlyph(alt: number, x: number, y: number): string {
  const ln = (x1: number, y1: number, x2: number, y2: number, w: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${w}"/>`;
  if (alt === 1) return `<g class="acc">${ln(x - 2.2, y - 9, x - 2.2, y + 11, 1.2)}${ln(x + 2.2, y - 11, x + 2.2, y + 9, 1.2)}${ln(x - 5, y - 2.2, x + 5, y - 5.2, 2.6)}${ln(x - 5, y + 5.2, x + 5, y + 2.2, 2.6)}</g>`;
  if (alt === -1) return `<g class="acc">${ln(x - 3, y - 15, x - 3, y + 5, 1.3)}<path d="M${x - 3},${y + 5} C${x + 6},${y} ${x + 5},${y - 7} ${x - 3},${y - 1.5}" fill="none" stroke="currentColor" stroke-width="1.8"/></g>`;
  if (alt === 0) return `<g class="acc">${ln(x - 2.6, y - 12, x - 2.6, y + 5, 1.2)}${ln(x + 2.6, y - 5, x + 2.6, y + 12, 1.2)}${ln(x - 2.6, y - 2, x + 2.6, y - 4.4, 2.6)}${ln(x - 2.6, y + 4.4, x + 2.6, y + 2, 2.6)}</g>`;
  if (alt === 2) return `<g class="acc">${ln(x - 3.6, y - 3.6, x + 3.6, y + 3.6, 1.8)}${ln(x - 3.6, y + 3.6, x + 3.6, y - 3.6, 1.8)}<rect x="${x - 5}" y="${y - 5}" width="2.8" height="2.8" fill="currentColor"/><rect x="${x + 2.2}" y="${y - 5}" width="2.8" height="2.8" fill="currentColor"/><rect x="${x - 5}" y="${y + 2.2}" width="2.8" height="2.8" fill="currentColor"/><rect x="${x + 2.2}" y="${y + 2.2}" width="2.8" height="2.8" fill="currentColor"/></g>`;
  // Doble bemol: un solo signo con dos bemoles juntos.
  const flat = (fx: number) => `${ln(fx - 3, y - 15, fx - 3, y + 5, 1.3)}<path d="M${fx - 3},${y + 5} C${fx + 6},${y} ${fx + 5},${y - 7} ${fx - 3},${y - 1.5}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  return `<g class="acc">${flat(x - 3.5)}${flat(x + 3.5)}</g>`;
}
/** Elipse girada como trazo (para combinar con un hueco con evenodd). */
function ell(cx: number, cy: number, rx: number, ry: number, deg: number): string {
  const a = (deg * Math.PI) / 180, pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * 2 * Math.PI, x = rx * Math.cos(t), y = ry * Math.sin(t);
    pts.push(`${(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(2)},${(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}
function head(dur: Dur, cx: number, cy: number, cls: string): string {
  if (dur === 'w') return `<path class="${cls}" d="${ell(cx, cy, 7.2, 4.7, 0)}${ell(cx, cy, 3.6, 2.6, 55)}" fill-rule="evenodd" fill="currentColor"/>`;
  if (dur === 'h') return `<path class="${cls}" d="${ell(cx, cy, 6.3, 4.4, -22)}${ell(cx, cy, 4.6, 2.1, -32)}" fill-rule="evenodd" fill="currentColor"/>`;
  return `<path class="${cls}" d="${ell(cx, cy, 6.3, 4.4, -22)}" fill="currentColor"/>`;
}
const FLAGS: Partial<Record<Dur, number>> = { '8': 1, '16': 2, '32': 3 };
function restGlyph(dur: Dur, x: number, ymid: number): string {
  const s = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  switch (dur) {
    case 'w': return `<rect x="${x - 6}" y="${ymid - S}" width="12" height="5" fill="currentColor"/>`;
    case 'h': return `<rect x="${x - 6}" y="${ymid - 5}" width="12" height="5" fill="currentColor"/>`;
    case 'q': return `<path d="M${x - 2},${ymid - 15} L${x + 4},${ymid - 7} L${x - 1.5},${ymid - 1} L${x + 4.5},${ymid + 6} C${x - 1.5},${ymid + 3} ${x - 3.5},${ymid + 9} ${x + 0.5},${ymid + 12}" ${s} stroke-width="2.4"/>`;
    default: {
      const n = FLAGS[dur]!;
      let d = `<line x1="${x + 4}" y1="${ymid - 8}" x2="${x - 2}" y2="${ymid + 8 + (n - 1) * 8}" stroke="currentColor" stroke-width="1.5"/>`;
      for (let i = 0; i < n; i++) d += `<circle cx="${x - 3 - i * 1.6}" cy="${ymid - 6 + i * 8}" r="2.3" fill="currentColor"/><path d="M${x - 3 - i * 1.6},${ymid - 5 + i * 8} C${x - i * 1.6},${ymid - 3.5 + i * 8} ${x + 2 - i * 1.6},${ymid - 5 + i * 8} ${x + 4 - i * 1.6},${ymid - 8 + i * 8}" ${s} stroke-width="1.4"/>`;
      return d;
    }
  }
}

// ── Disposición ──────────────────────────────────────────────────────────────

export interface StaffLayout {
  svg: string;
  /** coordenada y de la posición `pos` del pentagrama `s` (0 = 1.ª línea) */
  y(pos: number, s?: number): number;
  /** posición más cercana a la coordenada y (en unidades del viewBox) en el pentagrama `s` */
  posAt(y: number, s?: number): number;
  width: number; height: number;
  /** x donde empieza la zona de notas */
  x0: number;
}
export interface StaffOptions { /** aumento sobre las unidades del dibujo (1.6 por omisión) */ scale?: number; /** columna extra con una nota fantasma (entrada con el ratón) */ ghost?: { pos: number; alt: number; s?: number; col?: number }; minWidth?: number; selected?: number; /** texto accesible (por omisión, la descripción del pentagrama); `null` = decorativo */ label?: string | null }

interface Placed { pos: number; alt: number; showAcc: number | null; p: FullPitch; mark?: boolean; s: number; d: Dur; tie?: boolean; tieIn?: boolean }

/** Una plica: notas que une (posiciones), dirección, punta (en posiciones) y x. */
interface StemPlan { s: number; ps: number[]; up: boolean; tip: number; x: number; flags: number; beamed: boolean }
const BEAM_TH = 4.5, BEAM_GAP = 7.5;
const TICKS: Record<Dur, number> = { w: 32, h: 16, q: 8, '8': 4, '16': 2, '32': 1 };
/** Lo que dura un tiempo del compás, en fusas: las corcheas se agrupan por tiempos (en 6/8, de tres en tres). */
function beatTicks(time: [number, number]): number {
  const [n, d] = time;
  if (d === 8) return n % 3 === 0 ? 12 : 8;
  if (d === 16) return n % 3 === 0 ? 6 : 4;
  return 32 / d;
}
/** Tiempo de m figuras en un grupo irregular de n (tresillo: 3 en el tiempo de 2…). */
const tupletOf = (n: number) => n === 2 ? 3 : n === 3 ? 2 : n === 5 || n === 6 || n === 7 ? 4 : n - 1;

/** Llave de sistema (piano / coro en dos pentagramas): figura rellena de ancho w y alto hh desde (x, yt). */
function braceGlyph(x: number, yt: number, w: number, hh: number): string {
  const X = (u: number) => +(x + u * w).toFixed(2), Y = (v: number) => +(yt + v * hh).toFixed(2);
  const d = `M${X(1)},${Y(0)} C${X(0.35)},${Y(0.03)} ${X(0.75)},${Y(0.44)} ${X(0)},${Y(0.5)} C${X(0.75)},${Y(0.56)} ${X(0.35)},${Y(0.97)} ${X(1)},${Y(1)} `
    + `C${X(0.6)},${Y(0.95)} ${X(1.05)},${Y(0.55)} ${X(0.25)},${Y(0.5)} C${X(1.05)},${Y(0.45)} ${X(0.6)},${Y(0.05)} ${X(1)},${Y(0)} Z`;
  return `<path class="brace" d="${d}" fill="currentColor"/>`;
}

/** Lado de la ligadura: contrario a la plica (las redondas, según su altura en el pentagrama). */
function tieUp(L: { stems: StemPlan[] }, p: Placed): boolean {
  const st = L.stems.find(q => q.s === p.s && q.ps.includes(p.pos));
  return st ? !st.up : p.pos >= 4;
}

export function layoutStaff(spec: StaffSpec, o: StaffOptions = {}): StaffLayout {
  const staves = spec.clefs.length;
  const key = spec.key ?? 0;
  const notesOf = (c: StaffCol) => (c.n ?? []).map(n => ({ ...n, fp: P(n.p) as FullPitch }));
  const posIn = (fp: FullPitch, s: number) => dia(fp) - CLEF_BOTTOM[spec.clefs[s]];

  // ── Disposición horizontal ──
  // Sistema de dos pentagramas: llave a la izquierda (deja 14 de margen).
  const BR = staves > 1 ? 14 : 0;
  let x = 8 + BR;
  const clefX = x + 2;
  x += 34;
  const keyW = Math.abs(key) * 9 + (key ? 6 : 0);
  const keyX = x;
  x += keyW;
  const timeX = x + 10;
  if (spec.time) x += 26;
  x += 6;
  const x0 = x;

  // Columnas: ancho según alteraciones y figuras.
  interface ColLayout { x: number; w: number; placed: Placed[]; col: StaffCol; off: Map<Placed, number>; accX: Map<Placed, number>; stems: StemPlan[] }
  const cols: ColLayout[] = [];
  const measureAlt = new Map<string, number>();
  // Notas ligadas que esperan su continuación (pentagrama y altura): la continuación no repite la alteración.
  let tied = new Set<string>();
  // Ligaduras que vienen del renglón anterior: solo para las primeras notas del renglón.
  let tieIn = new Set(spec.tieIn ?? []);
  const all = [...spec.cols];
  if (o.ghost && o.ghost.col === undefined) all.push({ n: [], dur: 'w' });
  all.forEach(c => {
    if (c.bar) { cols.push({ x, w: 14, placed: [], col: c, off: new Map(), accX: new Map(), stems: [] }); x += 14; measureAlt.clear(); return; }
    const placed: Placed[] = notesOf(c).map(n => {
      const s = n.s ?? 0;
      const pos = posIn(n.fp, s);
      const k = `${s}:${dia(n.fp)}`;
      const current = measureAlt.has(k) ? measureAlt.get(k)! : keyAlt(key, n.fp.step);
      const cont = tied.has(`${s}:${n.p}`);
      const showAcc = current === n.fp.alt || cont ? null : n.fp.alt;
      return { pos, alt: n.fp.alt, showAcc, p: n.fp, mark: n.mark, s, d: n.d ?? c.dur ?? 'w', ...(n.tie ? { tie: true } : {}), ...(tieIn.has(`${s}:${n.p}`) ? { tieIn: true } : {}) };
    });
    if (placed.length) tieIn = new Set();
    for (const pl of placed) measureAlt.set(`${pl.s}:${dia(pl.p)}`, pl.alt);
    tied = new Set(notesOf(c).filter(n => n.tie).map(n => `${n.s ?? 0}:${n.p}`));
    // Cabezas corridas y plicas, por pentagrama. En un sistema de varios pentagramas, dos notas en un mismo
    // pentagrama son dos voces (soprano y contralto, tenor y bajo): plica arriba la de arriba, abajo la de abajo.
    const off = new Map<Placed, number>();
    const plans: { s: number; ps: Placed[]; voices: boolean; up: boolean }[] = [];
    for (let s = 0; s < staves; s++) {
      const ps = placed.filter(p => p.s === s).sort((a, b) => a.pos - b.pos);
      if (!ps.length) continue;
      const voices = staves > 1 && ps.length === 2 && ps[0].d !== 'w';
      if (voices) {
        const [lo, hi] = ps;
        if (hi.pos - lo.pos <= 1) off.set(hi, hi.pos === lo.pos ? 13 : 12);
        plans.push({ s, ps, voices, up: true });
        continue;
      }
      const up = (ps[0].pos + ps[ps.length - 1].pos) / 2 < 4;
      // Segundas: la nota de la segunda se corre al lado contrario de la plica.
      const o2 = ps.map(() => 0);
      for (let k = 1; k < ps.length; k++) if (ps[k].pos - ps[k - 1].pos === 1 && o2[k - 1] === 0) o2[up ? k : k - 1] = up ? 12 : -12;
      // Unísono de dos voces: la segunda cabeza va al lado de la primera.
      for (let k = 1; k < ps.length; k++) if (ps[k].pos === ps[k - 1].pos && o2[k] === o2[k - 1]) o2[k] = o2[k - 1] + 13;
      ps.forEach((p, k) => { if (o2[k]) off.set(p, o2[k]); });
      plans.push({ s, ps, voices, up });
    }
    // Alteraciones de cada pentagrama, escalonadas hacia la izquierda según lo que mide cada signo.
    const accX = new Map<Placed, number>();
    let leftExt = 0, rightExt = 0;
    for (const pl of plans) {
      const offs = pl.ps.map(p => off.get(p) ?? 0);
      const minOff = Math.min(0, ...offs), maxOff = Math.max(0, ...offs);
      rightExt = Math.max(rightExt, maxOff);
      const lay = accLayout(pl.ps);
      for (const [p, dx] of lay.xOf) accX.set(p, dx + minOff);
      leftExt = Math.max(leftExt, -minOff + lay.width);
    }
    // La cabeza (centro en x + 14) necesita 14 a su izquierda; lo que pase de ahí se suma al ancho.
    const extraL = Math.max(0, leftExt - 6);
    const w = 30 + extraL + rightExt + (c.dots ? 6 * c.dots : 0) + (c.label ? Math.max(0, localize(c.label).length * 6.2 - 34) : 0);
    const L: ColLayout = { x: x + extraL, w, placed, col: c, off, accX, stems: [] };
    const cx = L.x + 14;
    for (const pl of plans) {
      const s = pl.s, ps = pl.ps, sd = ps[0].d;
      if (sd === 'w') continue;
      if (pl.voices) {
        const [lo, hi] = ps;
        L.stems.push({ s, ps: [hi.pos], up: true, tip: hi.pos + 7, x: cx + (off.get(hi) ?? 0) + 5.7, flags: FLAGS[sd] ?? 0, beamed: false });
        L.stems.push({ s, ps: [lo.pos], up: false, tip: lo.pos - 7, x: cx - 5.7, flags: FLAGS[sd] ?? 0, beamed: false });
        continue;
      }
      const up = pl.up;
      L.stems.push({ s, ps: ps.map(p => p.pos), up, tip: up ? Math.max(ps[ps.length - 1].pos + 7, 4) : Math.min(ps[0].pos - 7, 4), x: up ? cx + 5.7 : cx - 5.7, flags: FLAGS[sd] ?? 0, beamed: false });
    }
    cols.push(L);
    x += w;
  });
  // Si termina en barra, las líneas del pentagrama acaban justo en ella (como al final de un renglón).
  const lastCol = cols[cols.length - 1];
  const endBar = !o.ghost && lastCol?.col.bar;
  const width = Math.max(o.minWidth ?? 0, endBar ? lastCol.x + 7 + (endBar === 'final' ? 4 : endBar === 'double' ? 2.6 : 0.6) + 4 : x + 12);

  // ── Barras de corcheas: agrupadas por tiempos (si hay compás) o por grupo irregular ──
  interface Beam { stems: StemPlan[]; up: boolean; a: number; b: number; x0: number; s: number }
  const beams: Beam[] = [];
  const beamable = (L: ColLayout) => !L.col.rest && L.stems.length === 1 && L.stems[0].flags > 0 && L.placed.length > 0;
  const makeBeam = (group: ColLayout[]) => {
    if (group.length < 2) return;
    const st = group.map(L => L.stems[0]);
    if (st.some(q => q.s !== st[0].s)) return;
    const allP = st.flatMap(q => q.ps);
    const up = 4 - Math.min(...allP) > Math.max(...allP) - 4;
    const nb = Math.max(...st.map(q => q.flags));
    const near = st.map(q => up ? Math.max(...q.ps) : Math.min(...q.ps));
    for (const q of st) { q.up = up; q.x = group[st.indexOf(q)].x + 14 + (up ? 5.7 : -5.7); q.beamed = true; }
    const xa = st[0].x, xb = st[st.length - 1].x;
    const nat = near.map(p => up ? p + 7 : p - 7);
    const dt = Math.max(-2, Math.min(2, nat[nat.length - 1] - nat[0]));
    const b = xb > xa ? dt / (xb - xa) : 0;
    const len = Math.max(7, 6 + (nb - 1) * 1.5);
    const need = near.map(p => up ? Math.max(p + len, 4) : Math.min(p - len, 4));
    const a = up ? Math.max(...need.map((v, i) => v - b * (st[i].x - xa))) : Math.min(...need.map((v, i) => v - b * (st[i].x - xa)));
    st.forEach(q => { q.tip = a + b * (q.x - xa); });
    beams.push({ stems: st, up, a, b, x0: xa, s: st[0].s });
  };
  {
    const beat = spec.time ? beatTicks(spec.time) : 0;
    let t = 0, cur: ColLayout[] = [], curBeat = -1;
    const flush = () => { makeBeam(cur); cur = []; curBeat = -1; };
    for (let i = 0; i < cols.length; i++) {
      const L = cols[i], c = L.col;
      if (c.bar) { flush(); t = 0; continue; }
      if (c.tuplet && c.tuplet > 1) {
        // Grupo irregular: sus figuras van juntas bajo una barra (si todas la admiten).
        flush();
        const grp = cols.slice(i, i + c.tuplet);
        if (grp.length === c.tuplet && grp.every(beamable)) makeBeam(grp);
        const d = grp.reduce((sum, G) => sum + TICKS[G.col.dur ?? 'w'] * [1, 1.5, 1.75][G.col.dots ?? 0], 0);
        t += d * tupletOf(c.tuplet) / c.tuplet;
        i += grp.length - 1;
        continue;
      }
      const d = TICKS[c.dur ?? 'w'] * [1, 1.5, 1.75][c.dots ?? 0];
      if (beat && beamable(L)) {
        const bi = Math.floor(t / beat + 1e-9);
        const fits = t + d <= (bi + 1) * beat + 1e-9;
        if (!fits) flush();
        else { if (cur.length && bi !== curBeat) flush(); cur.push(L); curBeat = bi; }
      } else flush();
      t += d;
    }
    flush();
  }

  // ── Disposición vertical ──
  // Extremos de cada pentagrama (cabezas y puntas de plica): el espacio entre dos pentagramas crece con las
  // líneas adicionales de ambos, para que una nota no quede en el terreno del otro pentagrama.
  const hi = spec.clefs.map(() => 8), lo = spec.clefs.map(() => 0);
  const hiH = spec.clefs.map(() => 8), loH = spec.clefs.map(() => 0);
  const grow = (s: number, top: number, bot: number, heads = false) => {
    hi[s] = Math.max(hi[s], top); lo[s] = Math.min(lo[s], bot);
    if (heads) { hiH[s] = Math.max(hiH[s], top); loH[s] = Math.min(loH[s], bot); }
  };
  // La clave y la armadura también ocupan: la clave de do en 1.ª línea cuelga bajo el pentagrama y un bemol
  // agudo sobresale por arriba.
  spec.clefs.forEach((clef, s) => {
    const c = (CLEF_LINE[clef].line - 1) * 2;
    if (clef === 'treble' || clef === 'french') grow(s, c + 6.8, c - 5.2, true);
    else if (clef === 'bass' || clef === 'baritone') grow(s, c + 2, c - 4.8, true);
    else grow(s, c + 4.2, c - 4.2, true);
    for (const pos of keyPositions(clef, key)) grow(s, pos + ACC_EXT[Math.sign(key)].up, pos - ACC_EXT[Math.sign(key)].dn, true);
  });
  for (const L of cols) {
    for (const p of L.placed) grow(p.s, p.pos + (p.showAcc !== null ? ACC_EXT[p.showAcc].up : 0.9), p.pos - (p.showAcc !== null ? ACC_EXT[p.showAcc].dn : 0.9), true);
    for (const p of L.placed) if (p.tie) { const up = tieUp(L, p); grow(p.s, up ? p.pos + 3.2 : p.pos, up ? p.pos : p.pos - 3.2, true); }
    for (const q of L.stems) {
      const extra = q.beamed ? 1 : q.flags ? 1 : 0;
      if (q.up) hi[q.s] = Math.max(hi[q.s], Math.ceil(q.tip) + extra); else lo[q.s] = Math.min(lo[q.s], Math.floor(q.tip) - extra);
    }
  }
  let maxP = hi[0], minP = lo[staves - 1];
  if (o.ghost) { maxP = Math.max(maxP, o.ghost.pos); minP = Math.min(minP, o.ghost.pos); }
  const tupletRoom = spec.cols.some(c => c.tuplet) ? 14 : 0;
  const labels = spec.cols.some(c => c.label && c.label !== '?');
  // En un bajo cifrado (columnas con `fig`, aunque sea 5/3 sin cifras), los números de las columnas van arriba del
  // sistema: debajo se confundirían con las cifras (la cifra 6 sobre el acorde 4 se leería 6/4).
  const figLines = Math.max(0, ...spec.cols.map(c => c.fig?.length ?? 0));
  const labelsTop = labels && spec.cols.some(c => c.fig !== undefined);
  const top = Math.max(18, (maxP - 8) * H + 16) + tupletRoom + (labelsTop ? 18 : 0);
  const staffH = 8 * H;
  // Entre pentagramas: las cabezas (con sus líneas adicionales) dejan un margen amplio; las plicas, uno menor.
  const gaps = spec.clefs.map((_, s) => s === 0 ? 0 : Math.max(34, (Math.max(0, -loH[s - 1]) + Math.max(0, hiH[s] - 8)) * H + 22, (Math.max(0, -lo[s - 1]) + Math.max(0, hi[s] - 8)) * H + 8));
  const bottomLine = (s: number) => top + staffH + s * staffH + gaps.slice(0, s + 1).reduce((a, b) => a + b, 0);
  const y = (pos: number, s = 0) => bottomLine(s) - pos * H;
  const posAt = (yy: number, s = 0) => Math.round((bottomLine(s) - yy) / H);
  const lastBottom = bottomLine(staves - 1);
  const below = Math.max(16, -minP * H + 14);
  // Cifrado del bajo: líneas de números debajo del último pentagrama (encima de los textos de las columnas).
  const figTop = lastBottom + below;
  const figRoom = figLines ? figLines * 13 + 4 : 0;
  const height = lastBottom + below + figRoom + (labels && !labelsTop ? 18 : 0);

  const out: string[] = [];
  // Líneas del pentagrama.
  for (let s = 0; s < staves; s++) for (let l = 0; l < 5; l++) out.push(`<line class="sl" x1="${4 + BR}" x2="${width - 4}" y1="${y(l * 2, s)}" y2="${y(l * 2, s)}" stroke="currentColor" stroke-width="1"/>`);
  if (staves > 1) {
    const yt = y(8, 0), yb = y(0, staves - 1);
    out.push(`<line class="sys" x1="${4 + BR}" x2="${4 + BR}" y1="${yt}" y2="${yb}" stroke="currentColor" stroke-width="1.2"/>`);
    out.push(braceGlyph(3, yt, 11, yb - yt));
  }
  // Claves, armadura y compás.
  spec.clefs.forEach((clef, s) => {
    out.push(clefGlyph(clef, clefX, l => y((l - 1) * 2, s)));
    keyPositions(clef, key).forEach((pos, i) => out.push(accGlyph(key > 0 ? 1 : -1, keyX + 5 + i * 9, y(pos, s))));
    if (spec.time) {
      const [n, d] = spec.time;
      out.push(`<text class="ts" x="${timeX}" y="${y(6, s)}" text-anchor="middle" dominant-baseline="central">${n}</text><text class="ts" x="${timeX}" y="${y(2, s)}" text-anchor="middle" dominant-baseline="central">${d}</text>`);
    }
  });

  // Notas, silencios y barras.
  const ledger = (cx: number, pos: number, s: number, cls = '') => {
    let d = '';
    for (let p = -2; p >= pos; p -= 2) d += `<line class="${cls}" x1="${cx - 10}" x2="${cx + 10}" y1="${y(p, s)}" y2="${y(p, s)}" stroke="currentColor" stroke-width="1.1"/>`;
    for (let p = 10; p <= pos; p += 2) d += `<line class="${cls}" x1="${cx - 10}" x2="${cx + 10}" y1="${y(p, s)}" y2="${y(p, s)}" stroke="currentColor" stroke-width="1.1"/>`;
    return d;
  };
  const dot = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="1.8" fill="currentColor"/>`;
  cols.forEach((L, ci) => {
    const c = L.col;
    if (c.bar) {
      const bx = L.x + 7, y1 = y(8, 0), y2 = y(0, staves - 1);
      if (c.bar === 'single') out.push(`<line x1="${bx}" x2="${bx}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="1.2"/>`);
      else if (c.bar === 'double') out.push(`<line x1="${bx - 2}" x2="${bx - 2}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="1.2"/><line x1="${bx + 2}" x2="${bx + 2}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="1.2"/>`);
      else out.push(`<line x1="${bx - 3}" x2="${bx - 3}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="1.2"/><rect x="${bx}" y="${y1}" width="4" height="${y2 - y1}" fill="currentColor"/>`);
      return;
    }
    const cx = L.x + 14;
    const dur = c.dur ?? 'w';
    const sel = o.selected === ci ? ' sel' : '';
    if (c.rs !== undefined) out.push(restGlyph(dur, cx, y(4, c.rs)));
    if (c.rest) {
      out.push(restGlyph(dur, cx, y(4)));
      // Puntillo del silencio: en el tercer espacio.
      for (let k = 0; k < (c.dots ?? 0); k++) out.push(dot(cx + 10 + k * 5, y(5)));
    } else if (!L.placed.length && c.label === '?') out.push(`<text class="q" x="${cx}" y="${y(4)}" text-anchor="middle" dominant-baseline="central">?</text>`);
    for (let s = 0; s < staves; s++) {
      const ps = L.placed.filter(p => p.s === s).sort((a, b) => a.pos - b.pos);
      if (!ps.length) continue;
      const offs = ps.map(p => L.off.get(p) ?? 0);
      for (const [i, p] of ps.entries()) {
        out.push(ledger(cx + offs[i], p.pos, s));
        out.push(head(p.d, cx + offs[i], y(p.pos, s), `nh${p.mark ? ' mk' : ''}${sel}`));
        for (let k = 0; k < (c.dots ?? 0); k++) out.push(dot(cx + 11 + Math.max(0, ...offs) + k * 5, y(p.pos % 2 === 0 ? p.pos + 1 : p.pos, s)));
      }
      for (const p of ps) { const dx = L.accX.get(p); if (dx !== undefined) out.push(accGlyph(p.showAcc!, cx + dx, y(p.pos, s))); }
      // Ligaduras de prolongación: arco del lado contrario a la plica, hasta la misma nota de la columna siguiente
      // (o hasta el final del renglón si la continuación está en el siguiente).
      // La que llega ligada del renglón anterior: medio arco desde el principio del renglón (tras clave y armadura).
      for (const [i, p] of ps.entries()) {
        if (!p.tieIn) continue;
        const x2 = cx + offs[i] - 7 - (L.accX.has(p) ? 10 : 0), x1 = Math.min(x0 - 4, x2 - 12);
        const up = tieUp(L, p), yy = y(p.pos, s) + (up ? -5 : 5), k = up ? -1 : 1, bow = Math.min(9, 3 + (x2 - x1) * 0.06);
        const xm = (x1 + x2) / 2;
        out.push(`<path class="tie" d="M${x1.toFixed(2)},${yy.toFixed(2)} Q${xm.toFixed(2)},${(yy + k * bow * 2).toFixed(2)} ${x2.toFixed(2)},${yy.toFixed(2)} Q${xm.toFixed(2)},${(yy + k * (bow * 2 - 2.6)).toFixed(2)} ${x1.toFixed(2)},${yy.toFixed(2)}Z" fill="currentColor"/>`);
      }
      for (const [i, p] of ps.entries()) {
        if (!p.tie) continue;
        const nxt = cols.slice(ci + 1).find(K => !K.col.bar && K.placed.length);
        const to = nxt?.placed.find(q => q.s === s && q.pos === p.pos && q.alt === p.alt);
        const x1 = cx + offs[i] + 7, x2 = to ? nxt!.x + 14 + (nxt!.off.get(to) ?? 0) - 7 : width - 6;
        const up = tieUp(L, p), yy = y(p.pos, s) + (up ? -5 : 5), k = up ? -1 : 1, bow = Math.min(9, 3 + (x2 - x1) * 0.06);
        const xm = (x1 + x2) / 2;
        out.push(`<path class="tie" d="M${x1.toFixed(2)},${yy.toFixed(2)} Q${xm.toFixed(2)},${(yy + k * bow * 2).toFixed(2)} ${x2.toFixed(2)},${yy.toFixed(2)} Q${xm.toFixed(2)},${(yy + k * (bow * 2 - 2.6)).toFixed(2)} ${x1.toFixed(2)},${yy.toFixed(2)}Z" fill="currentColor"/>`);
      }
    }
    // Plicas y corchetes (las notas con barra no llevan corchete).
    for (const q of L.stems) {
      const yStart = y(q.up ? Math.min(...q.ps) : Math.max(...q.ps), q.s), yEnd = y(q.tip, q.s);
      out.push(`<line x1="${q.x}" x2="${q.x}" y1="${yStart}" y2="${+yEnd.toFixed(2)}" stroke="currentColor" stroke-width="1.3"/>`);
      if (q.beamed) continue;
      for (let k = 0; k < q.flags; k++) {
        const yy = yEnd + (q.up ? k * 7 : -k * 7), sx = q.x;
        out.push(q.up
          ? `<path d="M${sx},${yy} C${sx + 1},${yy + 7} ${sx + 10},${yy + 11} ${sx + 8},${yy + 21}" fill="none" stroke="currentColor" stroke-width="2"/>`
          : `<path d="M${sx},${yy} C${sx + 1},${yy - 7} ${sx + 10},${yy - 11} ${sx + 8},${yy - 21}" fill="none" stroke="currentColor" stroke-width="2"/>`);
      }
    }
    if (c.tuplet) {
      const span = cols.slice(ci, ci + c.tuplet);
      const mid = (span[0].x + span[span.length - 1].x) / 2 + 14;
      out.push(`<text class="tup" x="${mid}" y="${top - 6}" text-anchor="middle">${c.tuplet}</text>`);
    }
    c.fig?.forEach((f, k) => out.push(`<text class="fig" x="${cx}" y="${(figTop + 11 + k * 13).toFixed(2)}" text-anchor="middle">${esc(f)}</text>`));
    if (c.label && c.label !== '?') out.push(`<text class="lbl" x="${cx}" y="${labelsTop ? 14 : height - 6}" text-anchor="middle">${esc(localize(c.label))}</text>`);
  });
  // Barras de las corcheas: la principal une todas; las demás, las notas vecinas que las comparten (una nota
  // sola con más corchetes que sus vecinas lleva un trozo de barra hacia la nota de la que depende).
  for (const bm of beams) {
    const yAt = (xx: number, level: number) => y(bm.a + bm.b * (xx - bm.x0), bm.s) + (bm.up ? 1 : -1) * level * BEAM_GAP;
    const seg = (xa: number, xb: number, level: number) => {
      const ya = yAt(xa, level), yb = yAt(xb, level), d = bm.up ? BEAM_TH : -BEAM_TH;
      out.push(`<path class="beam" d="M${+xa.toFixed(2)},${+ya.toFixed(2)} L${+xb.toFixed(2)},${+yb.toFixed(2)} L${+xb.toFixed(2)},${+(yb + d).toFixed(2)} L${+xa.toFixed(2)},${+(ya + d).toFixed(2)} Z" fill="currentColor"/>`);
    };
    const st = bm.stems;
    seg(st[0].x, st[st.length - 1].x, 0);
    const maxF = Math.max(...st.map(q => q.flags));
    for (let lv = 2; lv <= maxF; lv++) {
      // Tramos seguidos de notas con al menos `lv` corchetes: una barra por tramo.
      for (let i = 0; i < st.length; i++) {
        if (st[i].flags < lv) continue;
        let j = i;
        while (j + 1 < st.length && st[j + 1].flags >= lv) j++;
        if (j > i) seg(st[i].x, st[j].x, lv - 1);
        else seg(i === 0 ? st[i].x : st[i].x - 8, i === 0 ? st[i].x + 8 : st[i].x, lv - 1);
        i = j;
      }
    }
  }
  if (o.ghost) {
    const g = o.ghost;
    const L = g.col !== undefined ? cols[g.col] : cols[cols.length - 1];
    const cx = (L?.x ?? x0) + 14;
    out.push(`<g class="ghost">${ledger(cx, g.pos, g.s ?? 0, 'gl')}${head('w', cx, y(g.pos, g.s ?? 0), 'nh')}${g.alt ? accGlyph(g.alt, cx - 14, y(g.pos, g.s ?? 0)) : ''}</g>`);
  }
  const svg = `<svg class="staff-svg" viewBox="0 0 ${width} ${height}" width="${Math.round(width * (o.scale ?? 1.6))}" height="${Math.round(height * (o.scale ?? 1.6))}" xmlns="http://www.w3.org/2000/svg" ${o.label === null ? 'aria-hidden="true"' : `role="img" aria-label="${esc(o.label ?? localize(describeStaff(spec)))}"`}>${out.join('')}</svg>`;
  return { svg, y, posAt, width, height, x0 };
}

/** Lo que ocupa cada alteración a cada lado de su x (ancho) y por arriba y por abajo (en posiciones). */
const ACC_EXT: Record<number, { l: number; r: number; up: number; dn: number }> = {
  1: { l: 5.6, r: 5.6, up: 2.3, dn: 2.3 }, [-1]: { l: 3.7, r: 5.6, up: 3.1, dn: 1.1 }, 0: { l: 3.3, r: 3.3, up: 2.5, dn: 2.5 },
  2: { l: 5.1, r: 5.1, up: 1.1, dn: 1.1 }, [-2]: { l: 7.2, r: 9.6, up: 3.1, dn: 1.1 },
};
/**
 * Alteraciones de un acorde (un pentagrama): de arriba abajo, cada una en la primera columna donde no
 * choca con otra; cada columna mide lo que su signo más ancho. Devuelve la x de cada signo respecto del
 * centro de la cabeza y lo que ocupan a la izquierda del borde de la cabeza.
 */
function accLayout(ps: Placed[]): { xOf: Map<Placed, number>; width: number } {
  // Una sola alteración por altura (en un unísono la llevan las dos cabezas).
  const accs = ps.filter((p, i) => p.showAcc !== null && !ps.slice(0, i).some(q => q.pos === p.pos && q.showAcc === p.showAcc)).sort((a, b) => b.pos - a.pos);
  const xOf = new Map<Placed, number>();
  if (!accs.length) return { xOf, width: 0 };
  const colsA: Placed[][] = [];
  const clash = (a: Placed, b: Placed) => { const [hi, lo] = a.pos >= b.pos ? [a, b] : [b, a]; return hi.pos - ACC_EXT[hi.showAcc!].dn < lo.pos + ACC_EXT[lo.showAcc!].up + 0.3; };
  const colOf = new Map<Placed, number>();
  for (const a of accs) {
    let k = 0;
    while (colsA[k]?.some(b => clash(a, b))) k++;
    (colsA[k] ??= []).push(a); colOf.set(a, k);
  }
  // Borde derecho de la columna 0: 2 unidades antes del borde izquierdo de la cabeza (x − 6.3).
  let right = -8.4;
  const colX: number[] = [];
  for (const col of colsA) {
    const r = Math.max(...col.map(a => ACC_EXT[a.showAcc!].r)), l = Math.max(...col.map(a => ACC_EXT[a.showAcc!].l));
    colX.push(right - r);
    right = right - r - l - 1.6;
  }
  for (const [a, k] of colOf) xOf.set(a, colX[k]);
  // Unísono: la segunda cabeza usa la misma alteración (no se dibuja dos veces).
  return { xOf, width: -right - 6.3 };
}

/** Pentagrama de solo lectura. */
export function staffSvg(spec: StaffSpec, scale?: number): string {
  return layoutStaff(spec, { scale }).svg;
}

/**
 * Parte un pentagrama largo en sistemas (renglones) de a lo más `maxW` unidades de ancho, como en una
 * partitura: se corta tras una barra de compás (sin barras, entre notas de una negra o más, nunca dentro de
 * un grupo con barra o un tresillo). Cada sistema repite clave y armadura; el compás solo va en el primero.
 * Un compás que por sí solo no cabe queda entero (se desplaza).
 */
export function splitSystems(spec: StaffSpec, maxW: number): StaffSpec[] {
  const cols = spec.cols;
  const hasBars = cols.some(c => c.bar);
  const plain = cols.every(c => !c.tuplet && (c.dur === undefined || c.dur === 'w' || c.dur === 'h' || c.dur === 'q'));
  if (!hasBars && !plain) return [spec];
  const breakAfter = (i: number) => i === cols.length - 1 || (hasBars ? !!cols[i].bar : true);
  // Notas ligadas de la última columna con notas antes de `a`: su continuación abre el renglón con medio arco.
  const tiedBefore = (a: number) => {
    for (let i = a - 1; i >= 0; i--) { const c = cols[i]; if (c.bar || !(c.n?.length)) continue; return c.n.filter(n => n.tie).map(n => `${n.s ?? 0}:${n.p}`); }
    return [];
  };
  const chunk = (a: number, b: number): StaffSpec => {
    const tin = a > 0 ? tiedBefore(a) : [];
    return { ...spec, time: a === 0 ? spec.time : undefined, cols: cols.slice(a, b), ...(tin.length ? { tieIn: tin } : {}) };
  };
  const out: StaffSpec[] = [];
  let start = 0, lastOk = -1;
  for (let i = 0; i < cols.length; i++) {
    if (!breakAfter(i)) continue;
    if (layoutStaff(chunk(start, i + 1)).width > maxW && lastOk >= start) {
      out.push(chunk(start, lastOk + 1));
      start = lastOk + 1; lastOk = -1; i = start - 1;
      continue;
    }
    lastOk = i;
  }
  out.push(chunk(start, cols.length));
  return out;
}

/**
 * Pentagrama que se acomoda al ancho disponible: en pantallas angostas reduce un poco el tamaño y, si aun así
 * no cabe, lo parte en sistemas. Se vuelve a calcular cuando cambia el ancho (girar el teléfono, abrir el panel).
 */
function StaffBlock(spec: StaffSpec, scale: number, fig: HTMLElement): HTMLElement {
  const box = h('div', { class: 'staff-scroll' });
  const label = localize(describeStaff(spec));
  let sig = '';
  const render = (avail: number) => {
    let sc = avail && avail < 560 ? Math.max(1.15, scale * 0.8) : scale;
    const systems = avail ? splitSystems(spec, Math.max(160, avail / sc - 2)) : [spec];
    // Un compás que por sí solo no cabe: se achica un poco más antes de recurrir al desplazamiento.
    if (avail) { const widest = Math.max(...systems.map(x => layoutStaff(x).width)); if (widest * sc > avail) sc = +Math.max(0.85, avail / widest).toFixed(3); }
    const s = `${sc}|${systems.map(x => x.cols.length).join(',')}`;
    if (s === sig) return;
    sig = s;
    box.innerHTML = systems.map((x, i) => layoutStaff(x, { scale: sc, label: i === 0 ? label : null }).svg).join('');
    box.classList.toggle('multi', systems.length > 1);
  };
  render(0);
  if (typeof ResizeObserver !== 'undefined') {
    // El ancho útil es el de la figura (ocupa toda la columna) menos el relleno de la caja que se desplaza.
    new ResizeObserver(() => { if (fig.clientWidth) render(fig.clientWidth - 16); }).observe(fig);
  }
  return box;
}

/** Pentagrama (desplazable si es ancho) y botón de escucha de un ejercicio o paso de Teoría musical. */
export function MusicFigure(x: { staff?: StaffSpec; audio?: AudioSpec }, compact = false): HTMLElement | null {
  if (!x.staff && !x.audio) return null;
  return h('div', { class: 'music-fig' },
    x.audio ? AudioPlayer(x.audio, compact) : null,
    x.staff ? (() => {
      const fig = h('figure', { class: 'staff' });
      fig.append(StaffBlock(x.staff, compact ? 1.3 : 1.6, fig));
      if (x.staff.caption) fig.append(h('figcaption', { html: rich(x.staff.caption) }));
      return focusableWhenScrollable(fig, 'Pentagrama (desplazable con las flechas)');
    })() : null);
}
