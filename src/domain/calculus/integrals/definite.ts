// Integral definida con el teorema fundamental del cálculo: ∫ₐᵇ f = F(b) − F(a). Nivel normal: polinomios,
// como ∫₋₁² (2x³ − 3x + 4) dx = 15. Nivel intermedio: potencias con exponente negativo o fraccionario (√x,
// 1/x², ∛x²), que se reescriben como potencias de x, y productos o cocientes que hay que desarrollar
// antes. Nivel difícil: con 1/x (logaritmo), exponenciales (también entre 0 y ln 2) o un valor absoluto
// que hay que partir en sus raíces.
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { P, T, q, cx, antideriv, substTex, bracket, fxPart, realPart, realsPart, rq, multiExercise, type Real } from './shared';

const AT = [0.25, 0.5, 1.5, 2, 2.5, 3, 4, 5];

// ─── Términos c·xᵖ con p racional ─────────────────────────────────────────────────────────────
interface Term { c: Q; p: Q }

const xp = (k: number) => (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`);
/** xᵖ con p > 0: «x^{2}», «\sqrt{x}», «x\sqrt{x}», «\sqrt[3]{x^{2}}». */
function powTex(p: Q): string {
  if (p.isInt()) return xp(Number(p.n));
  const d = Number(p.d), whole = Number(p.floor()), rem = Number(p.n) - whole * d;
  const inner = rem === 1 ? 'x' : `x^{${rem}}`;
  return `${xp(whole)}${d === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${d}]{${inner}}`}`;
}
/** |c|·xᵖ sin signo. */
function absTermTex(t: Term): string {
  const a = t.c.abs();
  if (t.p.isZero()) return a.tex();
  if (t.p.sign() > 0) return cx(a, powTex(t.p));
  const den = `${a.d === 1n ? '' : a.d}${powTex(t.p.neg())}`;
  return `\\frac{${a.n}}{${den}}`;
}
export function termsTex(ts: readonly Term[]): string {
  const nz = ts.filter(t => !t.c.isZero());
  return nz.map((t, i) => (i === 0 ? (t.c.sign() < 0 ? '-' : '') : t.c.sign() < 0 ? ' - ' : ' + ') + absTermTex(t)).join('') || '0';
}
/** Forma de potencia: «3x^{\frac{1}{2}} - 2x^{-2}». */
function powerFormTex(ts: readonly Term[]): string {
  return ts.filter(t => !t.c.isZero()).map((t, i) => {
    const a = t.c.abs();
    const body = t.p.isZero() ? a.tex() : cx(a, t.p.isOne() ? 'x' : `x^{${t.p.tex()}}`);
    return (i === 0 ? (t.c.sign() < 0 ? '-' : '') : t.c.sign() < 0 ? ' - ' : ' + ') + body;
  }).join('');
}
/** bᵖ exacto (b entero, p con denominador 1, 2 o 3 y b potencia perfecta). */
function powQ(b: Q, p: Q): Q {
  const d = Number(p.d), n = Number(p.n);
  const bv = b.toNumber();
  const r = Math.sign(bv) * Math.round(Math.abs(bv) ** (1 / d));
  if (r ** d !== bv || (d % 2 === 0 && bv < 0)) throw new Error(`raíz no exacta: ${bv}^(1/${d})`);
  if (r === 0) { if (n <= 0) throw new Error('0 elevado a no positivo'); return Q.ZERO; }
  return n >= 0 ? Q.of(r).pow(n) : Q.of(r).pow(-n).inv();
}
const evalTerms = (ts: readonly Term[], b: Q) => ts.reduce((s, t) => s.add(t.c.mul(t.p.isZero() ? Q.ONE : powQ(b, t.p))), Q.ZERO);
const antiTerms = (ts: readonly Term[]): Term[] => ts.map(t => ({ c: t.c.div(t.p.add(Q.ONE)), p: t.p.add(Q.ONE) }));
const derivTerms = (ts: readonly Term[]): Term[] => ts.filter(t => !t.p.isZero()).map(t => ({ c: t.c.mul(t.p), p: t.p.sub(Q.ONE) }));
/** «Sin dividir entre el nuevo exponente»: c·x^{p+1}. */
const noDivTerms = (ts: readonly Term[]): Term[] => ts.map(t => ({ c: t.c, p: t.p.add(Q.ONE) }));
const fromPoly = (p: Poly): Term[] => p.c.map((c, k) => ({ c, p: Q.of(k) })).filter(t => !t.c.isZero()).reverse();
/** Valores en los extremos, término a término: «\frac{2}{3}\cdot 8 + 2\cdot 4». */
function substTermsTex(ts: readonly Term[], b: Q): string {
  return ts.filter(t => !t.c.isZero()).map((t, i) => {
    const v = t.p.isZero() ? Q.ONE : powQ(b, t.p);
    const a = t.c.abs();
    const body = t.p.isZero() ? a.tex() : a.isOne() ? (v.sign() < 0 ? `(${v.tex()})` : v.tex()) : `${a.tex()}\\cdot ${v.sign() < 0 ? `(${v.tex()})` : v.tex()}`;
    return (i === 0 ? (t.c.sign() < 0 ? '-' : '') : t.c.sign() < 0 ? ' - ' : ' + ') + body;
  }).join('') || '0';
}

