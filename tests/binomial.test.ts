// Teorema del binomio: números combinatorios, desarrollos, calificación de polinomios «desarrollados»
// y coherencia de cada respuesta oficial, recalculada a partir del enunciado por un camino
// independiente: el binomio escrito en el enunciado se lee con el analizador de expresiones y se
// multiplica término a término como polinomio de Laurent (exponentes negativos incluidos).
import { Q } from '../src/core/numbers/rational';
import { Poly } from '../src/core/numbers/poly';
import { type Ast, parseExpr, parsePoly } from '../src/core/parsing';
import { C, coefOf, expAt, fact, kFor, type Bin } from '../src/domain/algebra/binomial/binom';
import { expand } from '../src/domain/algebra/binomial/bexpand';
import { answerKindsOf, makeExercise } from '../src/domain/registry';
import { check } from '../src/checking';
import { hasGroupWith } from '../src/checking/check';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';
import { Rng } from '../src/domain/rng';

let fails = 0, checks = 0;
const ok = (cond: boolean, msg: string) => { checks++; if (!cond) { fails++; console.log('FALLO', msg); } };
const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);

// ── 1. Números combinatorios contra el triángulo de Pascal construido sumando ──
const PASCAL: bigint[][] = [];
let row: bigint[] = [1n];
for (let n = 0; n <= 90; n++) {
  ok(row.every((v, k) => C(n, k) === v), `fila ${n} del triángulo`);
  ok(row.reduce((s, v) => s + v, 0n) === 1n << BigInt(n), `la fila ${n} suma 2^${n}`);
  ok(row.every((_, k) => C(n, k) === C(n, n - k)), `simetría en la fila ${n}`);
  if (n <= 25) ok(row.every((v, k) => v * fact(k) * fact(n - k) === fact(n)), `n!/(k!(n-k)!) en la fila ${n}`);
  PASCAL.push(row);
  row = [1n, ...row.slice(1).map((v, k) => v + row[k]), 1n];
}

// ── 2. Polinomios de Laurent (motor independiente de los generadores) ─────────
type L = Map<number, Q>;
const lAdd = (a: L, b: L, s = 1): L => {
  const r = new Map(a);
  for (const [e, c] of b) { const v = (r.get(e) ?? q(0)).add(s === 1 ? c : c.neg()); if (v.isZero()) r.delete(e); else r.set(e, v); }
  return r;
};
const lMul = (a: L, b: L): L => {
  let r: L = new Map();
  for (const [e1, c1] of a) for (const [e2, c2] of b) r = lAdd(r, new Map([[e1 + e2, c1.mul(c2)]]));
  return r;
};
const lConst = (l: L): Q | null => (l.size === 0 ? q(0) : l.size === 1 && l.has(0) ? l.get(0)! : null);
function laurent(a: Ast): L {
  switch (a.k) {
    case 'num': return a.v.isZero() ? new Map() : new Map([[0, a.v]]);
    case 'var': if (a.name !== 'x') throw new Error('variable ' + a.name); return new Map([[1, q(1)]]);
    case 'neg': return lMul(laurent(a.a), new Map([[0, q(-1)]]));
    case 'add': return lAdd(laurent(a.a), laurent(a.b));
    case 'sub': return lAdd(laurent(a.a), laurent(a.b), -1);
    case 'mul': return lMul(laurent(a.a), laurent(a.b));
    case 'div': {
      const d = laurent(a.b);
      if (d.size !== 1) throw new Error('división entre un polinomio');
      const [[e, c]] = [...d];
      return lMul(laurent(a.a), new Map([[-e, c.inv()]]));
    }
    case 'pow': {
      const e = lConst(laurent(a.b));
      if (!e || !e.isInt()) throw new Error('exponente no entero');
      const k = Number(e.n), base = laurent(a.a);
      if (k < 0) { if (base.size !== 1) throw new Error('potencia negativa de una suma'); const [[be, bc]] = [...base]; return new Map([[be * k, bc.pow(k)]]); }
      let r: L = new Map([[0, q(1)]]);
      for (let i = 0; i < k; i++) r = lMul(r, base);
      return r;
    }
    default: throw new Error('nodo no admitido: ' + a.k);
  }
}
const L = (tex: string) => laurent(parseExpr(tex.replace(/\\left|\\right/g, '').replace(/\\dfrac|\\tfrac/g, '\\frac')));
const lEqPoly = (l: L, p: Poly) => [...l.keys()].every(e => e >= 0) && p.degree <= Math.max(-1, ...l.keys()) + 0 &&
  Array.from({ length: Math.max(p.degree, ...l.keys(), 0) + 1 }, (_, e) => (l.get(e) ?? q(0)).eq(p.coef(e))).every(Boolean);

