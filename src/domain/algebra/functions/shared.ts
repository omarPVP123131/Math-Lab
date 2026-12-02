// Utilidades comunes de los ejercicios de funciones: funciones entre conjuntos finitos
// (diagrama sagital, tabla, pares) y explicaciones paso a paso de funciones reales.
import { canon, cmpCanon } from '../../../core/parsing';
import { Q } from '../../../core/numbers/rational';
import { normalize, toTex as realsTex, type Interval, type RealSet } from '../../../core/sets/intervals';
import type { Rng } from '../../rng';
import type { ArrowSpec, Step } from '../../types';
import { evalAt, image, imageOfPiece, increasingOn, limitAt, monotonePieces, plusFracTex, shapeTex, shiftTex, type Ext, type RealFn } from './real';

// ── Funciones entre conjuntos finitos ─────────────────────────────────────────

export interface FinFn {
  name: string;
  A: { name: string; items: string[] };
  B: { name: string; items: string[] };
  /** `map[i]`: índice en B de la imagen de A[i] */
  map: number[];
}

/** Letras del codominio (sin e, f ni i, que tienen otro significado). */
export const LETTERS = ['p', 'q', 'r', 's', 't', 'u', 'v'];
export const FN_NAMES = ['f', 'g', 'h'];

export const sortItems = (xs: string[]) => [...new Set(xs)].sort(cmpCanon);
export const setTex = (xs: string[]) => (xs.length ? `\\{${sortItems(xs).join(', ')}\\}` : '\\varnothing');
export const literal = (xs: string[]) => canon({ k: 'set', items: xs.map(v => ({ k: 'atom' as const, v })) });

export const imageOf = (f: FinFn, i: number) => f.B.items[f.map[i]];
export const rangeItems = (f: FinFn) => sortItems(f.map.map(j => f.B.items[j]));
export const isInjective = (f: FinFn) => new Set(f.map).size === f.map.length;
export const isSurjective = (f: FinFn) => new Set(f.map).size === f.B.items.length;

/** Imagen de un subconjunto (por índices de A) y preimagen de un subconjunto (por índices de B). */
export const imageSet = (f: FinFn, S: number[]) => sortItems(S.map(i => imageOf(f, i)));
export const preimageSet = (f: FinFn, T: number[]) => sortItems(f.A.items.filter((_, i) => T.includes(f.map[i])));

export function arrowSpec(f: FinFn, marks: { from?: number[]; to?: number[]; caption?: string } = {}): ArrowSpec {
  const spec: ArrowSpec = { fname: f.name, from: { ...f.A, items: [...f.A.items] }, to: { ...f.B, items: [...f.B.items] }, map: [...f.map] };
  if (marks.from?.length) spec.markFrom = marks.from;
  if (marks.to?.length) spec.markTo = marks.to;
  if (marks.caption) spec.caption = marks.caption;
  return spec;
}

export const signature = (f: FinFn) => `${f.name}\\colon ${f.A.name}\\to ${f.B.name}`;
/** «f(1) = p,\quad f(2) = q, …» (opcionalmente, solo algunos índices). */
export const imagesTex = (f: FinFn, idx: number[] = f.A.items.map((_, i) => i)) =>
  idx.map(i => `${f.name}(${f.A.items[i]}) = ${imageOf(f, i)}`).join(',\\quad ');
export const pairsTex = (f: FinFn) => `${f.name} = \\{${f.A.items.map((a, i) => `(${a}, ${imageOf(f, i)})`).join(',\\ ')}\\}`;
export const tableTex = (f: FinFn) =>
  `\\begin{array}{c|${'c'.repeat(f.A.items.length)}} x & ${f.A.items.join(' & ')} \\\\ \\hline ${f.name}(x) & ${f.A.items.map((_, i) => imageOf(f, i)).join(' & ')} \\end{array}`;

/** Función aleatoria de un conjunto de `n` números a `m` letras. */
export function randomFinFn(r: Rng, n: number, m: number, kind: 'any' | 'inj' | 'sur' | 'bij' | 'neither' = 'any'): FinFn {
  const name = r.pick(FN_NAMES);
  const A = { name: 'A', items: Array.from({ length: n }, (_, i) => String(i + 1)) };
  const B = { name: 'B', items: LETTERS.slice(0, m) };
  const ok = (map: number[]) => {
    const inj = new Set(map).size === n, sur = new Set(map).size === m;
    return kind === 'any' || (kind === 'inj' && inj && !sur) || (kind === 'sur' && sur && !inj) || (kind === 'bij' && inj && sur) || (kind === 'neither' && !inj && !sur);
  };
  for (;;) {
    const map = kind === 'inj' || kind === 'bij' ? r.sample(B.items.map((_, j) => j), n) : Array.from({ length: n }, () => r.int(0, m - 1));
    if (ok(map)) return { name, A, B, map };
  }
}