// ─── Combinaciones lineales exactas: racional + Σ c·(e^{k}, ln m) ─────────────────────────────
type Comb = Map<string, { c: Q; v: number }>;
const comb = (): Comb => new Map();
function addC(m: Comb, key: string, c: Q, v: number) { const o = m.get(key); m.set(key, { c: (o?.c ?? Q.ZERO).add(c), v }); }
const combValue = (m: Comb) => [...m.values()].reduce((s, x) => s + x.c.toNumber() * x.v, 0);
function combTex(m: Comb): string {
  const keys = [...m.keys()].filter(k => !m.get(k)!.c.isZero()).sort((a, b) => (a === '1' ? 1 : b === '1' ? -1 : m.get(b)!.v - m.get(a)!.v));
  const parts = keys.map((k, i) => {
    const c = m.get(k)!.c, a = c.abs();
    const body = k === '1' ? a.tex() : a.isInt() ? cx(a, k) : `\\frac{${a.n === 1n ? '' : a.n}${k}}{${a.d}}`;
    return (i === 0 ? (c.sign() < 0 ? '-' : '') : c.sign() < 0 ? ' - ' : ' + ') + body;
  });
  return parts.join('') || '0';
}
const combReal = (m: Comb): Real => ({ tex: combTex(m), v: combValue(m) });
const ratReal = (x: Q): Real => rq(x);

/** Integrando entre paréntesis salvo si ya es un solo factor (una fracción o un producto de paréntesis). */
const single = (f: string) => /^\\frac\{[^{}]*(\{[^{}]*\}[^{}]*)*\}\{[^{}]*(\{[^{}]*\}[^{}]*)*\}$/.test(f) || /^(\\left\([^()]*\\right\)(\^\{\d\})?)+$/.test(f);
const integralTex = (a: string, b: string, f: string) => (single(f) ? `\\int_{${a}}^{${b}} ${f}\\,dx` : `\\int_{${a}}^{${b}} \\left(${f}\\right)dx`);
const powerRule = 'Regla de la potencia: $\\int x^{n}\\,dx = \\frac{x^{n + 1}}{n + 1}$ (para $n \\neq -1$). Una primitiva (la constante se cancela al restar):';

