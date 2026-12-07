// Utilidades del tema de polinomios: construcción a partir de raíces, factores lineales, división
// sintética (Ruffini) y división larga paso a paso, raíces exactas de cuadráticas (racionales, con
// radicales o complejas), búsqueda de raíces racionales y ejercicios de respuesta por partes.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { Surd } from '../../../core/numbers/surd';
import { CS } from '../../../core/complex/complex';
import type { AnswerSpec, Exercise, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';

export type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;
export const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);
/** Polinomio por coeficientes de menor a mayor grado. */
export const P = (...c: (number | Q)[]) => new Poly(c.map(x => (typeof x === 'number' ? Q.of(x) : x)));
export const X = Poly.X;
/** c·xᵏ */
export const mono = (c: Q, k: number) => new Poly([...Array.from({ length: k }, () => Q.ZERO), c]);
/** x − a */
export const lin = (a: Q) => new Poly([a.neg(), Q.ONE]);
/** Π (x − rᵢ), mónico. */
export const fromRoots = (rs: readonly Q[]) => rs.reduce((p, r) => p.mul(lin(r)), Poly.const(Q.ONE));
/** LaTeX en x. */
export const T = (p: Poly) => p.tex('x');
/** Entre paréntesis si es negativo o fraccionario (para sustituir en potencias y productos). */
export const par = (x: Q) => (x.sign() < 0 || !x.isInt() ? `\\left(${x.tex()}\\right)` : x.tex());
/** «+ t» o «- t» según el signo de la cadena. */
export const plus = (t: string) => (t.startsWith('-') ? ` - ${t.slice(1).trimStart()}` : ` + ${t}`);
/** Factor lineal primitivo d·x − n, que se anula en r = n/d. */
export const intLin = (r: Q) => new Poly([Q.of(-r.n), Q.of(r.d)]);
/** «(x - 3)», «(2x + 1)», «x». */
export const linTex = (r: Q) => (r.isZero() ? 'x' : `(${T(intLin(r))})`);
/** Divisor x − a en LaTeX: «x - 3», «x + 2». */
export const divTex = (a: Q) => T(lin(a));
/** Entero aleatorio de [a, b] como racional; `nz` lo pide distinto de 0. */
export const ri = (r: Rng, a: number, b: number, nz = false) => q(nz ? r.nz(a, b) : r.int(a, b));

/** Polinomio de grado `deg` con coeficientes enteros en [−m, m]; el principal es distinto de 0 y |principal| ≤ lead. */
export function randPoly(r: Rng, deg: number, m: number, lead = 3): Poly {
  return new Poly(Array.from({ length: deg + 1 }, (_, i) => q(i === deg ? r.nz(-lead, lead) : r.int(-m, m))));
}

/** Divisores positivos de |n| (n ≠ 0). */
export function divisors(n: bigint): bigint[] {
  const m = n < 0n ? -n : n;
  const out: bigint[] = [];
  for (let d = 1n; d <= m; d++) if (m % d === 0n) out.push(d);
  return out;
}
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));

/**
 * Candidatos a raíz racional ±p/q de un polinomio con coeficientes enteros (p | a₀, q | aₙ, a₀ ≠ 0),
 * en el orden en que se suelen probar: de menor a mayor valor absoluto y el positivo primero.
 */
export function rationalCandidates(p: Poly): Q[] {
  const ps = divisors(p.coef(0).n), qs = divisors(p.lead.n);
  const pos: Q[] = [];
  for (const a of ps) for (const b of qs) if (gcd(a, b) === 1n) pos.push(Q.of(a, b));
  pos.sort((x, y) => x.toNumber() - y.toNumber());
  return pos.flatMap(x => [x, x.neg()]);
}