// ── 3. Ayudas del dominio contra el motor independiente ───────────────────────
const rng = new Rng(2029);
const binTex = (b: Bin) => `(${b.A.tex()}x^{${b.e1}} + ${b.B.sign() < 0 ? `(${b.B.tex()})` : b.B.tex()}x^{${b.e2}})^{${b.n}}`;
for (let t = 0; t < 400; t++) {
  const b: Bin = {
    A: q(rng.nz(-4, 4), rng.pick([1, 1, 2, 3])), e1: rng.int(-2, 3),
    B: q(rng.nz(-5, 5), rng.pick([1, 1, 2])), e2: rng.int(-3, 2), n: rng.int(2, 9),
  };
  if (b.e1 === b.e2) continue;
  const l = L(binTex(b));
  for (let r = -30; r <= 30; r++) {
    const k = kFor(b, r);
    ok((l.get(r) ?? q(0)).eq(coefOf(b, r)), `coefOf ${binTex(b)} en x^${r}`);
    if (k !== null) ok(expAt(b, k) === r, `kFor ${binTex(b)} en x^${r}`);
  }
  if (b.e1 >= 0 && b.e2 >= 0) ok(lEqPoly(l, expand(b)), `expand ${binTex(b)}`);
}

// ── 4. Lectura de exponentes y polinomios «desarrollados» ─────────────────────
const P = (s: string) => parsePoly(s, 'x');
ok(P('x^10 + 1').equals(P('x^{10}+1')) && P('x^10').degree === 10, 'x^10 en texto plano es x elevado a 10');
ok(P('2^10').coef(0).eq(q(1024)) && P('x^12').degree === 12, 'exponentes de varias cifras');
ok(P('\\frac12 x').coef(1).eq(q(1, 2)), '\\frac12 sigue leyéndose como un medio');
ok(hasGroupWith('(x+1)^{2}', 'x') && hasGroupWith('3\\left(x-2\\right)x', 'x'), 'detecta paréntesis con x');
ok(!hasGroupWith('x^{2}+2x+1', 'x') && !hasGroupWith('(2)x^{3}+(-1)', 'x') && !hasGroupWith('\\frac{1}{2}x^{2}', 'x'), 'sin paréntesis con x');
const expSpec: AnswerSpec = { kind: 'poly', variable: 'x', target: P('(x+1)^3'), expanded: true };
const st = (s: string) => check(expSpec, { main: s }).status;
ok(st('x^3+3x^2+3x+1') === 'correct' && st('1 + 3x + 3x^{2} + x^{3}') === 'correct', 'desarrollado en cualquier orden');
ok(st('(x+1)^3') !== 'correct' && st('(x+1)(x^2+2x+1)') !== 'correct', 'sin desarrollar no vale');
ok(/desarrollada/.test(check(expSpec, { main: '(x+1)^3' }).message ?? ''), 'el mensaje pide la forma desarrollada');
ok(st('x^3+3x^2+3x-1') === 'wrong', 'un coeficiente mal');
ok(check({ ...expSpec, expanded: undefined }, { main: '(x+1)^3' }).status === 'correct', 'sin «expanded» se acepta factorizado');