/** Trampas comunes del valor: F(a) − F(b), solo F(b), derivar en lugar de integrar, no dividir. */
function valueTraps(I: Real, Fb: Real, Fa: Real, der: Real | null, noDiv: Real | null): Trap<Real[]>[] {
  return [
    { value: [{ tex: `-\\left(${I.tex}\\right)`, v: -I.v }], message: 'Revisa el orden: es $F(b) - F(a)$, el extremo superior menos el inferior.' },
    ...(Math.abs(Fa.v) > 1e-12 ? [{ value: [Fb], message: 'Falta restar $F(a)$, el valor de la primitiva en el extremo inferior.' }] : []),
    ...(der ? [{ value: [der], message: 'Eso es $f\'(b) - f\'(a)$: has derivado en lugar de integrar. La primitiva sube el exponente: $\\int x^{n}\\,dx = \\frac{x^{n + 1}}{n + 1}$.' }] : []),
    ...(noDiv ? [{ value: [noDiv], message: 'Al integrar $x^{n}$ hay que dividir entre el nuevo exponente $n + 1$.' }] : []),
  ];
}

export const intDefinite: Generator = {
  id: 'int-def',
  topic: 'integrals',
  title: 'Integral definida',
  description: 'Integrales definidas con el teorema fundamental del cálculo: polinomios, potencias con exponente negativo o fraccionario (raíces), 1/x, exponenciales y valor absoluto partido en sus raíces.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 3) {
      const kind = r.pick(['ln', 'exp', 'abs', 'abs', 'ln', 'exp']);
      return kind === 'abs' ? absCase(r, base) : kind === 'ln' ? lnCase(r, base) : expCase(r, base);
    }
    return powerCase(r, d, base);
  },
};

