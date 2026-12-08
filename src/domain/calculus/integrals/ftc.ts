// Teorema fundamental del cálculo (primera parte) con la regla de la cadena: si F(x) = ∫ₐ^{u(x)} h(t) dt,
// entonces F′(x) = h(u(x))·u′(x). Nivel normal: límite superior x (o el inferior, con signo menos). Nivel intermedio:
// límite superior u(x), como F(x) = ∫₀^{x² + 1} √(1 + t⁴) dt ⇒ F′(x) = 2x√(1 + (x² + 1)⁴). Nivel difícil:
// los dos límites dependen de x.
import type { Generator, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Poly } from '../../../core/numbers/poly';
import { P, T, cx, deriv, fxAnswer } from './shared';

/** Puntos de comparación: pequeños, para que e^{-u²} no se confunda con 0. */
const AT = [0.3, 0.6, 0.9, 1.2, 1.5, 1.8];

/** u elevado a k: «t^{4}», «\left(x^{2} + 1\right)^{4}». */
const pw = (u: string, k: number) => (/^([a-z]|\d+)$/.test(u) ? `${u}^{${k}}` : `\\left(${u}\\right)^{${k}}`);
/** u como factor: «t», «\left(x^{2} + 1\right)». */
const fac = (u: string) => (/^([a-z]|\d+)$/.test(u) ? u : `\\left(${u}\\right)`);

interface Integrand { h: (u: string) => string; name: string }
const integrands = (k: number): Integrand[] => [
  { h: u => `\\sqrt{1 + ${pw(u, 4)}}`, name: 'raíz' },
  { h: u => `\\sqrt{${k} + ${pw(u, 4)}}`, name: 'raíz' },
  { h: u => `\\sqrt{${pw(u, 2)} + ${k}}`, name: 'raíz' },
  { h: u => `\\cos\\left(${pw(u, 2)}\\right)`, name: 'coseno' },
  { h: u => `\\sin\\left(${pw(u, 3)}\\right)`, name: 'seno' },
  { h: u => `e^{-${pw(u, 2)}}`, name: 'exponencial' },
  { h: u => `\\ln\\left(${k} + ${pw(u, 2)}\\right)`, name: 'logaritmo' },
  { h: u => `\\frac{1}{${k} + ${pw(u, 4)}}`, name: 'fracción' },
  { h: u => `\\sqrt[3]{${k} + ${pw(u, 2)}}`, name: 'raíz cúbica' },
  { h: u => (u === '1' ? 'e' : `${fac(u)}\\,e^{${u}}`), name: 'producto' },
  { h: u => `\\frac{${u}}{${pw(u, 2)} + ${k}}`, name: 'fracción' },
  { h: u => `\\frac{${pw(u, 2)}}{\\sqrt{${pw(u, 4)} + ${k}}}`, name: 'fracción' },
];

/** Límite de integración variable: su LaTeX y cómo multiplica su derivada. */
interface Limit { tex: string; d: string; mul: (h: string) => string }
function polyLimit(p: Poly): Limit {
  const dp = deriv(p);
  const terms = dp.c.filter(c => !c.isZero()).length;
  const mul = (h: string) => (dp.isConst() ? cx(dp.coef(0), h) : terms === 1 ? `${T(dp)}${h}` : `\\left(${T(dp)}\\right)${h}`);
  return { tex: T(p), d: T(dp), mul };
}
const SQRT: Limit = { tex: '\\sqrt{x}', d: '\\frac{1}{2\\sqrt{x}}', mul: h => `\\frac{${h}}{2\\sqrt{x}}` };
const X = polyLimit(P(0, 1));

function pickLimit(r: Rng, notX = true): Limit {
  const pool: (() => Limit)[] = [
    () => polyLimit(P(1, 0, 1)), () => polyLimit(P(0, 0, 0, 1)), () => polyLimit(P(0, r.pick([2, 3, 4, -1]))),
    () => polyLimit(P(0, 0, 1)), () => polyLimit(P(-1, 2)), () => polyLimit(P(r.int(-2, 3), 0, r.pick([1, 2, -1]))),
    () => SQRT, () => polyLimit(P(1, -1)), () => polyLimit(P(r.int(1, 3), 0, 0, 1)),
  ];
  if (!notX) pool.push(() => X);
  return r.pick(pool)();
}
const minus = (a: string, b: string) => (b.startsWith('-') ? `${a} + ${b.slice(1)}` : `${a} - ${b}`);
const plus = (a: string, b: string) => (b.startsWith('-') ? `${a} - ${b.slice(1)}` : `${a} + ${b}`);
const neg = (a: string) => (a.startsWith('-') ? a.slice(1) : `-${a}`);