// ── 5. Cada ejercicio, recalculado a partir del enunciado ─────────────────────
const ordinal: Record<string, number> = { primer: 1, segundo: 2, tercer: 3, cuarto: 4, quinto: 5, sexto: 6, 'séptimo': 7, octavo: 8, noveno: 9, 'décimo': 10 };
const num = (a: AnswerSpec) => (a.kind === 'number' ? a.value : null);
const modpow = (b: bigint, e: bigint, m: bigint) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
const verified: Record<string, number> = {};
const dec = (s: string) => { const f = s.split('.')[1] ?? ''; return q(BigInt(s.replace('.', '')), 10n ** BigInt(f.length)); };
// ── Números combinatorios escritos: \binom y factoriales evaluados con el triángulo de Pascal ──
const pas = (n: number, k: number) => (n >= 0 && n < PASCAL.length && k >= 0 && k <= n ? PASCAL[n][k] : (() => { throw new Error(`fuera del triángulo: ${n}, ${k}`); })());
const intOf = (tex: string) => { const c = lConst(L(tex)); if (!c || !c.isInt()) throw new Error('no entero: ' + tex); return Number(c.n); };
function evalNum(tex: string): Q {
  let t = tex, prev = '';
  while (t !== prev) {
    prev = t;
    t = t.replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/, (_, a, b) => `(${pas(intOf(a), intOf(b))})`);
    t = t.replace(/(\d+)!|\(([^()]*)\)!/, (_, d, e) => { let f = 1n; for (let i = 2, n = intOf(d ?? e); i <= n; i++) f *= BigInt(i); return `(${f})`; });
  }
  const c = lConst(L(t));
  if (!c) throw new Error('no numérico: ' + t);
  return c;
}
/** Suma con «\cdots»: los sumandos siguen la pauta de los dos primeros hasta el último escrito o hasta salir de la fila. */
function evalSum(tex: string): Q {
  const parts = tex.split(/ \+ /);
  const dots = parts.indexOf('\\cdots');
  if (dots < 0) return evalNum(tex);
  if (dots < 2) throw new Error('pauta sin dos sumandos: ' + tex);
  const nums = (x: string) => (x.match(/\d+/g) ?? []).map(Number), skel = (x: string) => x.replace(/\d+/g, '#');
  const [p0, p1] = [parts[dots - 2], parts[dots - 1]], last = parts[dots + 1];
  if (skel(p0) !== skel(p1)) throw new Error('pauta irregular: ' + tex);
  // Cada número de la pauta crece en progresión aritmética o, si lo confirma un tercer sumando, geométrica.
  const pm = dots >= 3 && skel(parts[dots - 3]) === skel(p0) ? nums(parts[dots - 3]) : null;
  const a = nums(p0), b = nums(p1);
  const geo = a.map((x, i) => pm !== null && x * x === pm[i] * b[i] && b[i] - x !== x - pm[i] && x !== 0);
  const mk = (v: number[]) => { let i = 0; return p0.replace(/\d+/g, () => String(v[i++])); };
  let total = parts.slice(0, dots - 2).reduce((acc, x) => acc.add(evalNum(x)), q(0));
  const end = last ? nums(last) : null;
  for (let j = 0; j < 200; j++) {
    const v = a.map((x, i) => (geo[i] ? x * (b[i] / x) ** j : x + j * (b[i] - x))), term = mk(v);
    if (!end) { try { total = total.add(evalNum(term)); } catch { break; } continue; }
    // El último sumando puede llevar coeficiente implícito (p. ej. «10\binom{10}{10}» frente a «2\binom{10}{2}»).
    total = total.add(evalNum(term));
    if (evalNum(term).eq(evalNum(last)) && nums(term).slice(-2).join() === end.slice(-2).join()) return total;
  }
  if (end) throw new Error('la pauta no llega al último sumando: ' + tex);
  return total;
}
function verifyCoef(ex: Exercise): boolean {
  const p = ex.prompt, v = num(ex.answer), disp = (ex as Exercise & { display?: string }).display;
  let m: RegExpExecArray | null;
  if (v && disp && /^Calcula la suma/.test(p)) return evalSum(disp).eq(v);
  if (v && (m = /^Calcula(?:, aplicando la regla de Pascal,| el número combinatorio)? \$([^$]+)\$/.exec(p))) return evalSum(m[1]).eq(v);
  if (v && (m = /Halla el número natural \$n\$ que cumple \$([^$=]+)=([^$]+)\$/.exec(p))) {
    const sub = (x: string) => x.replace(/(^|[^a-z\\])n(?![a-z])/g, `$1(${v.tex()})`);
    return evalNum(sub(m[1])).eq(evalNum(sub(m[2])));
  }
  if (v && (m = /La suma \$([^$]+)\$ vale \$(\d+)\$\. Halla \$n\$/.exec(p))) return evalSum(m[1].replace(/\{n\}/g, `{${v.tex()}}`)).eq(q(BigInt(m[2])));
  if (ex.answer.kind === 'sequence' && (m = /en la razón \$(\d+) : (\d+) : (\d+)\$/.exec(p))) {
    const [n, k] = ex.answer.values.map(x => Number(x.n)), [r1, r2, r3] = [m[1], m[2], m[3]].map(BigInt);
    const [a, b, c] = [pas(n, k - 1), pas(n, k), pas(n, k + 1)];
    return a * r2 === b * r1 && b * r3 === c * r2;
  }
  if (ex.answer.kind === 'sequence' && (m = /que cumplen \$\\binom\{(\d+)\}\{([^{}]+)\} = \\binom\{\1\}\{([^{}]+)\}\$/.exec(p))) {
    const n = +m[1], sols: number[] = [];
    for (let k = 0; k <= 4 * n; k++) {
      const at = (e: string) => intOf(e.replace(/k/g, `(${k})`));
      const [i, j] = [at(m[2]), at(m[3])];
      if (i >= 0 && i <= n && j >= 0 && j <= n && pas(n, i) === pas(n, j)) sols.push(k);
    }
    return sols.join() === ex.answer.values.map(x => x.tex()).join();
  }
  return false;
}
/** Coeficiente de T_{k+1} de «\left(a ± b\right)^{n}» desarrollando sin agrupar: el término con b^{k}. */
function termAt(dev: string, k: number): Q | null {
  const inner = /^\\left\((.+) ([+-]) (.+)\\right\)\^\{(\d+)\}$/.exec(dev);
  if (!inner || !Number.isInteger(k)) return null;
  const a = L(inner[1]), b = lMul(L(inner[3]), new Map([[0, q(inner[2] === '-' ? -1 : 1)]])), n = +inner[4];
  let t: L = new Map([[0, q(C(n, k))]]);
  for (let i = 0; i < n - k; i++) t = lMul(t, a);
  for (let i = 0; i < k; i++) t = lMul(t, b);
  return t.size === 1 ? [...t.values()][0] : null;
}
function verify(ex: Exercise): boolean {
  const p = ex.prompt, v = num(ex.answer);
  const dev = /desarrollo de \$([^$]+)\$/.exec(p)?.[1];
  let m: RegExpExecArray | null;
  if (ex.answer.kind === 'poly' && (m = /^Desarrolla(?: y simplifica)? \$([^$]+)\$/.exec(p))) return lEqPoly(L(m[1]), ex.answer.target);
  if (v && (m = /valor exacto de \$(\d+(?:\.\d+)?)\^\{(\d+)\}\$/.exec(p))) return dec(m[1]).pow(Number(m[2])).eq(v);
  if (v && (m = /valor exacto de \$\\left\((\d+) \+ (\d*)\\sqrt\{(\d+)\}\\right\)\^\{(\d+)\} ([+-]) \\left\(\1 - \2\\sqrt\{\3\}\\right\)\^\{\4\}\$/.exec(p))) {
    const a = +m[1], b = +(m[2] || 1), c = +m[3], n = +m[4], s = (a + b * Math.sqrt(c)) ** n, d = (a - b * Math.sqrt(c)) ** n;
    const val = m[5] === '+' ? s + d : (s - d) / Math.sqrt(c);
    return Math.abs(val - v.toNumber()) <= 1e-9 * Math.max(1, Math.abs(val));
  }
  if (v && (m = /resto de dividir \$(\d+)\^\{(\d+)\}\$ entre \$(\d+)\$/.exec(p))) return v.eq(q(modpow(BigInt(m[1]), BigInt(m[2]), BigInt(m[3]))));
  if (v && (m = /últimas? (\w+) cifras de \$(\d+)\^\{(\d+)\}\$/.exec(p))) {
    const digits = ({ dos: 2, tres: 3 } as Record<string, number>)[m[1]] ?? 2;
    return v.eq(q(modpow(BigInt(m[2]), BigInt(m[3]), 10n ** BigInt(digits))));
  }
  if (v && dev && (m = /con \$a > 0\$, el término independiente vale \$([^$]+)\$/.exec(p))) {
    // Se sustituye la a hallada y se comprueba el dato del enunciado.
    const given = L(m[1]), withA = L(dev.replace(/(^|[^a-z\\])a(?=x)/g, `$1(${v.tex()})`));
    const g = lConst(given);
    return v.sign() > 0 && g !== null && (withA.get(0) ?? q(0)).eq(g);
  }
  if (ex.answer.kind === 'sequence' && dev && /dos términos centrales/.test(p)) {
    const n = +(/\^\{(\d+)\}$/.exec(dev)?.[1] ?? 0), vals = ex.answer.values;
    return vals.length === 2 && termAt(dev, (n - 1) / 2)?.eq(vals[0]) === true && termAt(dev, (n + 1) / 2)?.eq(vals[1]) === true;
  }
  if (!v || !dev || /\bn\b|(^|[^a-z\\])a|\\binom/.test(dev)) return false;
  const l = L(/suma de todos los coeficientes/.test(p) ? dev.replace(/y/g, 'x') : dev); // con x = y = 1
  if (/suma de todos los coeficientes/.test(p)) return [...l.values()].reduce((s, c) => s.add(c), q(0)).eq(v);
  if (/potencias pares/.test(p)) return [...l].filter(([e]) => e % 2 === 0).reduce((s, [, c]) => s.add(c), q(0)).eq(v);
  if (/potencias impares/.test(p)) return [...l].filter(([e]) => e % 2 !== 0).reduce((s, [, c]) => s.add(c), q(0)).eq(v);
  if (/término independiente/.test(p) && !/existe/.test(p)) return (l.get(0) ?? q(0)).eq(v);
  if ((m = /coeficiente de \$x(?:\^\{(-?\d+)\})?(?: = [^$]*)?\$/.exec(p))) return (l.get(m[1] === undefined ? 1 : +m[1]) ?? q(0)).eq(v);
  if ((m = /coeficiente del (\S+) término \(\$T_\{(\d+)\}\$\)/.exec(p)) && ordinal[m[1]] === +m[2] && /ordenado como está escrito/.test(p)) {
    const t = termAt(dev, +m[2] - 1);
    return t !== null && t.eq(v);
  }
  if (/coeficiente del término central/.test(p)) { const n = +(/\^\{(\d+)\}$/.exec(dev)?.[1] ?? 1); const t = termAt(dev, n / 2); return t !== null && t.eq(v); }
  if (/mayor coeficiente/.test(p)) return [...l.values()].reduce((s, c) => (c.sub(s).sign() > 0 ? c : s)).eq(v);
  return false;
}
const ids = ['bn-coef', 'bn-term', 'bn-expand', 'bn-problems'];
for (const id of ids) for (const d of [1, 2, 3] as Difficulty[]) for (let seed = 1; seed <= 300; seed++) {
  const ex = makeExercise(id, d, seed);
  ok(check(ex.answer, { main: ex.answerTex }).status === 'correct', `${id}/${d}/${seed}: la respuesta oficial se califica correcta`);
  ok(!/x\^\{1\}/.test(ex.prompt + ex.hints.join('') + ex.steps.map(s => s.text + (s.math ?? '')).join('')), `${id}/${d}/${seed}: sin x^{1}`);
  let r = false;
  try { r = id === 'bn-coef' ? verifyCoef(ex) : verify(ex); } catch (e) { ok(false, `${id}/${d}/${seed}: no se pudo recalcular (${(e as Error).message}) ${ex.prompt}`); continue; }
  if (r) verified[id] = (verified[id] ?? 0) + 1;
  else if (/desarrollo de|Desarrolla|resto|cifras|valor exacto/.test(ex.prompt) && !/\bn\b|\$a|\\binom|existe|producto|\\right\)\\left\(/.test(ex.prompt)) {
    ok(false, `${id}/${d}/${seed}: recálculo independiente distinto: ${ex.prompt} → ${ex.answerTex}`);
  }
}
for (const id of ids) ok((verified[id] ?? 0) >= 300, `${id}: al menos 300 ejercicios recalculados (${verified[id] ?? 0})`);

// ── 6. Tipos de respuesta del catálogo ────────────────────────────────────────
ok(answerKindsOf('bn-expand').includes('poly') && answerKindsOf('bn-expand').includes('number'), 'bn-expand: polinomio y número');
ok(answerKindsOf('bn-coef').includes('sequence'), 'bn-coef: pares (n, k)');

console.log(`binomio: ${checks} comprobaciones, ${fails} fallos (recalculados: ${ids.map(i => `${i} ${verified[i] ?? 0}`).join(', ')})`);
if (fails) process.exit(1);
