// Calculadora: herramientas por materia. Cada una recibe los campos como texto y devuelve filas
// «etiqueta: resultado» (con LaTeX) y, si hace falta, una tabla. Son funciones puras: las usan la
// página de la calculadora y el modo sin interfaz.
import { Q } from '../numbers/rational';
import { Poly } from '../numbers/poly';
import { angleTex } from '../complex/complex';
import { evaluateNode, evaluateLine, type AngleMode, type CalcEnv } from './eval';
import { parseStatement, type CNode } from './parse';
import { decimalOf, formatVal, numDecimal } from './format';
import {
  CalcError, add, approx, asInt, asQ, div, isRealNum, mul, ofInt, ofQ, pow, type Num, type Val,
} from './value';
import {
  consonance, freq, intervalBetween, intervalLabel, invert, midi, noteName, parseNotes,
  type FullPitch, type NoteStyle,
} from '../music/theory';
import { tempoTerm } from '../music/keyboard';

export type ToolArea = 'algebra' | 'calculus' | 'geometry' | 'intro' | 'programming' | 'prog2' | 'prog3' | 'music';

export interface ToolField {
  id: string; label: string;
  /** texto de ejemplo y valor inicial */
  placeholder?: string; value?: string;
  options?: { value: string; label: string }[];
  /** campo de varias líneas */
  multiline?: boolean;
}
export interface ToolRow { label: string; tex?: string; text?: string }
export interface ToolOut { rows: ToolRow[]; table?: { caption: string; head: string[]; rows: string[][]; texCols?: number[] }; notes?: string[] }
export interface ToolCtx { angle: AngleMode; style: NoteStyle }
export interface Tool {
  id: string; area: ToolArea; title: string; help: string;
  fields: ToolField[];
  run(v: Record<string, string>, ctx: ToolCtx): ToolOut;
}

// ── Utilidades ───────────────────────────────────────────────────────────────

