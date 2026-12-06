// Funciones reales de los ejercicios difíciles: afines, cuadráticas y racionales simples.
// Todo se calcula de forma exacta con racionales: la imagen y la preimagen de un intervalo se
// obtienen dividiendo el dominio en tramos monótonos (en el vértice o en la asíntota vertical).
import { Q } from '../../../core/numbers/rational';
import {
  complement, EMPTY, equals, intersection, iv, normalize, point, REALS, union, type Interval, type RealSet,
} from '../../../core/sets/intervals';

export type RealFn =
  /** f(x) = m·x + b, m ≠ 0 */
  | { k: 'affine'; m: Q; b: Q }
  /** f(x) = a·(x − h)² + c, a ≠ 0 */
  | { k: 'quad'; a: Q; h: Q; c: Q }
  /** f(x) = n / (x − p) + q, n ≠ 0 */
  | { k: 'rat'; n: Q; p: Q; q: Q };

export const affine = (m: number, b: number): RealFn => ({ k: 'affine', m: Q.of(m), b: Q.of(b) });
export const quad = (a: number, h: number, c: number): RealFn => ({ k: 'quad', a: Q.of(a), h: Q.of(h), c: Q.of(c) });
export const rat = (n: number, p: number, q: number): RealFn => ({ k: 'rat', n: Q.of(n), p: Q.of(p), q: Q.of(q) });

export function evalAt(f: RealFn, x: Q): Q {
  switch (f.k) {
    case 'affine': return f.m.mul(x).add(f.b);
    case 'quad': return f.a.mul(x.sub(f.h).pow(2)).add(f.c);
    case 'rat': return f.n.div(x.sub(f.p)).add(f.q);
  }
}

/** Dominio natural (el mayor subconjunto de ℝ donde la fórmula tiene sentido). */
export const naturalDomain = (f: RealFn): RealSet => (f.k === 'rat' ? complement([point(f.p)]) : REALS);

// ── Escritura ─────────────────────────────────────────────────────────────────

/** Polinomio en x con coeficientes de mayor a menor grado: [2, -3, 1] → 2x^{2}-3x+1. */
export function polyTex(coefs: Q[], v = 'x'): string {
  const deg = coefs.length - 1;
  let out = '';
  coefs.forEach((c, i) => {
    if (c.isZero()) return;
    const p = deg - i;
    const mono = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
    const abs = c.abs();
    const coef = p > 0 && abs.isOne() ? '' : abs.tex();
    const sign = c.sign() < 0 ? '-' : out ? '+' : '';
    out += `${sign}${coef}${mono}`;
  });
  return out || '0';
}

/** Coeficientes desarrollados de la fórmula polinómica (afín o cuadrática). */
export function coefficients(f: RealFn): Q[] {
  if (f.k === 'affine') return [f.m, f.b];
  if (f.k === 'quad') return [f.a, f.a.mul(f.h).mul(Q.of(-2)), f.a.mul(f.h.pow(2)).add(f.c)];
  throw new Error('no es polinómica');
}

/** «x − 3», «x + 2» o «x». */
export function shiftTex(v: string, p: Q): string {
  if (p.isZero()) return v;
  return `${v}${p.sign() > 0 ? '-' : '+'}${p.abs().tex()}`;
}

/** «c + n/den» con los signos simplificados: «3 - \frac{2}{x}», «-\frac{4}{x-2}». */
export function plusFracTex(c: Q, n: Q, den: string): string {
  const frac = `\\frac{${n.abs().tex()}}{${den}}`;
  if (c.isZero()) return n.sign() < 0 ? `-${frac}` : frac;
  return `${c.tex()} ${n.sign() < 0 ? '-' : '+'} ${frac}`;
}

/** Fórmula tal como aparece en el enunciado: polinomio desarrollado o una sola fracción. */
export function fnTex(f: RealFn): string {
  if (f.k !== 'rat') return polyTex(coefficients(f));
  // n/(x − p) + q = (q·x + n − q·p)/(x − p)
  if (f.q.isZero()) return plusFracTex(Q.ZERO, f.n, shiftTex('x', f.p));
  const num = polyTex([f.q, f.n.sub(f.q.mul(f.p))]);
  return `\\frac{${num}}{${shiftTex('x', f.p)}}`;
}

