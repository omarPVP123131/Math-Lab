// Álgebra superior · funciones: gráficas (desde 0.48.0).
// - `f-gread`: dominio y rango leídos en la gráfica de una función por tramos (segmentos, semirrectas, arcos de
//   parábola, ramas de hipérbola y puntos aislados), con puntos rellenos (pertenecen) o huecos (no) y flechas.
// - `f-gvals`: valores, ceros, soluciones de f(x) = k, dónde f es positiva o crece y f(f(a)), leídos en la gráfica.
// - `f-vline`: prueba de la recta vertical (¿es función?) y, en Difícil, de la horizontal (¿es inyectiva?).
// Todo lo que se lee cae en la cuadrícula (coordenadas enteras) y se calcula de forma exacta con racionales: cada
// tramo se parte en «corridas» monótonas, de las que salen el dominio, el rango, las soluciones y los signos.
import { Q } from '../../../core/numbers/rational';
import { contains, EMPTY, intersection, iv, normalize, point, toTex as realsTex, type Interval, type RealSet } from '../../../core/sets/intervals';
import type { Rng } from '../../rng';
import type { Difficulty, Exercise, Generator, PlotItem, PlotSpec, ProofPart, Step } from '../../types';
import { multiExercise, type Base } from '../polynomials/shared';

// ===================== Modelo =====================

/** Extremo de un tramo: cerrado (punto relleno), abierto (punto hueco) o flecha (sigue indefinidamente). */
type End = 'c' | 'o' | 'a';
type Piece =
  | { k: 'lin'; x1: number; y1: number; x2: number; y2: number; e1: End; e2: End }
  /** y = a(x − h)² + K en [x1, x2] */
  | { k: 'par'; a: number; h: number; K: number; x1: number; x2: number; e1: End; e2: End }
  /** y = n/(x − p) + q, la rama a la izquierda (L) o a la derecha (R) de la asíntota x = p */
  | { k: 'rat'; n: number; p: number; q: number; side: 'L' | 'R' }
  | { k: 'pt'; x: number; y: number };

/** Límite en un extremo: un valor o ±∞. */
type Lim = Q | 1 | -1;
/** Corrida monótona: intervalo de x (null = infinito), la función, si crece, sus límites y cómo despejar x. */
interface Run {
  a: Q | null; aC: boolean; b: Q | null; bC: boolean;
  f: (x: Q) => Q;
  inc: 1 | -1 | 0;
  ya: Lim; yb: Lim;
  /** x con f(x) = y en la semirrecta donde la fórmula es monótona (null: no hay; 'irr': no es racional) */
  solve: (y: Q) => Q | null | 'irr';
}

const q = (n: number, d = 1) => Q.of(n, d);
const isInf = (l: Lim): l is 1 | -1 => typeof l === 'number';

function isqrt(n: bigint): bigint | null {
  if (n < 0n) return null;
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x * x === n ? x : null;
}
function sqrtQ(t: Q): Q | null {
  const [n, d] = t.toString().split('/').map(BigInt);
  const a = isqrt(n), b = isqrt(d ?? 1n);
  return a === null || b === null ? null : new Q(a, b);
}

function runsOf(p: Piece): Run[] {
  if (p.k === 'pt') {
    const X = q(p.x), Y = q(p.y);
    return [{ a: X, aC: true, b: X, bC: true, f: () => Y, inc: 0, ya: Y, yb: Y, solve: () => null }];
  }
  if (p.k === 'lin') {
    const m = q(p.y2 - p.y1).div(q(p.x2 - p.x1)), s = m.sign() as 1 | -1 | 0;
    const f = (x: Q) => q(p.y1).add(m.mul(x.sub(q(p.x1))));
    return [{
      a: p.e1 === 'a' ? null : q(p.x1), aC: p.e1 === 'c', b: p.e2 === 'a' ? null : q(p.x2), bC: p.e2 === 'c', f, inc: s,
      ya: p.e1 === 'a' && s ? (-s as 1 | -1) : q(p.y1), yb: p.e2 === 'a' && s ? (s as 1 | -1) : q(p.y2),
      solve: y => (s ? q(p.x1).add(y.sub(q(p.y1)).div(m)) : null),
    }];
  }
  if (p.k === 'par') {
    const A = q(p.a), H = q(p.h), K = q(p.K);
    const f = (x: Q) => A.mul(x.sub(H).pow(2)).add(K);
    const lo = p.e1 === 'a' ? null : q(p.x1), hi = p.e2 === 'a' ? null : q(p.x2);
    const inf: 1 | -1 = p.a > 0 ? 1 : -1;
    const root = (y: Q, side: 1 | -1): Q | null | 'irr' => {
      const t = y.sub(K).div(A);
      if (t.sign() < 0) return null;
      const r = sqrtQ(t);
      return r === null ? 'irr' : side > 0 ? H.add(r) : H.sub(r);
    };
    const L = lo === null || lo.cmp(H) < 0, R = hi === null || hi.cmp(H) > 0;
    const out: Run[] = [];
    // El vértice queda en la corrida de la izquierda (así no se cuenta dos veces).
    if (L) {
      const b = R ? H : hi!, bC = R ? true : p.e2 === 'c';
      out.push({ a: lo, aC: p.e1 === 'c', b, bC, f, inc: p.a > 0 ? -1 : 1, ya: lo === null ? inf : f(lo), yb: f(b), solve: y => root(y, -1) });
    }
    if (R) {
      const a0 = L ? H : lo!, aC = L ? false : p.e1 === 'c';
      out.push({ a: a0, aC, b: hi, bC: p.e2 === 'c', f, inc: p.a > 0 ? 1 : -1, ya: f(a0), yb: hi === null ? inf : f(hi), solve: y => root(y, 1) });
    }
    return out;
  }
  const N = q(p.n), P = q(p.p), Qq = q(p.q);
  const f = (x: Q) => N.div(x.sub(P)).add(Qq);
  const inc: 1 | -1 = p.n > 0 ? -1 : 1;
  const solve = (y: Q) => {
    if (y.eq(Qq)) return null;
    const x = P.add(N.div(y.sub(Qq)));
    return (p.side === 'R' ? x.cmp(P) > 0 : x.cmp(P) < 0) ? x : null;
  };
  return p.side === 'R'
    ? [{ a: P, aC: false, b: null, bC: false, f, inc, ya: p.n > 0 ? 1 : -1, yb: Qq, solve }]
    : [{ a: null, aC: false, b: P, bC: false, f, inc, ya: Qq, yb: p.n > 0 ? -1 : 1, solve }];
}