function powerCase(r: Rng, d: 1 | 2, base: ReturnType<typeof meta>) {
  let terms: Term[] = [], A = Q.ZERO, B = Q.ONE, shown = '', rewrite: Step | null = null;
  if (d === 1) {
    for (;;) {
      const f = r.bool(0.6) ? P(r.int(-5, 6), r.int(-4, 4), r.int(-3, 3), r.pick([1, 2, -1, 3, -2, 4])) : P(r.int(-4, 6), r.int(-5, 5), r.pick([1, 3, -1, 2, -3, 6]));
      const a = r.int(-3, 2), b = a + r.int(1, 4);
      A = q(a); B = q(b); terms = fromPoly(f); shown = T(f);
      if (terms.length >= 2) break;
    }
  } else {
    const kind = r.pick(['root2', 'neg', 'root3', 'expand', 'quot', 'root2']);
    for (;;) {
      const nz = () => r.pick([1, 2, 3, -1, -2, 4, 6, -3]);
      if (kind === 'root2' || kind === 'root3' || kind === 'neg') {
        const pool = kind === 'root2' ? [Q.of(1, 2), Q.of(3, 2), Q.of(-1, 2), Q.ONE, Q.ZERO, Q.of(2)]
          : kind === 'root3' ? [Q.of(1, 3), Q.of(2, 3), Q.of(4, 3), Q.of(-1, 3), Q.ONE, Q.ZERO]
            : [Q.of(-2), Q.of(-3), Q.ONE, Q.ZERO, Q.of(2)];
        const ps = r.sample(pool, r.pick([2, 3]));
        if (ps.every(p => p.isInt() && p.sign() >= 0)) continue;
        terms = ps.sort((x, y) => y.cmp(x)).map(p => ({ c: q(nz()), p }));
        if (kind === 'root2') { const s1 = r.pick([1, 1, 2]), s2 = s1 + r.int(1, 2); A = q(s1 * s1); B = q(s2 * s2); }
        else if (kind === 'root3') { [A, B] = r.pick([[q(1), q(8)], [q(-8), q(-1)], [q(1), q(27)], [q(-1), q(-8)].reverse() as Q[]]); if (A.cmp(B) > 0) [A, B] = [B, A]; }
        else { const neg = r.bool(0.3); const a = r.int(1, 3), b = a + r.int(1, 2); [A, B] = neg ? [q(-b), q(-a)] : [q(a), q(b)]; }
        shown = termsTex(terms);
        rewrite = { text: 'Escribimos cada término como potencia de $x$ (las raíces como exponentes fraccionarios y los denominadores como exponentes negativos):', math: `${shown} = ${powerFormTex(terms)}` };
      } else if (kind === 'expand') {
        const u = P(r.int(-4, 4), r.pick([1, 2, 3, -1])), v = r.bool(0.5) ? u : P(r.nz(-4, 4), r.pick([1, 2, -1, -2]));
        const prod = u.mul(v);
        terms = fromPoly(prod);
        const wpar = (p: Poly) => `\\left(${T(p)}\\right)`;
        shown = u.equals(v) ? `${wpar(u)}^{2}` : `${wpar(u)}${wpar(v)}`;
        const a = r.int(-2, 2), b = a + r.int(1, 3); A = q(a); B = q(b);
        rewrite = { text: 'No hay regla para integrar un producto factor por factor: primero desarrollamos.', math: `${shown} = ${T(prod)}` };
      } else {
        // (a x⁴ + b x² + c)/x² = a x² + b + c x⁻²
        const aa = r.pick([1, 2, 3, -1]), bb = r.int(-4, 4), cc = r.pick([1, 2, -1, 3, -2, 4]);
        const num = P(cc, 0, bb, 0, aa);
        terms = [{ c: q(aa), p: q(2) }, { c: q(bb), p: Q.ZERO }, { c: q(cc), p: q(-2) }].filter(t => !t.c.isZero());
        shown = `\\frac{${T(num)}}{x^{2}}`;
        const a = r.int(1, 2), b = a + r.int(1, 2); A = q(a); B = q(b);
        rewrite = { text: 'Dividimos cada término del numerador entre $x^{2}$ (no se integra numerador y denominador por separado):', math: `${shown} = ${termsTex(terms)} = ${powerFormTex(terms)}` };
      }
      break;
    }
  }
  const F = antiTerms(terms);
  const Fb = evalTerms(F, B), Fa = evalTerms(F, A), I = Fb.sub(Fa);
  const dT = derivTerms(terms), nd = noDivTerms(terms);
  let der: Real | null = null, noDiv: Real | null = null;
  try { der = ratReal(evalTerms(dT, B).sub(evalTerms(dT, A))); } catch { der = null; }
  try { noDiv = ratReal(evalTerms(nd, B).sub(evalTerms(nd, A))); } catch { noDiv = null; }
  const Ftex = termsTex(F);
  const display = integralTex(A.tex(), B.tex(), shown);
  const isPoly = F.every(t => t.p.isInt() && t.p.sign() >= 0);
  const at = (x: Q) => (isPoly ? substTex(new Poly(Array.from({ length: 6 }, (_, k) => F.find(t => t.p.eq(Q.of(k)))?.c ?? Q.ZERO)), x) : substTermsTex(F, x));
  const parts: ProofPart[] = [
    fxPart('F', 'Primitiva', 'Una primitiva $F(x)$ del integrando', Ftex, [
      { value: termsTex(dT), message: 'Esa es la derivada del integrando, no una primitiva: al integrar el exponente **sube** en $1$.' },
      { value: termsTex(nd), message: 'Al integrar $x^{n}$ hay que dividir entre el nuevo exponente: $\\frac{x^{n + 1}}{n + 1}$.' },
    ], { at: AT, name: 'F(x)', label: '$F(x) =$' }),
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', ratReal(I), valueTraps(ratReal(I), ratReal(Fb), ratReal(Fa), der, noDiv), 'Valor de la integral'),
  ];
  (parts[0].spec as { upToConstant?: boolean }).upToConstant = true;
  const steps: Step[] = [
    ...(rewrite ? [rewrite] : []),
    { text: powerRule, math: `F(x) = ${Ftex}` },
    { text: 'Teorema fundamental del cálculo:', math: `${display} = ${bracket(Ftex, A.tex(), B.tex())} = F(${B.tex()}) - F(${A.tex()})` },
    { text: 'Evaluamos en los extremos:', math: `F(${B.tex()}) = ${at(B)} = ${Fb.tex()},\\qquad F(${A.tex()}) = ${at(A)} = ${Fa.tex()}` },
    { text: 'Restamos:', math: `${display} = ${Fb.tex()} - ${Fa.sign() < 0 ? `\\left(${Fa.tex()}\\right)` : Fa.tex()} = ${I.tex()}` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral.',
    display,
    parts,
    hints: [
      d === 2 ? 'Antes de integrar, escribe el integrando como suma de potencias de $x$: $\\sqrt{x} = x^{1/2}$, $\\frac{1}{x^{2}} = x^{-2}$, $\\sqrt[3]{x^{2}} = x^{2/3}$.' : 'Integra término a término con $\\int x^{n}\\,dx = \\frac{x^{n + 1}}{n + 1}$.',
      'Teorema fundamental: $\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)$, con $F\' = f$.',
    ],
    steps,
  });
}