/** Forma que deja ver la gráfica: a(x − h)² + c o n/(x − p) + q. */
export function shapeTex(f: RealFn): string {
  const tail = (c: Q) => (c.isZero() ? '' : c.sign() > 0 ? `+${c.tex()}` : `-${c.abs().tex()}`);
  if (f.k === 'affine') return fnTex(f);
  if (f.k === 'quad') {
    const sq = f.h.isZero() ? 'x^{2}' : `(${shiftTex('x', f.h)})^{2}`;
    const a = f.a.isOne() ? '' : f.a.eq(Q.of(-1)) ? '-' : f.a.tex();
    return `${a}${sq}${tail(f.c)}`;
  }
  const frac = f.n.sign() < 0 ? `-\\frac{${f.n.abs().tex()}}{${shiftTex('x', f.p)}}` : `\\frac{${f.n.tex()}}{${shiftTex('x', f.p)}}`;
  return `${frac}${tail(f.q)}`;
}

// ── Valores extendidos (con ±∞) y tramos monótonos ────────────────────────────

/** Valor extendido: número o ±∞. */
export type Ext = { v: Q } | { inf: 1 | -1 };
const extEq = (a: Ext, b: Ext) => ('v' in a && 'v' in b ? a.v.eq(b.v) : 'inf' in a && 'inf' in b && a.inf === b.inf);
const extCmp = (a: Ext, b: Ext): number => {
  if ('inf' in a) return 'inf' in b && a.inf === b.inf ? 0 : a.inf;
  if ('inf' in b) return -b.inf;
  return a.v.cmp(b.v);
};
const sgn = (q: Q) => q.sign() as 1 | -1;

/** Punto donde cambia la monotonía o la continuidad (vértice o asíntota). */
function cut(f: RealFn): Q | null { return f.k === 'quad' ? f.h : f.k === 'rat' ? f.p : null; }

/**
 * Divide un intervalo en tramos donde f es monótona. Para la cuadrática, el vértice queda en el
 * tramo izquierdo; para la racional, la asíntota se excluye (el intervalo no debería contenerla).
 */
export function monotonePieces(f: RealFn, I: Interval): Interval[] {
  const c = cut(f);
  // Solo se corta si el punto está en el interior: un vértice en un extremo no rompe la monotonía.
  const interior = c !== null && (I.lo === null || I.lo.cmp(c) < 0) && (I.hi === null || c.cmp(I.hi) < 0);
  if (c === null || !interior) return [I];
  const left = intersection([I], [iv(null, false, c, f.k === 'quad')]);
  const right = intersection([I], [iv(c, false, null, false)]);
  return [...left, ...right];
}

/** ¿f es creciente en el tramo (que no atraviesa el vértice ni la asíntota)? */
export function increasingOn(f: RealFn, P: Interval): boolean {
  if (f.k === 'affine') return f.m.sign() > 0;
  if (f.k === 'rat') return f.n.sign() < 0;
  const leftOfVertex = P.hi !== null && P.hi.cmp(f.h) <= 0;
  return leftOfVertex ? f.a.sign() < 0 : f.a.sign() > 0;
}

/** Límite de f en un extremo del tramo, acercándose desde dentro del tramo. */
export function limitAt(f: RealFn, P: Interval, side: 'lo' | 'hi'): Ext {
  const x = side === 'lo' ? P.lo : P.hi;
  const dir: 1 | -1 = side === 'lo' ? -1 : 1; // hacia dónde se va x si el extremo es infinito
  if (x === null) {
    if (f.k === 'affine') return { inf: (sgn(f.m) * dir) as 1 | -1 };
    if (f.k === 'quad') return { inf: sgn(f.a) };
    return { v: f.q };
  }
  if (f.k === 'rat' && x.eq(f.p)) {
    // desde la derecha de p (extremo izquierdo del tramo) x − p → 0⁺
    const fromRight = side === 'lo';
    return { inf: (sgn(f.n) * (fromRight ? 1 : -1)) as 1 | -1 };
  }
  return { v: evalAt(f, x) };
}