const xInt = (r: Run): Interval => iv(r.a, r.aC, r.b, r.bC);
const inRun = (r: Run, x: Q) => (r.a === null || x.cmp(r.a) > 0 || (r.aC && x.eq(r.a))) && (r.b === null || x.cmp(r.b) < 0 || (r.bC && x.eq(r.b)));
const anyX = (r: Run): Q => (r.a && r.b ? r.a.add(r.b).div(q(2)) : r.a ? r.a.add(Q.ONE) : r.b ? r.b.sub(Q.ONE) : Q.ZERO);
function image(r: Run): RealSet {
  if (r.inc === 0) return [point(r.f(anyX(r)))];
  const [lo, loC, hi, hiC] = r.inc > 0 ? [r.ya, r.aC, r.yb, r.bC] : [r.yb, r.bC, r.ya, r.aC];
  return [iv(isInf(lo) ? null : lo, loC, isInf(hi) ? null : hi, hiC)];
}
const domainOf = (runs: Run[]) => normalize(runs.map(xInt));
const rangeOf = (runs: Run[]) => normalize(runs.flatMap(image));
const allRuns = (ps: Piece[]) => ps.flatMap(runsOf);

function valueAt(runs: Run[], x: Q): Q | null {
  const rs = runs.filter(r => inRun(r, x));
  return rs.length === 1 ? rs[0].f(x) : null;
}
const sortQ = (xs: Q[]) => [...xs].sort((a, b) => a.cmp(b)).filter((x, i, a) => i === 0 || !x.eq(a[i - 1]));
/** Soluciones de f(x) = k; null si son infinitas (un tramo horizontal) o alguna no es racional. */
function solutions(runs: Run[], k: Q): Q[] | null {
  const out: Q[] = [];
  for (const r of runs) {
    if (r.inc === 0) {
      if (!r.f(anyX(r)).eq(k)) continue;
      if (r.a && r.b && r.a.eq(r.b)) out.push(r.a); else return null;
      continue;
    }
    const x = r.solve(k);
    if (x === 'irr') return null;
    if (x && inRun(r, x)) out.push(x);
  }
  return sortQ(out);
}
type Op = '>' | '>=' | '<' | '<=';
/** {x : f(x) op k}; null si un cruce no es racional. */
function where(runs: Run[], k: Q, op: Op): RealSet | null {
  const parts: Interval[] = [];
  const test = (y: Q) => { const c = y.cmp(k); return op === '>' ? c > 0 : op === '>=' ? c >= 0 : op === '<' ? c < 0 : c <= 0; };
  for (const r of runs) {
    const I = xInt(r);
    if (r.inc === 0) { if (test(r.f(anyX(r)))) parts.push(I); continue; }
    const x = r.solve(k);
    if (x === 'irr') return null;
    if (x === null) { if (test(r.f(anyX(r)))) parts.push(I); continue; }
    const right = (op === '>' || op === '>=') === (r.inc > 0), incl = op === '>=' || op === '<=';
    parts.push(...intersection([I], [right ? iv(x, incl, null, false) : iv(null, false, x, incl)]));
  }
  return normalize(parts);
}
/** Valores de y que la función toma en dos o más puntos (recta horizontal). */
function multiY(runs: Run[]): RealSet {
  const ims = runs.map(image), parts: Interval[] = [];
  for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) parts.push(...intersection(ims[i], ims[j]));
  for (const r of runs) if (r.inc === 0 && !(r.a && r.b && r.a.eq(r.b))) parts.push(...ims[runs.indexOf(r)]);
  return normalize(parts);
}

// ===================== Escritura =====================

const sn = (v: number) => String(v);
/** Número entero o de media unidad, en LaTeX. */
const half = (v: number) => (Number.isInteger(v) ? sn(v) : Q.of(Math.round(v * 2), 2).tex());
const ptT = (x: number | Q, y: number | Q) => `\\left(${typeof x === 'number' ? sn(x) : x.tex()},\\ ${typeof y === 'number' ? sn(y) : y.tex()}\\right)`;
const S = (s: RealSet) => realsTex(s);

function pieceName(p: Piece): string {
  if (p.k === 'pt') return 'Punto aislado';
  if (p.k === 'rat') return 'Rama de hipérbola';
  const arrows = (p.e1 === 'a' ? 1 : 0) + (p.e2 === 'a' ? 1 : 0);
  if (p.k === 'lin') return arrows === 2 ? 'Recta' : arrows === 1 ? 'Semirrecta' : 'Segmento';
  return arrows ? 'Parábola' : 'Arco de parábola';
}
const pieceX = (p: Piece) => domainOf(runsOf(p));
const pieceY = (p: Piece) => rangeOf(runsOf(p));

// ===================== Dibujo =====================

