import { CS } from '../../core/complex/complex';
import type { Generator } from '../types';
import type { Rng } from '../rng';
import { CE, ceEval, ceTex, lit, reduceSteps } from './cexpr';
import { gz, Lr } from './shared';
import { meta } from '../shared';

// ===================== 2. División / cocientes =====================
function niceDen(r: Rng, m: number): CS {
  for (;;) { const z = gz(r, m); const n = z.norm2().rational()!; if (n.toNumber() <= 50) return z; }
}
export const division: Generator = {
  id: 'c-div', topic: 'complex', title: 'División de complejos',
  description: 'Cocientes usando el conjugado del denominador.',
  generate(r, d, seed) {
    let e: CE;
    if (d === 1) {
      // cociente con resultado entero gaussiano la mitad de las veces
      const den = niceDen(r, 3);
      const num = r.bool() ? den.mul(gz(r, 3, false)) : gz(r, 6);
      e = { op: 'div', a: lit(num.isZero() ? CS.of(1, 1) : num), b: lit(den) };
    } else if (d === 2) {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'div', a: Lr(r, 5), b: lit(niceDen(r, 3)) }, b: Lr(r, 3) }),
        () => ({ op: 'div', a: { op: 'mul', a: Lr(r, 3), b: Lr(r, 3) }, b: lit(niceDen(r, 3)) }),
        () => ({ op: 'div', a: Lr(r, 5), b: { op: 'conj', a: lit(niceDen(r, 3)) } }),
      ])();
    } else {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'div', a: Lr(r, 4), b: lit(niceDen(r, 2)) }, b: { op: 'div', a: Lr(r, 4), b: lit(niceDen(r, 2)) } }),
        () => ({ op: 'div', a: { op: 'pow', a: Lr(r, 2), n: 2 }, b: { op: 'sub', a: Lr(r, 3), b: Lr(r, 3) } }),
        () => ({ op: 'pow', a: { op: 'div', a: Lr(r, 3), b: lit(niceDen(r, 2)) }, n: 2 }),
      ])();
    }
    // Evitar denominadores cero
    try { ceEval(e); } catch { return division.generate(r, d, seed); }
    if (hasZeroDen(e)) return division.generate(r, d, seed);
    const { steps, result } = reduceSteps(e);
    return {
      ...meta(this, seed, d),
      prompt: 'Calcula y expresa el resultado en forma binómica $a+bi$ (puedes usar fracciones):',
      display: ceTex(e),
      answer: { kind: 'complex', target: result, form: 'binomial' },
      answerTex: result.tex(),
      hints: [
        'Para dividir, multiplica numerador y denominador por el conjugado del denominador.',
        '$(a+bi)(a-bi) = a^2 + b^2$, así el denominador queda real.',
      ],
      steps: [...steps, { text: 'Resultado en forma binómica:', math: result.tex() }],
    };
  },
};
function hasZeroDen(e: CE): boolean {
  if (e.op === 'lit') return false;
  if (e.op === 'div' && ceEval(e.b).isZero()) return true;
  if (e.op === 'conj' || e.op === 'pow') return hasZeroDen(e.a);
  return hasZeroDen(e.a) || hasZeroDen(e.b);
}
