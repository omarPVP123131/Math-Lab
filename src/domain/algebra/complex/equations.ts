import { CS, modulus } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import type { Generator } from '../../types';
import { lit, reduceSteps } from './cexpr';
import { gz, coefTerm } from './shared';
import { meta } from '../../shared';

// ===================== 7. Ecuaciones =====================
export const equations: Generator = {
  id: 'c-eq', topic: 'complex', title: 'Ecuaciones en ℂ',
  description: 'Lineales y cuadráticas con soluciones complejas.',
  generate(r, d, seed) {
    if (d === 1) {
      // z² + bz + c = 0 con raíces p ± qi
      const p = r.int(-5, 5), q = r.int(1, 5);
      const b = -2 * p, c = p * p + q * q;
      const disc = b * b - 4 * c;
      const poly = `z^2 ${b === 0 ? '' : b > 0 ? `+ ${b === 1 ? '' : b}z` : `- ${b === -1 ? '' : -b}z`} + ${c} = 0`;
      const z1 = CS.of(p, q), z2 = CS.of(p, -q);
      return {
        ...meta(this, seed, d), prompt: 'Resuelve en $\\mathbb{C}$:', display: poly,
        answer: { kind: 'complexList', targets: [z1, z2], form: 'binomial' },
        answerTex: `z = ${p === 0 ? '' : p} \\pm ${q === 1 ? '' : q}i`,
        hints: ['Usa la fórmula general $z = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$.', 'Si $\\Delta < 0$, entonces $\\sqrt{\\Delta} = i\\sqrt{|\\Delta|}$.'],
        steps: [
          { text: 'Calculamos el discriminante:', math: `\\Delta = b^2 - 4ac = ${b < 0 ? `(${b})` : b}^2 - 4(1)(${c}) = ${disc}` },
          { text: 'Como $\\Delta < 0$, su raíz es imaginaria:', math: `\\sqrt{${disc}} = i\\sqrt{${-disc}} = ${2 * q}i` },
          { text: 'Fórmula general:', math: `z = \\dfrac{${-b} \\pm ${2 * q}i}{2} = ${p === 0 ? '' : p} \\pm ${q === 1 ? '' : q}i` },
          { text: 'Soluciones (son conjugadas, como siempre que los coeficientes son reales):', math: `z_1 = ${z1.tex()}, \\qquad z_2 = ${z2.tex()}` },
        ],
      };
    }
    if (d === 2) {
      // (a)z + b = c
      const z = gz(r, 4, false); const a = gz(r, 3); const b = gz(r, 5, false);
      const c = a.mul(z).add(b);
      const diff = c.sub(b);
      const { steps: divSteps } = reduceSteps({ op: 'div', a: lit(diff), b: lit(a) });
      return {
        ...meta(this, seed, d), prompt: 'Despeja $z$ y expresa el resultado en forma binómica $a+bi$:',
        display: `${a.texParen()}\\,z ${b.isZero() ? '' : `+ ${b.texParen()}`} = ${c.tex()}`,
        answer: { kind: 'complex', target: z, form: 'binomial' }, answerTex: `z = ${z.tex()}`,
        hints: ['Despeja $z$ como en una ecuación lineal real.', 'Al final tendrás que dividir entre un complejo: usa el conjugado.'],
        steps: [
          { text: 'Pasamos el término independiente restando:', math: `${a.texParen()}\\,z = ${c.tex()} - ${b.texParen()} = ${diff.tex()}` },
          { text: 'Despejamos $z$:', math: `z = \\dfrac{${diff.tex()}}{${a.tex()}}` },
          ...divSteps,
          { text: 'Solución:', math: `z = ${z.tex()}` },
        ],
      };
    }
    // d=3: cuadrática con coeficientes complejos, raíces enteras gaussianas
    let z1 = gz(r, 3, false), z2 = gz(r, 3, false);
    while (z1.eq(z2) || (z1.im.isZero() && z2.im.isZero())) z2 = gz(r, 3);
    const B = z1.add(z2).neg(), Cc = z1.mul(z2);
    const disc = B.mul(B).sub(Cc.scale(Q.of(4)));
    const root = z1.sub(z2); // √Δ = ±(z1−z2)
    const sr = root.re.sign() < 0 || (root.re.isZero() && root.im.sign() < 0) ? root.neg() : root;
    const x = sr.re, y = sr.im;
    const poly = `z^2 ${coefTerm(B, 'z')} ${coefTerm(Cc, '')} = 0`;
    const mag = modulus(disc)!;
    return {
      ...meta(this, seed, d), prompt: 'Resuelve en $\\mathbb{C}$:', display: poly,
      answer: { kind: 'complexList', targets: [z1, z2], form: 'binomial' },
      answerTex: `z_1 = ${z1.tex()},\\quad z_2 = ${z2.tex()}`,
      hints: ['La fórmula general funciona igual con coeficientes complejos.', 'Para $\\sqrt{\\Delta}$ plantea $(x+yi)^2 = \\Delta$: $x^2-y^2 = \\operatorname{Re}\\Delta$, $2xy = \\operatorname{Im}\\Delta$, $x^2+y^2 = |\\Delta|$.'],
      steps: [
        { text: 'Discriminante:', math: `\\Delta = b^2 - 4ac = ${B.texParen()}^2 - 4${Cc.texParen()} = ${disc.tex()}` },
        { text: 'Buscamos $x+yi$ con $(x+yi)^2 = \\Delta$. Igualando partes y usando el módulo:', math: `\\begin{cases} x^2 - y^2 = ${disc.re.tex()} \\\\ 2xy = ${disc.im.tex()} \\\\ x^2 + y^2 = |\\Delta| = ${mag.tex()} \\end{cases}` },
        { text: 'Sumando y restando las ecuaciones 1 y 3:', math: `x^2 = ${x.mul(x).tex()},\\quad y^2 = ${y.mul(y).tex()} \\;\\Rightarrow\\; \\sqrt{\\Delta} = \\pm${/[+-]/.test(sr.tex().slice(1)) ? `\\left(${sr.tex()}\\right)` : ` ${sr.tex()}`}` },
        { text: 'Fórmula general:', math: `z = \\dfrac{${B.neg().texParen()} \\pm ${/[+-]/.test(sr.tex().slice(1)) ? `\\left(${sr.tex()}\\right)` : sr.tex()}}{2}` },
        { text: 'Soluciones:', math: `z_1 = ${z1.tex()}, \\qquad z_2 = ${z2.tex()}` },
      ],
    };
  },
};
