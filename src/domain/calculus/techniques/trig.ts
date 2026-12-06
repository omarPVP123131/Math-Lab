// Potencias de tangente y secante. Nivel normal: ∫c·tanⁿx·sec²x dx con u = tan x, como ∫tan⁴x sec²x dx,
// y ∫c·secⁿx·tan x dx con u = sec x. Nivel intermedio: ∫tanⁿ(kx) dx con tan² = sec² − 1 (como ∫tan⁴x dx),
// ∫tanᵐx·sec⁴x dx y tanⁿ(kx)·sec²(kx). Nivel difícil: tan⁵ y tan⁶, tanᵐ·secⁿ con m impar (u = sec x),
// tanᵐ·sec⁶ e integrales definidas en [0, π/4] o [0, π/3], con π y ln 2 en el resultado.
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { P, q, coef, joinTerms, fpow, polyIn, antideriv, primPart, realPart, choicePart, multiExercise, Comb, CHECK_BY_DERIVING, type Real } from './shared';

const AT = [-1.2, -0.9, -0.6, -0.3, 0.2, 0.45, 0.7, 0.95, 1.2];
const atFor = (k: number) => AT.map(x => Math.round((x / k) * 1e6) / 1e6);
const argOf = (k: number) => (k === 1 ? 'x' : `${k}x`);
const tanP = (k: number) => (j: number) => fpow('tan', j, argOf(k));
const secP = (k: number) => (j: number) => fpow('sec', j, argOf(k));
const lnCos = (k: number) => `\\ln\\left|\\cos ${k === 1 ? 'x' : `${k}x`}\\right|`;
const ppow = (p: Poly, n: number) => { let out = P(1); for (let i = 0; i < n; i++) out = out.mul(p); return out; };
const uTex = (p: Poly) => polyIn(p, j => (j === 1 ? 'u' : `u^{${j}}`));

/** Primitiva de tanⁿ(kx): polinomio en tan(kx) + α·x + β·ln|cos(kx)|. `flip` alterna mal el signo de la reducción. */
interface TanAnti { poly: Poly; alpha: Q; beta: Q }
function tanAnti(n: number, k: number, flip = false): TanAnti {
  if (n === 0) return { poly: P(0), alpha: Q.ONE, beta: Q.ZERO };
  if (n === 1) return { poly: P(0), alpha: Q.ZERO, beta: Q.of(-1, k) };
  const rest = tanAnti(n - 2, k, flip);
  const s = flip ? Q.ONE : Q.of(-1);
  const head = new Poly([...Array(n - 1).fill(Q.ZERO), Q.of(1, k * (n - 1))]);
  return { poly: head.add(rest.poly.scale(s)), alpha: rest.alpha.mul(s), beta: rest.beta.mul(s) };
}
const scaleTA = (t: TanAnti, c: Q): TanAnti => ({ poly: t.poly.scale(c), alpha: t.alpha.mul(c), beta: t.beta.mul(c) });
const tanAntiTex = (t: TanAnti, k: number) => joinTerms([polyIn(t.poly, tanP(k)), coef(t.alpha, 'x'), coef(t.beta, lnCos(k))]);

const STRATS = {
  direct: 'Sustituir $u = \\tan x$ directamente, porque $du = \\sec^{2}x\\,dx$ ya está en el integrando',
  keepSec2: 'Guardar $\\sec^{2}x$, pasar el resto a $\\tan x$ con $\\sec^{2}x = 1 + \\tan^{2}x$ y tomar $u = \\tan x$',
  keepSecTan: 'Guardar $\\sec x\\tan x$, pasar el resto a $\\sec x$ con $\\tan^{2}x = \\sec^{2}x - 1$ y tomar $u = \\sec x$',
  reduce: 'Escribir $\\tan^{2}x = \\sec^{2}x - 1$ y separar en dos integrales (reducción de la potencia)',
};
type Strat = keyof typeof STRATS;
const stratPart = (r: Rng, ok: Strat) => choicePart(r, 'met', 'Estrategia', '¿Qué estrategia permite calcular esta integral?', STRATS[ok], (Object.keys(STRATS) as Strat[]).filter(s => s !== ok && s !== 'direct').map(s => STRATS[s]).concat(ok === 'direct' ? [] : [STRATS.direct]).slice(0, 3));