/** Tabla de Ruffini para dividir p entre x − a: cociente, residuo y la tabla en LaTeX. */
export function ruffini(p: Poly, a: Q): { q: Poly; r: Q; math: string } {
  const n = p.degree;
  const c = Array.from({ length: n + 1 }, (_, i) => p.coef(n - i));
  const b: Q[] = [c[0]], mid: Q[] = [];
  for (let i = 1; i <= n; i++) { mid.push(b[i - 1].mul(a)); b.push(c[i].add(mid[i - 1])); }
  const t = (x: Q) => x.tex();
  const math = `\\begin{array}{r|${'r'.repeat(n + 1)}} & ${c.map(t).join(' & ')} \\\\ ${a.tex()} & & ${mid.map(t).join(' & ')} \\\\ \\hline & ${b.slice(0, n).map(t).join(' & ')}${n ? ' & ' : ''}\\boxed{${b[n].tex()}} \\end{array}`;
  return { q: new Poly(b.slice(0, n).reverse()), r: b[n], math };
}

/** División larga de p entre d, con un paso por término del cociente. */
export function longDivision(p: Poly, d: Poly): { q: Poly; r: Poly; steps: Step[] } {
  let r = p, qq = Poly.ZERO;
  const steps: Step[] = [];
  while (r.degree >= d.degree && r.degree >= 0) {
    const k = r.degree - d.degree, t = mono(r.lead.div(d.lead), k), sub = t.mul(d), nr = r.sub(sub);
    steps.push({
      text: `Dividimos el término principal $${T(mono(r.lead, r.degree))}$ entre $${T(mono(d.lead, d.degree))}$: el siguiente término del cociente es $${T(t)}$. Restamos $${T(t)}$ por el divisor:`,
      math: `\\left(${T(r)}\\right) - \\left(${T(sub)}\\right) = ${T(nr)}`,
    });
    qq = qq.add(t);
    r = nr;
  }
  return { q: qq, r, steps };
}