const BOX = [-7, 7, -7, 7], LIM = 6.7;
const yOf = (p: Piece, x: number): number => {
  if (p.k === 'lin') return p.y1 + ((p.y2 - p.y1) / (p.x2 - p.x1)) * (x - p.x1);
  if (p.k === 'par') return p.a * (x - p.h) ** 2 + p.K;
  if (p.k === 'rat') return p.n / (x - p.p) + p.q;
  return p.y;
};
const arrowOf = (s: boolean, e: boolean): 'start' | 'end' | 'both' | undefined => (s && e ? 'both' : s ? 'start' : e ? 'end' : undefined);
/** Muestra x de `x0` a `x1` y se queda con el tramo continuo dentro de la ventana. */
function sampled(p: Piece, x0: number, x1: number): number[][] {
  const out: number[][] = [], n = Math.max(8, Math.ceil((x1 - x0) / 0.04));
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
  // El vértice de una parábola, exacto (el punto más alto o más bajo del dibujo).
  if (p.k === 'par' && p.h > x0 && p.h < x1) xs.push(p.h);
  // Hasta el borde de la ventana: donde la curva sale (o entra) se busca el cruce con |y| = LIM por bisección,
  // para que la flecha quede en el borde y no antes (cerca de una asíntota vertical la curva sube muy rápido).
  const inside = (x: number) => Math.abs(yOf(p, x)) <= LIM && Math.abs(x) <= LIM;
  const edge = (a: number, b: number) => { for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (inside(m)) a = m; else b = m; } return a; };
  const sx = xs.sort((a, b) => a - b);
  sx.forEach((x, i) => {
    if (i > 0 && inside(x) !== inside(sx[i - 1])) { const e = inside(x) ? edge(x, sx[i - 1]) : edge(sx[i - 1], x); out.push([e, yOf(p, e)]); }
    if (inside(x)) out.push([x, yOf(p, x)]);
  });
  out.sort((a, b) => a[0] - b[0]);
  // Cerca de la asíntota de una rama de hipérbola, la muestra puede quedarse corta: se añade el cruce exacto.
  if (p.k === 'rat') for (const Y of [LIM, -LIM]) { const x = p.p + p.n / (Y - p.q); if ((p.side === 'R' ? x > p.p : x < p.p) && Math.abs(x) <= LIM && x >= x0 && x <= x1) out.push([x, Y]); }
  out.sort((a, b) => a[0] - b[0]);
  return out.filter((q0, i) => i === 0 || Math.hypot(q0[0] - out[i - 1][0], q0[1] - out[i - 1][1]) > 1e-6);
}
function pieceItems(p: Piece, mark = false): PlotItem[] {
  if (p.k === 'pt') return [];
  if (p.k === 'rat') {
    const pts = p.side === 'R' ? sampled(p, p.p + 0.001, LIM) : sampled(p, -LIM, p.p - 0.001);
    return [{ t: 'path', pts, arrow: 'both', mark }];
  }
  if (p.k === 'lin') {
    const ext = (x: number, y: number, dx: number, dy: number) => {
      let t = Infinity;
      if (dx) t = Math.min(t, ((dx > 0 ? LIM : -LIM) - x) / dx);
      if (dy) t = Math.min(t, ((dy > 0 ? LIM : -LIM) - y) / dy);
      return [x + t * dx, y + t * dy];
    };
    const a = p.e1 === 'a' ? ext(p.x1, p.y1, p.x1 - p.x2, p.y1 - p.y2) : [p.x1, p.y1];
    const b = p.e2 === 'a' ? ext(p.x2, p.y2, p.x2 - p.x1, p.y2 - p.y1) : [p.x2, p.y2];
    return [{ t: 'path', pts: [a, b], arrow: arrowOf(p.e1 === 'a', p.e2 === 'a'), mark }];
  }
  return [{ t: 'path', pts: sampled(p, p.e1 === 'a' ? -LIM : p.x1, p.e2 === 'a' ? LIM : p.x2), arrow: arrowOf(p.e1 === 'a', p.e2 === 'a'), mark }];
}
/** Puntos de los extremos: los huecos primero y, encima, los rellenos. */
function endItems(ps: Piece[]): PlotItem[] {
  const open: PlotItem[] = [], closed: PlotItem[] = [];
  for (const p of ps) {
    if (p.k === 'pt') { closed.push({ t: 'pt', p: [p.x, p.y] }); continue; }
    if (p.k === 'rat') continue;
    for (const [x, e] of [[p.x1, p.e1], [p.x2, p.e2]] as [number, End][]) {
      if (e === 'a') continue;
      (e === 'c' ? closed : open).push({ t: 'pt', p: [x, yOf(p, x)], ...(e === 'o' ? { open: true } : {}) });
    }
  }
  // Un hueco tapado por un punto relleno (o repetido) no se dibuja: el punto sí pertenece a la gráfica.
  const key = (i: PlotItem) => (i.t === 'pt' ? i.p.join(',') : '');
  const filled = new Set(closed.map(key));
  const seen = new Set<string>();
  return [...open.filter(i => !filled.has(key(i))), ...closed].filter(i => !seen.has(key(i)) && !!seen.add(key(i)));
}
function asymptotes(ps: Piece[]): PlotItem[] {
  return ps.flatMap((p): PlotItem[] => (p.k !== 'rat' ? [] : [
    { t: 'path', pts: [[p.p, -LIM], [p.p, LIM]], dash: true },
    { t: 'path', pts: p.side === 'R' ? [[p.p, p.q], [LIM, p.q]] : [[-LIM, p.q], [p.p, p.q]], dash: true },
  ]));
}
const fig = (items: PlotItem[], caption: string): PlotSpec => ({ dim: 2, box: BOX, items, caption, minor: 1 });
const graphItems = (ps: Piece[], mark = false) => [...asymptotes(ps), ...ps.flatMap(p => pieceItems(p, mark)), ...endItems(ps)];
/** Un conjunto de ℝ dibujado sobre un eje (dominio en el eje x, rango en el eje y). */
function setOnAxis(s: RealSet, axis: 'x' | 'y'): PlotItem[] {
  const at = (v: number) => (axis === 'x' ? [v, 0] : [0, v]);
  const out: PlotItem[] = [], ends: PlotItem[] = [];
  for (const i of s) {
    const lo = i.lo ? i.lo.toNumber() : -LIM, hi = i.hi ? i.hi.toNumber() : LIM;
    if (i.lo && i.hi && i.lo.eq(i.hi)) { ends.push({ t: 'pt', p: at(lo), mark: true }); continue; }
    out.push({ t: 'path', pts: [at(Math.max(lo, -LIM)), at(Math.min(hi, LIM))], mark: true, arrow: arrowOf(!i.lo, !i.hi) });
    if (i.lo) ends.push({ t: 'pt', p: at(lo), mark: true, ...(i.loC ? {} : { open: true }) });
    if (i.hi) ends.push({ t: 'pt', p: at(hi), mark: true, ...(i.hiC ? {} : { open: true }) });
  }
  return [...out, ...ends.filter(e => e.t === 'pt' && e.open), ...ends.filter(e => e.t === 'pt' && !e.open)];
}

// ===================== Funciones por tramos al azar =====================