export const intFtc: Generator = {
  id: 'int-ftc',
  topic: 'integrals',
  title: 'Derivada de una integral (teorema fundamental)',
  description: 'Derivar funciones definidas por una integral con el teorema fundamental del cálculo y la regla de la cadena: límite superior x, una función de x, o los dos límites variables.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    const I = r.pick(integrands(r.int(1, 9)));
    const a = r.pick([0, 0, 1, 2, -1, 3, 4, -2, 5]);
    const ht = I.h('t');
    let display: string, target: string;
    const traps: Trap<string>[] = [];
    const steps: Step[] = [];
    const hints: string[] = [];
    if (d < 3) {
      const u = d === 1 ? X : pickLimit(r);
      const flip = r.bool(d === 1 ? 0.35 : 0.25);
      const hu = I.h(u.tex);
      const core = u.mul(hu);
      target = flip ? neg(core) : core;
      display = flip ? `F(x) = \\int_{${u.tex}}^{${a}} ${ht}\\,dt` : `F(x) = \\int_{${a}}^{${u.tex}} ${ht}\\,dt`;
      if (flip) steps.push({ text: 'El límite variable está abajo: cambiamos el orden de los límites, lo que cambia el signo.', math: `F(x) = -\\int_{${a}}^{${u.tex}} ${ht}\\,dt` });
      if (u === X) {
        steps.unshift({ text: `Identificamos el integrando y los límites: el ${flip ? 'inferior' : 'superior'} es $x$ y el otro, $${a}$, es constante.`, math: `h(t) = ${ht}` });
        steps.push({ text: 'Teorema fundamental del cálculo: si $h$ es continua, la derivada de $\\int_{a}^{x} h(t)\\,dt$ es $h(x)$. Basta con sustituir $t$ por $x$ en el integrando.', math: `F'(x) = ${target}` });
        traps.push({ value: flip ? hu : neg(hu), message: flip ? 'Con el límite variable abajo, $\\int_{x}^{a} = -\\int_{a}^{x}$: falta el signo menos.' : 'Con el límite variable arriba no hay signo menos.' });
        traps.push({ value: minus(hu, I.h(String(a))), message: 'No hay que evaluar en los dos extremos: el teorema da directamente $h(x)$ (el límite constante no aporta nada al derivar).' });
        hints.push('Si $F(x) = \\int_{a}^{x} h(t)\\,dt$, entonces $F\'(x) = h(x)$.');
      } else {
        steps.push(
          { text: `Teorema fundamental con la regla de la cadena: si $F(x) = \\int_{a}^{u(x)} h(t)\\,dt$, entonces $F'(x) = h(u(x))\\cdot u'(x)$. Aquí $h(t) = ${ht}$ y $u(x) = ${u.tex}$:`, math: `u'(x) = ${u.d}` },
          { text: 'Sustituimos $t$ por $u(x)$ en el integrando y multiplicamos por $u\'(x)$:', math: `F'(x) = ${flip ? '-' : ''}${hu}\\cdot ${/[+-]/.test(u.d.slice(1)) && !u.d.startsWith('\\frac') ? `\\left(${u.d}\\right)` : u.d} = ${target}` },
        );
        traps.push({ value: flip ? neg(hu) : hu, message: `Falta la regla de la cadena: hay que multiplicar por $u'(x) = ${u.d}$.` });
        traps.push({ value: flip ? neg(I.h('x')) : I.h('x'), message: 'Hay que sustituir $t$ por el límite superior completo, no por $x$.' });
        traps.push({ value: flip ? neg(u.mul(I.h('x'))) : u.mul(I.h('x')), message: `Se sustituye $t$ por $u(x) = ${u.tex}$, no por $x$; después se multiplica por $u'(x)$.` });
        traps.push({ value: flip ? core : neg(core), message: flip ? 'Con el límite variable abajo, $\\int_{u(x)}^{a} = -\\int_{a}^{u(x)}$: falta el signo menos.' : 'Con el límite variable arriba no hay signo menos.' });
        hints.push('Si $F(x) = \\int_{a}^{u(x)} h(t)\\,dt$, entonces $F\'(x) = h(u(x))\\cdot u\'(x)$.', 'Identifica $h(t)$ y $u(x)$, sustituye $t$ por $u(x)$ y multiplica por $u\'(x)$.');
      }
    } else {
      let lo: Limit, hi: Limit;
      do { lo = r.bool(0.4) ? r.pick([X, polyLimit(P(0, -1)), polyLimit(P(0, 2))]) : pickLimit(r); hi = pickLimit(r); } while (lo.tex === hi.tex);
      const hHi = I.h(hi.tex), hLo = I.h(lo.tex);
      const up = hi.mul(hHi), down = lo.mul(hLo);
      target = minus(up, down);
      display = `F(x) = \\int_{${lo.tex}}^{${hi.tex}} ${ht}\\,dt`;
      steps.push(
        { text: `Partimos la integral en un punto fijo $c$ (por ejemplo $c = ${a}$) para tener límites variables solo arriba:`, math: `F(x) = \\int_{${a}}^{${hi.tex}} ${ht}\\,dt - \\int_{${a}}^{${lo.tex}} ${ht}\\,dt` },
        { text: `Derivamos cada una con el teorema fundamental y la regla de la cadena ($h(u(x))\\cdot u'(x)$), con $\\left(${hi.tex}\\right)' = ${hi.d}$ y $\\left(${lo.tex}\\right)' = ${lo.d}$:`, math: `F'(x) = ${target}` },
      );
      traps.push({ value: up, message: 'Falta restar la contribución del límite inferior, $h(v(x))\\cdot v\'(x)$.' });
      traps.push({ value: minus(hHi, hLo), message: 'Falta la regla de la cadena: cada término se multiplica por la derivada de su límite.' });
      traps.push({ value: minus(down, up), message: 'El orden es «superior menos inferior»: $F\'(x) = h(u(x))\\,u\'(x) - h(v(x))\\,v\'(x)$.' });
      traps.push({ value: plus(up, down), message: 'El término del límite inferior se **resta**.' });
      hints.push('$\\int_{v(x)}^{u(x)} h(t)\\,dt = \\int_{c}^{u(x)} h(t)\\,dt - \\int_{c}^{v(x)} h(t)\\,dt$ para cualquier constante $c$.', 'Entonces $F\'(x) = h(u(x))\\,u\'(x) - h(v(x))\\,v\'(x)$.');
    }
    return {
      ...base,
      prompt: 'Halla $F\'(x)$ usando el teorema fundamental del cálculo (no hace falta calcular la integral).',
      display,
      answer: fxAnswer(target, traps, { at: AT, name: "F'(x)", label: "$F'(x) =$" }),
      answerTex: `F'(x) = ${target}`,
      hints,
      steps,
    };
  },
};