/** ¿El extremo del tramo pertenece a él y f toma allí un valor finito? */
const attained = (P: Interval, side: 'lo' | 'hi') => (side === 'lo' ? P.lo !== null && P.loC : P.hi !== null && P.hiC);

/** Imagen de un tramo monótono. */
export function imageOfPiece(f: RealFn, P: Interval): RealSet {
  if (P.lo !== null && P.hi !== null && P.lo.eq(P.hi)) return [point(evalAt(f, P.lo))];
  const a = limitAt(f, P, 'lo'), b = limitAt(f, P, 'hi');
  const inc = increasingOn(f, P);
  const [lo, loSide, hi, hiSide] = inc ? [a, 'lo', b, 'hi'] as const : [b, 'hi', a, 'lo'] as const;
  const val = (e: Ext) => ('v' in e ? e.v : null);
  return normalize([iv(val(lo), attained(P, loSide), val(hi), attained(P, hiSide))]);
}

/** Imagen f(S) de un subconjunto del dominio. */
export function image(f: RealFn, S: RealSet): RealSet {
  return union(...normalize(S).flatMap(I => monotonePieces(f, I)).map(P => imageOfPiece(f, P)));
}

/** Raíz cuadrada exacta de un racional, o null si no es un cuadrado perfecto. */
export function sqrtQ(q: Q): Q | null {
  if (q.sign() < 0) return null;
  const r = (x: bigint): bigint | null => {
    if (x < 2n) return x;
    let y = BigInt(Math.floor(Math.sqrt(Number(x))));
    while (y * y > x) y--;
    while ((y + 1n) * (y + 1n) <= x) y++;
    return y * y === x ? y : null;
  };
  const n = r(q.n), d = r(q.d);
  return n === null || d === null ? null : new Q(n, d);
}

/** x del tramo con f(x) = y (y dentro de la imagen del tramo, sin ser un límite no alcanzado). */
function inverseOn(f: RealFn, P: Interval, y: Q): Q {
  if (f.k === 'affine') return y.sub(f.b).div(f.m);
  if (f.k === 'rat') return f.p.add(f.n.div(y.sub(f.q)));
  const s = sqrtQ(y.sub(f.c).div(f.a));
  if (s === null) throw new Error('preimagen irracional');
  const right = !(P.hi !== null && P.hi.cmp(f.h) <= 0);
  return right ? f.h.add(s) : f.h.sub(s);
}

/** Preimagen f⁻¹(J) dentro del conjunto S (por defecto, el dominio natural). */
export function preimage(f: RealFn, J: RealSet, S: RealSet = naturalDomain(f)): RealSet {
  const out: Interval[] = [];
  for (const P of normalize(S).flatMap(I => monotonePieces(f, I))) {
    const inc = increasingOn(f, P);
    const ends: [Ext, Q | null][] = [[limitAt(f, P, 'lo'), P.lo], [limitAt(f, P, 'hi'), P.hi]];
    /** x correspondiente a un extremo de K: un extremo del tramo si es su límite, o la inversa. */
    const back = (y: Q | null, side: 'lo' | 'hi'): Q | null => {
      const e: Ext = y === null ? { inf: side === 'lo' ? -1 : 1 } : { v: y };
      const hit = ends.find(([lim]) => extEq(lim, e));
      if (hit) return hit[1];
      return inverseOn(f, P, y!);
    };
    for (const K of intersection(J, imageOfPiece(f, P))) {
      const xlo = back(K.lo, 'lo'), xhi = back(K.hi, 'hi');
      out.push(inc ? iv(xlo, K.loC, xhi, K.hiC) : iv(xhi, K.hiC, xlo, K.loC));
    }
  }
  return normalize(out);
}

/** ¿f es inyectiva en S? (las imágenes de sus tramos monótonos no se solapan) */
export function injectiveOn(f: RealFn, S: RealSet): boolean {
  const imgs = normalize(S).flatMap(I => monotonePieces(f, I)).map(P => imageOfPiece(f, P));
  for (let i = 0; i < imgs.length; i++) for (let j = i + 1; j < imgs.length; j++) if (!equals(intersection(imgs[i], imgs[j]), EMPTY)) return false;
  return true;
}

export { extCmp };