const inBox = (v: number) => Math.abs(v) <= 6;
/** Tramos de izquierda a derecha, sin dos puntos sobre la misma vertical (es función). */
function genF(r: Rng, d: Difficulty, opts: { rat?: boolean } = {}): Piece[] | null {
  const ps: Piece[] = [];
  const n = d === 1 ? 1 : d === 2 ? 2 : r.int(2, 3);
  const ratSide = opts.rat ? r.pick(['L', 'R'] as const) : null;
  let x = d === 1 ? r.int(-4, -1) : r.int(-6, -4);
  let prev: { y: number; e: End; mode: 'cont' | 'jump' | 'hole' } | null = null;
  if (ratSide === 'L') {
    const p = r.int(-3, -1), nn = r.pick([1, 2, -1, -2, 4]), qq = r.int(-3, 3);
    ps.push({ k: 'rat', n: nn, p, q: qq, side: 'L' });
    x = p + (r.bool(0.6) ? 0 : 1);
  }
  const count = ratSide ? Math.max(1, n - 1) : n;
  for (let i = 0; i < count; i++) {
    const first = i === 0 && !ratSide, last = i === count - 1 && ratSide !== 'R';
    const w = d === 1 ? r.int(3, 6) : r.int(2, 4);
    const x1 = x, x2 = x + w;
    if (x2 > 6) return null;
    // Cómo termina este tramo y empieza el siguiente.
    const mode: 'gap' | 'cont' | 'jump' | 'hole' = last ? 'gap' : d === 2 ? r.pick(['gap', 'jump', 'cont'] as const) : r.pick(['gap', 'jump', 'cont', 'hole'] as const);
    let e1: End = prev ? (prev.mode === 'hole' ? 'o' : prev.e === 'c' ? 'o' : 'c') : first && d >= 3 && r.bool(0.5) ? 'a' : r.pick(['c', 'o'] as const);
    if (ratSide === 'L' && i === 0 && x1 === (ps[0] as { p: number }).p) e1 = r.pick(['c', 'o'] as const);
    let e2: End = mode === 'jump' || mode === 'cont' ? r.pick(['c', 'o'] as const) : mode === 'hole' ? 'o' : last && d >= 3 && r.bool(0.5) ? 'a' : r.pick(['c', 'o'] as const);
    if (mode === 'cont') e2 = 'c';
    if (d === 1 && r.bool(0.5)) { e1 = 'c'; e2 = r.bool(0.5) ? 'c' : e2; }
    const contY = prev && prev.mode === 'cont' ? prev.y : null;
    let piece: Piece;
    if ((d >= 2 || r.bool(0.4)) && r.bool(0.45)) {
      const a = r.pick([1, -1]), h = r.int(x1, x2);
      const span = Math.max((x1 - h) ** 2, (x2 - h) ** 2);
      if (span > 9) return null;
      let K: number;
      if (contY !== null) K = contY - a * (x1 - h) ** 2;
      else K = a > 0 ? r.int(-5, 5 - span) : r.int(-5 + span, 5);
      piece = { k: 'par', a, h, K, x1, x2, e1, e2 };
      if (![x1, x2, h].every(t => inBox(yOf(piece, t)) && Math.abs(yOf(piece, t)) <= 5)) return null;
    } else {
      const y1 = contY ?? r.int(-5, 5);
      let y2 = r.int(-5, 5);
      if (y2 === y1 && (d === 1 || r.bool(0.7) || e1 === 'a' || e2 === 'a')) y2 = y1 + (y1 < 3 ? r.int(1, 3) : -r.int(1, 3));
      piece = { k: 'lin', x1, y1, x2, y2, e1, e2 };
    }
    ps.push(piece);
    const yEnd = yOf(piece, x2);
    if (mode === 'gap') x = x2 + r.int(1, 2);
    else x = x2;
    prev = mode === 'gap' ? null : { y: yEnd, e: e2, mode };
    // Punto aislado en un hueco (relleno en otra altura) o en un espacio entre tramos.
    if (mode === 'hole' && r.bool(0.6)) {
      let yp = r.int(-5, 5); while (yp === yEnd) yp = r.int(-5, 5);
      ps.push({ k: 'pt', x: x2, y: yp });
    } else if (mode === 'gap' && !last && d >= 2 && x - x2 >= 2 && r.bool(0.4)) {
      ps.push({ k: 'pt', x: x2 + 1, y: r.int(-5, 5) });
    }
  }
  if (ratSide === 'R') {
    const p = x, nn = r.pick([1, 2, -1, -2, 4]), qq = r.int(-3, 3);
    if (p > 3) return null;
    ps.push({ k: 'rat', n: nn, p, q: qq, side: 'R' });
  }
  // Un salto debe verse (alturas distintas); con «cont» el siguiente tramo empieza a la misma altura.
  const runs = allRuns(ps);
  for (const r0 of runs) for (const r1 of runs) if (r0 !== r1) {
    const I = intersection([xInt(r0)], [xInt(r1)]);
    if (I.length) return null; // dos puntos en la misma vertical
  }
  return ps;
}
function genFunction(r: Rng, d: Difficulty, opts: { rat?: boolean } = {}): Piece[] {
  for (let k = 0; k < 400; k++) { const ps = genF(r, d, opts); if (ps) return ps; }
  return [{ k: 'lin', x1: -3, y1: -2, x2: 3, y2: 4, e1: 'c', e2: 'o' }];
}

const LEGEND = 'Un punto relleno pertenece a la gráfica y uno hueco no; una flecha indica que la gráfica sigue indefinidamente en esa dirección.';
const legend = (ps: Piece[]) => `${LEGEND}${ps.some(p => p.k === 'rat') ? ' Las rectas punteadas son asíntotas (no forman parte de la gráfica).' : ''}`;
const ivPart = (key: string, title: string, prompt: string, target: RealSet): ProofPart => ({ key, title, prompt, spec: { kind: 'interval', target, label: title }, answerTex: S(target) });
const numPart = (key: string, title: string, prompt: string, value: Q, all: { value: Q; message: string }[] = []): ProofPart => {
  // Una trampa que coincide con la respuesta (o con otra trampa) no distingue nada: fuera.
  const traps = all.filter((t, i) => !t.value.eq(value) && all.findIndex(u => u.value.eq(t.value)) === i);
  return { key, title, prompt, spec: { kind: 'number', value, label: title, ...(traps.length ? { traps } : {}), wrong: 'Busque en la gráfica el punto relleno que está sobre ese valor de $x$.' }, answerTex: value.tex() };
};
const realsPart = (key: string, title: string, prompt: string, xs: Q[]): ProofPart =>
  ({ key, title, prompt, spec: { kind: 'reals', targets: xs.map(x => x.tex()), label: title, noun: ['valor', 'valores'] }, answerTex: xs.length ? xs.map(x => x.tex()).join(',\\ ') : '\\text{ninguno}' });
/** «lhs = rhs» en dos renglones (cabe en el celular). */
const two = (lhs: string, ...rhs: string[]) => `\\begin{aligned} &${lhs} \\\\ ${rhs.map(x => `&= ${x}`).join(' \\\\ ')} \\end{aligned}`;
const unionTex = (sets: RealSet[]) => sets.map(S).join(' \\cup ');

function pieceTable(ps: Piece[]): Step {
  return {
    text: 'Cada tramo de la gráfica, con los valores de $x$ que cubre (su sombra sobre el eje $x$) y los de $y$ (su sombra sobre el eje $y$):',
    table: { head: ['Tramo', '$x$', '$y$'], rows: ps.map(p => [pieceName(p), `$${S(pieceX(p))}$`, `$${S(pieceY(p))}$`]) },
  };
}

// ===================== f-gread: dominio y rango =====================