const env = (angle: AngleMode, vars: Record<string, Val> = {}): CalcEnv => ({ angle, vars: new Map(Object.entries(vars)) });
function val(src: string, what: string, angle: AngleMode = 'rad'): Val {
  if (!src.trim()) throw new CalcError(`Falta ${what}.`);
  try { return evaluateLine(src, env(angle)).value; } catch (e) { throw new CalcError(`${cap(what)}: ${(e as Error).message}`); }
}
function num(src: string, what: string, angle: AngleMode = 'rad'): Num {
  const v = val(src, what, angle);
  if (v.kind !== 'num') throw new CalcError(`${cap(what)} debe ser un número, no un vector.`);
  return v;
}
function int(src: string, what: string): bigint {
  const k = asInt(num(src, what));
  if (k === null) throw new CalcError(`${cap(what)} debe ser un número entero.`);
  return k;
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const texOf = (v: Val, angle: AngleMode = 'rad') => { const f = formatVal(v, angle); return f.exact && f.approxTex && !f.longInt ? `${f.tex} \\approx ${f.approxTex}` : f.longInt ? f.approxTex! : f.tex; };
const exactTex = (v: Val, angle: AngleMode = 'rad') => formatVal(v, angle).tex;
const decTex = (x: number) => decimalOf(x).tex;

/** Función de una variable x a partir de su expresión (evaluación en coma flotante). */
export function fnOf(src: string, v = 'x'): { f: (x: number) => number; node: CNode } {
  if (!src.trim()) throw new CalcError('Escribe la función, por ejemplo x^2 - 3x + 1.');
  let st;
  try { st = parseStatement(src.replace(/^\s*[a-zA-Z]\s*\(\s*x\s*\)\s*=/, '').replace(/^\s*y\s*=/, ''), new Set([v])); } catch (e) { throw new CalcError(`La función: ${(e as Error).message}`); }
  if (st.assign) throw new CalcError('Escribe solo la expresión de la función, sin «=».');
  const node = st.expr;
  // comprobación: debe evaluarse en algún punto (si no, el error es de nombres)
  try { evaluateNode(node, env('rad', { [v]: approx(0.7317) })); } catch (e) {
    const m = (e as Error).message;
    if (/no está definida/.test(m)) throw new CalcError(`La función: ${m.replace(/ Puedes definirla.*/, '')} Usa la variable ${v}.`);
  }
  const f = (x: number) => {
    try {
      const r = evaluateNode(node, env('rad', { [v]: approx(x) }));
      return r.kind === 'num' && isRealNum(r) ? r.n.re : NaN;
    } catch { return NaN; }
  };
  return { f, node };
}

// ── Polinomios ───────────────────────────────────────────────────────────────

/** Polinomio en x con coeficientes racionales a partir de una expresión. */
export function polyOf(node: CNode, v = 'x'): Poly {
  const go = (n: CNode): Poly => {
    switch (n.k) {
      case 'num': { const [i, f = ''] = n.s.split('.'); return Poly.const(new Q(BigInt((i || '0') + f), 10n ** BigInt(f.length))); }
      case 'name': if (n.n === v) return Poly.X; break;
      case 'neg': return go(n.a).neg();
      case 'bin': {
        if (n.op === '+') return go(n.a).add(go(n.b));
        if (n.op === '-') return go(n.a).sub(go(n.b));
        if (n.op === '*' || n.op === 'dot') return go(n.a).mul(go(n.b));
        if (n.op === '/') { const d = go(n.b); if (!d.isConst() || d.coef(0).isZero()) break; return go(n.a).scale(d.coef(0).inv()); }
        if (n.op === '^') {
          const e = go(n.b);
          if (!e.isConst() || !e.coef(0).isInt() || e.coef(0).sign() < 0 || e.coef(0).n > 40n) break;
          return go(n.a).pow(Number(e.coef(0).n));
        }
        break;
      }
    }
    throw new CalcError(`No es un polinomio en ${v} con coeficientes racionales (se admiten +, −, ×, potencias enteras y división entre números).`);
  };
  const p = go(node);
  if (p.degree > 24) throw new CalcError('El grado máximo es 24.');
  return p;
}

function divisors(n: bigint): bigint[] {
  n = n < 0n ? -n : n;
  if (n === 0n || n > 10n ** 12n) return [];
  const out: bigint[] = [];
  for (let d = 1n; d * d <= n; d++) if (n % d === 0n) { out.push(d); if (d * d !== n) out.push(n / d); }
  return out;
}

/** Raíces racionales (con multiplicidad) y el polinomio que queda al dividir entre ellas. */
export function rationalRoots(p: Poly): { roots: { r: Q; mult: number }[]; rest: Poly } {
  // coeficientes enteros
  let l = 1n; for (const c of p.c) l = l / gcdB(l, c.d) * c.d;
  let q = p.scale(new Q(l));
  const roots: { r: Q; mult: number }[] = [];
  let zeros = 0; while (q.degree > 0 && q.coef(0).isZero()) { q = new Poly(q.c.slice(1)); zeros++; }
  if (zeros) roots.push({ r: Q.ZERO, mult: zeros });
  if (q.degree >= 1) {
    const ps = divisors(q.coef(0).n), qs = divisors(q.lead.n);
    const cands = new Map<string, Q>();
    for (const a of ps) for (const b of qs) for (const s of [1n, -1n]) { const r = new Q(s * a, b); cands.set(r.toString(), r); }
    for (const r of [...cands.values()].sort((x, y) => x.cmp(y))) {
      let m = 0;
      while (q.degree >= 1 && q.eval(r).isZero()) { q = q.divmod(new Poly([r.neg(), Q.ONE])).q; m++; }
      if (m) roots.push({ r, mult: m });
    }
  }
  return { roots, rest: q.scale(q.lead.isZero() ? Q.ONE : q.lead.inv()) };
}
const gcdB = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

/** Raíces numéricas de un polinomio (Durand–Kerner). */
export function numericRoots(p: Poly): { re: number; im: number }[] {
  const n = p.degree; if (n < 1) return [];
  const lead = p.lead.toNumber();
  const a = p.c.map(c => c.toNumber() / lead);
  type Cx = { re: number; im: number };
  const mul2 = (x: Cx, y: Cx): Cx => ({ re: x.re * y.re - x.im * y.im, im: x.re * y.im + x.im * y.re });
  const ev = (z: Cx): Cx => { let r: Cx = { re: 1, im: 0 }; for (let k = n - 1; k >= 0; k--) r = { re: mul2(r, z).re + a[k], im: mul2(r, z).im }; return r; };
  const R = 1 + Math.max(...a.slice(0, n).map(Math.abs));
  let zs: Cx[] = Array.from({ length: n }, (_, k) => ({ re: R * Math.cos(2 * Math.PI * k / n + 0.4), im: R * Math.sin(2 * Math.PI * k / n + 0.4) }));
  for (let it = 0; it < 2000; it++) {
    let delta = 0;
    zs = zs.map((z, i) => {
      let d: Cx = { re: 1, im: 0 };
      zs.forEach((w, j) => { if (j !== i) d = mul2(d, { re: z.re - w.re, im: z.im - w.im }); });
      const f = ev(z); const dd = d.re * d.re + d.im * d.im || 1e-300;
      const q = { re: (f.re * d.re + f.im * d.im) / dd, im: (f.im * d.re - f.re * d.im) / dd };
      delta = Math.max(delta, Math.hypot(q.re, q.im));
      return { re: z.re - q.re, im: z.im - q.im };
    });
    if (delta < 1e-14) break;
  }
  return zs.map(z => ({ re: Math.abs(z.re) < 1e-10 ? 0 : z.re, im: Math.abs(z.im) < 1e-9 ? 0 : z.im })).sort((x, y) => x.re - y.re || x.im - y.im);
}

const polyTex = (p: Poly) => p.tex('x');

// ── Herramientas ─────────────────────────────────────────────────────────────

const ALGEBRA: Tool[] = [
  {
    id: 'comb', area: 'algebra', title: 'Combinatoria',
    help: 'Factorial, combinaciones y permutaciones con números exactos (sin redondear).',
    fields: [{ id: 'n', label: 'n', value: '10' }, { id: 'r', label: 'r', value: '3' }],
    run(v) {
      const n = int(v.n, 'n'), r = int(v.r, 'r');
      if (n < 0n || r < 0n) throw new CalcError('n y r deben ser enteros no negativos.');
      if (n > 3000n || r > 3000n) throw new CalcError('Usa n y r de hasta 3000.');
      const e = (s: string) => texOf(evaluateLine(s, env('rad')).value);
      return {
        rows: [
          { label: 'n!', tex: `${n}! = ${e(`${n}!`)}` },
          { label: 'Combinaciones', tex: r > n ? `\\binom{${n}}{${r}} = 0 \\quad (r > n)` : `\\binom{${n}}{${r}} = \\frac{${n}!}{${r}!\\,(${n} - ${r})!} = ${e(`nCr(${n}, ${r})`)}` },
          { label: 'Permutaciones', tex: r > n ? `P(${n}, ${r}) = 0 \\quad (r > n)` : `P(${n}, ${r}) = \\frac{${n}!}{(${n} - ${r})!} = ${e(`nPr(${n}, ${r})`)}` },
          { label: 'Combinaciones con repetición', tex: `\\binom{${n} + ${r} - 1}{${r}} = ${n + r === 0n ? '1' : e(`nCr(${n + r - 1n}, ${r})`)}` },
          { label: 'Variaciones con repetición', tex: `${n}^{${r}} = ${e(`${n}^${r}`)}` },
        ],
      };
    },
  },
  {
    id: 'poly', area: 'algebra', title: 'Polinomio: valor, división y raíces',
    help: 'Evalúa el polinomio, lo divide entre (x − a) con la regla de Ruffini y busca todas sus raíces: las racionales exactas (teorema de las raíces racionales) y las demás exactas en grado 2 o aproximadas.',
    fields: [{ id: 'p', label: 'p(x)', value: 'x^3 - 2x^2 - 5x + 6' }, { id: 'a', label: 'a', value: '2' }],
    run(v) {
      const st = parseStatement(v.p.replace(/^\s*p\s*\(\s*x\s*\)\s*=/, ''), new Set(['x']));
      const p = polyOf(st.expr);
      if (p.degree < 1) throw new CalcError('Escribe un polinomio de grado 1 o mayor.');
      const rows: ToolRow[] = [{ label: 'Polinomio', tex: `p(x) = ${polyTex(p)}` }, { label: 'Grado', text: String(p.degree) }];
      if (v.a.trim()) {
        const a = asQ(num(v.a, 'a'));
        if (!a) throw new CalcError('a debe ser un número racional (entero, fracción o decimal).');
        const { q, r } = p.divmod(new Poly([a.neg(), Q.ONE]));
        rows.push({ label: `p(${a})`, tex: `p(${a.tex()}) = ${p.eval(a).tex()}` });
        rows.push({ label: `Cociente entre x ${a.sign() < 0 ? `+ ${a.neg()}` : `− ${a}`}`, tex: `q(x) = ${polyTex(q)}` });
        rows.push({ label: 'Residuo', tex: `r = ${r.coef(0).tex()}${r.coef(0).isZero() ? `\\quad (x ${a.sign() < 0 ? '+' : '-'} ${a.abs().tex()} \\text{ es factor})` : ''}` });
      }
      const { roots, rest } = rationalRoots(p);
      const items: string[] = roots.map(({ r, mult }) => `${r.tex()}${mult > 1 ? `\\ (\\text{${mult === 2 ? 'doble' : mult === 3 ? 'triple' : `multiplicidad ${mult}`}})` : ''}`);
      const notes: string[] = [];
      if (rest.degree === 2) {
        const [c, b, a] = rest.c;
        const disc = b.mul(b).sub(Q.of(4).mul(a).mul(c));
        const sq = pow(ofQ(disc), ofQ(Q.of(1, 2)));
        const two = ofQ(Q.of(2).mul(a));
        const r1 = div(add(ofQ(b.neg()), sq), two), r2 = div(add(ofQ(b.neg()), sq, true), two);
        if (disc.isZero()) items.push(`${exactTex(r1)}\\ (\\text{doble})`); else items.push(exactTex(r1), exactTex(r2));
      } else if (rest.degree === 1) {
        items.push(rest.coef(0).neg().div(rest.lead).tex());
      } else if (rest.degree > 2) {
        for (const z of numericRoots(rest)) items.push(numDecimal(approx(z.re, z.im)).tex.replace(/^/, '\\approx '));
        notes.push(`Después de quitar las raíces racionales queda un factor de grado ${rest.degree}; sus raíces se aproximan numéricamente (método de Durand–Kerner), porque para grado 3 o más no se usa fórmula.`);
      }
      rows.push({ label: 'Raíces', tex: items.length ? items.join(',\\quad ') : '\\text{ninguna}' });
      if (roots.length && rest.degree >= 1) rows.push({ label: 'Factor que queda', tex: polyTex(rest) });
      return { rows, notes };
    },
  },
  {
    id: 'complex', area: 'algebra', title: 'Números complejos',
    help: 'Forma binómica, conjugado, módulo, argumento, forma polar y exponencial, y las n raíces n-ésimas (los vértices de un polígono regular).',
    fields: [{ id: 'z', label: 'z', value: '1 + i*sqrt(3)' }, { id: 'n', label: 'n (raíces)', value: '3' }],
    run(v, ctx) {
      const z = num(v.z, 'z', ctx.angle);
      if (z.n.re === 0 && z.n.im === 0) throw new CalcError('z = 0 no tiene argumento ni forma polar.');
      const e = (s: string) => texOf(evaluateLine(s, env(ctx.angle, { z })).value, ctx.angle);
      const mod = evaluateLine('abs(z)', env(ctx.angle, { z })).value as Num;
      const arg = evaluateLine('arg(z)', env(ctx.angle, { z })).value as Num;
      const argT = ctx.angle === 'deg' ? `${exactTex(arg, 'deg')}^{\\circ}` : exactTex(arg, 'rad');
      const rows: ToolRow[] = [
        { label: 'Forma binómica', tex: `z = ${exactTex(z, ctx.angle)}` },
        { label: 'Conjugado', tex: `\\bar{z} = ${e('conj(z)')}` },
        { label: 'Módulo', tex: `|z| = ${texOf(mod)}` },
        { label: 'Argumento principal', tex: `\\arg z = ${argT}${ctx.angle === 'deg' ? '' : ` \\approx ${decTex(arg.n.re)}`}` },
        { label: 'Forma polar', tex: `z = ${exactTex(mod)}\\,\\operatorname{cis}\\left(${argT}\\right)` },
      ];
      const radArg = Math.atan2(z.n.im, z.n.re);
      const argRad = arg.pi ? angleTex(arg.pi) : ctx.angle === 'rad' ? decTex(radArg) : null;
      if (argRad) rows.push({ label: 'Forma exponencial', tex: `z = ${exactTex(mod)}\\,e^{${argRad}\\,i}` });
      if (v.n.trim()) {
        const n = int(v.n, 'n');
        if (n < 2n || n > 12n) throw new CalcError('n va de 2 a 12.');
        const N = Number(n);
        const r = Math.hypot(z.n.re, z.n.im) ** (1 / N);
        const list: string[][] = [];
        for (let k = 0; k < N; k++) {
          const th = (radArg + 2 * Math.PI * k) / N;
          // exacta si sale como binómica exacta: (raíz)^n = z
          let ex: string | null = null;
          const w = approx(r * Math.cos(th), r * Math.sin(th));
          const rq = pow(mod, ofQ(new Q(1n, n)));
          const kk = th / (Math.PI / 12), k12 = Math.round(kk);
          if (rq.ex && Math.abs(kk - k12) < 1e-9) {
            const c = evaluateLine(`r*cos(t) + i*r*sin(t)`, env('rad', { r: rq, t: { kind: 'num', ex: null, pi: Q.of(k12, 12), n: { re: th, im: 0 } } })).value as Num;
            if (c.ex) { const back = pow(c, ofQ(new Q(n))); if (back.ex && z.ex && back.ex.eq(z.ex)) ex = exactTex(c); }
          }
          const ang = ctx.angle === 'deg' ? `${decTex(th * 180 / Math.PI)}^{\\circ}` : decTex(th);
          list.push([`w_{${k}}`, ang, ex ?? numDecimal(w).tex.replace(/^/, '\\approx ')]);
        }
        return { rows, table: { caption: `Raíces ${N}-ésimas: módulo ${decTex(r)}, ángulos (θ + ${ctx.angle === 'deg' ? '360°' : '2π'}·k)/${N}, k = 0, …, ${N - 1}`, head: ['Raíz', 'Ángulo', 'Valor'], rows: list, texCols: [0, 1, 2] } };
      }
      return { rows };
    },
  },
  {
    id: 'seq', area: 'algebra', title: 'Progresiones',
    help: 'Término general, término n y suma de los n primeros términos de una progresión aritmética o geométrica, con fracciones exactas.',
    fields: [
      { id: 'kind', label: 'Tipo', value: 'pa', options: [{ value: 'pa', label: 'Aritmética' }, { value: 'pg', label: 'Geométrica' }] },
      { id: 'a1', label: 'a₁', value: '3' }, { id: 'd', label: 'd o r', value: '2' }, { id: 'n', label: 'n', value: '10' },
    ],
    run(v) {
      const a1 = asQ(num(v.a1, 'a₁')), d = asQ(num(v.d, 'la diferencia o razón')), n = int(v.n, 'n');
      if (!a1 || !d) throw new CalcError('a₁ y d (o r) deben ser racionales: enteros, fracciones o decimales.');
      if (n < 1n || n > 2000n) throw new CalcError('n va de 1 a 2000.');
      const N = Number(n);
      if (v.kind === 'pa') {
        const an = a1.add(d.mul(Q.of(N - 1))), sn = a1.add(an).mul(Q.of(N)).div(Q.of(2));
        return { rows: [
          { label: 'Término general', tex: `a_n = a_1 + (n - 1)d = ${new Poly([a1.sub(d), d]).tex('n')}` },
          { label: `Término ${N}`, tex: `a_{${N}} = ${a1.tex()} + (${N} - 1)\\left(${d.tex()}\\right) = ${an.tex()}` },
          { label: `Suma de ${N} términos`, tex: `S_{${N}} = \\frac{(a_1 + a_{${N}})\\,${N}}{2} = ${sn.tex()}` },
        ] };
      }
      if (d.isZero()) throw new CalcError('La razón de una progresión geométrica no puede ser 0.');
      const an = a1.mul(d.pow(N - 1));
      const sn = d.isOne() ? a1.mul(Q.of(N)) : a1.mul(Q.ONE.sub(d.pow(N))).div(Q.ONE.sub(d));
      const big = (q: Q) => (q.n.toString().length + q.d.toString().length > 60 ? texOf(ofQ(q)).replace(/^.*\\approx /, '\\approx ') : q.tex());
      const rows: ToolRow[] = [
        { label: 'Término general', tex: `a_n = a_1 r^{n - 1} = ${a1.isOne() ? '' : `${a1.tex()} \\cdot `}\\left(${d.tex()}\\right)^{n - 1}` },
        { label: `Término ${N}`, tex: `a_{${N}} = ${big(an)}` },
        { label: `Suma de ${N} términos`, tex: `S_{${N}} = ${d.isOne() ? `n a_1` : `\\frac{a_1(1 - r^{${N}})}{1 - r}`} = ${big(sn)}` },
      ];
      if (d.abs().cmp(Q.ONE) < 0) rows.push({ label: 'Suma infinita', tex: `S_\\infty = \\frac{a_1}{1 - r} = ${a1.div(Q.ONE.sub(d)).tex()}` });
      else rows.push({ label: 'Suma infinita', text: 'No existe: la serie converge solo si |r| < 1.' });
      return { rows };
    },
  },
];

function limitTable(f: (x: number) => number, a: number | 'inf' | '-inf'): { rows: string[][]; left: number[]; right: number[] } {
  const rows: string[][] = []; const left: number[] = [], right: number[] = [];
  const show = (y: number) => (Number.isFinite(y) ? decTex(y) : '\\text{no definida}');
  if (typeof a === 'number') {
    for (const h of [0.1, 0.01, 0.001, 0.0001, 0.00001]) {
      const yl = f(a - h), yr = f(a + h); left.push(yl); right.push(yr);
      rows.push([decTex(a - h), show(yl), decTex(a + h), show(yr)]);
    }
  } else {
    const s = a === 'inf' ? 1 : -1;
    for (const x of [10, 100, 1000, 1e4, 1e6]) { const y = f(s * x); right.push(y); rows.push([decTex(s * x), show(y)]); }
  }
  return { rows, left, right };
}

function guess(ys: number[]): string | null {
  const last = ys.slice(-3);
  if (last.some(y => !Number.isFinite(y))) return null;
  const [p, q, r] = last;
  if (Math.abs(r) > 1e3 && Math.abs(r) > 5 * Math.abs(q) && Math.abs(q) > 5 * Math.abs(p) && Math.sign(r) === Math.sign(q)) return r > 0 ? '+\\infty' : '-\\infty';
  if (Math.abs(r - q) < 1e-4 * Math.max(1, Math.abs(r)) && Math.abs(q - p) < 1e-2 * Math.max(1, Math.abs(r))) {
    const near = Math.round(r * 1e4) / 1e4;
    return decTex(Math.abs(near - Math.round(near)) < 2e-4 ? Math.round(near) : near);
  }
  return null;
}

function deriv(f: (x: number) => number, x: number, k: 1 | 2): number {
  // Richardson sobre diferencias centrales
  const D = (h: number) => (k === 1 ? (f(x + h) - f(x - h)) / (2 * h) : (f(x + h) - 2 * f(x) + f(x - h)) / (h * h));
  const h = 1e-2 * Math.max(1, Math.abs(x));
  const d1 = D(h), d2 = D(h / 2), d3 = D(h / 4);
  const r1 = (4 * d2 - d1) / 3, r2 = (4 * d3 - d2) / 3;
  return (16 * r2 - r1) / 15;
}

/** Integral definida por Simpson adaptativo. */
export function simpson(f: (x: number) => number, a: number, b: number): number {
  const s = (l: number, r: number, fl: number, fm: number, fr: number) => (r - l) / 6 * (fl + 4 * fm + fr);
  let evals = 0, capped = false, peak = 0;
  const rec = (l: number, r: number, fl: number, fm: number, fr: number, whole: number, eps: number, depth: number): number => {
    const m = (l + r) / 2, lm = (l + m) / 2, rm = (m + r) / 2;
    const flm = f(lm), frm = f(rm); evals += 2;
    peak = Math.max(peak, Math.abs(flm), Math.abs(frm));
    if (!Number.isFinite(flm) || !Number.isFinite(frm)) throw new CalcError('La función no está definida (o no es finita) en una parte del intervalo: la integral es impropia o no existe.');
    const left = s(l, m, fl, flm, fm), right = s(m, r, fm, frm, fr);
    if (evals > 60000) { capped = true; return left + right; }
    if (depth <= 0 || Math.abs(left + right - whole) <= 15 * eps) return left + right + (left + right - whole) / 15;
    const e2 = Math.max(eps / 2, floor);
    return rec(l, m, fl, flm, fm, left, e2, depth - 1) + rec(m, r, fm, frm, fr, right, e2, depth - 1);
  };
  const fa = f(a), fb = f(b), fm = f((a + b) / 2);
  if (![fa, fb, fm].every(Number.isFinite)) throw new CalcError('La función no está definida (o no es finita) en un extremo o en el centro del intervalo.');
  // Se parte en 16 tramos para no perder oscilaciones en intervalos largos.
  const K = 16, h = (b - a) / K;
  const xs = Array.from({ length: K + 1 }, (_, i) => (i === K ? b : a + i * h));
  const ys = xs.map((x, i) => (i === 0 ? fa : i === K ? fb : f(x)));
  if (!ys.every(Number.isFinite)) throw new CalcError('La función no está definida (o no es finita) en una parte del intervalo: la integral es impropia o no existe.');
  const scale = Math.max(1, ys.reduce((m, y) => Math.max(m, Math.abs(y)), 0) * Math.abs(b - a));
  const floor = 1e-12 * scale;
  const grid = ys.reduce((m, y) => Math.max(m, Math.abs(y)), 0);
  let out = 0;
  for (let i = 0; i < K; i++) {
    const l = xs[i], r = xs[i + 1], mid = (l + r) / 2, fmid = f(mid);
    if (!Number.isFinite(fmid)) throw new CalcError('La función no está definida (o no es finita) en una parte del intervalo: la integral es impropia o no existe.');
    out += rec(l, r, ys[i], fmid, ys[i + 1], s(l, r, ys[i], fmid, ys[i + 1]), 1e-10 * scale / K, 40);
  }
  // Valores que se disparan cerca de un punto: asíntota dentro del intervalo.
  if (peak > 1e6 * (grid + 1)) throw new CalcError('La función crece sin límite dentro del intervalo (hay una asíntota vertical): la integral es impropia y no se puede aproximar así.');
  if (capped) throw new CalcError('La integral no converge con buena precisión: puede haber una asíntota o un salto dentro del intervalo (integral impropia), o la función oscila demasiado. Parte el intervalo o revísala a mano.');
  return out;
}

function realArg(src: string, what: string): number {
  const v = num(src, what);
  if (!isRealNum(v)) throw new CalcError(`${cap(what)} debe ser un número real.`);
  return v.n.re;
}

const CALCULUS: Tool[] = [
  {
    id: 'limit', area: 'calculus', title: 'Límite por tabla de valores',
    help: 'Evalúa f(x) cada vez más cerca de a, por la izquierda y por la derecha (o para x muy grande con a = inf o −inf). Sirve para comprobar un límite calculado a mano; la tabla sugiere, no demuestra.',
    fields: [{ id: 'f', label: 'f(x)', value: '(x^2 - 4)/(x - 2)' }, { id: 'a', label: 'x tiende a', value: '2', placeholder: 'número, inf o -inf' }],
    run(v) {
      const { f } = fnOf(v.f);
      const at = v.a.trim().toLowerCase().replace('∞', 'inf');
      const a: number | 'inf' | '-inf' = at === 'inf' || at === '+inf' ? 'inf' : at === '-inf' ? '-inf' : realArg(v.a, 'a');
      const t = limitTable(f, a);
      const rows: ToolRow[] = [];
      const notes = ['Los ángulos de las funciones trigonométricas se toman en radianes, como en Cálculo.'];
      if (typeof a === 'number') {
        const fa = f(a);
        rows.push({ label: `f(${decimalOf(a).plain})`, tex: Number.isFinite(fa) ? decTex(fa) : '\\text{no está definida}' });
        const gl = guess(t.left), gr = guess(t.right);
        rows.push({ label: 'Por la izquierda', tex: gl ? `\\to ${gl}` : '\\text{no se estabiliza}' });
        rows.push({ label: 'Por la derecha', tex: gr ? `\\to ${gr}` : '\\text{no se estabiliza}' });
        rows.push({ label: 'Conclusión', text: gl && gr && gl === gr ? `El límite parece ser ${gl.replace(/\\infty/, '∞').replace('+', '+')}.` : gl && gr ? 'Los límites laterales son distintos: el límite no existe.' : 'La tabla no basta para decidir: revisa el límite a mano.' });
        return { rows, table: { caption: `Valores de f(x) cerca de x = ${decimalOf(a).plain}`, head: ['x (izq.)', 'f(x)', 'x (der.)', 'f(x)'], rows: t.rows, texCols: [0, 1, 2, 3] }, notes };
      }
      const g = guess(t.right);
      rows.push({ label: 'Tendencia', tex: g ? `\\to ${g}` : '\\text{no se estabiliza}' });
      return { rows, table: { caption: `Valores de f(x) para x ${a === 'inf' ? 'muy grande' : 'muy negativo'}`, head: ['x', 'f(x)'], rows: t.rows, texCols: [0, 1] }, notes };
    },
  },
  {
    id: 'deriv', area: 'calculus', title: 'Derivada en un punto y recta tangente',
    help: 'Valor de f(a), aproximaciones numéricas de f′(a) y f″(a) y la recta tangente. Útil para comprobar una derivada hecha con las reglas.',
    fields: [{ id: 'f', label: 'f(x)', value: 'x^3 - 3x' }, { id: 'a', label: 'a', value: '2' }],
    run(v) {
      const { f } = fnOf(v.f);
      const a = realArg(v.a, 'a');
      const fa = f(a);
      if (!Number.isFinite(fa)) throw new CalcError('f no está definida en a.');
      const d1 = deriv(f, a, 1), d2 = deriv(f, a, 2);
      if (!Number.isFinite(d1)) throw new CalcError('f no es derivable en a (o no está definida cerca de a).');
      const clean = (x: number) => (Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : x);
      const m = clean(d1), b = clean(fa - m * a);
      const tan = `y = ${m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '-' : decTex(m)}x`}${b === 0 ? (m === 0 ? '0' : '') : `${m === 0 ? '' : b < 0 ? ' - ' : ' + '}${decTex(m === 0 ? b : Math.abs(b))}`}`;
      return {
        rows: [
          { label: 'f(a)', tex: `f(${decTex(a)}) = ${decTex(clean(fa))}` },
          { label: 'f′(a)', tex: `f'(${decTex(a)}) \\approx ${decTex(m)}` },
          { label: 'f″(a)', tex: `f''(${decTex(a)}) \\approx ${decTex(clean(d2))}` },
          { label: 'Recta tangente', tex: tan },
          { label: 'Comportamiento', text: Math.abs(m) < 1e-7 ? `f′(a) = 0: punto crítico${Math.abs(d2) > 1e-5 ? (d2 > 0 ? ' (mínimo local, f″ > 0)' : ' (máximo local, f″ < 0)') : ''}.` : m > 0 ? 'f es creciente en a (f′ > 0).' : 'f es decreciente en a (f′ < 0).' },
        ],
        notes: ['f′ y f″ son aproximaciones numéricas (diferencias centrales con extrapolación de Richardson); las respuestas de los ejercicios se calculan con las reglas de derivación. Ángulos en radianes.'],
      };
    },
  },
  {
    id: 'integral', area: 'calculus', title: 'Integral definida',
    help: 'Valor numérico de la integral de f entre a y b (regla de Simpson adaptativa), para comprobar una integral resuelta con una primitiva.',
    fields: [{ id: 'f', label: 'f(x)', value: 'x*e^x' }, { id: 'a', label: 'a', value: '0' }, { id: 'b', label: 'b', value: '1' }],
    run(v) {
      const { f } = fnOf(v.f);
      const a = realArg(v.a, 'a'), b = realArg(v.b, 'b');
      const at = exactTex(num(v.a, 'a')), bt = exactTex(num(v.b, 'b'));
      if (a === b) return { rows: [{ label: 'Integral', tex: '0' }] };
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const I = (a < b ? 1 : -1) * simpson(f, lo, hi);
      const abs = simpson(x => Math.abs(f(x)), lo, hi);
      const clean = Math.abs(I - Math.round(I)) < 1e-9 ? Math.round(I) : I;
      return {
        rows: [
          { label: 'Integral', tex: `\\int_{${at}}^{${bt}} f(x)\\,dx \\approx ${decTex(clean)}` },
          { label: 'Área entre la curva y el eje x', tex: `\\int_{${a < b ? at : bt}}^{${a < b ? bt : at}} |f(x)|\\,dx \\approx ${decTex(abs)}` },
        ],
        notes: ['Valor aproximado (Simpson adaptativo, unas 10 cifras). Si f cambia de signo, la integral resta las áreas bajo el eje y la segunda fila las suma. Ángulos en radianes.'],
      };
    },
  },
];

