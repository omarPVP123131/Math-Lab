// Piezas comunes de las demostraciones por inducción: partes calificables (caso base, hipótesis,
// paso inductivo, conclusión), fórmulas cerradas exactas y utilidades de LaTeX con desplazamiento
// de índice (n, k, k + 1).
import { bgcd, Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { PolyExp, shiftPoly } from '../../../core/numbers/polyexp';
import { RatFn } from '../../../core/numbers/ratfn';
import type { Rng } from '../../rng';
import type { Exercise, NTarget, ProofPart, Step, Trap } from '../../types';

export type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;
/** LaTeX de una expresión evaluada en `x + o` (p. ej. x = 'k', o = 1 ⇒ k + 1). */
export type At = (x: string, o: number) => string;

export const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);
/** Polinomio por sus coeficientes, de menor a mayor grado. */
export const P = (...c: (number | Q)[]) => new Poly(c.map(x => (typeof x === 'number' ? Q.of(x) : x)));
export const X = Poly.X;

/** «n», «k + 1», «k - 1»: el índice desplazado, sin paréntesis (para exponentes y subíndices). */
export const E = (x: string, o: number) => (o === 0 ? x : `${x}${o > 0 ? '+' : '-'}${Math.abs(o)}`);
/** El índice desplazado como factor: «n», «(k+1)». */
export const V = (x: string, o: number) => (o === 0 ? x : `(${E(x, o)})`);
/** Polinomio p evaluado en x + o, desarrollado: «2k + 3». */
export const polyAt = (p: Poly, x: string, o: number) => shiftPoly(p, o).tex(x);
/** El polinomio p(x + o) como factor: entre paréntesis si tiene más de un término. */
export const factorAt = (p: Poly, x: string, o: number) => {
  const s = shiftPoly(p, o);
  return s.c.filter(c => !c.isZero()).length > 1 ? `\\left(${s.tex(x)}\\right)` : s.tex(x);
};
/** « + t» o « - t» según el signo con el que empiece t. */
export const plus = (t: string) => (t.startsWith('-') ? ` - ${t.slice(1).trimStart()}` : ` + ${t}`);

/** Mínimo común múltiplo de los denominadores de los coeficientes. */
export function denLcm(p: Poly): bigint {
  let l = 1n;
  for (const c of p.c) l = (l * c.d) / bgcd(l, c.d);
  return l;
}
/** p como fracción con numerador entero desarrollado: «\frac{k^{2} + 3k + 2}{2}». */
export function polyFrac(p: Poly, x: string): string {
  const d = denLcm(p);
  return d === 1n ? p.tex(x) : `\\frac{${p.scale(Q.of(d)).tex(x)}}{${d}}`;
}

/** Resuelve A·x = b con aritmética exacta (Gauss-Jordan); null si el sistema es singular. */
function solve(A: Q[][], b: Q[]): Q[] | null {
  const n = A.length, M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    const p = M.findIndex((row, i) => i >= c && !row[c].isZero());
    if (p < 0) return null;
    [M[c], M[p]] = [M[p], M[c]];
    const inv = M[c][c].inv();
    M[c] = M[c].map(v => v.mul(inv));
    for (let i = 0; i < n; i++) if (i !== c && !M[i][c].isZero()) {
      const f = M[i][c];
      M[i] = M[i].map((v, j) => v.sub(M[c][j].mul(f)));
    }
  }
  return M.map(row => row[n]);
}

/**
 * Fórmula cerrada exacta de F(n) = Σ_{i=n0}^{n} f(i) para f = Σ pᵣ(i)·rⁱ. Se plantea F en la base
 * {nʲ} (r = 1, un grado más) y {nʲ·rⁿ, 1} (r ≠ 1), se ajusta a las sumas parciales y se comprueba
 * en puntos adicionales.
 */
export function closedSum(f: PolyExp, n0: number): PolyExp {
  const basis: PolyExp[] = [];
  const add = (e: PolyExp) => { if (!basis.some(b => b.equals(e))) basis.push(e); };
  for (const t of f.parts) {
    if (t.r.eq(Q.ONE)) for (let j = 0; j <= t.p.degree + 1; j++) add(PolyExp.poly(X.pow(j)));
    else { for (let j = 0; j <= t.p.degree; j++) add(new PolyExp([{ r: t.r, p: X.pow(j) }])); add(PolyExp.poly(P(1))); }
  }
  const sums: Q[] = [];
  let acc = Q.ZERO;
  for (let n = n0; n < n0 + basis.length + 6; n++) { acc = acc.add(f.eval(n)); sums.push(acc); }
  const m = basis.length;
  const x = solve(Array.from({ length: m }, (_, i) => basis.map(b => b.eval(n0 + i))), sums.slice(0, m));
  if (!x) throw new Error('closedSum: sistema singular');
  const F = basis.reduce((s, b, i) => s.add(b.scale(x[i])), new PolyExp([]));
  sums.forEach((s, i) => { if (!F.eval(n0 + i).eq(s)) throw new Error('closedSum: no coincide'); });
  return F;
}

