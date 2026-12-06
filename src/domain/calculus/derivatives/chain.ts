// Regla de la cadena para potencias de un polinomio: f(x) = k·g(x)^e ⇒ f'(x) = k·e·g(x)^{e−1}·g'(x).
// Nivel normal: (axᵐ + c)ⁿ; nivel intermedio: trinomios o cúbicas con exponente entero, también negativo (k/gⁿ);
// nivel difícil: exponentes fraccionarios escritos como raíces (√g, ∛g², 1/√g, √g³), con g > 0 siempre.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, deriv, cx, pf, pfNum, wp, wpow, denLcm, fxAnswer, SIMPLIFY } from './shared';

const AT = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];

/** ⁿ√(G^s) en LaTeX (s < n): «\sqrt{G}», «\sqrt[3]{\left(G\right)^{2}}». */
function root(n: number, s: number, g: Poly): string {
  const inner = s === 1 ? T(g) : `${wpow(g)}^{${s}}`;
  return n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`;
}
/** G^m con m ≥ 1 entero. */
const powTex = (g: Poly, m: number) => (m === 1 ? wpow(g) : `${wpow(g)}^{${m}}`);

/**
 * g(x)^e con e racional, escrito sin exponentes fraccionarios ni negativos: devuelve el «numerador»
 * (potencias positivas) y el «denominador» (potencias negativas) como LaTeX, vacíos si no hay.
 */
function powerParts(g: Poly, e: Q): { up: string; down: string } {
  if (e.isZero()) return { up: '', down: '' };
  const neg = e.sign() < 0, a = e.abs();
  const whole = Number(a.floor()), fracNum = Number(a.n % a.d), n = Number(a.d);
  const parts: string[] = [];
  if (whole > 0) parts.push(powTex(g, whole));
  if (fracNum > 0) parts.push(root(n, fracNum, g));
  const t = parts.join('');
  return neg ? { up: '', down: t } : { up: t, down: '' };
}

/** k·N(x)·g^e con N un polinomio (racional): LaTeX simplificado sin exponentes fraccionarios. */
function assemble(N: Poly, g: Poly, e: Q): string {
  const L = denLcm(N);
  const A = N.scale(Q.of(L)); // polinomio con coeficientes enteros
  const { up, down } = powerParts(g, e);
  if (!down) {
    if (L === 1n) return `${pf(A)}${up}`;
    const neg = A.lead.sign() < 0;
    return `${neg ? '-' : ''}\\frac{${pfNum(neg ? A.neg() : A)}}{${L}}${up}`;
  }
  const neg = A.lead.sign() < 0;
  return `${neg ? '-' : ''}\\frac{${pfNum(neg ? A.neg() : A)}}{${L === 1n ? '' : L}${down}}`;
}

interface Case { g: Poly; e: Q; k: Q; f: string }

/** g con discriminante negativo (siempre positivo): x² + bx + c. */
function posQuad(r: Rng): Poly {
  if (r.bool(0.4)) return P(r.int(1, 9), 0, 1);
  const b = r.nz(-4, 4);
  const c = Math.floor((b * b) / 4) + r.int(1, 5);
  return P(c, b, 1);
}

function pick(r: Rng, d: number): Case {
  if (d === 1) {
    const g = r.bool(0.75) ? new Poly([q(r.nz(-9, 9)), Q.ZERO, q(r.pick([1, 2, 3, 4, 5]))]) : new Poly([q(r.nz(-9, 9)), Q.ZERO, Q.ZERO, q(r.pick([1, 2, 3]))]);
    const n = r.int(3, 6);
    return { g, e: q(n), k: Q.ONE, f: `${wpow(g)}^{${n}}` };
  }
  if (d === 2) {
    const g = r.bool() ? P(r.nz(-7, 7), r.nz(-6, 6), r.pick([1, 2, 3, -1])) : P(r.int(-5, 5), r.nz(-4, 4), 0, r.pick([1, 1, 2, -1]));
    if (r.bool(0.55)) { const n = r.int(3, 7); return { g, e: q(n), k: Q.ONE, f: `${wpow(g)}^{${n}}` }; }
    const n = r.int(2, 4), k = r.pick([1, 2, 3, 5, -4]);
    return { g, e: q(-n), k: q(k), f: `\\frac{${k}}{${wpow(g)}^{${n}}}` };
  }
  const g = posQuad(r);
  const form = r.pick(['sqrt', 'cbrt2', 'cbrt', 'inv', 'pow32'] as const);
  switch (form) {
    case 'sqrt': { const k = r.pick([1, 1, 2, 4]); return { g, e: q(1, 2), k: q(k), f: `${k === 1 ? '' : k}\\sqrt{${T(g)}}` }; }
    case 'cbrt2': return { g, e: q(2, 3), k: Q.ONE, f: root(3, 2, g) };
    case 'cbrt': { const k = r.pick([1, 3, 6]); return { g, e: q(1, 3), k: q(k), f: `${k === 1 ? '' : k}\\sqrt[3]{${T(g)}}` }; }
    case 'inv': { const k = r.pick([1, 2, 4, 6]); return { g, e: q(-1, 2), k: q(k), f: `\\frac{${k}}{\\sqrt{${T(g)}}}` }; }
    default: return { g, e: q(3, 2), k: Q.ONE, f: root(2, 3, g) };
  }
}

export const derChain: Generator = {
  id: 'der-cad', topic: 'derivatives', title: 'Regla de la cadena (potencias)',
  description: "Potencias de un polinomio con exponente entero, negativo o fraccionario (raíces): [g(x)ⁿ]' = n·g(x)ⁿ⁻¹·g'(x).",
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const { g, e, k, f } = pick(r, d);
    const G = T(g), dg = deriv(g);
    const ke = k.mul(e), e1 = e.sub(Q.ONE);
    const N = dg.scale(ke);
    const target = assemble(N, g, e1);
    const powForm = cx(k, `${wpow(g)}^{${e.tex()}}`);
    const rewrite = !(e.isInt() && e.sign() > 0);
    const raw = `${cx(ke, `${wpow(g)}^{${e1.tex()}}`)}\\cdot ${wp(dg)}`;
    const steps: Step[] = [
      ...(rewrite ? [{ text: e.isInt() ? 'Escribimos la función como potencia con exponente negativo ($\\frac{1}{u^{n}} = u^{-n}$):' : 'Escribimos la raíz como potencia de exponente fraccionario ($\\sqrt[n]{u^{m}} = u^{m/n}$):', math: `f(x) = ${f} = ${powForm}` }] : []),
      { text: `Es una potencia de la función interior $g(x) = ${G}$. Regla de la cadena para potencias: $\\left[g(x)^{n}\\right]' = n\\,g(x)^{n-1}\\cdot g'(x)$. Primero derivamos lo de adentro:`, math: `g'(x) = ${T(dg)}` },
      { text: `El exponente $${e.tex()}$ baja multiplicando y el nuevo exponente es $${e.tex()} - 1 = ${e1.tex()}$; después multiplicamos por $g'(x)$:`, math: `f'(x) = ${k.isOne() ? '' : `${k.tex()}\\cdot `}${wrapE(e)}\\,${wpow(g)}^{${e1.tex()}}\\cdot ${wp(dg)}` },
      {
        text: `Multiplicamos los números${e1.sign() < 0 ? ', pasamos la potencia negativa al denominador' : ''}${e1.isInt() ? '' : ' y volvemos a escribir la potencia fraccionaria como raíz'}:`,
        math: `f'(x) = ${raw} = ${target}`,
      },
    ];
    const traps = [
      { value: cx(ke, `${wpow(g)}^{${e1.tex()}}`), message: `Falta multiplicar por la derivada de lo de adentro, $g'(x) = ${T(dg)}$ (regla de la cadena).` },
      { value: `${cx(ke, `${wpow(g)}^{${e.tex()}}`)}\\cdot ${wp(dg)}`, message: `El exponente debe bajar en 1: de $${e.tex()}$ pasa a $${e1.tex()}$.` },
      { value: `${cx(k, `${wpow(g)}^{${e1.tex()}}`)}\\cdot ${wp(dg)}`, message: `El exponente $${e.tex()}$ baja multiplicando: falta ese factor.` },
      ...(e.isInt() && e.sign() > 0 ? [] : [{ value: `${cx(ke, `${wpow(g)}^{${e.add(Q.ONE).tex()}}`)}\\cdot ${wp(dg)}`, message: `Revisa el nuevo exponente: es $${e.tex()} - 1 = ${e1.tex()}$ (al restar 1 a un exponente negativo o fraccionario es fácil equivocarse).` }]),
      { value: cx(ke, `\\left(${T(dg)}\\right)^{${e1.tex()}}`), message: 'La potencia se aplica a la función interior $g(x)$, no a su derivada: $n\\,g(x)^{n-1}\\cdot g\'(x)$.' },
    ];
    return {
      ...base,
      prompt: 'Deriva la función con la regla de la cadena. Simplifica (sin exponentes negativos ni fraccionarios en el resultado).',
      display: `f(x) = ${f}`,
      answer: fxAnswer(target, traps, { at: AT }),
      answerTex: `f'(x) = ${target}`,
      hints: [
        rewrite ? 'Escribe primero la función como una potencia: $\\sqrt[n]{u^{m}} = u^{m/n}$ y $\\frac{1}{u^{n}} = u^{-n}$.' : 'Llama $g(x)$ a lo que está dentro del paréntesis.',
        "Regla de la cadena: $\\left[g(x)^{n}\\right]' = n\\,g(x)^{n-1}\\cdot g'(x)$. No olvides el factor $g'(x)$.",
        SIMPLIFY,
      ],
      steps,
    };
  },
};

/** Exponente como factor que baja: «4», «\frac{1}{2}», «\left(-\frac{1}{2}\right)». */
const wrapE = (e: Q) => (e.sign() < 0 ? `\\left(${e.tex()}\\right)` : e.tex());