function buildRead(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'f-gread', seed, difficulty: d };
  const ps = genFunction(r, d, { rat: d === 4 && r.bool(0.6) });
  const runs = allRuns(ps), D = domainOf(runs), R = rangeOf(runs);
  const xs = ps.map(pieceX), ys = ps.map(pieceY);
  const holes = ps.flatMap(p => (p.k === 'lin' || p.k === 'par' ? ([[p.x1, p.e1], [p.x2, p.e2]] as [number, End][]) : [])).filter(([x, e]) => e === 'o' && !contains(D, q(x)));
  const steps: Step[] = [
    pieceTable(ps),
    { text: `El **dominio** son todos los $x$ que tienen un punto de la gráfica encima o debajo: la unión de los valores de $x$ de los tramos.${holes.length ? ` En $x = ${[...new Set(holes.map(h => h[0]))].join(',\\ ')}$ el extremo es un punto hueco y ningún otro tramo lo cubre: ese valor queda fuera.` : ''}`, math: ps.length > 1 ? two('\\operatorname{Dom} f', unionTex(xs), S(D)) : `\\operatorname{Dom} f = ${S(D)}` },
    { text: `El **rango** son todos los $y$ que alcanza la gráfica: la unión de los valores de $y$ de los tramos (los que se enciman se juntan).${ps.some(p => p.k === 'rat') ? ' Una rama de hipérbola se acerca a su asíntota horizontal sin tocarla: ese valor de $y$ no lo alcanza esa rama.' : ''}${ps.some(p => p.k === 'par') ? ' En un arco de parábola, el vértice da el valor más alto o más bajo del arco.' : ''}`, math: ps.length > 1 ? two('\\operatorname{Rango} f', unionTex(ys), S(R)) : `\\operatorname{Rango} f = ${S(R)}` },
    { text: 'La gráfica con el dominio resaltado sobre el eje $x$ y el rango sobre el eje $y$:', plot: fig([...graphItems(ps), ...setOnAxis(D, 'x'), ...setOnAxis(R, 'y')], 'Gráfica de f con su dominio y su rango sobre los ejes.') },
  ];
  const ex = multiExercise(base, {
    prompt: `La figura es la gráfica de una función $f$. ${legend(ps)} Escriba su **dominio** y su **rango** con intervalos.`,
    parts: [ivPart('dom', 'Dominio', 'Dominio de $f$ (una varios intervalos con $\\cup$; un punto suelto va entre llaves)', D), ivPart('ran', 'Rango', 'Rango de $f$', R)],
    hints: [
      'El dominio es la «sombra» de la gráfica sobre el eje $x$; el rango, su sombra sobre el eje $y$.',
      'Revise cada extremo: con punto relleno se incluye (corchete) y con punto hueco no (paréntesis), salvo que otro tramo cubra ese valor. Con flecha, el intervalo llega hasta $-\\infty$ o $\\infty$.',
    ],
    steps,
  });
  return { ...ex, plot: fig(graphItems(ps), 'Gráfica de la función f.') };
}