/** f(n + s) para fracciones de polinomios. */
export const shiftRat = (f: RatFn, s: number) => new RatFn(shiftPoly(f.num, s), shiftPoly(f.den, s));
/** n ↦ f(n + s) para cualquier función de n. */
export const shiftN = (f: NTarget, s: number): NTarget => (f instanceof RatFn ? shiftRat(f, s) : (f as PolyExp).shift(s));

const SAMPLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20];
const valueAt = (f: NTarget, n: number): Q | null => (f instanceof RatFn ? f.evalOrNull(n) : f.eval(n));
/** ¿Toman f y g los mismos valores en los puntos con los que se califica? */
export function sameValues(f: NTarget, g: NTarget): boolean {
  return SAMPLE.every(n => { const a = valueAt(f, n), b = valueAt(g, n); return a !== null && b !== null && a.eq(b); });
}
/** Trampas distintas de la respuesta y entre sí, comparando por valores (como el calificador). */
export function distinctN(answer: NTarget, traps: Trap<NTarget>[]): Trap<NTarget>[] {
  const out: Trap<NTarget>[] = [];
  // Una trampa que no esté definida en algún punto de comparación no se puede reconocer: se descarta.
  for (const t of traps) if (SAMPLE.every(n => valueAt(t.value, n) !== null) && !sameValues(t.value, answer) && !out.some(o => sameValues(o.value, t.value))) out.push(t);
  return out;
}
export function distinctQ(answer: Q, traps: Trap<Q>[]): Trap<Q>[] {
  const out: Trap<Q>[] = [];
  for (const t of traps) if (!t.value.eq(answer) && !out.some(o => o.value.eq(t.value))) out.push(t);
  return out;
}

/** Parte de opción múltiple: las opciones se barajan y se identifican como a, b, c, d. */
export function choicePart(r: Rng, key: string, title: string, prompt: string, correct: string, wrong: string[]): ProofPart {
  const all = r.shuffle([{ ok: true, label: correct }, ...wrong.map(label => ({ ok: false, label }))]);
  const options = all.map((o, i) => ({ id: 'abcdef'[i], label: o.label }));
  const id = options[all.findIndex(o => o.ok)].id;
  return { key, title, prompt, spec: { kind: 'choice', options, correct: id }, answerTex: id };
}

/**
 * Hipótesis de inducción. `stmt(x, o)` es el enunciado P en x + o. Con `strong`, la recurrencia usa
 * los dos términos anteriores y hace falta suponer P(k − 1) y P(k) (inducción fuerte).
 */
export function hypPart(r: Rng, stmt: At, n0: number, strong = false): ProofPart {
  const prompt = '¿Cuál es la hipótesis de inducción correcta?';
  if (strong) return choicePart(r, 'hyp', 'Hipótesis de inducción', prompt,
    `Para un entero $k \\ge ${n0 + 1}$ fijo, se supone que el enunciado vale para todos los enteros $j$ con $${n0} \\le j \\le k$; en particular $${stmt('k', -1)}$ y $${stmt('k', 0)}$.`,
    [
      `Para un entero $k \\ge ${n0}$ fijo, basta suponer solo $${stmt('k', 0)}$.`,
      `Se supone que $${stmt('k', 0)}$ para **todo** entero $k \\ge ${n0}$.`,
      `Se supone que $${stmt('k', 1)}$.`,
    ]);
  return choicePart(r, 'hyp', 'Hipótesis de inducción', prompt,
    `Para un entero $k \\ge ${n0}$ fijo, se supone que el enunciado es verdadero en $n = k$: $${stmt('k', 0)}$.`,
    [
      `Se supone que $${stmt('k', 0)}$ para **todo** entero $k \\ge ${n0}$.`,
      `Se supone que $${stmt('k', 1)}$.`,
      `Se supone que el enunciado es verdadero solo para $k = ${n0}$.`,
    ]);
}

