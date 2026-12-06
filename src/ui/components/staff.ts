// Pentagrama en SVG (Teoría musical): claves de sol, fa y do en cualquier línea, armadura, compás, notas con
// plica, corchetes, puntillos y líneas adicionales, acordes, silencios, alteraciones (según la armadura y las
// alteraciones previas del compás), barras de compás y textos bajo las notas. Sin fuentes musicales: todo
// se dibuja con trazos, así funciona sin conexión y en cualquier navegador.
import type { AudioSpec, Clef, Dur, StaffCol, StaffSpec } from '../../domain/types';
import { CLEF_BOTTOM, CLEF_LINE } from '../../domain/music/shared';
import { describeStaff } from '../../domain/music/describe';
import { P, keyAlt, type FullPitch } from '../../core/music/theory';
import { esc, notes as localize, rich } from '../adapters/katex';
import { h } from '../dom';
import { focusableWhenScrollable } from '../a11y';
import { AudioPlayer } from './audio-player';

const S = 10;            // separación entre líneas
const H = S / 2;         // media separación (una posición)
const ACC_W = 11;
const dia = (p: FullPitch) => p.oct * 7 + p.step;

/** Posiciones de las alteraciones de la armadura (0 = 1.ª línea) en clave de sol; las demás se derivan. */
const SHARP_TREBLE = [8, 5, 9, 6, 3, 7, 4];
const FLAT_TREBLE = [4, 7, 3, 6, 2, 5, 1];
function keyPositions(clef: Clef, k: number): number[] {
  const n = Math.abs(k), sharp = k > 0;
  if (clef === 'tenor') return (sharp ? [2, 6, 3, 7, 4, 8, 5] : [5, 8, 4, 7, 3, 6, 2]).slice(0, n);
  const base = (sharp ? SHARP_TREBLE : FLAT_TREBLE).slice(0, n);
  // Desplazamiento desde la clave de sol (1.ª línea = Mi4, posición 30): la misma nota en la otra clave.
  const shift = ((((30 - CLEF_BOTTOM[clef]) % 7) + 7 + 3) % 7) - 3;
  // Se conserva el dibujo de la clave de sol, desplazado al nombre de cada nota y dentro del pentagrama.
  return base.map(p => { let q = p + shift; while (q > 9) q -= 7; while (q < 0) q += 7; return q; });
}

// ── Glifos ───────────────────────────────────────────────────────────────────