function lnCase(r: Rng, base: ReturnType<typeof meta>) {
  const c = r.pick([1, 2, 3, -1, 4, -2, 6]);
  const useE = r.bool(0.4);
  const alpha = r.pick([1, 2, -1, 3, 4, -2]), beta = useE ? r.int(-3, 3) : r.pick([0, 1, -2, 3]);
  const m = useE ? 0 : r.pick([2, 3, 4, 5]);
  const terms: Term[] = [{ c: q(alpha), p: Q.ONE }, ...(beta ? [{ c: q(beta), p: Q.ZERO }] : [])];
  const F = antiTerms(terms);
  const Btex = useE ? 'e' : String(m);
  const I = comb();
  // ∫₁ᴮ (αx + β) dx + c·ln B
  if (useE) {
    addC(I, 'e^{2}', Q.of(alpha, 2), Math.E ** 2); addC(I, 'e', q(beta), Math.E);
    addC(I, '1', Q.of(-alpha, 2).sub(q(beta)).add(q(c)), 1);
  } else {
    const Bq = q(m);
    addC(I, '1', evalTerms(F, Bq).sub(evalTerms(F, Q.ONE)), 1);
    addC(I, `\\ln ${m}`, q(c), Math.log(m));
  }
  const integrand = `${termsTex(terms)} ${c < 0 ? '-' : '+'} \\frac{${Math.abs(c)}}{x}`;
  const Ftex = `${termsTex(F)} ${c < 0 ? '-' : '+'} ${cx(q(Math.abs(c)), '\\ln x')}`;
  const display = integralTex('1', Btex, integrand);
  const Ival = combReal(I);
  // F(B) y F(1)
  const FbC = comb(), FaC = comb();
  if (useE) { addC(FbC, 'e^{2}', Q.of(alpha, 2), Math.E ** 2); addC(FbC, 'e', q(beta), Math.E); addC(FbC, '1', q(c), 1); }
  else { addC(FbC, '1', evalTerms(F, q(m)), 1); addC(FbC, `\\ln ${m}`, q(c), Math.log(m)); }
  addC(FaC, '1', evalTerms(F, Q.ONE), 1);
  const parts: ProofPart[] = [
    fxPart('F', 'Primitiva', 'Una primitiva $F(x)$ del integrando', Ftex, [
      { value: `${termsTex(F)} ${c < 0 ? '+' : '-'} \\frac{${Math.abs(c)}}{x^{2}}`, message: '$\\int \\frac{1}{x}\\,dx = \\ln|x|$: es el único caso en que no sirve la regla de la potencia ($n = -1$).' },
      { value: `${termsTex(F)} ${c < 0 ? '-' : '+'} \\frac{${Math.abs(c)}}{2x^{2}}`, message: 'La regla de la potencia no vale para $n = -1$: $\\int x^{-1}\\,dx = \\ln|x|$.' },
    ], { at: AT, name: 'F(x)', label: '$F(x) =$' }),
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', Ival, [
      ...valueTraps(Ival, combReal(FbC), combReal(FaC), null, null),
      { value: [combReal(new Map([...I].filter(([k]) => !k.startsWith('\\ln')).map(([k, v]) => [k, k === '1' && useE ? { c: v.c.sub(q(c)), v: v.v } : v])))], message: `Falta el término del logaritmo: $\\int_{1}^{${Btex}} \\frac{${Math.abs(c)}}{x}\\,dx = ${Math.abs(c) === 1 ? '' : Math.abs(c)}\\ln ${Btex}${useE ? ' = ' + Math.abs(c) : ''}$.` },
    ], 'Valor de la integral'),
  ];
  (parts[0].spec as { upToConstant?: boolean }).upToConstant = true;
  const Fb = combReal(FbC), Fa = evalTerms(F, Q.ONE);
  const steps: Step[] = [
    { text: `Integramos término a término. Para $\\frac{${Math.abs(c)}}{x}$ no vale la regla de la potencia ($n = -1$): $\\int \\frac{dx}{x} = \\ln|x|$, y en $[1,\\ ${Btex}]$ es $x > 0$.`, math: `F(x) = ${Ftex}` },
    { text: 'Teorema fundamental del cálculo:', math: `${display} = ${bracket(Ftex, '1', Btex)}` },
    { text: `Evaluamos (con $\\ln 1 = 0$${useE ? ' y $\\ln e = 1$' : ''}):`, math: `F(${Btex}) = ${Fb.tex},\\qquad F(1) = ${substTermsTex(F, Q.ONE)} ${c < 0 ? '-' : '+'} ${cx(q(Math.abs(c)), '\\ln 1')} = ${Fa.tex()}` },
    { text: 'Restamos:', math: `${display} = ${Fb.tex} - ${Fa.sign() < 0 ? `\\left(${Fa.tex()}\\right)` : Fa.tex()} = ${Ival.tex}` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral (con logaritmos o potencias de $e$ si hace falta).',
    display,
    parts,
    hints: ['$\\int \\frac{1}{x}\\,dx = \\ln|x| + C$: la regla de la potencia no sirve para $n = -1$.', '$\\ln 1 = 0$ y $\\ln e = 1$.'],
    steps,
  });
}