/** Conclusión: qué justifica que el enunciado valga para todo n ≥ n0. */
export function conclPart(r: Rng, n0: number, opts: { strong?: boolean; falseFrom1?: boolean } = {}): ProofPart {
  const base = opts.strong ? `$P(${n0})$ y $P(${n0 + 1})$ son verdaderas` : `$P(${n0})$ es verdadera`;
  const step = opts.strong ? `$P(k-1)$ y $P(k)$ implican $P(k+1)$ para todo $k \\ge ${n0 + 1}$` : `$P(k) \\Rightarrow P(k+1)$ para todo $k \\ge ${n0}$`;
  const wrong = [
    `Basta haber comprobado $P(${n0})$, $P(${n0 + 1})$ y $P(${n0 + 2})$: si se cumple en varios casos, se cumple siempre.`,
    `Basta probar ${opts.strong ? 'el paso inductivo' : `$P(k) \\Rightarrow P(k+1)$`}; el caso base no hace falta.`,
    opts.falseFrom1
      ? `Como el paso inductivo vale, $P(n)$ es verdadera para todo entero $n \\ge 1$.`
      : `$P(n)$ es verdadera solo para $n \\ge ${n0 + 1}$, porque el paso inductivo empieza en $k+1$.`,
  ];
  return choicePart(r, 'concl', 'Conclusión', '¿Qué permite concluir la demostración?',
    `Como ${base} y ${step}, por el principio de inducción $P(n)$ es verdadera para todo entero $n \\ge ${n0}$.`, wrong);
}

export function numPart(key: string, title: string, prompt: string, value: Q, traps: Trap<Q>[] = [], label?: string): ProofPart {
  return { key, title, prompt, spec: { kind: 'number', value, traps: distinctQ(value, traps), ...(label ? { label } : {}) }, answerTex: value.tex() };
}
export function exprPart(key: string, title: string, prompt: string, target: NTarget, answerTex: string, traps: Trap<NTarget>[] = [], label?: string): ProofPart {
  return { key, title, prompt, spec: { kind: 'nexpr', variable: 'k', target, traps: distinctN(target, traps), ...(label ? { label } : {}) }, answerTex };
}
export function polyPart(key: string, title: string, prompt: string, target: Poly, traps: Trap<Poly>[] = [], label?: string): ProofPart {
  const out: Trap<Poly>[] = [];
  for (const t of traps) if (!t.value.equals(target) && !out.some(o => o.value.equals(t.value))) out.push(t);
  return { key, title, prompt, spec: { kind: 'poly', variable: 'k', target, traps: out, ...(label ? { label } : {}) }, answerTex: target.tex('k') };
}

/** Ejercicio de demostración: la respuesta final resume las partes que se escriben (no las de opción). */
export function proofExercise(base: Base, o: { prompt: string; display?: string; given?: string[]; parts: ProofPart[]; hints: string[]; steps: Step[] }): Exercise {
  const lines = o.parts.filter(p => p.spec.kind !== 'choice').map(p => `&\\text{${p.title}: } ${p.answerTex}`);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.display ? { display: o.display } : {}),
    ...(o.given ? { given: o.given } : {}),
    answer: { kind: 'proof', parts: o.parts },
    answerTex: `\\begin{aligned}${lines.join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints,
    steps: o.steps,
  };
}

/** Σ cⱼ·(x + o)ʲ sin desarrollar, como una sola fracción si hace falta: «\frac{3(k+1)^{2} - (k+1) + 4}{2}». */
export function polyVTex(p: Poly, x: string, o: number): string {
  const d = denLcm(p), s = p.scale(Q.of(d));
  const terms: string[] = [];
  for (let j = s.c.length - 1; j >= 0; j--) {
    const c = s.c[j];
    if (c.isZero()) continue;
    const v = j === 0 ? '' : j === 1 ? V(x, o) : `${V(x, o)}^{${j}}`;
    const t = j === 0 ? c.tex() : `${c.eq(Q.ONE) ? '' : c.eq(Q.of(-1)) ? '-' : c.tex()}${v}`;
    terms.push(terms.length ? plus(t) : t);
  }
  const body = terms.join('') || '0';
  return d === 1n ? body : `\\frac{${body}}{${d}}`;
}
/** c·rⁿ en x + o: «3\cdot 2^{k+1}», «-\left(-2\right)^{n}». */
export function powTex(c: number, r: number, x: string, o: number): string {
  const b = r < 0 ? `\\left(${r}\\right)` : String(r);
  return `${c === 1 ? '' : c === -1 ? '-' : `${c}\\cdot `}${b}^{${E(x, o)}}`;
}