export const fnGraphRead: Generator = {
  id: 'f-gread', topic: 'functions', title: 'Dominio y rango en la gráfica',
  description: 'Leer el dominio y el rango de una función en su gráfica: segmentos y arcos de parábola con puntos rellenos o huecos; en Normal, dos tramos con saltos o puntos aislados; en Intermedio, semirrectas y parábolas que siguen indefinidamente y huecos; en Difícil, ramas de hipérbola con sus asíntotas.',
  generate(r, t, seed) { return buildRead(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildRead(r, 1, seed); },
};

// ===================== f-gvals: valores, ceros y signos =====================

/** Abscisas enteras donde la función está definida con valor entero dentro de la ventana (legible en la cuadrícula). */
const intXs = (runs: Run[]) => Array.from({ length: 13 }, (_, i) => i - 6).filter(x => { const v = valueAt(runs, q(x)); return v !== null && v.isInt() && Math.abs(v.toNumber()) <= 6; });
/** Enteros y dentro de la ventana: se leen en la cuadrícula (un corte fuera del dibujo no se puede leer). */
const onGrid = (x: Q) => x.isInt() && Math.abs(x.toNumber()) <= 6;
const allInt = (xs: Q[]) => xs.every(onGrid);
const setInt = (s: RealSet) => s.every(i => (!i.lo || onGrid(i.lo)) && (!i.hi || onGrid(i.hi)));

function buildVals(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'f-gvals', seed, difficulty: d };
  for (let tries = 0; ; tries++) {
    const ps = genFunction(r, d, { rat: d === 4 && r.bool(0.3) });
    const runs = allRuns(ps), X = intXs(runs);
    if (X.length < 3 && tries < 300) continue;
    const val = (x: number) => valueAt(runs, q(x))!;
    const parts: ProofPart[] = [], steps: Step[] = [], hints: string[] = [], extra: PlotItem[] = [];
    // Puntos de salto: un extremo hueco y otro relleno en la misma vertical.
    const jumps = ps.flatMap(p => (p.k === 'lin' || p.k === 'par' ? ([[p.x2, p.e2, yOf(p, p.x2)], [p.x1, p.e1, yOf(p, p.x1)]] as [number, End, number][]) : [])).filter(([x, e, y]) => e === 'o' && runs.some(rr => inRun(rr, q(x))) && !val(x).eq(q(y)));
    const valueStep = (x: number) => {
      const j = jumps.find(t => t[0] === x);
      return j ? `Sobre $x = ${x}$ hay un salto: el punto **relleno** es $${ptT(x, val(x))}$ (el hueco $${ptT(x, j[2])}$ no pertenece a la gráfica), así que $f(${x}) = ${val(x).tex()}$.`
        : `Sobre $x = ${x}$, la gráfica pasa por $${ptT(x, val(x))}$: $f(${x}) = ${val(x).tex()}$.`;
    };
    const trapsAt = (x: number) => jumps.filter(t => t[0] === x).map(t => ({ value: q(t[2]), message: `Ese es el punto hueco sobre $x = ${x}$, que no pertenece a la gráfica; $f(${x})$ es la altura del punto relleno.` }));
    if (d <= 2) {
      const pool = d === 2 && jumps.length ? [jumps[0][0], ...r.shuffle(X.filter(x => x !== jumps[0][0]))] : r.shuffle(X);
      const [a, b] = pool;
      parts.push(numPart('fa', `Valor en x = ${a}`, `$f(${a})$`, val(a), trapsAt(a)));
      if (d === 1) parts.push(numPart('fb', `Valor en x = ${b}`, `$f(${b})$`, val(b), trapsAt(b)));
      steps.push({ text: valueStep(a) }, ...(d === 1 ? [{ text: valueStep(b) }] : []));
      extra.push({ t: 'pt', p: [a, val(a).toNumber()], label: `(${a}, ${val(a).toNumber()})`, mark: true });
      if (d === 1) extra.push({ t: 'pt', p: [b, val(b).toNumber()], mark: true });
    }
    if (d === 1 || d === 3) {
      const z = solutions(runs, Q.ZERO);
      if (!z || !allInt(z) || (d === 1 && !z.length && tries < 200)) continue;
      parts.push(realsPart('zeros', 'Ceros', 'Ceros de $f$: los $x$ con $f(x) = 0$, separados por comas (escriba «ninguno» si no hay)', z));
      steps.push({ text: z.length ? `Los ceros son las abscisas donde la gráfica toca o cruza el eje $x$ (con punto relleno o dentro de un tramo): $${z.map(t => `x = ${t.tex()}`).join(',\\ ')}$.` : 'La gráfica no toca el eje $x$ en ningún punto que le pertenezca: $f$ no tiene ceros.' });
      extra.push(...z.map((t): PlotItem => ({ t: 'pt', p: [t.toNumber(), 0], mark: true })));
    }
    if (d === 2) {
      const ks = r.shuffle(Array.from({ length: 11 }, (_, i) => i - 5)).filter(k => { const s = solutions(runs, q(k)); return s && s.length >= 1 && allInt(s); });
      const k = ks.find(k0 => (solutions(runs, q(k0)) ?? []).length >= 2) ?? ks[0];
      if (k === undefined) continue;
      const s = solutions(runs, q(k))!;
      parts.push(realsPart('sol', `Soluciones de f(x) = ${k}`, `Todos los $x$ con $f(x) = ${k}$, separados por comas`, s));
      steps.push({ text: `Trazamos la recta horizontal $y = ${k}$: corta la gráfica (en puntos que le pertenecen) en $${s.map(t => ptT(t, k)).join(',\\ ')}$. Las soluciones son las abscisas: $${s.map(t => `x = ${t.tex()}`).join(',\\ ')}$.` });
      extra.push({ t: 'path', pts: [[-LIM, k], [LIM, k]], dash: true }, ...s.map((t): PlotItem => ({ t: 'pt', p: [t.toNumber(), k], mark: true })));
    }
    if (d === 3) {
      const op = r.pick(['>', '<'] as const);
      const W = where(runs, Q.ZERO, op);
      if (!W || !setInt(W) || !W.length) continue;
      parts.push(ivPart('sign', op === '>' ? 'f(x) > 0' : 'f(x) < 0', `Conjunto de los $x$ con $f(x) ${op} 0$`, W));
      steps.push({ text: `$f(x) ${op} 0$ donde la gráfica está ${op === '>' ? 'arriba' : 'abajo'} del eje $x$. Los ceros no cuentan (ahí $f(x) = 0$), y los puntos huecos tampoco (no pertenecen a la gráfica):`, math: two(`\\{x : f(x) ${op} 0\\}`, S(W)) });
      extra.push(...setOnAxis(W, 'x'));
    }
    if (d === 4) {
      const inc = runs.filter(rr => rr.inc > 0);
      const touching = inc.some(a => inc.some(b => a !== b && a.b && b.a && a.b.eq(b.a)));
      if (!inc.length || touching) continue;
      const I = normalize(inc.map(rr => iv(rr.a, false, rr.b, false)));
      if (!setInt(I)) continue;
      parts.push(ivPart('inc', 'Crecimiento', 'Intervalo(s) donde $f$ es creciente, abiertos (una varios con $\\cup$)', I));
      steps.push({ text: 'Al recorrer la gráfica de izquierda a derecha, $f$ crece en los tramos que suben. Se escriben con intervalos abiertos:', math: `${S(I)}` });
      const k = r.int(-3, 3), op = r.pick(['>=', '<='] as const);
      const W = where(runs, q(k), op);
      if (!W || !setInt(W) || !W.length) continue;
      const opT = op === '>=' ? '\\ge' : '\\le';
      parts.push(ivPart('pre', 'Desigualdad', `Conjunto de los $x$ con $f(x) ${opT} ${k}$`, W));
      steps.push({ text: `$f(x) ${opT} ${k}$ donde la gráfica está sobre la recta $y = ${k}$ o ${op === '>=' ? 'arriba' : 'abajo'} de ella (los cortes con la recta sí cuentan, si son puntos de la gráfica):`, math: two(`\\{x : f(x) ${opT} ${k}\\}`, S(W)) });
      extra.push({ t: 'path', pts: [[-LIM, k], [LIM, k]], dash: true }, ...setOnAxis(W, 'x'));
      // a con f(a) también en la lista: así f(f(a)) se lee en la cuadrícula; mejor si a ≠ f(a).
      const good = X.filter(x => X.includes(val(x).toNumber()));
      const a0 = good.filter(x => val(x).toNumber() !== x);
      if (!good.length) continue;
      const a = r.pick(a0.length ? a0 : good), fa = val(a);
      const ffa = val(fa.toNumber());
      parts.push(numPart('ff', `f(f(${a}))`, `$f(f(${a}))$`, ffa, [{ value: fa, message: `Ese es $f(${a})$; falta aplicar $f$ otra vez, ahora en $x = ${fa.tex()}$.` }, ...trapsAt(fa.toNumber())]));
      steps.push({ text: `De adentro hacia afuera: ${valueStep(a)} Luego, ${valueStep(fa.toNumber()).replace(/^S/, 's')} Así, $f(f(${a})) = ${ffa.tex()}$.` });
    }
    hints.push('Para leer $f(a)$, suba o baje desde $x = a$ hasta la gráfica: cuenta el punto relleno, no el hueco.');
    hints.push(d === 4 ? 'Para un conjunto como $\\{x : f(x) \\ge k\\}$, trace la recta $y = k$ y mire sobre qué valores de $x$ la gráfica está en ella o arriba.' : 'Los ceros son los cortes de la gráfica con el eje $x$; las soluciones de $f(x) = k$, los cortes con la recta horizontal $y = k$.');
    steps.push({ text: 'La gráfica con lo que se leyó resaltado:', plot: fig([...graphItems(ps), ...extra], 'Gráfica de f con los valores leídos.') });
    const ex = multiExercise(base, { prompt: `La figura es la gráfica de una función $f$. ${legend(ps)} Responda leyendo la gráfica.`, parts, hints, steps });
    return { ...ex, plot: fig(graphItems(ps), 'Gráfica de la función f.') };
  }
}

