import { angleTex, cos12, sin12, fromPolar, norm02, normPrincipal } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import type { Generator } from '../../types';
import { niceComplex, polarTex, angleTexP, expTex, toPolarSteps } from './shared';
import { meta } from '../../shared';

// ===================== 4. Forma polar =====================
export const polarForm: Generator = {
  id: 'c-polar', topic: 'complex', title: 'Forma polar y exponencial',
  description: 'Módulo, argumento y conversión entre formas.',
  generate(r, d, seed) {
    const mode = d === 3 ? r.pick(['prod', 'quot', 'toBin']) : r.pick(['toPolar', 'toPolar', 'toBin']);
    const opts = d === 1 ? { quarters: true, axes: true, scale: [1, 2, 3] } : { quarters: true, sixths: true, axes: false, scale: [1, 2, 3] };
    if (mode === 'toPolar') {
      const { z } = niceComplex(r, opts);
      const { steps, r: rr, t } = toPolarSteps(z);
      steps.push({ text: 'Forma polar y exponencial:', math: `z = ${polarTex(rr, t)} = ${expTex(rr, t)}` });
      return {
        ...meta(this, seed, d),
        prompt: 'Escribe en forma polar: indica el **módulo** $r$ y un **argumento** $\\theta$ de',
        display: `z = ${z.tex()}`,
        answer: { kind: 'polar', r: rr, t },
        answerTex: `r = ${rr.tex()},\\quad \\theta = ${angleTex(t)} \\;(+2k\\pi)`,
        hints: ['$r = \\sqrt{a^2+b^2}$.', 'Ubica el cuadrante antes de calcular el ángulo; $\\arctan$ sola no basta.'],
        steps,
      };
    }
    if (mode === 'toBin') {
      const { z, r: rr, t } = niceComplex(r, opts);
      const useExp = r.bool();
      const tShow = r.bool() ? norm02(t) : t;
      const c = cos12(Number(tShow.mul(Q.of(12)).n)), s = sin12(Number(tShow.mul(Q.of(12)).n));
      const disp = useExp ? `z = ${expTex(rr, tShow)}` : `z = ${polarTex(rr, tShow)}`;
      return {
        ...meta(this, seed, d),
        prompt: 'Expresa en forma binómica $a+bi$:',
        display: disp,
        answer: { kind: 'complex', target: z, form: 'binomial' },
        answerTex: z.tex(),
        hints: ['$r\\,e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)$.', 'Usa los valores exactos de seno y coseno de los ángulos notables.'],
        steps: [
          ...(useExp ? [{ text: 'Por la fórmula de Euler:', math: `${expTex(rr, tShow)} = ${polarTex(rr, tShow)}` }] : []),
          { text: 'Valores exactos:', math: `\\cos ${angleTexP(tShow)} = ${c.tex()}, \\qquad \\sin ${angleTexP(tShow)} = ${s.tex()}` },
          { text: 'Multiplicamos por el módulo:', math: `z = ${rr.tex()}\\left(${c.tex()}\\right) + ${rr.tex()}\\left(${s.tex()}\\right)i = ${z.tex()}` },
        ],
      };
    }
    // producto / cociente en forma polar
    const A = niceComplex(r, opts), B = niceComplex(r, opts);
    const prod = mode === 'prod';
    const rr = prod ? A.r.mul(B.r) : A.r.mul(B.r.inv()!);
    const t = normPrincipal(prod ? A.t.add(B.t) : A.t.sub(B.t));
    const raw = prod ? A.t.add(B.t) : A.t.sub(B.t);
    return {
      ...meta(this, seed, d),
      given: [`$z_1 = ${expTex(A.r, A.t)}$`, `$z_2 = ${expTex(B.r, B.t)}$`],
      prompt: 'Calcula el **módulo** y un **argumento** de',
      display: prod ? 'z_1 \\cdot z_2' : '\\dfrac{z_1}{z_2}',
      answer: { kind: 'polar', r: rr, t },
      answerTex: `r = ${rr.tex()},\\quad \\theta = ${angleTex(t)}\\;(+2k\\pi)`,
      hints: [prod ? 'Al multiplicar: los módulos se multiplican y los argumentos se suman.' : 'Al dividir: los módulos se dividen y los argumentos se restan.'],
      steps: [
        { text: prod ? 'En forma polar, el producto multiplica módulos y suma argumentos:' : 'En forma polar, el cociente divide módulos y resta argumentos:', math: prod ? 'r_1e^{i\\theta_1}\\cdot r_2e^{i\\theta_2} = r_1r_2\\,e^{i(\\theta_1+\\theta_2)}' : '\\dfrac{r_1e^{i\\theta_1}}{r_2e^{i\\theta_2}} = \\dfrac{r_1}{r_2}\\,e^{i(\\theta_1-\\theta_2)}' },
        { text: 'Módulo:', math: prod ? `r = ${A.r.tex()} \\cdot ${B.r.tex()} = ${rr.tex()}` : `r = \\dfrac{${A.r.tex()}}{${B.r.tex()}} = ${rr.tex()}` },
        { text: 'Argumento:', math: `\\theta = ${angleTex(A.t)} ${prod ? '+' : '-'} ${angleTexP(B.t)} = ${angleTex(raw)}${raw.eq(t) ? '' : ` \\equiv ${angleTex(t)} \\pmod{2\\pi}`}` },
        { text: 'Resultado:', math: `${expTex(rr, t)} = ${fromPolar(rr, t)!.tex()}` },
      ],
    };
  },
};
