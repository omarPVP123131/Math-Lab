import { CS } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import type { Generator, Step } from '../../types';
import { meta } from '../../shared';

// ===================== 3. Potencias de i =====================
const IPOW = [CS.ONE, CS.I, CS.of(-1), CS.of(0, -1)];
const IPOW_T = ['1', 'i', '-1', '-i'];
export const powersOfI: Generator = {
  id: 'c-powi', topic: 'complex', title: 'Potencias de i',
  description: 'Ciclo de las potencias de la unidad imaginaria.',
  generate(r, d, seed) {
    const steps: Step[] = [{ text: 'Las potencias de $i$ se repiten cada 4:', math: 'i^0=1,\\quad i^1=i,\\quad i^2=-1,\\quad i^3=-i' }];
    let display: string; let target: CS;
    const red = (n: number) => { const k = ((n % 4) + 4) % 4; steps.push({ text: `Dividimos el exponente entre 4: $${n} = 4\\cdot ${Math.floor(n / 4)} + ${k}$.`, math: `i^{${n}} = \\left(i^4\\right)^{${Math.floor(n / 4)}}\\, i^{${k}} = i^{${k}} = ${IPOW_T[k]}` }); return IPOW[k]; };
    if (d === 1) {
      const n = r.int(10, 150);
      display = `i^{${n}}`; target = red(n);
    } else if (d === 2) {
      const n1 = r.int(20, 300), n2 = r.int(20, 300), a = r.nz(-5, 5), b = r.nz(-5, 5);
      display = `${a === 1 ? '' : a === -1 ? '-' : a}i^{${n1}} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}i^{${n2}}`;
      const x = red(n1), y = red(n2);
      target = x.scale(Q.of(a)).add(y.scale(Q.of(b)));
      steps.push({ text: 'Sustituimos y simplificamos:', math: `${display} = ${a}\\left(${x.tex()}\\right) + ${b < 0 ? `\\left(${b}\\right)` : b}\\left(${y.tex()}\\right) = ${target.tex()}` });
    } else {
      if (r.bool()) {
        const n = r.int(10, 60);
        display = `i + i^2 + i^3 + \\cdots + i^{${n}}`;
        const q = Math.floor(n / 4), k = n % 4;
        let s = CS.ZERO; for (let j = 1; j <= k; j++) s = s.add(IPOW[j % 4]);
        target = s;
        steps.push({ text: 'Cada bloque de 4 potencias consecutivas suma cero:', math: 'i + i^2 + i^3 + i^4 = i - 1 - i + 1 = 0' });
        steps.push({ text: `Hay $${n}$ términos: $${n} = 4\\cdot${q} + ${k}$. Los primeros $${4 * q}$ términos suman $0$; sobran los últimos $${k}$.`, math: k === 0 ? `\\text{Suma} = 0` : `\\text{Suma} = ${Array.from({ length: k }, (_, j) => `i^{${4 * q + j + 1}}`).join(' + ')} = ${Array.from({ length: k }, (_, j) => IPOW_T[(j + 1) % 4]).join(' + ').replace(/\+ -/g, '- ')} = ${target.tex()}` });
      } else {
        const n1 = r.int(30, 400), n2 = r.int(30, 400), n3 = r.int(5, 99);
        display = `\\dfrac{i^{${n1}} \\cdot i^{${n2}}}{i^{${n3}}}`;
        const n = n1 + n2 - n3;
        steps.push({ text: 'Usamos las leyes de los exponentes: $i^a i^b / i^c = i^{a+b-c}$.', math: `${display} = i^{${n1}+${n2}-${n3}} = i^{${n}}` });
        target = red(n);
      }
    }
    steps.push({ text: 'Resultado:', math: target.tex() });
    return {
      ...meta(this, seed, d), prompt: 'Simplifica:', display,
      answer: { kind: 'complex', target, form: 'binomial' }, answerTex: target.tex(),
      hints: ['$i^4 = 1$, así que sólo importa el residuo del exponente al dividir entre 4.'],
      steps,
    };
  },
};
