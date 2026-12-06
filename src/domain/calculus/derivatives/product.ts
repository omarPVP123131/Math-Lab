// Regla del producto con exponenciales: f(x) = p(x)·e^{g(x)}, con p y g polinomios. La derivada es
// e^{g}(p' + p·g'), que se factoriza y se reduce. Nivel normal: monomio por e^{kx}; nivel intermedio: cuadrático
// por e^{kx} (k puede ser fraccionario); nivel difícil: lineal por e^{cx² + dx} (cadena dentro del producto).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, q, mono, deriv, wp, fxAnswer, nTerms, content, cx, SIMPLIFY } from './shared';

const AT = [-1.5, -1, -0.5, -0.25, 0.25, 0.5, 1, 1.5];

function pick(r: Rng, d: number): { p: Poly; g: Poly } {
  if (d === 1) {
    const p = mono(q(r.pick([1, 1, 2, 3, -1, 4, 5])), r.pick([2, 3, 3, 4]));
    return { p, g: mono(q(r.pick([2, 3, 4, 5, -1, -2, -3])), 1) };
  }
  if (d === 2) {
    const p = P(r.int(-6, 6), r.nz(-5, 5), r.pick([1, 2, 3, -1, -2]));
    const k = r.bool(0.25) ? q(r.pick([1, -1, 3]), 2) : q(r.pick([2, 3, -2, -3, 4, -1]));
    return { p, g: mono(k, 1) };
  }
  const p = P(r.nz(-5, 5), r.pick([1, 2, 3, -1, -2]));
  const g = P(0, r.int(-3, 3), r.pick([1, -1, 2, -2, 3]));
  return { p, g };
}

/** p(x)·e^{G}: «x^{3}e^{2x}», «\left(2x^{2} - x + 1\right)e^{-3x}». */
const prodTex = (p: Poly, E: string) => (nTerms(p) > 1 ? `\\left(${T(p)}\\right)${E}` : `${T(p).replace(/^(-?)1$/, '$1')}${E}`);

export const derProduct: Generator = {
  id: 'der-prod', topic: 'derivatives', title: 'Regla del producto con exponencial',
  description: 'f(x) = p(x)·eᵍ⁽ˣ⁾: regla del producto, regla de la cadena en la exponencial y factorización de la exponencial.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const { p, g } = pick(r, d);
    const G = T(g), E = `e^{${G}}`;
    const dp = deriv(p), dg = deriv(g);
    const inner = dp.add(p.mul(dg));
    const expanded = `${E}\\left(${T(inner)}\\right)`;
    // Forma factorizada del corchete: contenido numérico y potencia común de x.
    let m = 0; while (inner.coef(m).isZero()) m++;
    const c = content(inner);
    const rest = new Poly(inner.c.slice(m)).scale(c.inv());
    const fact = (m > 0 || !c.isOne()) && nTerms(rest) > 1
      ? cx(c, `${m === 0 ? '' : m === 1 ? 'x' : `x^{${m}}`}\\left(${T(rest)}\\right)`) : null;
    // Respuesta: con el factor común fuera, «-xe^{5x}\left(5x + 2\right)».
    const target = fact ? `${cx(c, m === 0 ? '' : m === 1 ? 'x' : `x^{${m}}`).replace(/^(-?)1$/, '$1')}${E}\\left(${T(rest)}\\right)` : expanded;
    const chainText = dg.isConst()
      ? `aquí $g(x) = ${G}$, así que $g'(x) = ${T(dg)}$`
      : `aquí $g(x) = ${G}$, así que $g'(x) = ${T(dg)}$, que no es constante`;
    const steps: Step[] = [
      { text: 'Es un producto de dos funciones. Las llamamos $u$ y $v$:', math: `u = ${T(p)}, \\qquad v = ${E}` },
      {
        text: `Derivamos cada una. Para $v$ hace falta la regla de la cadena, $\\left(e^{g(x)}\\right)' = e^{g(x)}\\cdot g'(x)$; ${chainText}.`,
        math: `u' = ${T(dp)}, \\qquad v' = ${E}\\cdot ${wp(dg)} = ${prodTex(dg, E)}`,
      },
      { text: "Regla del producto: $(uv)' = u'v + uv'$.", math: `f'(x) = ${wp(dp)}\\cdot ${E} + ${wp(p)}\\cdot ${wp(dg)}\\cdot ${E}` },
      { text: `Sacamos $${E}$ como factor común:`, math: `f'(x) = ${E}\\left[${T(dp)} + ${wp(p)}${wp(dg)}\\right]` },
      { text: 'Desarrollamos el producto y reducimos términos semejantes dentro del corchete:', math: `f'(x) = ${expanded}${fact ? ` = ${target}` : ''}` },
      { text: `La exponencial nunca vale $0$, así que $f'(x) = 0$ solo donde se anula $${T(inner)}$. Este resultado ya está simplificado.` },
    ];
    const traps = [
      { value: `${wp(dp)}\\cdot ${wp(dg)}\\cdot ${E}`, message: "La derivada de un producto **no** es el producto de las derivadas: $(uv)' = u'v + uv'$." },
      ...(dg.isConst() && dg.coef(0).isOne() ? [] : [{ value: `${E}\\left(${T(dp.add(p))}\\right)`, message: `Falta la regla de la cadena en $${E}$: su derivada es $${E}\\cdot ${wp(dg)}$, no $${E}$.` }]),
      { value: prodTex(dp, E), message: "Falta un término: la regla del producto tiene dos sumandos, $u'v + uv'$." },
      { value: `${E}\\left(${T(p.mul(dg))}\\right)`, message: "Falta un término: la regla del producto tiene dos sumandos, $u'v + uv'$ (también hay que derivar el polinomio)." },
      { value: `${E}\\left(${T(dp.sub(p.mul(dg)))}\\right)`, message: "La regla del producto lleva **suma**: $(uv)' = u'v + uv'$. La resta aparece en la regla del cociente." },
    ];
    return {
      ...base,
      prompt: 'Deriva la función con la regla del producto. Factoriza la exponencial y simplifica.',
      display: `f(x) = ${prodTex(p, E)}`,
      answer: fxAnswer(target, traps, { at: AT }),
      answerTex: `f'(x) = ${target}`,
      hints: [
        "Identifica $u = $ el polinomio y $v = $ la exponencial; usa $(uv)' = u'v + uv'$.",
        `La derivada de $${E}$ es $${E}$ multiplicada por la derivada del exponente (regla de la cadena).`,
        SIMPLIFY,
      ],
      steps,
    };
  },
};