/** Pasos para decidir inyectividad y sobreyectividad de una función finita. */
export function classifySteps(f: FinFn): Step[] {
  const steps: Step[] = [];
  const groups = new Map<number, number[]>();
  f.map.forEach((j, i) => groups.set(j, [...(groups.get(j) ?? []), i]));
  const clash = [...groups.values()].find(g => g.length > 1);
  if (clash) {
    const [i, k] = clash;
    steps.push({ text: `**No es inyectiva**: dos elementos distintos del dominio tienen la misma imagen.`, math: `${f.name}(${f.A.items[i]}) = ${f.name}(${f.A.items[k]}) = ${imageOf(f, i)}, \\quad ${f.A.items[i]} \\neq ${f.A.items[k]}` });
  } else {
    steps.push({ text: `**Es inyectiva**: los ${f.A.items.length} elementos del dominio tienen imágenes distintas (a cada elemento de $${f.B.name}$ llega como mucho una flecha).` });
  }
  const R = rangeItems(f);
  const missing = f.B.items.filter(b => !R.includes(b));
  if (missing.length) {
    steps.push({ text: `**No es sobreyectiva**: el rango no es todo el codominio; ${missing.length === 1 ? 'a' : 'a ninguno de'} $${missing.join(', ')}$ no ${missing.length === 1 ? 'llega ninguna flecha' : 'llega ninguna flecha'}.`, math: `\\text{rango} = ${setTex(R)} \\neq ${f.B.name}` });
  } else {
    steps.push({ text: `**Es sobreyectiva**: a cada elemento del codominio llega al menos una flecha, es decir, el rango es todo $${f.B.name}$.`, math: `\\text{rango} = ${setTex(R)} = ${f.B.name}` });
  }
  return steps;
}

// ── Opciones de clasificación ─────────────────────────────────────────────────

export type ClassId = 'bij' | 'iny' | 'sob' | 'nin';
export const CLASS_OPTIONS: { id: ClassId; label: string }[] = [
  { id: 'bij', label: 'Biyectiva (inyectiva y sobreyectiva)' },
  { id: 'iny', label: 'Inyectiva, pero no sobreyectiva' },
  { id: 'sob', label: 'Sobreyectiva, pero no inyectiva' },
  { id: 'nin', label: 'Ni inyectiva ni sobreyectiva' },
];
export const classOf = (inj: boolean, sur: boolean): ClassId => (inj ? (sur ? 'bij' : 'iny') : sur ? 'sob' : 'nin');
export const CLASS_TEXT: Record<ClassId, string> = {
  bij: 'es **biyectiva**', iny: 'es **inyectiva, pero no sobreyectiva**', sob: 'es **sobreyectiva, pero no inyectiva**', nin: '**no es inyectiva ni sobreyectiva**',
};

// ── Funciones reales: explicaciones ───────────────────────────────────────────

/** «2», «-\frac{1}{2}». */
export const qt = (q: Q) => q.tex();
/** Valor de f en x con la sustitución visible para la forma polinómica o racional. */
export const valueTex = (fname: string, f: RealFn, x: Q) => `${fname}(${qt(x)}) = ${qt(evalAt(f, x))}`;

const extWords = (e: Ext) => ('inf' in e ? (e.inf > 0 ? 'crece sin límite' : 'decrece sin límite') : `se acerca a $${qt(e.v)}$ sin alcanzarlo`);