interface Built { display: string; F: string; parts: ProofPart[]; steps: Step[]; hints: string[]; at: number[]; value?: { A: string; B: string; I: Real; traps: { value: Real[]; message: string }[]; how: string } }

// ─── ∫c·tanⁿ(kx)·sec²(kx) dx con u = tan(kx) ─────────────────────────────────────────────────
function tanSec2(r: Rng, n: number, k: number, c: Q): Built {
  const lam = c.div(Q.of(k));
  const F = coef(lam.div(Q.of(n + 1)), tanP(k)(n + 1));
  const f = coef(c, `${tanP(k)(n)}${secP(k)(2)}`);
  const traps: Trap<string>[] = [
    { value: coef(lam.div(Q.of(n + 1)), `${tanP(k)(n + 1)}${secP(k)(2)}`), message: `El factor $${secP(k)(2)}\\,dx$ es $du$${k === 1 ? '' : ' (salvo la constante)'}: desaparece al sustituir.` },
    { value: coef(lam, tanP(k)(n + 1)), message: `Falta dividir entre el nuevo exponente: $\\int u^{${n}}\\,du = \\frac{u^{${n + 1}}}{${n + 1}}$.` },
    { value: `${coef(c.div(Q.of(n + 1)), tanP(k)(n + 1))}\\cdot ${tanP(k)(1)}`, message: 'La integral de un producto no es el producto de las integrales: aquí $\\sec^{2}x\\,dx$ es la $du$ de $u = \\tan x$.' },
    ...(k !== 1 ? [{ value: coef(c.div(Q.of(n + 1)), tanP(k)(n + 1)), message: `Falta el factor $\\frac{1}{${k}}$: si $u = \\tan ${k}x$, entonces $du = ${k}\\sec^{2}${k}x\\,dx$.` }] : []),
  ];
  const steps: Step[] = [
    { text: `La derivada de $\\tan ${argOf(k)}$ es $${k === 1 ? '' : k}\\sec^{2}${argOf(k)}$, y $\\sec^{2}${argOf(k)}$ está en el integrando: tomamos $u = \\tan ${argOf(k)}$.`, math: `u = ${tanP(k)(1)} \\quad\\Rightarrow\\quad du = ${k === 1 ? '' : k}${secP(k)(2)}\\,dx` },
    { text: 'Sustituimos y aplicamos la regla de la potencia:', math: `\\int ${f}\\,dx = ${coef(lam, `\\int u^{${n}}\\,du`)} = ${coef(lam.div(Q.of(n + 1)), `u^{${n + 1}}`)} + C` },
    { text: 'Volvemos a $x$:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  // n ≥ 2: con n = 1 también serviría u = sec x, y la pregunta tendría dos respuestas.
  const opts = [`$u = ${tanP(k)(1)}$`, [`$u = ${secP(k)(1)}$`, `$u = ${secP(k)(2)}$`, 'Ninguna: primero hay que usar $\\tan^{2}x = \\sec^{2}x - 1$']] as const;
  return {
    display: `\\int ${f}\\,dx`, F, at: atFor(k), steps,
    parts: [choicePart(r, 'met', 'Sustitución', '¿Qué sustitución convierte el integrando en una potencia de $u$?', opts[0], [...opts[1]]), primPart('F', 'Una primitiva del integrando', F, traps, atFor(k))],
    hints: ['Busca una función cuya derivada esté en el integrando: $(\\tan x)\' = \\sec^{2}x$.', CHECK_BY_DERIVING],
  };
}

// ─── ∫c·secⁿx·tan x dx con u = sec x ──────────────────────────────────────────────────────────
function secTan(r: Rng, n: number, c: Q): Built {
  const F = coef(c.div(Q.of(n)), secP(1)(n));
  const f = coef(c, `${n === 1 ? '\\sec x' : secP(1)(n)}\\tan x`);
  const traps: Trap<string>[] = [
    { value: coef(c.div(Q.of(n + 1)), secP(1)(n + 1)), message: `Con $u = \\sec x$, $du = \\sec x\\tan x\\,dx$ se lleva un $\\sec x$: queda $\\int u^{${n - 1}}\\,du$, no $\\int u^{${n}}\\,du$.` },
    ...(n > 1 ? [{ value: coef(c, secP(1)(n)), message: `Falta dividir entre el nuevo exponente: $\\int u^{${n - 1}}\\,du = \\frac{u^{${n}}}{${n}}$.` }] : []),
    { value: coef(c.div(Q.of(n + 1)).neg(), secP(1)(n + 1)), message: 'Revisa el signo: $(\\sec x)\' = \\sec x\\tan x$, sin signo menos.' },
  ];
  const steps: Step[] = [
    { text: 'La derivada de $\\sec x$ es $\\sec x\\tan x$: separamos ese producto y tomamos $u = \\sec x$.', math: `u = \\sec x \\quad\\Rightarrow\\quad du = \\sec x\\tan x\\,dx` },
    { text: 'Sustituimos:', math: `\\int ${f}\\,dx = ${coef(c, `\\int ${n === 1 ? '' : n === 2 ? '\\sec x\\,' : `${secP(1)(n - 1)}\\,`}\\left(\\sec x\\tan x\\,dx\\right)`)} = ${coef(c, `\\int ${n === 1 ? 'du' : n === 2 ? 'u\\,du' : `u^{${n - 1}}\\,du`}`)} = ${coef(c.div(Q.of(n)), n === 1 ? 'u' : `u^{${n}}`)} + C` },
    { text: 'Volvemos a $x$:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: AT, steps,
    parts: [choicePart(r, 'met', 'Sustitución', '¿Qué sustitución convierte el integrando en una potencia de $u$?', '$u = \\sec x$', ['$u = \\tan x$', '$u = \\sec^{2}x$', 'Ninguna: primero hay que usar $\\tan^{2}x = \\sec^{2}x - 1$']), primPart('F', 'Una primitiva del integrando', F, traps, AT)],
    hints: ['$(\\sec x)\' = \\sec x\\tan x$: busca ese producto en el integrando.', CHECK_BY_DERIVING],
  };
}

// ─── ∫c·tanⁿ(kx) dx por reducción ─────────────────────────────────────────────────────────────
function tanN(r: Rng, n: number, k: number, c: Q): Built {
  const t = scaleTA(tanAnti(n, k), c);
  const F = tanAntiTex(t, k);
  const f = coef(c, tanP(k)(n));
  const flip = scaleTA(tanAnti(n, k, true), c);
  const noLast = { ...t, alpha: Q.ZERO, beta: Q.ZERO };
  const traps: Trap<string>[] = [
    { value: coef(c.div(Q.of(n + 1)), tanP(k)(n + 1)), message: `No es $\\int u^{${n}}\\,du$: con $u = \\tan x$ haría falta el factor $du = \\sec^{2}x\\,dx$, que no está. Usa $\\tan^{2}x = \\sec^{2}x - 1$.` },
    { value: tanAntiTex(flip, k), message: 'Revisa los signos: $\\tan^{2}x = \\sec^{2}x - 1$ hace que cada integral que queda se **reste**.' },
    ...(t.beta.isZero() ? [] : [{ value: tanAntiTex({ ...t, beta: t.beta.neg() }, k), message: '$\\int \\tan x\\,dx = -\\ln|\\cos x| = \\ln|\\sec x|$: revisa el signo del logaritmo.' }]),
    { value: tanAntiTex(noLast, k), message: t.alpha.isZero() ? 'Falta la última integral, $\\int \\tan x\\,dx = -\\ln|\\cos x|$.' : 'Falta la última integral, $\\int dx = x$.' },
  ];
  // Pasos de la reducción.
  const a = argOf(k), kk = k === 1 ? '' : String(k);
  const chain: string[] = [];
  for (let j = n; j >= 2; j -= 2) chain.push(`\\int ${tanP(k)(j)}\\,dx = ${coef(Q.of(1, k * (j - 1)), tanP(k)(j - 1))} - \\int ${j - 2 === 0 ? 'dx' : `${tanP(k)(j - 2)}\\,dx`}`);
  const steps: Step[] = [
    { text: `No hay $\\sec^{2}${a}$ que haga de $du$. Separamos $\\tan^{2}${a}$ y usamos $\\tan^{2}${a} = \\sec^{2}${a} - 1$:`, math: `\\int ${tanP(k)(n)}\\,dx = \\int ${n - 2 === 0 ? '' : tanP(k)(n - 2)}${secP(k)(2)}\\,dx - \\int ${n - 2 === 0 ? 'dx' : `${tanP(k)(n - 2)}\\,dx`}` },
    { text: `En la primera, $u = \\tan ${a}$ y $du = ${kk}\\sec^{2}${a}\\,dx$ dan una potencia de $u$. Cada paso baja el exponente en $2$; repetimos hasta llegar a ${n % 2 === 0 ? '$\\int dx$' : '$\\int \\tan x\\,dx$'}:`, math: chain.join(',\\qquad ') },
    ...(n % 2 === 1 ? [{ text: 'La que queda:', math: `\\int ${tanP(k)(1)}\\,dx = \\int \\frac{\\sin ${a}}{\\cos ${a}}\\,dx = ${coef(Q.of(-1, k), lnCos(k))}` }] : []),
    { text: c.isOne() ? 'Juntamos todo:' : `Juntamos todo y multiplicamos por $${c.tex()}$:`, math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: atFor(k), steps,
    parts: [stratPart(r, 'reduce'), primPart('F', 'Una primitiva del integrando', F, traps, atFor(k))],
    hints: ['Escribe $\\tan^{n}x = \\tan^{n - 2}x\\,\\tan^{2}x = \\tan^{n - 2}x\\left(\\sec^{2}x - 1\\right)$.', 'La parte con $\\sec^{2}x$ se integra con $u = \\tan x$; la otra vuelve a ser una potencia de tangente, con 2 menos.', '$\\int \\tan x\\,dx = -\\ln|\\cos x|$.'],
  };
}

// ─── ∫c·tanᵐx·sec^{2j}x dx con u = tan x (m par) ──────────────────────────────────────────────
function tanSecEven(r: Rng, m: number, j: number, c: Q): Built {
  const U = new Poly([...Array(m).fill(Q.ZERO), Q.ONE]).mul(ppow(P(1, 0, 1), j - 1)).scale(c);
  const Fp = antideriv(U);
  const F = polyIn(Fp, tanP(1));
  const f = coef(c, `${m ? tanP(1)(m) : ''}${secP(1)(2 * j)}`);
  const bad = antideriv(new Poly([...Array(m).fill(Q.ZERO), Q.ONE]).mul(ppow(P(1, 0, -1), j - 1)).scale(c));
  const traps: Trap<string>[] = [
    { value: polyIn(bad, tanP(1)), message: 'Revisa la identidad: $\\sec^{2}x = 1 + \\tan^{2}x$ (con signo más).' },
    { value: coef(c.div(Q.of(m + 1)), tanP(1)(m + 1)), message: `Solo un $\\sec^{2}x$ hace de $du$; el resto, $\\sec^{${2 * j - 2}}x$, hay que escribirlo con $\\sec^{2}x = 1 + \\tan^{2}x$.` },
  ];
  const steps: Step[] = [
    { text: 'Guardamos un $\\sec^{2}x$ para $du$ y escribimos el resto con $\\sec^{2}x = 1 + \\tan^{2}x$:', math: `\\int ${f}\\,dx = ${coef(c, `\\int ${m ? tanP(1)(m) : ''}\\left(1 + \\tan^{2}x\\right)${j - 1 > 1 ? `^{${j - 1}}` : ''}\\sec^{2}x\\,dx`)}` },
    { text: 'Con $u = \\tan x$, $du = \\sec^{2}x\\,dx$, queda un polinomio en $u$:', math: `= ${coef(Q.ONE, `\\int \\left(${uTex(U)}\\right)du`)} = ${uTex(Fp)} + C` },
    { text: 'Volvemos a $x$:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: AT, steps,
    parts: [stratPart(r, 'keepSec2'), primPart('F', 'Una primitiva del integrando', F, traps, AT)],
    hints: ['Con una potencia par de la secante, guarda $\\sec^{2}x$ para $du$ y usa $\\sec^{2}x = 1 + \\tan^{2}x$ en el resto.', CHECK_BY_DERIVING],
  };
}

// ─── ∫c·tanᵐx·secⁿx dx con m impar, n impar: u = sec x ────────────────────────────────────────
function secOdd(r: Rng, m: number, n: number, c: Q): Built {
  const U = ppow(P(-1, 0, 1), (m - 1) / 2).mul(new Poly([...Array(n - 1).fill(Q.ZERO), Q.ONE])).scale(c);
  const Fp = antideriv(U);
  const F = polyIn(Fp, secP(1));
  const f = coef(c, `${tanP(1)(m)}${secP(1)(n)}`);
  const bad = antideriv(ppow(P(1, 0, 1), (m - 1) / 2).mul(new Poly([...Array(n - 1).fill(Q.ZERO), Q.ONE])).scale(c));
  const traps: Trap<string>[] = [
    { value: polyIn(bad, secP(1)), message: 'Revisa la identidad: $\\tan^{2}x = \\sec^{2}x - 1$ (con signo menos).' },
    { value: coef(c.div(Q.of(n + 1)), secP(1)(n + 1)), message: 'Las tangentes no desaparecen solas: hay que escribir $\\tan^{2}x = \\sec^{2}x - 1$ y desarrollar.' },
  ];
  const steps: Step[] = [
    { text: 'Separamos $\\sec x\\tan x$ para $du$ y escribimos las tangentes que quedan (potencia par) con $\\tan^{2}x = \\sec^{2}x - 1$:', math: `\\int ${f}\\,dx = ${coef(c, `\\int \\left(\\sec^{2}x - 1\\right)${(m - 1) / 2 > 1 ? `^{${(m - 1) / 2}}` : ''}${n - 1 ? secP(1)(n - 1) : ''}\\left(\\sec x\\tan x\\,dx\\right)`)}` },
    { text: 'Con $u = \\sec x$, $du = \\sec x\\tan x\\,dx$, queda un polinomio en $u$:', math: `= \\int \\left(${uTex(U)}\\right)du = ${uTex(Fp)} + C` },
    { text: 'Volvemos a $x$:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: AT, steps,
    parts: [stratPart(r, 'keepSecTan'), primPart('F', 'Una primitiva del integrando', F, traps, AT)],
    hints: ['Con una potencia impar de la tangente, separa $\\sec x\\tan x$ (la derivada de $\\sec x$) y pasa el resto a secantes.', CHECK_BY_DERIVING],
  };
}

// ─── Nivel difícil: definidas en [0, π/4] (tanⁿ, tanᵐ·sec⁴) o [0, π/3] (tanᵐ·secⁿ, m impar) ─────────
function definite(r: Rng): Built {
  const kind = r.pick(['tan', 'tan', 'even', 'odd']);
  if (kind === 'tan') {
    const n = r.int(2, 6);
    const b = tanN(r, n, 1, Q.ONE);
    const t = tanAnti(n, 1);
    // En π/4: tan = 1, x = π/4, ln|cos| = −½ ln 2. En 0 todo vale 0.
    const val = new Comb().add('1', t.poly.eval(Q.ONE), 1).add('\\pi', t.alpha.mul(Q.of(1, 4)), Math.PI).add('\\ln 2', t.beta.mul(Q.of(-1, 2)), Math.LN2);
    const deg = new Comb().add('1', t.poly.eval(Q.ONE).add(t.alpha.mul(Q.of(45))), 1).add('\\ln 2', t.beta.mul(Q.of(-1, 2)), Math.LN2);
    const lnFlip = new Comb().add('1', t.poly.eval(Q.ONE), 1).add('\\pi', t.alpha.mul(Q.of(1, 4)), Math.PI).add('\\ln 2', t.beta.mul(Q.of(1, 2)), Math.LN2);
    return { ...b, value: { A: '0', B: '\\frac{\\pi}{4}', I: val.real(), how: 'Evaluamos con $\\tan\\frac{\\pi}{4} = 1$, $\\cos\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2}$ (así $\\ln\\frac{\\sqrt{2}}{2} = -\\frac{1}{2}\\ln 2$) y todo nulo en $0$:', traps: [
      ...(t.alpha.isZero() ? [] : [{ value: [deg.real()], message: 'Los límites están en radianes: $x = \\frac{\\pi}{4}$, no $45$.' }]),
      ...(t.beta.isZero() ? [] : [{ value: [lnFlip.real()], message: '$\\ln\\left|\\cos\\frac{\\pi}{4}\\right| = \\ln\\frac{\\sqrt{2}}{2} = -\\frac{1}{2}\\ln 2$: revisa el signo.' }]),
    ] } };
  }
  if (kind === 'even') {
    const m = r.pick([0, 2, 4, 2]), j = 2;
    const b = tanSecEven(r, m, j, Q.ONE);
    const U = new Poly([...Array(m).fill(Q.ZERO), Q.ONE]).mul(P(1, 0, 1));
    const val = new Comb().add('1', antideriv(U).eval(Q.ONE), 1);
    return { ...b, value: { A: '0', B: '\\frac{\\pi}{4}', I: val.real(), how: 'Evaluamos con $\\tan\\frac{\\pi}{4} = 1$ y $\\tan 0 = 0$:', traps: [] } };
  }
  const m = r.pick([1, 3, 3]), n = r.pick([1, 3]);
  const b = m === 1 ? secTan(r, n, Q.ONE) : secOdd(r, m, n, Q.ONE);
  const U = ppow(P(-1, 0, 1), (m - 1) / 2).mul(new Poly([...Array(n - 1).fill(Q.ZERO), Q.ONE]));
  const Fp = antideriv(U);
  const val = new Comb().add('1', Fp.eval(Q.of(2)).sub(Fp.eval(Q.ONE)), 1);
  const noLower = new Comb().add('1', Fp.eval(Q.of(2)), 1);
  return { ...b, value: { A: '0', B: '\\frac{\\pi}{3}', I: val.real(), how: 'Evaluamos con $\\sec\\frac{\\pi}{3} = 2$ y $\\sec 0 = 1$:', traps: [{ value: [noLower.real()], message: 'En $x = 0$ la primitiva no vale $0$: $\\sec 0 = 1$.' }] } };
}

export const tecTrig: Generator = {
  id: 'tec-trig',
  topic: 'techniques',
  title: 'Potencias de tangente y secante',
  description: 'Integrales de potencias de tangente y secante: u = tan x con sec²x, u = sec x con sec x tan x, reducción de tanⁿx con tan²x = sec²x − 1, potencias pares de la secante e impares de la tangente, e integrales definidas con π y ln 2.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    const c = q(r.pick([1, 1, 1, 2, 3, 4, 5, 6, 8, 10]));
    let b: Built;
    if (d === 1) b = r.bool(0.65) ? tanSec2(r, r.int(2, 8), r.pick([1, 1, 1, 2]), c) : secTan(r, r.pick([1, 3, 4, 5, 6, 7]), c);
    else if (d === 2) {
      const kind = r.pick(['tan', 'tan', 'even', 'k']);
      b = kind === 'tan' ? tanN(r, r.int(2, 4), r.pick([1, 1, 2, 3]), c)
        : kind === 'even' ? tanSecEven(r, r.pick([0, 2, 4]), 2, c)
          : tanSec2(r, r.int(2, 6), r.pick([2, 3, 4]), c);
    } else {
      const kind = r.pick(['tan', 'odd', 'even', 'def', 'def']);
      b = kind === 'tan' ? tanN(r, r.int(5, 6), r.pick([1, 1, 2]), c)
        : kind === 'odd' ? secOdd(r, r.pick([3, 5, 3]), r.pick([1, 3, 5, 3]), c)
          : kind === 'even' ? tanSecEven(r, r.pick([0, 2, 4, 6]), 3, c)
            : definite(r);
    }
    const parts = [...b.parts];
    let steps = b.steps, display = b.display, prompt = 'Calcula la integral. Indica la estrategia y da una primitiva.';
    if (b.value) {
      const v = b.value;
      display = b.display.replace('\\int ', `\\int_{${v.A}}^{${v.B}} `);
      parts.push(realPart('val', 'Valor de la integral', 'Valor exacto de la integral', v.I, [{ value: [{ tex: `-\\left(${v.I.tex}\\right)`, v: -v.I.v }], message: 'Revisa el orden: es $F(b) - F(a)$.' }, ...v.traps], 'Valor de la integral'));
      steps = [...steps, { text: v.how, math: `${display} = \\left[${b.F}\\right]_{${v.A}}^{${v.B}} = ${v.I.tex}` }];
      prompt = 'Calcula la integral definida. Indica la estrategia, da una primitiva y el valor exacto.';
    }
    return multiExercise(base, { prompt, display, parts, hints: b.hints, steps });
  },
};