export const fnGraphValues: Generator = {
  id: 'f-gvals', topic: 'functions', title: 'Valores y signo en la gráfica',
  description: 'Leer en la gráfica de una función sus valores (el punto relleno, no el hueco, en un salto) y sus ceros; en Normal, las soluciones de f(x) = k con una recta horizontal; en Intermedio, dónde es positiva o negativa; en Difícil, dónde crece, el conjunto {x : f(x) ≥ k} y la composición f(f(a)).',
  generate(r, t, seed) { return buildVals(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildVals(r, 1, seed); },
};

// ===================== f-vline: ¿es función? =====================

const YES = 'si', NO = 'no';
const fnChoice = (key: string, title: string, prompt: string, yes: string, no: string, ok: boolean): ProofPart =>
  ({ key, title, prompt, spec: { kind: 'choice', options: [{ id: YES, label: yes }, { id: NO, label: no }], correct: ok ? YES : NO }, answerTex: ok ? YES : NO });

interface Rel { items: PlotItem[]; bad: RealSet; why: string; /** y cuya recta horizontal corta en 2 o más puntos, y un ejemplo */ hor: RealSet; hex?: { y: number; xs: number[] }; /** recta vertical de ejemplo y sus dos (o más) cortes */ ex?: { x: number; ys: number[] }; fn?: Piece[] }

/** Prueba de la recta horizontal en tramos que son funciones de x: el conjunto y una recta de ejemplo (entera). */
function horOf(ps: Piece[]): { hor: RealSet; hex?: { y: number; xs: number[] } } {
  const runs = allRuns(ps), hor = multiY(runs);
  for (let y = -6; y <= 6; y++) {
    const s = solutions(runs, q(y));
    if (s && s.length >= 2 && contains(hor, q(y))) return { hor, hex: { y, xs: s.map(t => t.toNumber()) } };
  }
  return { hor };
}

function relation(r: Rng, d: Difficulty): Rel {
  const kinds = d <= 2 ? ['fn', 'fn', 'circ', 'side', 'vseg'] : d === 3 ? ['fn', 'fn', 'overlap', 'jump', 'touch', 'circ', 'side'] : ['overlap', 'overlap', 'jump', 'circ', 'side'];
  const k = r.pick(kinds);
  if (k === 'circ') {
    const R0 = r.int(2, 4), h = r.int(-5 + R0, 5 - R0), K = r.int(-5 + R0, 5 - R0);
    const pts = Array.from({ length: 121 }, (_, i) => { const t = (2 * Math.PI * i) / 120; return [h + R0 * Math.cos(t), K + R0 * Math.sin(t)]; });
    return { items: [{ t: 'path', pts, closed: true }], bad: [iv(q(h - R0), false, q(h + R0), false)], hor: [iv(q(K - R0), false, q(K + R0), false)], hex: { y: K, xs: [h - R0, h + R0] }, why: `una circunferencia de centro $${ptT(h, K)}$ y radio $${R0}$: cada recta vertical entre $x = ${h - R0}$ y $x = ${h + R0}$ (sin incluirlos) la corta en dos puntos, arriba y abajo del centro; en $x = ${h - R0}$ y $x = ${h + R0}$ la toca en uno solo.`, ex: { x: h, ys: [K + R0, K - R0] } };
  }
  if (k === 'side') {
    const a = r.pick([1, -1]), h = r.int(-3, 3), K = r.int(-3, 3);
    const pts: number[][] = [];
    for (let y = K - 3; y <= K + 3 + 1e-9; y += 0.05) { const x = a * (y - K) ** 2 + h; if (Math.abs(x) <= LIM && Math.abs(y) <= LIM) pts.push([x, y]); }
    const bad = a > 0 ? [iv(q(h), false, null, false)] : [iv(null, false, q(h), false)];
    return { items: [{ t: 'path', pts, arrow: 'both' }], bad, hor: EMPTY, why: `una parábola «acostada» (abre hacia la ${a > 0 ? 'derecha' : 'izquierda'}, con vértice $${ptT(h, K)}$): cada recta vertical con $x ${a > 0 ? '>' : '<'} ${h}$ la corta en dos puntos, uno arriba y otro abajo del vértice.`, ex: { x: h + a, ys: [K + 1, K - 1] } };
  }
  if (k === 'vseg') {
    const c = r.int(-4, 4), y1 = r.int(-5, -1), y2 = r.int(1, 5);
    return { items: [{ t: 'path', pts: [[c, y1], [c, y2]] }, { t: 'pt', p: [c, y1] }, { t: 'pt', p: [c, y2] }], bad: [point(q(c))], hor: EMPTY, why: `un segmento vertical: la recta $x = ${c}$ lo contiene completo, con infinitos puntos.`, ex: { x: c, ys: [y1, y2] } };
  }
  if (k === 'fn') {
    const ps = genFunction(r, Math.min(d, 3) as Difficulty);
    return { items: graphItems(ps), bad: EMPTY, ...horOf(ps), why: 'cada recta vertical corta la gráfica a lo más en un punto (en los saltos, uno de los dos extremos es hueco).', fn: ps };
  }
  // Dos tramos: encimados (overlap), con salto y los dos extremos rellenos (jump) o que se tocan en el mismo punto (touch).
  for (;;) {
    const x1 = r.int(-6, -2), c = r.int(x1 + 2, 2), x2 = r.int(c + 2, 6);
    const yA = [r.int(-5, 5), r.int(-5, 5)];
    let A: Piece, B: Piece;
    if (k === 'overlap') {
      const o = r.int(1, Math.min(2, c - x1));
      const up = r.bool();
      A = { k: 'lin', x1, y1: yA[0], x2: c, y2: yA[1], e1: r.pick(['c', 'o'] as const), e2: r.pick(['c', 'o'] as const) };
      const yB = [r.int(-5, 5), r.int(-5, 5)];
      B = { k: 'lin', x1: c - o, y1: yB[0], x2, y2: yB[1], e1: r.pick(['c', 'o'] as const), e2: r.pick(['c', 'o'] as const) };
      // Separados en la zona donde se enciman (B arriba o abajo de A), para que haya dos puntos distintos.
      const diff = [c - o, c].map(x => yOf(B, x) - yOf(A, x));
      if (!diff.every(v => (up ? v >= 1 : v <= -1))) continue;
    } else {
      const same = k === 'touch';
      const yc = r.int(-5, 5);
      A = { k: 'lin', x1, y1: yA[0], x2: c, y2: yc, e1: r.pick(['c', 'o'] as const), e2: 'c' };
      let yb = same ? yc : r.int(-5, 5);
      if (!same && yb === yc) yb = yc + (yc < 2 ? 3 : -3);
      B = { k: 'lin', x1: c, y1: yb, x2, y2: r.int(-5, 5), e1: 'c', e2: r.pick(['c', 'o'] as const) };
      if (A.y1 === A.y2 || B.y1 === B.y2) continue;
    }
    const bad = k === 'touch' ? EMPTY : normalize(intersection([...pieceX(A)], [...pieceX(B)]));
    if (k === 'overlap' && !bad.length) continue;
    const ps = [A, B];
    // Una recta vertical de ejemplo dentro del conjunto: el punto, el extremo izquierdo si está incluido o el centro.
    const b0 = bad[0];
    const ex0 = !b0 ? 0 : b0.loC ? b0.lo!.toNumber() : (b0.lo!.toNumber() + b0.hi!.toNumber()) / 2;
    const why = k === 'overlap'
      ? `dos tramos se enciman: sobre los $x$ de $${S(bad)}$ hay un punto de cada tramo, uno arriba del otro.`
      : k === 'jump'
        ? `en $x = ${c}$ los dos extremos son puntos **rellenos** a distinta altura: la recta $x = ${c}$ corta la gráfica en dos puntos.`
        : `en $x = ${c}$ los dos tramos llegan con punto relleno, pero al **mismo** punto $${ptT(c, (A as { y2: number }).y2)}$: es un solo punto de la gráfica, así que cada recta vertical la sigue cortando a lo más una vez.`;
    return { items: graphItems(ps), bad, why, ...horOf(ps), ...(bad.length ? { ex: { x: ex0, ys: [yOf(A, ex0), yOf(B, ex0)] } } : {}), ...(k === 'touch' ? { fn: ps } : {}) };
  }
}

function buildVline(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'f-vline', seed, difficulty: d };
  for (;;) {
    // En Difícil, 6 de cada 10 son funciones, y la mitad de ellas inyectivas (escasas al azar: se buscan).
    const asFn = d === 4 && r.bool(0.6), wantInj = asFn && r.bool(0.5);
    let fnPs: Piece[] | null = null;
    if (asFn) for (let k = 0; k < 400; k++) { const ps = genFunction(r, r.pick([2, 3] as const)); if (!wantInj || !multiY(allRuns(ps)).length) { fnPs = ps; break; } }
    const rel: Rel = fnPs ? { items: graphItems(fnPs), bad: EMPTY, why: 'cada recta vertical corta la gráfica a lo más en un punto.', fn: fnPs, ...horOf(fnPs) } : relation(r, d);
    const isFn = !rel.bad.length;
    const parts: ProofPart[] = [fnChoice('fn', 'Función', '¿La gráfica es la de una función $y = f(x)$?', 'Sí es función', 'No es función', isFn)];
    if (d >= 2) parts.push(ivPart('bad', 'Recta vertical', 'Conjunto de los $x$ cuya recta vertical corta la gráfica en más de un punto (escriba $\\varnothing$ si no hay)', rel.bad));
    const extra: PlotItem[] = [];
    const steps: Step[] = [{ text: 'Prueba de la recta vertical: una gráfica es la de una función si y solo si **ninguna** recta vertical la corta en más de un punto (a cada $x$ le toca a lo más un $y$).' }];
    steps.push({ text: `${isFn ? 'Sí es función' : 'No es función'}: ${rel.why}`, ...(d >= 2 ? { math: two('\\{x : \\text{2 o más cortes}\\}', S(rel.bad)) } : {}) });
    if (rel.ex) extra.push({ t: 'path', pts: [[rel.ex.x, -LIM], [rel.ex.x, LIM]], dash: true, mark: true }, ...rel.ex.ys.map((y): PlotItem => ({ t: 'pt', p: [rel.ex!.x, y], mark: true })));
    if (d === 4) {
      // Siempre las mismas partes (no delatan si es función): inyectividad, con «no aplica», y la recta horizontal.
      const M = rel.hor, inj = isFn && !M.length;
      if (!setInt(M) || (M.length && !rel.hex)) continue;
      parts.push({ key: 'iny', title: 'Inyectividad', prompt: 'Si la gráfica es la de una función, ¿es inyectiva (uno a uno)? Si no es función, la pregunta no aplica.', spec: { kind: 'choice', options: [{ id: YES, label: 'Sí es inyectiva' }, { id: NO, label: 'No es inyectiva' }, { id: 'na', label: 'No aplica' }], correct: !isFn ? 'na' : inj ? YES : NO }, answerTex: !isFn ? 'na' : inj ? YES : NO });
      parts.push(ivPart('hor', 'Recta horizontal', 'Conjunto de los $y$ cuya recta horizontal corta la gráfica en más de un punto ($\\varnothing$ si no hay)', M));
      const hx = rel.hex;
      steps.push({ text: `Prueba de la recta horizontal: una función es inyectiva si y solo si ninguna recta horizontal corta su gráfica en más de un punto (dos $x$ distintos no dan el mismo $y$). ${hx ? `La recta $y = ${hx.y}$ la corta en $${hx.xs.map(t => ptT(Q.of(Math.round(t * 2), 2), hx.y)).join(',\\ ')}$` : 'Aquí cada recta horizontal la corta a lo más una vez'}${!isFn ? '; pero como **no es función**, la inyectividad no aplica.' : inj ? ': **sí es inyectiva**.' : ': **no es inyectiva**.'}`, math: two('\\{y : \\text{2 o más cortes}\\}', S(M)) });
      if (hx) extra.push({ t: 'path', pts: [[-LIM, hx.y], [LIM, hx.y]], dash: true, mark: true }, ...hx.xs.map((t): PlotItem => ({ t: 'pt', p: [t, hx.y], mark: true })));
    }
    steps.push({ text: rel.ex ? `La recta $x = ${half(rel.ex.x)}$ (resaltada) corta la gráfica en más de un punto${d === 4 && rel.hex ? `, y la recta $y = ${rel.hex.y}$ también` : ''}:` : d === 4 && rel.hex ? `La recta $y = ${rel.hex.y}$ (resaltada) corta la gráfica en más de un punto:` : 'La gráfica:', plot: fig([...rel.items, ...extra], 'Gráfica de la relación con la prueba de la recta vertical.') });
    const ex = multiExercise(base, {
      prompt: `La figura es la gráfica de una relación entre $x$ y $y$. ${LEGEND} Decida si es la gráfica de una función${d === 4 ? ' y, si lo es, si es inyectiva' : ''}.`,
      parts,
      hints: ['Imagine rectas verticales recorriendo la figura de izquierda a derecha: ¿alguna la corta en dos puntos o más?', 'En un salto, fíjese en si los extremos son rellenos o huecos: dos puntos rellenos en la misma vertical son dos puntos de la gráfica; si llegan al mismo punto, es uno solo.'],
      steps,
    });
    const plot = fig(rel.items, 'Gráfica de una relación entre x y y.');
    // En Básico hay una sola pregunta: ejercicio de opción simple (no por partes).
    if (parts.length === 1) {
      const sp = parts[0].spec as Extract<ProofPart['spec'], { kind: 'choice' }>;
      return { ...ex, answer: sp, answerTex: `\\text{${isFn ? 'Sí es función' : 'No es función'}}`, plot };
    }
    return { ...ex, plot };
  }
}

export const fnVerticalLine: Generator = {
  id: 'f-vline', topic: 'functions', title: '¿Es función? Prueba de la recta vertical',
  description: 'Decidir con la prueba de la recta vertical si una gráfica es la de una función (circunferencias, parábolas acostadas, segmentos verticales y funciones por tramos); desde Normal, los valores de x donde falla; en Intermedio, tramos encimados y saltos con los dos extremos rellenos; en Difícil, también la prueba de la recta horizontal (inyectividad).',
  generate(r, t, seed) { return buildVline(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildVline(r, 1, seed); },
};

/** Para las pruebas: el modelo exacto de las gráficas. */
export const graphModel = { genFunction, allRuns, where, solutions, valueAt, multiY, domainOf, rangeOf };