function clefGlyph(clef: Clef, x: number, yLine: (l: number) => number): string {
  const line = CLEF_LINE[clef].line;
  const y = yLine(line);
  if (clef === 'treble' || clef === 'french') {
    return `<g class="clef" transform="translate(${x},${y})"><path d="M12.5,3.5 C6.5,4.5 4.8,-3.6 10.6,-5.4 C17.6,-7.2 21.4,0.8 16.8,6.4 C12.2,11.8 1.4,10.4 0.8,2 C0.2,-6.8 8.6,-11.2 13.2,-17.6 C17,-23 16.6,-32.4 12.6,-33.2 C8.6,-34 6.6,-26 7.6,-19.6 L12.8,17 C13.6,22.4 8.6,25.4 5.6,22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.4" cy="20.6" r="2.6" fill="currentColor"/></g>`;
  }
  if (clef === 'bass' || clef === 'baritone') {
    return `<g class="clef" transform="translate(${x},${y})"><circle cx="4.2" cy="0.4" r="3.4" fill="currentColor"/><path d="M2,-1.2 C2.8,-8.6 15.6,-10.4 17.6,-1.6 C19.4,7.2 10.6,17.6 0.6,23.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="23" cy="-4.4" r="1.6" fill="currentColor"/><circle cx="23" cy="4.4" r="1.6" fill="currentColor"/></g>`;
  }
  // Clave de do: dos barras y dos curvas que se juntan en la línea de la nota Do.
  const top = yLine(5) - y, bot = yLine(1) - y;
  return `<g class="clef" transform="translate(${x},${y})"><rect x="0" y="${top}" width="4.4" height="${bot - top}" fill="currentColor"/><rect x="6.6" y="${top}" width="1.6" height="${bot - top}" fill="currentColor"/>`
    + `<path d="M8.4,0 L11.2,-4.6 C13,-9.6 14,-18.6 19.4,-19.8 C25.6,-21 26,-11.8 20.6,-11.6 M8.4,0 L11.2,4.6 C13,9.6 14,18.6 19.4,19.8 C25.6,21 26,11.8 20.6,11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
    + `<circle cx="20.4" cy="-13.4" r="2.6" fill="currentColor"/><circle cx="20.4" cy="13.4" r="2.6" fill="currentColor"/></g>`;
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
export interface StaffOptions { /** aumento sobre las unidades del dibujo (1.6 por omisión) */ scale?: number; /** columna extra con una nota fantasma (entrada con el ratón) */ ghost?: { pos: number; alt: number; s?: number; col?: number }; minWidth?: number; selected?: number }

interface Placed { pos: number; alt: number; showAcc: number | null; p: FullPitch; mark?: boolean; s: number }

export function layoutStaff(spec: StaffSpec, o: StaffOptions = {}): StaffLayout {
  const staves = spec.clefs.length;
  const key = spec.key ?? 0;
  // Posiciones extremas, para el margen de arriba y de abajo.
  let maxP = 8, minP = 0;
  // Extremos de cada pentagrama: el espacio entre dos pentagramas crece con las líneas adicionales de ambos,
  // para que una nota con líneas adicionales no quede en el terreno del otro pentagrama.
  const hi = spec.clefs.map(() => 8), lo = spec.clefs.map(() => 0);
  const notesOf = (c: StaffCol) => (c.n ?? []).map(n => ({ ...n, fp: P(n.p) as FullPitch }));
  for (const c of spec.cols) for (const n of notesOf(c)) {
    const st = n.s ?? 0;
    const pos = dia(n.fp) - CLEF_BOTTOM[spec.clefs[st]];
    const up = pos + (c.dur && c.dur !== 'w' && pos < 4 ? 7 : 0), down = pos - (c.dur && c.dur !== 'w' && pos >= 4 ? 7 : 0);
    hi[st] = Math.max(hi[st], up); lo[st] = Math.min(lo[st], down);
    if (st === 0) maxP = Math.max(maxP, up);
    if (st === spec.clefs.length - 1) minP = Math.min(minP, down);
  }
  if (o.ghost) { maxP = Math.max(maxP, o.ghost.pos); minP = Math.min(minP, o.ghost.pos); }
  const tupletRoom = spec.cols.some(c => c.tuplet) ? 14 : 0;
  const top = Math.max(18, (maxP - 8) * H + 16) + tupletRoom;
  const labels = spec.cols.some(c => c.label);
  const staffH = 8 * H;
  // Separación entre el pentagrama s − 1 y el s: al menos 34 y lo que ocupen las notas de ambos más un margen.
  const gaps = spec.clefs.map((_, s) => s === 0 ? 0 : Math.max(34, (Math.max(0, -lo[s - 1]) + Math.max(0, hi[s] - 8)) * H + 22));
  const bottomLine = (s: number) => top + staffH + s * staffH + gaps.slice(0, s + 1).reduce((a, b) => a + b, 0);
  const y = (pos: number, s = 0) => bottomLine(s) - pos * H;
  const posAt = (yy: number, s = 0) => Math.round((bottomLine(s) - yy) / H);
  const lastBottom = bottomLine(staves - 1);
  const below = Math.max(16, -minP * H + 14);
  const height = lastBottom + below + (labels ? 18 : 0);

  const out: string[] = [];
  let x = 8;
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
  interface ColLayout { x: number; w: number; placed: Placed[]; col: StaffCol }
  const cols: ColLayout[] = [];
  const measureAlt = new Map<string, number>();
  const all = [...spec.cols];
  if (o.ghost && o.ghost.col === undefined) all.push({ n: [], dur: 'w' });
  all.forEach((c, i) => {
    if (c.bar) { cols.push({ x, w: 14, placed: [], col: c }); x += 14; measureAlt.clear(); return; }
    const placed: Placed[] = notesOf(c).map(n => {
      const s = n.s ?? 0;
      const pos = dia(n.fp) - CLEF_BOTTOM[spec.clefs[s]];
      const k = `${s}:${dia(n.fp)}`;
      const current = measureAlt.has(k) ? measureAlt.get(k)! : keyAlt(key, n.fp.step);
      const showAcc = current === n.fp.alt ? null : n.fp.alt;
      return { pos, alt: n.fp.alt, showAcc, p: n.fp, mark: n.mark, s };
    });
    for (const pl of placed) measureAlt.set(`${pl.s}:${dia(pl.p)}`, pl.alt);
    const accCols = assignAccCols(placed);
    const seconds = placed.some(a => placed.some(b => a !== b && a.s === b.s && Math.abs(a.pos - b.pos) === 1));
    const w = 30 + (accCols ? accCols * ACC_W : 0) + (seconds ? 12 : 0) + (c.dots ? 6 * c.dots : 0) + (c.label ? Math.max(0, localize(c.label).length * 6.2 - 34) : 0);
    cols.push({ x: x + (accCols ? accCols * ACC_W : 0), w, placed, col: c });
    x += w;
    if (o.ghost && o.ghost.col === i) { /* la nota fantasma se dibuja en esta columna */ }
  });
  const width = Math.max(o.minWidth ?? 0, x + 12);

  // Líneas del pentagrama.
  for (let s = 0; s < staves; s++) for (let l = 0; l < 5; l++) out.push(`<line class="sl" x1="4" x2="${width - 4}" y1="${y(l * 2, s)}" y2="${y(l * 2, s)}" stroke="currentColor" stroke-width="1"/>`);
  if (staves > 1) out.push(`<line x1="4" x2="4" y1="${y(8, 0)}" y2="${y(0, staves - 1)}" stroke="currentColor" stroke-width="1.2"/>`);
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
    if (c.rest) out.push(restGlyph(dur, cx, y(4)));
    else if (!L.placed.length && c.label === '?') out.push(`<text class="q" x="${cx}" y="${y(4)}" text-anchor="middle" dominant-baseline="central">?</text>`);
    for (let s = 0; s < staves; s++) {
      const ps = L.placed.filter(p => p.s === s).sort((a, b) => a.pos - b.pos);
      if (!ps.length) continue;
      const up = (ps[0].pos + ps[ps.length - 1].pos) / 2 < 4;
      // Segundas: la nota de la segunda se corre al lado contrario de la plica.
      const off = ps.map(() => 0);
      for (let i = 1; i < ps.length; i++) if (ps[i].pos - ps[i - 1].pos === 1 && off[i - 1] === 0) off[up ? i : i - 1] = up ? 12 : -12;
      // Unísono de dos voces: la segunda cabeza va al lado de la primera.
      for (let i = 1; i < ps.length; i++) if (ps[i].pos === ps[i - 1].pos && off[i] === off[i - 1]) off[i] = off[i - 1] + 13;
      for (const [i, p] of ps.entries()) {
        out.push(ledger(cx + off[i], p.pos, s));
        out.push(head(dur, cx + off[i], y(p.pos, s), `nh${p.mark ? ' mk' : ''}${sel}`));
        for (let k = 0; k < (c.dots ?? 0); k++) out.push(`<circle cx="${cx + 11 + Math.max(...off) + k * 5}" cy="${y(p.pos % 2 === 0 ? p.pos + 1 : p.pos, s)}" r="1.8" fill="currentColor"/>`);
      }
      // Alteraciones, escalonadas hacia la izquierda.
      // Una sola alteración por altura (en un unísono la llevan las dos cabezas).
      const accs = ps.filter((p, i) => p.showAcc !== null && !ps.slice(0, i).some(q => q.pos === p.pos && q.showAcc === p.showAcc));
      const colOf = new Map<Placed, number>();
      for (const a of [...accs].reverse()) { let k = 0; while ([...colOf].some(([b, kk]) => kk === k && Math.abs(b.pos - a.pos) < 6)) k++; colOf.set(a, k); }
      for (const a of accs) out.push(accGlyph(a.showAcc!, cx - 14 - colOf.get(a)! * ACC_W + Math.min(0, ...off), y(a.pos, s)));
      if (dur !== 'w') {
        const sx = up ? cx + 5.7 : cx - 5.7;
        const yEnd = up ? y(Math.max(ps[ps.length - 1].pos + 7, 4), s) : y(Math.min(ps[0].pos - 7, 4), s);
        const yStart = up ? y(ps[0].pos, s) : y(ps[ps.length - 1].pos, s);
        out.push(`<line x1="${sx}" x2="${sx}" y1="${yStart}" y2="${yEnd}" stroke="currentColor" stroke-width="1.3"/>`);
        for (let k = 0; k < (FLAGS[dur] ?? 0); k++) {
          const yy = yEnd + (up ? k * 7 : -k * 7);
          out.push(up
            ? `<path d="M${sx},${yy} C${sx + 1},${yy + 7} ${sx + 10},${yy + 11} ${sx + 8},${yy + 21}" fill="none" stroke="currentColor" stroke-width="2"/>`
            : `<path d="M${sx},${yy} C${sx + 1},${yy - 7} ${sx + 10},${yy - 11} ${sx + 8},${yy - 21}" fill="none" stroke="currentColor" stroke-width="2"/>`);
        }
      }
    }
    if (c.tuplet) {
      const span = cols.slice(ci, ci + c.tuplet);
      const mid = (span[0].x + span[span.length - 1].x) / 2 + 14;
      out.push(`<text class="tup" x="${mid}" y="${top - 6}" text-anchor="middle">${c.tuplet}</text>`);
    }
    if (c.label && c.label !== '?') out.push(`<text class="lbl" x="${cx}" y="${height - 6}" text-anchor="middle">${esc(localize(c.label))}</text>`);
  });
  if (o.ghost) {
    const g = o.ghost;
    const L = g.col !== undefined ? cols[g.col] : cols[cols.length - 1];
    const cx = (L?.x ?? x0) + 14;
    out.push(`<g class="ghost">${ledger(cx, g.pos, g.s ?? 0, 'gl')}${head('w', cx, y(g.pos, g.s ?? 0), 'nh')}${g.alt ? accGlyph(g.alt, cx - 14, y(g.pos, g.s ?? 0)) : ''}</g>`);
  }
  const svg = `<svg class="staff-svg" viewBox="0 0 ${width} ${height}" width="${Math.round(width * (o.scale ?? 1.6))}" height="${Math.round(height * (o.scale ?? 1.6))}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(localize(describeStaff(spec)))}">${out.join('')}</svg>`;
  return { svg, y, posAt, width, height, x0 };
}

function assignAccCols(placed: Placed[]): number {
  const accs = placed.filter(p => p.showAcc !== null).sort((a, b) => b.pos - a.pos);
  if (!accs.length) return 0;
  const cols: number[][] = [];
  for (const a of accs) { const c = cols.find(cc => cc.every(p => Math.abs(p - a.pos) >= 6)); if (c) c.push(a.pos); else cols.push([a.pos]); }
  return cols.length;
}

/** Pentagrama de solo lectura. */
export function staffSvg(spec: StaffSpec, scale?: number): string {
  return layoutStaff(spec, { scale }).svg;
}

/** Pentagrama (desplazable si es ancho) y botón de escucha de un ejercicio o paso de Teoría musical. */
export function MusicFigure(x: { staff?: StaffSpec; audio?: AudioSpec }, compact = false): HTMLElement | null {
  if (!x.staff && !x.audio) return null;
  return h('div', { class: 'music-fig' },
    x.audio ? AudioPlayer(x.audio, compact) : null,
    x.staff ? focusableWhenScrollable(h('figure', { class: 'staff' },
      h('div', { class: 'staff-scroll', html: staffSvg(x.staff, compact ? 1.3 : 1.6) }),
      x.staff.caption ? h('figcaption', { html: rich(x.staff.caption) }) : null), 'Pentagrama (desplazable con las flechas)') : null);
}
