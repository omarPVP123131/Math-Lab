import { CS, angleTex, cos12, sin12, fromPolar, normPrincipal } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import { Surd } from '../../../core/numbers/surd';
import type { Generator } from '../../types';
import { angleTexP, toPolarSteps } from './shared';
import { meta } from '../../shared';

// ===================== 5. De Moivre =====================
export const deMoivre: Generator = {
  id: 'c-moivre', topic: 'complex', title: 'Potencias (De Moivre)',
  description: 'Potencias grandes vía forma polar.',
  generate(r, d, seed) {
    const bases: [number, number, number][] = [ // (re, im con √3 si tercer =1)
      [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 1, 3], [1, -1, 3], [-1, 1, 3], [3, 1, -1], [3, -1, -1], [-3, 1, -1],
    ];
    const mk = ([a, b, s]: [number, number, number], k: number): CS => {
      // s=0: a+bi ; s=3: a + b√3 i ; s=-1: a√... => √3·sign + b i
      if (s === 0) return CS.of(a * k, b * k);
      if (s === 3) return new CS(Surd.rat(a * k), Surd.sqrtInt(3n, Q.of(b * k)));
      return new CS(Surd.sqrtInt(3n, Q.of(Math.sign(a) * k)), Surd.rat(b * k));
    };
    const k = d === 1 ? 1 : r.pick([1, 1, 2]);
    const nMax = k === 2 ? 10 : 24;
    const zb = mk(r.pick(bases), k);
    const n = Math.min(nMax, d === 1 ? r.int(4, 8) : d === 2 ? r.int(6, 14) : r.int(10, 24));
    const { steps, r: rr, t } = toPolarSteps(zb);
    const rn = rr.pow(n);
    const tn = t.mul(Q.of(n));
    const tr = normPrincipal(tn);
    const res = fromPolar(rn, tr)!;
    steps.push({ text: 'Por el teorema de De Moivre, $\\left[r(\\cos\\theta + i\\sin\\theta)\\right]^n = r^n(\\cos n\\theta + i\\sin n\\theta)$:', math: `z^{${n}} = ${rr.isRational() ? rr.tex() : `\\left(${rr.tex()}\\right)`}^{${n}}\\left(\\cos ${angleTexP(tn)} + i\\sin ${angleTexP(tn)}\\right)` });
    steps.push({ text: 'Calculamos el módulo y reducimos el ángulo módulo $2\\pi$:', math: `${rr.isRational() ? rr.tex() : `\\left(${rr.tex()}\\right)`}^{${n}} = ${rn.tex()}, \\qquad ${angleTex(tn)} \\equiv ${angleTex(tr)} \\pmod{2\\pi}` });
    const kk = Number(tr.mul(Q.of(12)).n);
    steps.push({ text: 'Valores exactos del ángulo reducido:', math: `\\cos ${angleTexP(tr)} = ${cos12(kk).tex()}, \\qquad \\sin ${angleTexP(tr)} = ${sin12(kk).tex()}` });
    steps.push({ text: 'Multiplicamos por el módulo:', math: `z^{${n}} = ${rn.tex()}\\left(${cos12(kk).tex()}\\right) + ${rn.tex()}\\left(${sin12(kk).tex()}\\right)i = ${res.tex()}` });
    return {
      ...meta(this, seed, d),
      prompt: 'Calcula con el teorema de De Moivre y expresa el resultado en forma binómica $a+bi$:',
      display: `\\left(${zb.tex()}\\right)^{${n}}`,
      answer: { kind: 'complex', target: res, form: 'binomial' },
      answerTex: res.tex(),
      hints: ['Primero pasa la base a forma polar.', 'Eleva el módulo a la $n$ y multiplica el argumento por $n$; luego reduce el ángulo.'],
      steps,
    };
  },
};
