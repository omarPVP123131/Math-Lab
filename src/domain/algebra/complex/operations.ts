import type { Generator } from '../../types';
import { CE, L, ceTex, reduceSteps } from './cexpr';
import { Lr } from './shared';
import { meta } from '../../shared';

// ===================== 1. Operaciones en forma binómica =====================
export const opsBinomial: Generator = {
  id: 'c-ops', topic: 'complex', title: 'Operaciones en forma binómica',
  description: 'Suma, resta, producto, conjugado y potencias pequeñas.',
  generate(r, d, seed) {
    let e: CE;
    const m = d === 1 ? 5 : d === 2 ? 6 : 4;
    if (d === 1) {
      const k = r.pick(['add', 'sub', 'mul', 'mul'] as const);
      e = { op: k, a: Lr(r, m), b: Lr(r, m) };
    } else if (d === 2) {
      e = r.pick<() => CE>([
        () => ({ op: 'add', a: { op: 'mul', a: Lr(r, m), b: Lr(r, m) }, b: Lr(r, m) }),
        () => ({ op: 'pow', a: Lr(r, m), n: 2 }),
        () => ({ op: 'mul', a: Lr(r, m), b: { op: 'conj', a: Lr(r, m) } }),
        () => { const a = Lr(r, m), b = Lr(r, m); return { op: 'mul', a: { op: 'sub', a, b }, b: { op: 'add', a, b } }; },
      ])();
    } else {
      e = r.pick<() => CE>([
        () => ({ op: 'pow', a: Lr(r, 3), n: 3 }),
        () => ({ op: 'mul', a: { op: 'mul', a: Lr(r, m), b: Lr(r, m) }, b: Lr(r, 3) }),
        () => { const z = Lr(r, m); return { op: 'sub', a: { op: 'pow', a: z, n: 2 }, b: { op: 'mul', a: z, b: { op: 'conj', a: z } } }; },
        () => ({ op: 'sub', a: { op: 'pow', a: Lr(r, 3), n: 3 }, b: { op: 'mul', a: L(0, r.nz(-4, 4)), b: Lr(r, m) } }),
      ])();
    }
    const { steps, result } = reduceSteps(e);
    return {
      ...meta(this, seed, d),
      prompt: 'Calcula y expresa el resultado en forma binómica $a+bi$:',
      display: ceTex(e),
      answer: { kind: 'complex', target: result, form: 'binomial' },
      answerTex: result.tex(),
      hints: [
        'Trabaja una operación a la vez, empezando por la más interna.',
        'Recuerda que $i^2 = -1$ y que $\\overline{a+bi} = a-bi$.',
      ],
      steps: [...steps, { text: 'Resultado en forma binómica:', math: result.tex() }],
    };
  },
};