function expCase(r: Rng, base: ReturnType<typeof meta>) {
  const k = r.pick([1, 2, 3, -1, 2]), c = r.pick([1, 2, 3, 4, 6, -2]);
  const ln2 = r.bool(0.5);
  const m = ln2 ? r.pick([2, 3]) : 0;
  const beta = r.pick([0, 1, 2, -1, 3]);
  const ek = (kk: number) => (kk === 1 ? 'e' : `e^{${kk}}`);
  const coefK = Q.of(c, k);
  const eTerm = (x: string) => `e^{${k === 1 ? '' : k === -1 ? '-' : k}${x}}`;
  const integrand = `${cx(q(c), eTerm('x'))}${beta ? ` ${beta < 0 ? '-' : '+'} ${Math.abs(beta)}` : ''}`;
  const Fe = coefK.isInt() ? cx(coefK, eTerm('x')) : `${coefK.sign() < 0 ? '-' : ''}\\frac{${coefK.abs().n}}{${coefK.abs().d}}${eTerm('x')}`;
  const Ftex = `${Fe}${beta ? ` ${beta < 0 ? '-' : '+'} ${cx(q(Math.abs(beta)), 'x')}` : ''}`;
  const Btex = ln2 ? `\\ln ${m}` : '1';
  const display = integralTex('0', Btex, integrand);
  const I = comb(), Fb = comb(), Fa = comb(), noK = comb();
  if (ln2) {
    // e^{k ln m} = m^k
    const mk = Q.of(m).pow(Math.abs(k)); const val = k > 0 ? mk : mk.inv();
    addC(Fb, '1', coefK.mul(val), 1);
    addC(I, '1', coefK.mul(val.sub(Q.ONE)), 1);
    addC(noK, '1', q(c).mul(val.sub(Q.ONE)), 1);
    if (beta) { addC(Fb, `\\ln ${m}`, q(beta), Math.log(m)); addC(I, `\\ln ${m}`, q(beta), Math.log(m)); addC(noK, `\\ln ${m}`, q(beta), Math.log(m)); }
  } else {
    const key = k > 0 ? ek(k) : `e^{${k}}`;
    addC(Fb, key, coefK, Math.exp(k)); addC(Fb, '1', q(beta), 1);
    addC(I, key, coefK, Math.exp(k)); addC(I, '1', q(beta).sub(coefK), 1);
    addC(noK, key, q(c), Math.exp(k)); addC(noK, '1', q(beta).sub(q(c)), 1);
  }
  addC(Fa, '1', coefK, 1);
  const Ival = combReal(I);
  const parts: ProofPart[] = [
    fxPart('F', 'Primitiva', 'Una primitiva $F(x)$ del integrando', Ftex, [
      { value: `${cx(q(c), eTerm('x'))}${beta ? ` ${beta < 0 ? '-' : '+'} ${cx(q(Math.abs(beta)), 'x')}` : ''}`, message: `Falta dividir entre $${k}$: $\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx}$ (al derivar $e^{kx}$ sale el factor $k$).` },
      ...(k !== 1 ? [{ value: `${cx(q(c * k), eTerm('x'))}${beta ? ` ${beta < 0 ? '-' : '+'} ${cx(q(Math.abs(beta)), 'x')}` : ''}`, message: 'Has multiplicado por $k$ (eso es derivar); al integrar se divide entre $k$.' }] : []),
    ], { at: AT, name: 'F(x)', label: '$F(x) =$' }),
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', Ival, [
      ...valueTraps(Ival, combReal(Fb), combReal(Fa), null, null),
      { value: [combReal(noK)], message: `Falta el factor $\\frac{1}{${k}}$ de la primitiva de $e^{${k === 1 ? '' : k === -1 ? '-' : k}x}$.` },
    ], 'Valor de la integral'),
  ];
  (parts[0].spec as { upToConstant?: boolean }).upToConstant = true;
  const at = ln2 ? `e^{${k === 1 ? '' : k === -1 ? '-' : k}\\ln ${m}} = ${m}^{${k}} = ${(k > 0 ? Q.of(m).pow(k) : Q.of(m).pow(-k).inv()).tex()}` : `e^{${k}}`;
  const steps: Step[] = [
    { text: `Como $\\left(e^{kx}\\right)' = k\\,e^{kx}$, una primitiva de $e^{kx}$ es $\\frac{1}{k}e^{kx}$ (aquí $k = ${k}$):`, math: `F(x) = ${Ftex}` },
    { text: 'Teorema fundamental del cálculo:', math: `${display} = ${bracket(Ftex, '0', Btex)}` },
    { text: `Evaluamos, con $e^{0} = 1$${ln2 ? ` y $e^{${k === 1 ? '' : k === -1 ? '-' : k}\\ln ${m}} = ${m}^{${k}}$` : ''}:`, math: `F(${Btex}) = ${combTex(Fb)}${ln2 ? `\\ \\left(${at}\\right)` : ''},\\qquad F(0) = ${coefK.tex()}` },
    { text: 'Restamos:', math: `${display} = ${combTex(Fb)} - ${coefK.sign() < 0 ? `\\left(${coefK.tex()}\\right)` : coefK.tex()} = ${Ival.tex}` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral definida. Escribe una primitiva del integrando y el valor exacto de la integral (con potencias de $e$ o logaritmos si hace falta).',
    display,
    parts,
    hints: ['$\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx} + C$.', ln2 ? `$e^{\\ln ${m}} = ${m}$, así que $e^{k\\ln ${m}} = ${m}^{k}$.` : '$e^{0} = 1$.'],
    steps,
  });
}