/** Describe el comportamiento en un extremo del tramo. */
function endNote(fname: string, f: RealFn, P: Interval, side: 'lo' | 'hi'): string {
  const x = side === 'lo' ? P.lo : P.hi;
  const closed = side === 'lo' ? P.loC : P.hiC;
  const lim = limitAt(f, P, side);
  if (x === null) return `cuando $x$ ${side === 'hi' ? 'crece' : 'decrece'} sin límite, $${fname}(x)$ ${extWords(lim)}`;
  if ('inf' in lim) return `cuando $x$ se acerca a $${qt(x)}$ por la ${side === 'lo' ? 'derecha' : 'izquierda'}, $${fname}(x)$ ${extWords(lim)}`;
  return closed ? `$${valueTex(fname, f, x)}$ (extremo incluido)` : `cuando $x$ se acerca a $${qt(x)}$, $${fname}(x)$ se acerca a $${qt(lim.v)}$; como $${qt(x)}$ no está en el intervalo, ese valor no se alcanza en este tramo`;
}

/** Monotonía de f, con la razón (pendiente, vértice o asíntota). */
export function shapeStep(fname: string, f: RealFn): Step {
  if (f.k === 'affine') return { text: `$${fname}$ es afín con pendiente $${qt(f.m)}$: es ${f.m.sign() > 0 ? 'creciente' : 'decreciente'} en todo $\\mathbb{R}$.` };
  if (f.k === 'quad') {
    return {
      text: `Completando el cuadrado se ve el vértice: la parábola abre hacia ${f.a.sign() > 0 ? 'arriba' : 'abajo'} y tiene el vértice en $x = ${qt(f.h)}$, donde $${fname}(${qt(f.h)}) = ${qt(f.c)}$ es el valor ${f.a.sign() > 0 ? 'mínimo' : 'máximo'}. A la izquierda del vértice $${fname}$ es ${f.a.sign() > 0 ? 'decreciente' : 'creciente'} y a la derecha ${f.a.sign() > 0 ? 'creciente' : 'decreciente'}.`,
      math: `${fname}(x) = ${shapeTex(f)}`,
    };
  }
  return {
    text: `Dividiendo, $${fname}(x) = ${shapeTex(f)}$: la gráfica es una hipérbola con asíntota vertical $x = ${qt(f.p)}$ y asíntota horizontal $y = ${qt(f.q)}$. A cada lado de $x = ${qt(f.p)}$ la función es ${f.n.sign() > 0 ? 'decreciente' : 'creciente'}.`,
    math: `${fname}(x) = ${plusFracTex(f.q, f.n, shiftTex('x', f.p))}`,
  };
}

/** Pasos para calcular f(S) tramo a tramo. */
export function imageSteps(fname: string, f: RealFn, S: RealSet): Step[] {
  const steps: Step[] = [shapeStep(fname, f)];
  const pieces = normalize(S).flatMap(I => monotonePieces(f, I));
  if (pieces.length > 1 && f.k === 'quad') steps.push({ text: `El vértice $x = ${qt(f.h)}$ está dentro del intervalo: se estudian por separado los tramos $${pieces.map(P => realsTex([P])).join('$ y $')}$.` });
  for (const P of pieces) {
    const img = imageOfPiece(f, P);
    const isPoint = P.lo !== null && P.hi !== null && P.lo.eq(P.hi);
    if (isPoint) { steps.push({ text: `En el punto $x = ${qt(P.lo!)}$:`, math: valueTex(fname, f, P.lo!) }); continue; }
    const mono = increasingOn(f, P) ? 'creciente' : 'decreciente';
    steps.push({ text: `En $${realsTex([P])}$ la función es ${mono}: ${endNote(fname, f, P, 'lo')}; ${endNote(fname, f, P, 'hi')}. Imagen del tramo: $${realsTex(img)}$.` });
  }
  const total = image(f, S);
  if (pieces.length > 1) steps.push({ text: 'Uniendo las imágenes de los tramos:', math: `${fname}\\left(${realsTex(S)}\\right) = ${realsTex(total)}` });
  return steps;
}

/** Un número sencillo del conjunto (para dar contraejemplos). */
export function samplePoint(S: RealSet): Q {
  const I = normalize(S)[0];
  if (!I) throw new Error('conjunto vacío');
  if (I.lo !== null && I.hi !== null) {
    if (I.loC) return I.lo;
    if (I.hiC) return I.hi;
    const mid = I.lo.add(I.hi).div(Q.of(2));
    const fl = Q.of(Number(mid.floor()));
    return fl.cmp(I.lo) > 0 ? fl : mid;
  }
  if (I.lo !== null) return I.loC ? I.lo : I.lo.add(Q.ONE);
  if (I.hi !== null) return I.hiC ? I.hi : I.hi.sub(Q.ONE);
  return Q.ZERO;
}