/** Polinomio con coeficientes simbólicos: términos [coeficiente, exponente]; un coeficiente texto es un parámetro («k», «m»). */
export function termsTex(terms: readonly (readonly [Q | number | string, number])[], v = 'x'): string {
  const out: string[] = [];
  for (const [c0, e] of terms) {
    const pw = e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`;
    if (typeof c0 === 'string') { out.push(out.length ? `+ ${c0}${pw}` : `${c0}${pw}`); continue; }
    const c = typeof c0 === 'number' ? q(c0) : c0;
    if (c.isZero()) continue;
    const neg = c.sign() < 0, a = c.abs();
    const body = e > 0 && a.isOne() ? pw : `${a.tex()}${pw}`;
    out.push(out.length ? `${neg ? '-' : '+'} ${body}` : `${neg ? '-' : ''}${body}`);
  }
  return out.join(' ') || '0';
}

/** Sustitución sin calcular: «2\cdot (-1)^{7} - 3\cdot (-1)^{4} + 5». */
export function substTex(p: Poly, a: Q): string {
  const out: string[] = [];
  for (let e = p.degree; e >= 0; e--) {
    const c = p.coef(e);
    if (c.isZero()) continue;
    const neg = c.sign() < 0, m = c.abs();
    const pw = e === 1 ? par(a) : `${par(a)}^{${e}}`;
    const body = e === 0 ? m.tex() : m.isOne() ? pw : `${m.tex()}\\cdot ${pw}`;
    out.push(out.length ? `${neg ? '-' : '+'} ${body}` : `${neg ? '-' : ''}${body}`);
  }
  return out.join(' ') || '0';
}

/** Raíces exactas de una cuadrática a·x² + b·x + c (con su resolución por la fórmula general). */
export interface QuadSol { roots: CS[]; kind: 'rational' | 'double' | 'irrational' | 'complex'; steps: Step[] }
export function solveQuad(p: Poly, name = 'x'): QuadSol {
  const a = p.coef(2), b = p.coef(1), c = p.coef(0), two = a.mul(q(2));
  const D = b.mul(b).sub(q(4).mul(a).mul(c));
  const center = b.neg().div(two);
  const w = Surd.sqrtQ(D.abs()).scale(Q.ONE.div(two).abs());
  const wr = w.rational();
  let roots: CS[], kind: QuadSol['kind'], why: string;
  if (D.isZero()) { roots = [CS.of(center)]; kind = 'double'; why = 'Como $\\Delta = 0$, hay una raíz doble:'; }
  else if (D.sign() > 0 && wr) { roots = [CS.of(center.sub(wr)), CS.of(center.add(wr))]; kind = 'rational'; why = 'El discriminante es un cuadrado perfecto: las dos raíces son racionales.'; }
  else if (D.sign() > 0) { roots = [CS.of(Surd.rat(center).add(w)), CS.of(Surd.rat(center).sub(w))]; kind = 'irrational'; why = 'Como $\\Delta > 0$ no es un cuadrado perfecto, las raíces son irracionales y conjugadas:'; }
  else { roots = [CS.of(center, w), CS.of(center, w.neg())]; kind = 'complex'; why = 'Como $\\Delta < 0$, las dos raíces son complejas conjugadas ($\\sqrt{\\Delta} = i\\sqrt{|\\Delta|}$):'; }
  const sq = D.sign() < 0 ? `${Surd.sqrtQ(D.abs()).tex()}\\,i` : Surd.sqrtQ(D).tex();
  return {
    roots, kind,
    steps: [
      { text: `Resolvemos $${p.tex(name)} = 0$ con la fórmula general. El discriminante es:`, math: `\\Delta = ${par(b)}^{2} - 4\\cdot ${par(a)}\\cdot ${par(c)} = ${D.tex()}` },
      { text: why, math: `${name} = \\dfrac{${b.isZero() ? '' : b.neg().tex() + ' '}\\pm ${sq}}{${two.tex()}} \\quad\\Longrightarrow\\quad ${roots.map(z => z.tex()).join(',\\quad ')}` },
    ],
  };
}

/** Argumento de una función: «(3)», «\left(-\frac{1}{2}\right)». */
export const arg = (x: Q) => (x.isInt() && x.sign() >= 0 ? `(${x.tex()})` : `\\left(${x.tex()}\\right)`);

/** Lista de raíces en LaTeX, separadas por comas (también es una respuesta válida). */
export const rootsTex = (rs: readonly CS[]) => rs.map(z => z.tex()).join(',\\ ');

/**
 * Busca las raíces racionales de p (coeficientes enteros, a₀ ≠ 0) con el teorema de las raíces
 * racionales y Ruffini hasta dejar un factor de grado 2; devuelve los pasos, las raíces racionales
 * (con multiplicidad) y el factor cuadrático que queda.
 */
export function rationalRootSteps(p: Poly, name = 'P'): { steps: Step[]; found: Q[]; rest: Poly } {
  const cands = rationalCandidates(p);
  const pos = cands.filter(c => c.sign() > 0);
  const steps: Step[] = [{
    text: `Teorema de las raíces racionales: si $\\frac{p}{q}$ (irreducible) es raíz, $p$ divide al término independiente ($${p.coef(0).tex()}$) y $q$ al coeficiente principal ($${p.lead.tex()}$). Los candidatos son:`,
    math: `\\pm\\left\\{ ${pos.map(c => c.tex()).join(',\\ ')} \\right\\}`,
  }];
  let cur = p;
  const found: Q[] = [];
  let tested: string[] = [];
  for (const c of cands) {
    if (cur.degree <= 2) break;
    if (!cur.eval(c).isZero()) { if (!found.some(f => f.eq(c))) tested.push(`${name}${arg(c)} = ${p.eval(c).tex()}`); continue; }
    while (cur.degree > 2 && cur.eval(c).isZero()) {
      const again = found.some(f => f.eq(c));
      const pre = tested.length ? `Probamos: $${tested.slice(0, 4).join('$, $')}$${tested.length > 4 ? ', …' : ''}; no son raíces. ` : '';
      const { q: nq, math } = ruffini(cur, c);
      steps.push({
        text: again
          ? `$x = ${c.tex()}$ vuelve a anular el cociente: es una raíz **doble**. Dividimos otra vez:`
          : `${pre}En cambio, $${name}${arg(c)} = 0$: $x = ${c.tex()}$ es raíz y $${linTex(c)}$ es un factor. Dividimos con Ruffini:`,
        math,
      });
      tested = [];
      found.push(c);
      cur = nq;
    }
  }
  steps.push({ text: `Queda el factor de grado 2 $${T(cur)}$.` });
  return { steps, found, rest: cur };
}

/** Respuesta polinómica en x, pedida desarrollada. */
export function polyAnswer(target: Poly, traps: Trap<Poly>[] = [], label?: string): AnswerSpec {
  return { kind: 'poly', variable: 'x', target, traps: distinctP(target, traps), expanded: true, ...(label ? { label } : {}) };
}
/** Respuesta numérica exacta. */
export function numAnswer(value: Q, traps: Trap<Q>[] = [], label?: string): AnswerSpec {
  return { kind: 'number', value, traps: distinctQ(value, traps), ...(label ? { label } : {}) };
}
/** Lista de raíces distintas (en cualquier forma exacta). */
export function rootsAnswer(roots: CS[], label = 'Raíces'): AnswerSpec {
  return { kind: 'complexList', targets: roots, form: 'any', label };
}

export function distinctQ(answer: Q, traps: Trap<Q>[]): Trap<Q>[] {
  const out: Trap<Q>[] = [];
  for (const t of traps) if (!t.value.eq(answer) && !out.some(o => o.value.eq(t.value))) out.push(t);
  return out;
}
export function distinctP(answer: Poly, traps: Trap<Poly>[]): Trap<Poly>[] {
  const out: Trap<Poly>[] = [];
  for (const t of traps) if (!t.value.equals(answer) && !out.some(o => o.value.equals(t.value))) out.push(t);
  return out;
}

// ----- Respuestas por partes -----
export function polyPart(key: string, title: string, prompt: string, target: Poly, traps: Trap<Poly>[] = [], label?: string): ProofPart {
  return { key, title, prompt, spec: polyAnswer(target, traps, label) as ProofPart['spec'], answerTex: T(target) };
}
export function numPart(key: string, title: string, prompt: string, value: Q, traps: Trap<Q>[] = [], label?: string, wrong?: string): ProofPart {
  const spec = numAnswer(value, traps, label) as Extract<ProofPart['spec'], { kind: 'number' }>;
  return { key, title, prompt, spec: wrong ? { ...spec, wrong } : spec, answerTex: value.tex() };
}
export function rootsPart(key: string, title: string, prompt: string, roots: CS[], label = 'Raíces'): ProofPart {
  return { key, title, prompt, spec: rootsAnswer(roots, label) as ProofPart['spec'], answerTex: rootsTex(roots) };
}

/** Ejercicio con varios resultados (cociente y residuo, parámetros…): cada parte se califica por separado. */
export function multiExercise(base: Base, o: { prompt: string; display?: string; given?: string[]; parts: ProofPart[]; hints: string[]; steps: Step[] }): Exercise {
  // En las partes de elección, la respuesta es la opción correcta (no su letra): se muestra si es una
  // fórmula («$u = x^{4},\quad dv = e^{2x}\,dx$»); una frase larga se omite (la explican los pasos).
  const shown = (p: ProofPart): string | null => {
    if (p.spec.kind !== 'choice') return p.answerTex;
    const sp = p.spec;
    const label = sp.options.find(op => op.id === sp.correct)?.label ?? '';
    const m = label.match(/^\$([^$]+)\$$/);
    if (m) return m[1];
    // Una palabra o dos («Parábola», «Mayor que») también cabe en el resumen.
    return /^[\p{L} ]{1,24}$/u.test(label) ? `\\text{${label}}` : null;
  };
  const lines = o.parts.flatMap(p => { const a = shown(p); return a === null ? [] : [`&\\text{${p.title}: } {${a}}`]; });
  return {
    ...base,
    prompt: o.prompt,
    ...(o.display ? { display: o.display } : {}),
    ...(o.given ? { given: o.given } : {}),
    answer: { kind: 'proof', parts: o.parts, multi: true },
    answerTex: `\\begin{aligned}${lines.join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints,
    steps: o.steps,
  };
}