function absCase(r: Rng, base: ReturnType<typeof meta>) {
  // |p(x)| con p lineal o cuadrático de raíces enteras; el intervalo contiene al menos una raíz.
  let p: Poly, roots: number[], a: number, b: number;
  for (;;) {
    if (r.bool(0.45)) { const c0 = r.int(-3, 3), s = r.pick([1, 2, -1]); p = P(-s * c0, s); roots = [c0]; }
    else { const r1 = r.int(-3, 2), r2 = r1 + r.int(1, 4), s = r.pick([1, -1]); p = P(s * r1 * r2, -s * (r1 + r2), s); roots = [r1, r2]; }
    a = r.int(-4, 2); b = a + r.int(2, 5);
    const inside = roots.filter(x => x > a && x < b);
    if (inside.length) { roots = inside; break; }
  }
  const F = antideriv(p), cuts = [a, ...roots, b];
  const pieces = cuts.slice(1).map((hi, i) => { const lo = cuts[i]; const v = F.eval(q(hi)).sub(F.eval(q(lo))); return { lo, hi, v, sign: v.sign() }; });
  const total = pieces.reduce((s, x) => s.add(x.v.abs()), Q.ZERO);
  const net = F.eval(q(b)).sub(F.eval(q(a)));
  const display = `\\int_{${a}}^{${b}} \\left|${T(p)}\\right|dx`;
  const parts: ProofPart[] = [
    realsPart('cuts', 'Dónde cambia de signo', `Valores de $x$ en $(${a},\\ ${b})$ donde $${T(p)}$ cambia de signo`, roots.map(x => rq(q(x))), [
      { value: [], message: `Hay que buscar las raíces de $${T(p)}$ dentro del intervalo: ahí el valor absoluto cambia de fórmula.` },
    ], ['punto', 'puntos']),
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', rq(total), [
      { value: [rq(net)], message: 'Ese es $\\int_{a}^{b} p(x)\\,dx$ sin valor absoluto: las partes negativas restan. Con $|p(x)|$ todas suman.' },
      { value: [rq(net.abs())], message: 'El valor absoluto va **dentro** de la integral: $\\int |p| \\neq \\left|\\int p\\right|$. Parte la integral en las raíces.' },
    ], 'Valor de la integral'),
  ];
  const Ftex = T(F);
  const steps: Step[] = [
    { text: `Raíces de $${T(p)}$ en el intervalo: $${roots.map(x => `x = ${x}`).join(',\\ ')}$. En cada trozo el signo es constante:`, math: pieces.map(x => `[${x.lo},\\ ${x.hi}]:\\ ${T(p)} ${x.sign > 0 ? '\\ge' : '\\le'} 0`).join(',\\qquad ') },
    { text: 'Por eso $|p(x)| = p(x)$ donde es positivo y $|p(x)| = -p(x)$ donde es negativo:', math: `${display} = ${pieces.map(x => `${x.sign > 0 ? '' : '-'}\\int_{${x.lo}}^{${x.hi}} \\left(${T(p)}\\right)dx`).join(' + ').replace(/\+ -/g, '- ')}` },
    { text: 'Con la primitiva', math: `F(x) = ${Ftex}` },
    { text: 'calculamos cada trozo:', math: pieces.map(x => `\\int_{${x.lo}}^{${x.hi}} \\left(${T(p)}\\right)dx = F(${x.hi}) - F(${x.lo}) = ${x.v.tex()}`).join(',\\qquad ') },
    { text: 'Sumamos los valores absolutos:', math: `${display} = ${pieces.map(x => x.v.abs().tex()).join(' + ')} = ${total.tex()}` },
  ];
  return multiExercise(base, {
    prompt: 'Calcula la integral definida. Indica dónde cambia de signo la expresión dentro del valor absoluto y da el valor exacto.',
    display,
    parts,
    hints: ['$|p(x)| = p(x)$ si $p(x) \\ge 0$ y $|p(x)| = -p(x)$ si $p(x) < 0$: busca las raíces de $p$ en el intervalo.', 'Parte la integral en esas raíces y suma los trozos en valor absoluto.'],
    steps,
  });
}