// ── Geometría ────────────────────────────────────────────────────────────────

function point(src: string, what: string): Num[] {
  const s = src.trim();
  const v = val(/^\(/.test(s) ? s : `(${s})`, what);
  if (v.kind !== 'vec') throw new CalcError(`${cap(what)}: escribe las coordenadas separadas por comas, como (1, 2) o (1, 2, 3).`);
  return v.items;
}

/** Ecuación general Ax + By + C = 0 con enteros primitivos, A > 0. */
function lineGeneral(p: Num[], q: Num[]): string | null {
  const [x1, y1] = p.map(asQ), [x2, y2] = q.map(asQ);
  if (!x1 || !y1 || !x2 || !y2) return null;
  let A = y2.sub(y1), B = x1.sub(x2), C = x2.mul(y1).sub(x1.mul(y2));
  let l = 1n; for (const c of [A, B, C]) l = l / gcdB(l, c.d) * c.d;
  let [a, b, c] = [A, B, C].map(x => x.mul(new Q(l)).n);
  const g = gcdB(gcdB(a, b), c) || 1n; [a, b, c] = [a / g, b / g, c / g];
  if (a < 0n || (a === 0n && b < 0n)) [a, b, c] = [-a, -b, -c];
  A = new Q(a); B = new Q(b); C = new Q(c);
  const term = (k: bigint, v: string, first: boolean) => k === 0n ? '' : `${first ? (k < 0n ? '-' : '') : k < 0n ? ' - ' : ' + '}${(k < 0n ? -k : k) === 1n && v ? '' : (k < 0n ? -k : k)}${v}`;
  let s = term(a, 'x', true); s += term(b, 'y', !s); s += term(c, '', !s);
  return `${s} = 0`;
}

const GEOMETRY: Tool[] = [
  {
    id: 'points', area: 'geometry', title: 'Dos puntos: distancia, punto medio y recta',
    help: 'Distancia y punto medio entre A y B; en el plano, además la pendiente, el ángulo de inclinación y la ecuación de la recta; en el espacio, el vector director y las ecuaciones paramétricas.',
    fields: [{ id: 'A', label: 'A', value: '(1, 2)' }, { id: 'B', label: 'B', value: '(4, 6)' }],
    run(v, ctx) {
      const A = point(v.A, 'el punto A'), B = point(v.B, 'el punto B');
      if (A.length !== B.length) throw new CalcError('A y B deben tener el mismo número de coordenadas.');
      const e = (s: string) => texOf(evaluateLine(s, env(ctx.angle, { A: { kind: 'vec', items: A }, B: { kind: 'vec', items: B } })).value, ctx.angle);
      const rows: ToolRow[] = [
        { label: 'Distancia', tex: `d(A, B) = ${e('dist(A, B)')}` },
        { label: 'Punto medio', tex: `M = ${e('mid(A, B)')}` },
      ];
      if (A.length === 2) {
        const dx = add(B[0], A[0], true), dy = add(B[1], A[1], true);
        if (dx.ex?.isZero()) {
          rows.push({ label: 'Pendiente', text: 'No está definida: la recta es vertical.' });
          rows.push({ label: 'Recta', tex: `x = ${exactTex(A[0])}` });
        } else {
          const m = div(dy, dx);
          rows.push({ label: 'Pendiente', tex: `m = \\frac{y_2 - y_1}{x_2 - x_1} = ${texOf(m)}` });
          const th = evaluateLine('atan(m)', env(ctx.angle, { m })).value as Num;
          const thp = th.n.re < 0 ? add(th, ctx.angle === 'deg' ? ofInt(180) : { kind: 'num', ex: null, pi: Q.ONE, n: { re: Math.PI, im: 0 } }) : th;
          rows.push({ label: 'Ángulo de inclinación', tex: `\\theta = ${texOf(thp, ctx.angle)}${ctx.angle === 'deg' ? '^{\\circ}' : ''}` });
          const g = lineGeneral(A, B);
          const shift = (name: string, c: Num) => (c.ex?.isZero() ? name : c.n.re < 0 ? `${name} + ${exactTex(mul(c, ofInt(-1)))}` : `${name} - ${exactTex(c)}`);
          const mt = exactTex(m), mc = mt === '1' ? '' : mt === '-1' ? '-' : /[+-]/.test(mt.replace(/^-/, '')) ? `\\left(${mt}\\right)` : mt;
          const xs = shift('x', A[0]);
          rows.push({ label: 'Recta (punto-pendiente)', tex: `${shift('y', A[1])} = ${m.ex?.isZero() ? '0' : xs === 'x' ? `${mc}x` : `${mc}\\left(${xs}\\right)`}` });
          if (g) rows.push({ label: 'Recta (forma general)', tex: g });
        }
      } else if (A.length === 3) {
        const d = B.map((b, i) => add(b, A[i], true));
        rows.push({ label: 'Vector director', tex: `\\vec{AB} = ${exactTex({ kind: 'vec', items: d })}` });
        const comp = (k: number, n: string) => `${n} = ${exactTex(A[k])} ${d[k].n.re < 0 ? '-' : '+'} ${exactTexParen(d[k].n.re < 0 ? mul(d[k], ofInt(-1)) : d[k])}\\,t`;
        rows.push({ label: 'Paramétricas', tex: `${comp(0, 'x')},\\quad ${comp(1, 'y')},\\quad ${comp(2, 'z')}` });
      }
      return { rows };
    },
  },
  {
    id: 'vectors', area: 'geometry', title: 'Operaciones con vectores',
    help: 'Suma, resta, producto punto, normas, ángulo, proyección y, en el espacio, producto cruz y área del paralelogramo, con radicales exactos.',
    fields: [{ id: 'u', label: 'u', value: '(1, 2, 2)' }, { id: 'v', label: 'v', value: '(3, 0, 4)' }],
    run(v, ctx) {
      const u = point(v.u, 'el vector u'), w = point(v.v, 'el vector v');
      if (u.length !== w.length) throw new CalcError('u y v deben tener el mismo número de componentes.');
      const E = env(ctx.angle, { u: { kind: 'vec', items: u }, v: { kind: 'vec', items: w } });
      const e = (s: string) => texOf(evaluateLine(s, E).value, ctx.angle);
      const dot = evaluateLine('u·v', E).value as Num;
      const zero = (x: Num[]) => x.every(c => c.ex?.isZero());
      const rows: ToolRow[] = [
        { label: 'u + v', tex: e('u + v') }, { label: 'u − v', tex: e('u - v') },
        { label: 'Producto punto', tex: `\\vec{u} \\cdot \\vec{v} = ${e('u·v')}` },
        { label: 'Normas', tex: `\\lVert \\vec{u} \\rVert = ${e('norm(u)')},\\quad \\lVert \\vec{v} \\rVert = ${e('norm(v)')}` },
      ];
      if (!zero(u) && !zero(w)) {
        rows.push({ label: 'Ángulo', tex: `\\theta = ${e('angle(u, v)')}${ctx.angle === 'deg' ? '^{\\circ}' : ''}` });
        rows.push({ label: 'Proyección de u sobre v', tex: `\\operatorname{proy}_{\\vec{v}}\\vec{u} = ${e('proj(u, v)')}` });
        rows.push({ label: 'Componente escalar', tex: `\\operatorname{comp}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u}\\cdot\\vec{v}}{\\lVert \\vec{v} \\rVert} = ${e('u·v/norm(v)')}` });
      }
      if (u.length === 3) {
        rows.push({ label: 'Producto cruz', tex: `\\vec{u} \\times \\vec{v} = ${e('cross(u, v)')}` });
        rows.push({ label: 'Área del paralelogramo', tex: `\\lVert \\vec{u} \\times \\vec{v} \\rVert = ${e('norm(cross(u, v))')}` });
      }
      const par = u.length === 3
        ? zero((evaluateLine('cross(u, v)', E).value as { items: Num[] }).items)
        : (() => { const c = add(mul(u[0], w[1]), mul(u[1], w[0]), true); return c.ex ? c.ex.isZero() : Math.abs(c.n.re) < 1e-12; })();
      rows.push({ label: 'Posición', text: dot.ex?.isZero() ? 'Son ortogonales (u · v = 0).' : par ? 'Son paralelos.' : 'No son ortogonales ni paralelos.' });
      return { rows };
    },
  },
  {
    id: 'system', area: 'geometry', title: 'Sistema de ecuaciones lineales',
    help: 'Resuelve un sistema de 2 o 3 ecuaciones lineales en x, y (y z) con fracciones exactas: solución única, infinitas soluciones o ninguna. Sirve para intersecar rectas y planos.',
    fields: [{ id: 'eqs', label: 'Ecuaciones (una por línea)', value: '2x + 3y = 7\nx - y = 1', multiline: true }],
    run(v) {
      const lines = v.eqs.split(/\n|;/).map(s => s.trim()).filter(Boolean);
      if (lines.length < 1 || lines.length > 4) throw new CalcError('Escribe de 1 a 4 ecuaciones, una por línea.');
      const vars = /z/.test(v.eqs) ? ['x', 'y', 'z'] : ['x', 'y'];
      const rows: Q[][] = lines.map((ln, k) => {
        const parts = ln.split('=');
        if (parts.length !== 2) throw new CalcError(`La ecuación ${k + 1} debe tener un solo «=».`);
        const nodes = parts.map(p => { try { return parseStatement(p, new Set(vars)).expr; } catch (e) { throw new CalcError(`Ecuación ${k + 1}: ${(e as Error).message}`); } });
        const at = (pt: number[]) => {
          const E = env('rad', Object.fromEntries(vars.map((n, i) => [n, ofInt(pt[i])])));
          const l = evaluateNode(nodes[0], E), r = evaluateNode(nodes[1], E);
          const q = l.kind === 'num' && r.kind === 'num' ? asQ(add(l, r, true)) : null;
          if (!q) throw new CalcError(`La ecuación ${k + 1} debe tener coeficientes racionales.`);
          return q;
        };
        const c0 = at(vars.map(() => 0));
        const coefs = vars.map((_, i) => at(vars.map((__, j) => (i === j ? 1 : 0))).sub(c0));
        // comprobar linealidad en dos puntos más
        for (const pt of [[2, 3, 5], [-1, 4, -2]]) {
          const lin = coefs.reduce((s, c, i) => s.add(c.mul(Q.of(pt[i]))), c0);
          if (!lin.eq(at(pt.slice(0, vars.length)))) throw new CalcError(`La ecuación ${k + 1} no es lineal (no puede tener productos ni potencias de ${vars.join(', ')}).`);
        }
        return [...coefs, c0.neg()];
      });
      const n = vars.length;
      // Gauss-Jordan exacto
      const M = rows.map(r => [...r]);
      let rank = 0; const pivots: number[] = [];
      for (let c = 0; c < n && rank < M.length; c++) {
        const p = M.findIndex((r, i) => i >= rank && !r[c].isZero());
        if (p < 0) continue;
        [M[rank], M[p]] = [M[p], M[rank]];
        const piv = M[rank][c];
        M[rank] = M[rank].map(x => x.div(piv));
        M.forEach((r, i) => { if (i !== rank && !r[c].isZero()) { const f = r[c]; M[i] = r.map((x, j) => x.sub(f.mul(M[rank][j]))); } });
        pivots.push(c); rank++;
      }
      const inconsistent = M.some(r => r.slice(0, n).every(x => x.isZero()) && !r[n].isZero());
      const out: ToolRow[] = [{ label: 'Sistema', tex: `\\begin{cases} ${lines.map(l => l.replace(/\*/g, ' ')).join(' \\\\ ')} \\end{cases}` }];
      if (lines.length === n) {
        const det = (m: Q[][]): Q => m.length === 2 ? m[0][0].mul(m[1][1]).sub(m[0][1].mul(m[1][0])) : m[0].reduce((s, a, j) => s.add((j % 2 ? a.neg() : a).mul(det(m.slice(1).map(r => r.filter((_, k) => k !== j))))), Q.ZERO);
        out.push({ label: 'Determinante', tex: `\\Delta = ${det(rows.map(r => r.slice(0, n))).tex()}` });
      }
      if (inconsistent) out.push({ label: 'Solución', text: 'No tiene solución (sistema incompatible): las rectas o planos no se cortan.' });
      else if (rank === n) out.push({ label: 'Solución única', tex: vars.map((x, i) => `${x} = ${M[i][n].tex()}`).join(',\\quad ') });
      else {
        const free = vars.filter((_, i) => !pivots.includes(i));
        const sol = pivots.map((c, r) => {
          let s = M[r][n].tex();
          free.forEach(fv => { const j = vars.indexOf(fv); const k = M[r][j].neg(); if (!k.isZero()) s += ` ${k.sign() < 0 ? '-' : '+'} ${k.abs().isOne() ? '' : k.abs().tex()}${fv}`; });
          return `${vars[c]} = ${s.replace(/^0 \+ /, '').replace(/^0 - /, '-')}`;
        });
        out.push({ label: 'Infinitas soluciones', tex: `${sol.join(',\\quad ')}\\quad (${free.join(', ')} \\in \\mathbb{R})` });
      }
      return { rows: out };
    },
  },
];

function exactTexParen(n: Num): string {
  const t = exactTex(n);
  return /^-|[+-]/.test(t.replace(/^-/, '')) || t.startsWith('-') ? `\\left(${t}\\right)` : t;
}

// ── Programación ─────────────────────────────────────────────────────────────

/** Entero escrito en decimal, binario (0b), octal (0o) o hexadecimal (0x), o una operación exacta. */
export function parseIntLiteral(src: string): bigint {
  const s = src.trim().replace(/_/g, '').replace(/'/g, '');
  const m = /^(-?)0([bxo])([0-9a-f]+)$/i.exec(s);
  if (m) {
    const base = { b: 2, o: 8, x: 16 }[m[2].toLowerCase() as 'b' | 'o' | 'x'];
    if (![...m[3]].every(c => parseInt(c, 16) < base)) throw new CalcError(`«${m[3]}» no es un número válido en base ${base}.`);
    const v = BigInt(`0${m[2].toLowerCase()}${m[3]}`);
    return m[1] ? -v : v;
  }
  if (/^-?0[0-7]+$/.test(s)) throw new CalcError('En C y Java, un número con 0 delante está en octal (017 = 15); escríbelo como 0o17 para usar octal o quita el 0.');
  return int(s, 'el número');
}

const truncDiv = (a: bigint, b: bigint) => a / b;   // BigInt trunca hacia cero, como C, C++, Java y Rust
const floorDiv = (a: bigint, b: bigint) => { const q = a / b; return (a % b !== 0n && ((a < 0n) !== (b < 0n))) ? q - 1n : q; };

function wrap(v: bigint, bits: number, signed: boolean): bigint {
  const m = 1n << BigInt(bits);
  let r = ((v % m) + m) % m;
  if (signed && r >= m >> 1n) r -= m;
  return r;
}
const bin = (v: bigint, bits: number) => wrap(v, bits, false).toString(2).padStart(bits, '0').replace(/(\d{4})(?=\d)/g, '$1 ');

// ── Introducción a la programación (0.55.0) ─────────────────────────────────

const DIG = '0123456789ABCDEF';
/** Un número natural escrito en base b (2–16), con o sin prefijo 0b/0o/0x. */
function parseInBase(src: string, b: number): bigint {
  const t = src.trim().toUpperCase().replace(/[\s_]/g, '').replace(b === 2 ? /^0B/ : b === 8 ? /^0O/ : b === 16 ? /^0X/ : /^$/, '');
  if (!t) throw new CalcError('Escribe el número.');
  let v = 0n;
  for (const ch of t) {
    const d = DIG.indexOf(ch);
    if (d < 0 || d >= b) throw new CalcError(`«${ch}» no es un dígito de base ${b}${b === 2 ? ' (solo 0 y 1)' : b === 16 ? ' (0–9 y A–F)' : ` (0–${b - 1})`}.`);
    v = v * BigInt(b) + BigInt(d);
  }
  return v;
}

const INTRO: Tool[] = [
  {
    id: 'base-steps', area: 'intro', title: 'Cambio de base paso a paso',
    help: 'Pasa un número natural de una base a otra (2, 8, 10 o 16) como se hace a mano: primero a decimal sumando cada dígito por su peso, y luego a la base pedida con divisiones sucesivas (los residuos, leídos de abajo hacia arriba, son los dígitos).',
    fields: [
      { id: 'n', label: 'Número', value: '45', placeholder: '45, 101101, 2D' },
      { id: 'from', label: 'De base', value: '10', options: [{ value: '2', label: '2 (binario)' }, { value: '8', label: '8 (octal)' }, { value: '10', label: '10 (decimal)' }, { value: '16', label: '16 (hexadecimal)' }] },
      { id: 'to', label: 'A base', value: '2', options: [{ value: '2', label: '2 (binario)' }, { value: '8', label: '8 (octal)' }, { value: '10', label: '10 (decimal)' }, { value: '16', label: '16 (hexadecimal)' }] },
    ],
    run(v) {
      const from = Number(v.from || 10), to = Number(v.to || 2);
      if (![2, 8, 10, 16].includes(from) || ![2, 8, 10, 16].includes(to)) throw new CalcError('Las bases deben ser 2, 8, 10 o 16.');
      const n = parseInBase(v.n, from);
      if (n > 1n << 64n) throw new CalcError('El número es demasiado grande para mostrar los pasos (máximo 2^64).');
      const digits = v.n.trim().toUpperCase().replace(/[\s_]/g, '').replace(/^0[BOX]/, '');
      const rows: ToolRow[] = [];
      if (from !== 10) {
        const terms = [...digits].map((ch, i) => `${DIG.indexOf(ch)}\\cdot ${from}^{${digits.length - 1 - i}}`);
        rows.push({ label: 'A decimal (valor posicional)', tex: `${terms.join(' + ')} = ${n}` });
      }
      const out = to === 10 ? n.toString() : n.toString(to).toUpperCase();
      rows.push({ label: `Resultado en base ${to}`, text: `${out}` });
      if (to === 10) return { rows };
      const table: string[][] = [];
      let q = n;
      if (q === 0n) table.push(['0', '0', '0']);
      while (q > 0n) { const r = q % BigInt(to); table.push([q.toString(), (q / BigInt(to)).toString(), `${r}${to === 16 && r >= 10n ? ` (${DIG[Number(r)]})` : ''}`]); q /= BigInt(to); }
      return {
        rows,
        table: { caption: `Divisiones sucesivas entre ${to}`, head: ['Número', `Cociente (÷ ${to})`, 'Residuo'], rows: table },
        notes: [`Se divide entre ${to} hasta que el cociente es 0. Los residuos, leídos de abajo hacia arriba, forman el número: ${out}.`],
      };
    },
  },
];

const PROGRAMMING: Tool[] = [
  {
    id: 'divmod', area: 'programming', title: 'División entera y residuo en cada lenguaje',
    help: 'Con enteros negativos los lenguajes no coinciden: C, C++, Java y Rust truncan hacia cero (el residuo lleva el signo del dividendo) y Python redondea hacia abajo (el residuo lleva el signo del divisor).',
    fields: [{ id: 'a', label: 'a', value: '-7' }, { id: 'b', label: 'b', value: '2' }],
    run(v) {
      const a = parseIntLiteral(v.a), b = parseIntLiteral(v.b);
      if (b === 0n) throw new CalcError('División entre cero: en C y C++ es comportamiento indefinido, en Java lanza ArithmeticException, en Python ZeroDivisionError y en Rust el programa se detiene (panic).');
      const tq = truncDiv(a, b), tr = a % b, fq = floorDiv(a, b), fr = a - b * fq;
      const real = decimalOf(Number(a) / Number(b)).plain;
      return {
        rows: [{ label: 'Cociente exacto', tex: `\\frac{${a}}{${b}} = ${new Q(a, b).tex()}${new Q(a, b).isInt() ? '' : ` \\approx ${decimalOf(Number(a) / Number(b)).tex}`}` }],
        table: {
          caption: `a = ${a}, b = ${b}`, head: ['Lenguaje', 'a / b', 'a % b', 'Regla'],
          rows: [
            ['C, C++ (int)', `${tq}`, `${tr}`, 'trunca hacia 0'],
            ['Java (int)', `${tq}`, `${tr}`, 'trunca hacia 0'],
            ['Rust (i32)', `${tq}`, `${tr}`, 'trunca hacia 0'],
            ['Python', `a // b = ${fq}`, `${fr}`, 'redondea hacia abajo'],
            ['Python', `a / b = ${real}`, '—', 'siempre da float'],
            ['C, C++, Java (double)', `${real}`, '—', 'si un operando es real'],
          ],
        },
        notes: ['Siempre se cumple a = (a / b)·b + a % b con el cociente y el residuo de cada lenguaje.'],
      };
    },
  },
  {
    id: 'bases', area: 'programming', title: 'Bases y desbordamiento',
    help: 'Un entero (o una operación entera, como 2147483647 + 1) en decimal, binario, octal y hexadecimal; cómo queda guardado en 8, 16, 32 o 64 bits (complemento a dos) y el valor que resulta si se desborda.',
    fields: [
      { id: 'n', label: 'Número u operación', value: '200', placeholder: '200, 0xFF, 0b1010, 2147483647 + 1' },
      { id: 'bits', label: 'Bits', value: '8', options: [{ value: '8', label: '8 (char, byte, i8)' }, { value: '16', label: '16 (short, i16)' }, { value: '32', label: '32 (int, i32)' }, { value: '64', label: '64 (long long, long, i64)' }] },
    ],
    run(v) {
      const src = v.n.trim();
      const n = /^-?0[bxo]/i.test(src) || /^-?0[0-7]+$/.test(src) ? parseIntLiteral(src) : int(src.replace(/\b0([bxo])([0-9a-f_]+)/gi, (m) => parseIntLiteral(m).toString()), 'el número');
      const bits = v.bits?.trim() ? Number(v.bits) : 32;
      if (![8, 16, 32, 64].includes(bits)) throw new CalcError('Los bits deben ser 8, 16, 32 o 64.');
      const s = wrap(n, bits, true), u = wrap(n, bits, false);
      const neg = n < 0n;
      const abs = neg ? -n : n;
      const rows: ToolRow[] = [
        { label: 'Decimal', text: n.toString() },
        { label: 'Binario', text: `${neg ? '-' : ''}0b${abs.toString(2)}` },
        { label: 'Octal', text: `${neg ? '-' : ''}0o${abs.toString(8)}` },
        { label: 'Hexadecimal', text: `${neg ? '-' : ''}0x${abs.toString(16).toUpperCase()}` },
        { label: `En memoria (${bits} bits)`, text: bin(n, bits) },
        { label: `Con signo (int${bits}_t, complemento a dos)`, text: `${s}${s !== n ? '  ← se desborda' : ''}` },
        { label: `Sin signo (uint${bits}_t)`, text: `${u}${u !== n ? '  ← se desborda' : ''}` },
        { label: 'Rango con signo', text: `${-(1n << BigInt(bits - 1))} … ${(1n << BigInt(bits - 1)) - 1n}` },
      ];
      if (s >= 32n && s <= 126n) rows.push({ label: 'Carácter ASCII', text: `'${String.fromCharCode(Number(s))}'` });
      return { rows, notes: ['El desbordamiento de enteros con signo es comportamiento indefinido en C y C++ (en la práctica da el valor de la tabla); Java da ese valor, Rust se detiene en modo de depuración y Python no se desborda.'] };
    },
  },
  {
    id: 'bits', area: 'programming', title: 'Operadores de bits',
    help: 'AND, OR, XOR, NOT y desplazamientos de dos enteros de 32 bits, con su representación binaria.',
    fields: [{ id: 'a', label: 'a', value: '12' }, { id: 'b', label: 'b', value: '10' }],
    run(v) {
      const a = wrap(parseIntLiteral(v.a), 32, true), b = wrap(parseIntLiteral(v.b), 32, true);
      const sh = Number(wrap(b, 32, false) & 31n);
      const w = (x: bigint) => wrap(x, 32, true);
      const ops: [string, bigint][] = [
        ['a & b', a & b], ['a | b', a | b], ['a ^ b', a ^ b], ['~a', w(~a)],
        [`a << ${sh}`, w(a << BigInt(sh))], [`a >> ${sh}`, a >> BigInt(sh)],
      ];
      const b8 = (x: bigint) => (wrap(x, 32, true) >= -128n && wrap(x, 32, true) < 256n && a >= 0n && b >= 0n ? bin(x, 8) : bin(x, 32));
      return {
        rows: [{ label: 'a', text: `${a} = ${b8(a)}` }, { label: 'b', text: `${b} = ${b8(b)}` }],
        table: { caption: 'Enteros de 32 bits con signo (int en C, C++ y Java; i32 en Rust)', head: ['Operación', 'Decimal', 'Binario'], rows: ops.map(([o, x]) => [o, x.toString(), b8(x)]) },
        notes: ['En Python, ~a = −a − 1 y los enteros no tienen tamaño fijo: a << b no se desborda. En Java, >>> desplaza sin signo. En Rust, ! es el NOT de bits.'],
      };
    },
  },
];

// ── Teoría musical ───────────────────────────────────────────────────────────

function onePitch(src: string, what: string): FullPitch {
  let ps;
  try { ps = parseNotes(src); } catch (e) { throw new CalcError(`${cap(what)}: ${(e as Error).message}`); }
  if (ps.length !== 1) throw new CalcError(`Escribe una sola nota en ${what}, con su octava (La4, C#5).`);
  if (ps[0].oct === undefined) throw new CalcError(`Falta la octava en ${what}: La4, Do#5 (el do central es Do4).`);
  return ps[0] as FullPitch;
}

const NOTE_LATIN = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const NOTE_LETTER = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

const MUSIC: Tool[] = [
  {
    id: 'freq', area: 'music', title: 'Nota y frecuencia',
    help: 'Frecuencia de una nota en el temperamento igual (La4 = 440 Hz, o el diapasón que elijas) y, al revés, la nota más cercana a una frecuencia, con la desviación en cents.',
    fields: [{ id: 'q', label: 'Nota o frecuencia (Hz)', value: 'Do4', placeholder: 'La4, F#3 o 261.6' }, { id: 'a4', label: 'La4 (Hz)', value: '440' }],
    run(v, ctx) {
      const a4 = realArg(v.a4 || '440', 'el diapasón');
      if (a4 < 300 || a4 > 600) throw new CalcError('El diapasón (La4) suele estar entre 415 y 466 Hz.');
      const s = v.q.trim().replace(/\s*hz$/i, '');
      if (/^\d+(\.\d+)?$/.test(s)) {
        const f = Number(s);
        if (f < 8 || f > 20000) throw new CalcError('Escribe una frecuencia audible, de 8 a 20 000 Hz.');
        const m = 69 + 12 * Math.log2(f / a4), r = Math.round(m), cents = Math.round((m - r) * 100);
        const name = (ctx.style === 'latin' ? NOTE_LATIN : NOTE_LETTER)[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1);
        const fr = a4 * 2 ** ((r - 69) / 12);
        return { rows: [
          { label: 'Nota más cercana', text: `${name} (MIDI ${r})` },
          { label: 'Frecuencia de esa nota', text: `${decimalOf(Math.round(fr * 100) / 100).plain} Hz` },
          { label: 'Desviación', text: cents === 0 ? 'afinada (0 cents)' : `${cents > 0 ? '+' : ''}${cents} cents (${cents > 0 ? 'alta' : 'baja'}); 100 cents = 1 semitono` },
        ] };
      }
      const p = onePitch(s, 'la nota');
      const m = midi(p), f = freq(p) * a4 / 440;
      return { rows: [
        { label: 'Nota', text: `${noteName(p, 'latin')} (${noteName(p, 'letter')})` },
        { label: 'Número MIDI', text: String(m) },
        { label: 'Frecuencia', tex: `f = ${decimalOf(a4).tex} \\cdot 2^{(${m} - 69)/12} \\approx ${decimalOf(Math.round(f * 100) / 100).tex}\\ \\text{Hz}` },
        { label: 'Una octava arriba / abajo', text: `${decimalOf(Math.round(2 * f * 100) / 100).plain} Hz / ${decimalOf(Math.round(f / 2 * 100) / 100).plain} Hz` },
      ] };
    },
  },
  {
    id: 'interval', area: 'music', title: 'Intervalo entre dos notas',
    help: 'Nombre del intervalo (según cómo se escriben las notas), semitonos, inversión, consonancia y la razón de frecuencias en el temperamento igual.',
    fields: [{ id: 'a', label: 'Nota grave', value: 'Do4' }, { id: 'b', label: 'Nota aguda', value: 'Mi♭4' }],
    run(v) {
      let a = onePitch(v.a, 'la primera nota'), b = onePitch(v.b, 'la segunda nota');
      let swapped = false;
      if (midi(b) < midi(a) || (midi(b) === midi(a) && b.oct * 7 + b.step < a.oct * 7 + a.step)) { [a, b] = [b, a]; swapped = true; }
      const iv = intervalBetween(a, b);
      if (!iv) throw new CalcError('Ese intervalo no tiene nombre (más que doblemente aumentado o disminuido).');
      const st = midi(b) - midi(a);
      const cons = consonance(iv);
      return {
        rows: [
          { label: 'Intervalo', text: `${intervalLabel(iv)}${swapped ? ' (ordené las notas de grave a aguda)' : ''}` },
          { label: 'Semitonos', text: `${st} (${Math.floor(st / 2)} tono${Math.floor(st / 2) === 1 ? '' : 's'}${st % 2 ? ' y un semitono' : ''})` },
          { label: 'Inversión', text: iv.num <= 8 ? intervalLabel(invert(iv)) : 'Es compuesto: se invierte su forma simple.' },
          { label: 'Consonancia', text: cons === 'perfecta' ? 'consonancia perfecta' : cons === 'imperfecta' ? 'consonancia imperfecta' : cons === 'cuarta' ? 'cuarta justa: consonante melódicamente, disonante sobre el bajo' : 'disonancia' },
          { label: 'Razón de frecuencias', tex: `2^{${st}/12} \\approx ${decimalOf(Math.round(2 ** (st / 12) * 10000) / 10000).tex}` },
        ],
      };
    },
  },
  {
    id: 'tempo', area: 'music', title: 'Tempo y duración',
    help: 'Duración del pulso, del compás y de una obra a partir del tempo (pulsos por minuto) y el compás.',
    fields: [
      { id: 'bpm', label: 'Pulsos por minuto', value: '120' },
      { id: 'meter', label: 'Compás', value: '4/4', options: ['2/4', '3/4', '4/4', '6/8', '9/8', '12/8'].map(m => ({ value: m, label: m })) },
      { id: 'bars', label: 'Compases', value: '32' },
    ],
    run(v) {
      const bpm = realArg(v.bpm, 'el tempo');
      if (bpm <= 0 || bpm > 400) throw new CalcError('El tempo va de 1 a 400 pulsos por minuto.');
      const bars = Number(int(v.bars || '1', 'el número de compases'));
      if (bars < 1) throw new CalcError('Escribe al menos un compás.');
      const [num, den] = v.meter.split('/').map(Number);
      const compound = den === 8 && num % 3 === 0;
      const beats = compound ? num / 3 : num;
      const beat = 60 / bpm, bar = beat * beats, total = bar * bars;
      const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
      return { rows: [
        { label: 'Pulso', text: `${compound ? 'negra con puntillo' : den === 4 ? 'negra' : den === 2 ? 'blanca' : 'corchea'}: ${decimalOf(Math.round(beat * 1000) / 1000).plain} s` },
        { label: 'Pulsos por compás', text: `${beats}${compound ? ` (compás compuesto: ${num} corcheas en grupos de 3)` : ''}` },
        { label: 'Compás', text: `${decimalOf(Math.round(bar * 1000) / 1000).plain} s` },
        { label: `${bars} compases`, text: `${decimalOf(Math.round(total * 10) / 10).plain} s (${mmss(total)})` },
        { label: 'Término de tempo', text: (() => { const t = tempoTerm(bpm); return `${t.name}: ${t.meaning}`; })() },
        { label: 'Corcheas por minuto', text: `${decimalOf(compound ? bpm * 3 : den === 4 ? bpm * 2 : den === 2 ? bpm * 4 : bpm).plain}` },
      ] };
    },
  },
];

const PROG2: Tool[] = [
  {
    id: 'list-ops', area: 'prog2', title: 'Operaciones en una lista enlazada',
    help: 'Una lista de enteros (separados por espacios o comas) y una operación: cómo queda la lista, cuántos nodos se crean (malloc o new) y se liberan (free o delete), y cuántos enlaces se recorren. La lista vacía se escribe vacía o NULL.',
    fields: [
      { id: 'l', label: 'Lista', value: '3 5 8', placeholder: '3 5 8' },
      { id: 'op', label: 'Operación', value: 'ini', options: [
        { value: 'ini', label: 'Insertar x al inicio' }, { value: 'fin', label: 'Insertar x al final' }, { value: 'ord', label: 'Insertar x en orden' },
        { value: 'del', label: 'Eliminar la primera x' }, { value: 'delini', label: 'Eliminar el primero' }, { value: 'rev', label: 'Invertir' },
      ] },
      { id: 'x', label: 'x', value: '4' },
    ],
    run(v) {
      const src = v.l.trim();
      const vals = !src || /^null$/i.test(src) ? [] : src.split(/[\s,]+/).filter(Boolean).map(t => { const k = Number(t); if (!Number.isInteger(k)) throw new CalcError(`«${t}» no es un entero.`); return k; });
      if (vals.length > 30) throw new CalcError('A lo más 30 nodos.');
      const op = v.op || 'ini';
      const needX = ['ini', 'fin', 'ord', 'del'].includes(op);
      const x = needX ? Number(int(v.x, 'x')) : 0;
      let out = [...vals], made = 0, freed = 0, walked = 0;
      const notes: string[] = [];
      if (op === 'ini') { out = [x, ...vals]; made = 1; notes.push('Al inicio no se recorre nada: el nodo nuevo apunta a la cabeza actual y pasa a ser la cabeza (cab = crearNodo(x, cab)).'); }
      else if (op === 'fin') { out = [...vals, x]; made = 1; walked = Math.max(vals.length - 1, 0); notes.push(vals.length ? 'Se avanza hasta el último nodo (el que tiene sig == NULL) y su enlace pasa a apuntar al nodo nuevo.' : 'La lista estaba vacía: el nodo nuevo es la cabeza (por eso la función regresa la cabeza).'); }
      else if (op === 'ord') { const k = vals.findIndex(y => y >= x); const at = k < 0 ? vals.length : k; out = [...vals.slice(0, at), x, ...vals.slice(at)]; made = 1; walked = Math.max(at - 1, 0); notes.push(at === 0 ? 'Va antes del primero: cambia la cabeza.' : `Se avanza con un apuntador al nodo anterior (el de ${vals[at - 1]}) y el nodo nuevo se enlaza entre ese y el siguiente.`); if (vals.some((y, i) => i && y < vals[i - 1])) notes.push('Ojo: la lista no estaba ordenada; se inserta antes del primer valor mayor o igual que x.'); }
      else if (op === 'del') { const k = vals.indexOf(x); if (k < 0) { walked = vals.length; notes.push(`${x} no está en la lista: se recorre completa y no cambia.`); } else { out = vals.filter((_, i) => i !== k); freed = 1; walked = Math.max(k - 1, 0); notes.push(k === 0 ? 'Es la cabeza: la nueva cabeza es el segundo nodo; el primero se libera.' : `El nodo anterior (el de ${vals[k - 1]}) pasa a apuntar al siguiente del que se quita, y después ese nodo se libera (antes de free, guarda su enlace).`); } }
      else if (op === 'delini') { if (!vals.length) notes.push('La lista está vacía: no hay nada que eliminar (revisar cab != NULL antes de cab->sig).'); else { out = vals.slice(1); freed = 1; notes.push('Se guarda el primero en un auxiliar, la cabeza avanza a cab->sig y después se libera el auxiliar.'); } }
      else if (op === 'rev') { out = [...vals].reverse(); walked = vals.length; notes.push('Con tres apuntadores (anterior, actual y siguiente) se voltea cada enlace en un solo recorrido; no se crea ni se libera ningún nodo.'); }
      const chain = (a: number[]) => [...a.map(String), 'NULL'].join(' → ');
      return {
        rows: [
          { label: 'Antes', text: chain(vals) },
          { label: 'Después', text: chain(out) },
          { label: 'Nodos creados (malloc o new)', text: String(made) },
          { label: 'Nodos liberados (free o delete)', text: String(freed) },
          { label: 'Enlaces recorridos', text: String(walked) },
          { label: 'Memoria en C (64 bits)', text: `${out.length} × 16 bytes = ${out.length * 16} bytes (un int de 4, 4 de relleno y un apuntador de 8)` },
        ],
        notes,
      };
    },
  },
];

export const TOOLS: readonly Tool[] = [...ALGEBRA, ...CALCULUS, ...GEOMETRY, ...INTRO, ...PROGRAMMING, ...PROG2, ...MUSIC];
export const toolById = (id: string) => TOOLS.find(t => t.id === id);

/** Ejecuta una herramienta con los valores por omisión completados. */
export function runTool(id: string, values: Record<string, string>, ctx: ToolCtx): ToolOut {
  const t = toolById(id);
  if (!t) throw new CalcError(`No existe la herramienta «${id}». Opciones: ${TOOLS.map(x => x.id).join(', ')}.`);
  const v: Record<string, string> = {};
  for (const f of t.fields) v[f.id] = values[f.id] ?? f.value ?? '';
  return t.run(v, ctx);
}

