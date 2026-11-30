import { angleTex, fromPolar, norm02 } from '../../core/complex/complex';
import { Q } from '../../core/numbers/rational';
import { Surd } from '../../core/numbers/surd';
import type { Generator, Step } from '../types';
import { expTex, coefTerm, toPolarSteps } from './shared';
import { meta } from '../shared';

// ===================== 6. Raíces n-ésimas =====================
export const nthRoots: Generator = {
  id: 'c-roots', topic: 'complex', title: 'Raíces n-ésimas',
  description: 'Todas las raíces de un complejo (fórmula de De Moivre).',
  generate(r, d, seed) {
    const n = d === 1 ? r.pick([2, 3, 4]) : d === 2 ? r.pick([3, 4, 6]) : r.pick([4, 5, 6]);
    const s = d === 1 ? r.pick([1, 2, 3]) : r.pick([1, 2]);
    const phiK = d === 1 ? r.pick([0, 6, 12, 18]) : r.pick([0, 6, 12, 18, 3, 9, 15, 21, 4, 8, 16, 20, 2, 10, 14, 22]); // en π/12
    const phi = Q.of(phiK, 12);
    const R = Surd.rat(s ** n);
    // w exacto cuando es posible (para φ múltiplo de π/4 con R entero hay √2): construimos w = R cis φ
    const w = fromPolar(R, phi)!;
    const rr = Surd.rat(s);
    const ts = Array.from({ length: n }, (_, k) => norm02(phi.add(Q.of(2 * k)).div(Q.of(n))));
    const steps: Step[] = [];
    const disp = d === 3 && r.bool() ? `z^{${n}} ${coefTerm(w.neg(), '')} = 0` : `z^{${n}} = ${w.tex()}`;
    if (disp.endsWith('= 0')) steps.push({ text: 'Despejamos:', math: `z^{${n}} = ${w.tex()}` });
    const pol = toPolarSteps(w, 'w');
    steps.push(...pol.steps);
    const phiP = pol.t;
    steps.push({ text: `Por De Moivre, las ${n} raíces tienen módulo $\\sqrt[${n}]{${R.tex()}} = ${rr.tex()}$ y argumentos`, math: `\\theta_k = \\dfrac{${angleTex(phiP)} + 2k\\pi}{${n}}, \\qquad k = 0, 1, \\dots, ${n - 1}` });
    const rows = ts.map((t, k) => {
      const zk = fromPolar(rr, t);
      return `z_{${k}} &= ${expTex(rr, t)}${zk ? ` = ${zk.tex()}` : ''}`;
    });
    steps.push({ text: 'Las raíces (argumentos en $[0, 2\\pi)$):', math: `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}` });
    steps.push({ text: 'Geométricamente forman un polígono regular de ' + n + ' lados inscrito en la circunferencia de radio ' + s + '.' });
    return {
      ...meta(this, seed, d),
      prompt: `Encuentra todas las soluciones de la ecuación. Da el **módulo común** $r$ y la **lista de los ${n} argumentos** separados por comas (cualquier representante módulo $2\\pi$):`,
      display: disp,
      answer: { kind: 'roots', r: rr, ts },
      answerTex: `r = ${rr.tex()},\\quad \\theta \\in \\left\\{${ts.map(angleTex).join(',\\ ')}\\right\\}`,
      hints: ['Escribe el lado derecho en forma polar $R\\,e^{i\\varphi}$.', `Las raíces son $\\sqrt[n]{R}\\,e^{i(\\varphi + 2k\\pi)/n}$ con $k=0,\\dots,n-1$.`],
      steps,
    };
  },
};
