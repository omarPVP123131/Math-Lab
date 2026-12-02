// Término general de una progresión armónica: los recíprocos forman una progresión aritmética.
// Un término, la posición de un valor, la fórmula de aₙ, un término a partir de otros dos, x para que
// tres expresiones estén en progresión armónica, la propiedad clásica aₚ = q, a_q = p y cotas.
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { RatFn } from '../../../core/numbers/ratfn';
import type { Rng } from '../../rng';
import type { Exercise, Generator, NTarget, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, minus, par, q } from './shared';
import { sqrtQ } from './geo';
import { type HP, hdiff, hGeneral, hGeneralTex, hnth, hrec, hterms, hvalid, niceHP, RECIP, recListTex } from './hp';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const harmTerm: Generator = {
  id: 'ph-term', topic: 'sequences', title: 'Término general (armónica)',
  description: 'Progresiones armónicas a través de los recíprocos: términos, posiciones, la fórmula del término general, términos a partir de otros dos, incógnitas y cotas.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.6) ? nthTerm(r, base) : position(r, base);
    if (d === 2) return r.bool(0.5) ? formula(r, base) : fromTwo(r, base);
    const k = r.int(0, 2);
    return k === 0 ? unknownX(r, base) : k === 1 ? classic(r, base) : firstBelow(r, base);
  },
};

const RECIP_IDEA = 'Una sucesión es una progresión armónica cuando los **recíprocos** de sus términos forman una progresión aritmética.';
const NOT_ARITH = 'Los términos de una progresión armónica no se obtienen sumando una diferencia fija: la diferencia constante está en los **recíprocos**.';

/** Pasos comunes: recíprocos, su diferencia y el recíproco del término n. */
function recSteps(h: HP, n: number): Step[] {
  const xs = hterms(h, 3), dd = hdiff(h), bn = hrec(h, n);
  return [
    { text: `${RECIP_IDEA} Invertimos los primeros términos:`, math: `${xs.map((x, i) => `\\frac{1}{${x.tex()}} = ${hrec(h, i + 1).tex()}`).join(',\\quad ')}` },
    { text: 'Los recíprocos forman una progresión aritmética de diferencia', math: `d = ${hrec(h, 2).tex()} ${minus(hrec(h, 1))} = ${dd.tex()}` },
    { text: `Término $${n}$ de la progresión de los recíprocos:`, math: `${RECIP(String(n))} = ${hrec(h, 1).tex()} + (${n} - 1)\\cdot ${par(dd)} = ${bn.tex()}` },
  ];
}

/** Básico: aₙ a partir de los primeros términos. */
function nthTerm(r: Rng, base: Base): Exercise {
  for (;;) {
    const h = niceHP(r, true), n = r.int(9, 40);
    if (!hvalid(h)) continue;
    const xs = hterms(h, 4), an = hnth(h, n), b1 = hrec(h, 1), dd = hdiff(h);
    const traps: Trap<Q>[] = [
      { value: xs[0].add(xs[1].sub(xs[0]).mul(q(n - 1))), message: NOT_ARITH },
      { value: hrec(h, n), message: `Ese es el recíproco $${RECIP(String(n))}$; falta invertirlo para obtener $a_{${n}}$.` },
      { value: Q.ONE.div(b1.add(dd.mul(q(n)))), message: `Entre el primer recíproco y el término ${n} hay $${n} - 1$ saltos de la diferencia, no $${n}$.` },
    ];
    return {
      ...base,
      prompt: `Halla el término $a_{${n}}$ de la progresión armónica $${listTex(xs)}$`,
      answer: { kind: 'number', value: an, label: `$a_{${n}}$`, traps: distinctTraps(an, traps) },
      answerTex: an.tex(),
      hints: ['Invierte los términos: los recíprocos forman una progresión aritmética.', `Calcula el término ${n} de esa progresión aritmética y vuelve a invertir.`],
      steps: [...recSteps(h, n), { text: 'Volvemos a invertir:', math: `a_{${n}} = \\frac{1}{${hrec(h, n).tex()}} = ${an.tex()}` }],
    };
  }
}

/** Básico: qué lugar ocupa un valor. */
function position(r: Rng, base: Base): Exercise {
  const h = niceHP(r, true), n = r.int(8, 45);
  const xs = hterms(h, 4), x = hnth(h, n), dd = hdiff(h), b1 = hrec(h, 1);
  const traps: Trap<Q>[] = [{ value: q(n - 1), message: 'Casi: el cociente cuenta los saltos de la diferencia entre los recíprocos; la posición es uno más.' }];
  return {
    ...base,
    prompt: `En la progresión armónica $${listTex(xs)}$, ¿qué lugar ocupa el término $${x.tex()}$?`,
    answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
    answerTex: String(n),
    hints: ['Trabaja con los recíprocos, que forman una progresión aritmética.', `El recíproco del término buscado es $${Q.ONE.div(x).tex()}$.`],
    steps: [
      ...recSteps(h, 2).slice(0, 2),
      { text: `Buscamos $n$ con $${RECIP()} = \\frac{1}{${x.tex()}} = ${Q.ONE.div(x).tex()}$:`, math: `${b1.tex()} + (n - 1)\\cdot ${par(dd)} = ${Q.ONE.div(x).tex()} \\;\\Rightarrow\\; n - 1 = \\frac{${Q.ONE.div(x).tex()} ${minus(b1)}}{${dd.tex()}} = ${n - 1} \\;\\Rightarrow\\; n = ${n}` },
    ],
  };
}

/** Intermedio: la fórmula de aₙ (cualquier forma equivalente). */
function formula(r: Rng, base: Base): Exercise {
  const h = niceHP(r);
  const xs = hterms(h, 4), target = hGeneral(h), dd = hdiff(h), b1 = hrec(h, 1);
  const recPoly = new Poly([b1.sub(dd), dd]); // 1/aₙ como polinomio en n
  const traps: Trap<NTarget>[] = [
    { value: new RatFn(new Poly([xs[0].sub(xs[1].sub(xs[0])), xs[1].sub(xs[0])]), Poly.const(Q.ONE)), message: NOT_ARITH },
    { value: new RatFn(recPoly, Poly.const(Q.ONE)), message: 'Esa es la fórmula de los recíprocos $\\frac{1}{a_n}$; falta invertirla.' },
    { value: new RatFn(Poly.const(Q.ONE), new Poly([b1, dd])), message: 'Con $n = 1$ tu fórmula no da $a_1$: en la progresión de los recíprocos el término $n$ es $\\frac{1}{a_1} + (n - 1)\\,d$.' },
  ];
  return {
    ...base,
    prompt: `Escribe el término general $a_n$ de la progresión armónica $${listTex(xs)}$`,
    answer: { kind: 'nexpr', variable: 'n', target, label: '$a_n$', seq: 'a', traps: distinctTraps<NTarget>(target, traps) },
    answerTex: `a_n = ${hGeneralTex(h)}`,
    hints: ['Halla primero el término general de los recíprocos, que forman una progresión aritmética.', 'Después invierte: $a_n = \\dfrac{1}{\\text{(término general de los recíprocos)}}$.'],
    steps: [
      { text: `${RECIP_IDEA} Recíprocos:`, math: recListTex(h, 4) + ',\\ \\dots' },
      { text: 'Término general de esa progresión aritmética:', math: `${RECIP()} = ${b1.tex()} + (n - 1)\\cdot ${par(dd)} = ${recPoly.tex()}` },
      { text: 'Invertimos (simplificando las fracciones):', math: `a_n = \\frac{1}{${recPoly.tex()}} = ${hGeneralTex(h)}` },
      { text: 'Comprobación con el cuarto término:', math: `a_4 = ${xs[3].tex()}` },
    ],
  };
}

/** Intermedio: aₖ a partir de aₚ y a_q. */
function fromTwo(r: Rng, base: Base): Exercise {
  for (;;) {
    const h = niceHP(r), p = r.int(1, 5), g = r.int(2, 6), qq = p + g;
    const k = r.int(1, qq + 8); if (k === p || k === qq) continue;
    const ap = hnth(h, p), aq = hnth(h, qq), ak = hnth(h, k);
    const bp = hrec(h, p), bq = hrec(h, qq), dd = hdiff(h);
    const traps: Trap<Q>[] = [
      { value: ap.add(aq.sub(ap).div(q(g)).mul(q(k - p))), message: NOT_ARITH },
      { value: hrec(h, k), message: `Ese es el recíproco $${RECIP(String(k))}$; falta invertirlo.` },
    ];
    return {
      ...base,
      prompt: `En una progresión armónica, $a_{${p}} = ${ap.tex()}$ y $a_{${qq}} = ${aq.tex()}$. Halla $a_{${k}}$.`,
      answer: { kind: 'number', value: ak, label: `$a_{${k}}$`, traps: distinctTraps(ak, traps) },
      answerTex: ak.tex(),
      hints: ['Los recíprocos forman una progresión aritmética: pasa los dos datos a recíprocos.', `Entre $\\frac{1}{a_{${p}}}$ y $\\frac{1}{a_{${qq}}}$ hay $${g}$ saltos de la diferencia.`],
      steps: [
        { text: 'Pasamos a los recíprocos, que forman una progresión aritmética:', math: `\\frac{1}{a_{${p}}} = ${bp.tex()}, \\qquad \\frac{1}{a_{${qq}}} = ${bq.tex()}` },
        { text: `Entre ellos hay $${qq} - ${p} = ${g}$ saltos de la diferencia:`, math: `d = \\frac{${bq.tex()} ${minus(bp)}}{${g}} = ${dd.tex()}` },
        { text: `Recíproco del término ${k}:`, math: `\\frac{1}{a_{${k}}} = ${bp.tex()} + (${k} - ${p})\\cdot ${par(dd)} = ${hrec(h, k).tex()}` },
        { text: 'Invertimos:', math: `a_{${k}} = ${ak.tex()}` },
      ],
    };
  }
}

/** Avanzado: x + a, x + b, c·x + e en progresión armónica (todas las soluciones válidas). */
function unknownX(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = r.int(-8, 8), b = r.int(-8, 8), c = r.pick([2, 3, -1, -2, 4]), e = r.int(-10, 10);
    // 2/(x+b) = 1/(x+a) + 1/(cx+e)  ⇔  2(x+a)(cx+e) = (x+b)((1+c)x + a + e)
    let A = c - 1, B = e + 2 * a * c - a - b * (1 + c), C = 2 * a * e - b * (a + e);
    if (A === 0 || a === b) continue;
    if (A < 0) { A = -A; B = -B; C = -C; }
    const disc = B * B - 4 * A * C;
    if (disc <= 0) continue;
    const s = sqrtQ(q(disc)); if (!s) continue;
    const roots = [q(-B).sub(s).div(q(2 * A)), q(-B).add(s).div(q(2 * A))];
    if (roots.some(x => x.d > 3n || x.abs().cmp(q(15)) > 0)) continue;
    const E = (x: Q) => [x.add(q(a)), x.add(q(b)), q(c).mul(x).add(q(e))];
    const valid = roots.filter(x => E(x).every(v => !v.isZero()));
    const discarded = roots.filter(x => !valid.includes(x));
    if (!valid.length) continue;
    if (discarded.length === 0 && r.bool(0.4)) continue; // favorece los casos con una solución que se descarta
    const lin = (k: number, m: number) => `${k === 1 ? '' : k === -1 ? '-' : k}x ${m < 0 ? `- ${-m}` : m > 0 ? `+ ${m}` : ''}`.trim();
    const Ex = [lin(1, a), lin(1, b), lin(c, e)];
    const poly = new Poly([q(C), q(B), q(A)]).tex('x');
    const steps: Step[] = [
      { text: `${RECIP_IDEA} Los recíprocos de tres términos están en progresión aritmética cuando el central es la media de los otros dos:`, math: `\\frac{2}{${Ex[1]}} = \\frac{1}{${Ex[0]}} + \\frac{1}{${Ex[2]}}` },
      { text: 'Multiplicamos por los tres denominadores (suponiendo que no se anulan):', math: `2\\,(${Ex[0]})(${Ex[2]}) = (${Ex[1]})\\left((${Ex[0]}) + (${Ex[2]})\\right)` },
      { text: 'Desarrollamos y resolvemos la ecuación de segundo grado:', math: `${poly} = 0 \\;\\Rightarrow\\; x = ${roots[0].tex()} \\ \\text{o}\\ x = ${roots[1].tex()}` },
      ...roots.map(x => {
        const v = E(x);
        return v.some(t => t.isZero())
          ? { text: `Con $x = ${x.tex()}$ algún término vale $0$ y no tiene recíproco: se descarta.`, math: v.map(t => t.tex()).join(',\\ ') }
          : { text: `Con $x = ${x.tex()}$ los términos y sus recíprocos (en progresión aritmética):`, math: `${v.map(t => t.tex()).join(',\\ ')} \\qquad ${v.map(t => Q.ONE.div(t).tex()).join(',\\ ')}` };
      }),
    ];
    return {
      ...base,
      prompt: `Halla todos los valores de $x$ para los que $${Ex[0]}$, $${Ex[1]}$ y $${Ex[2]}$ son, en este orden, tres términos consecutivos de una progresión armónica. Escríbelos de menor a mayor.`,
      answer: { kind: 'sequence', values: valid, label: 'Valores de $x$' },
      answerTex: valid.map(x => x.tex()).join(',\\ '),
      hints: ['Los recíprocos deben estar en progresión aritmética: $\\dfrac{2}{b} = \\dfrac{1}{a} + \\dfrac{1}{c}$.', 'Sale una ecuación de segundo grado; descarta las soluciones que anulan algún término.'],
      steps,
    };
  }
}

/** Avanzado: la propiedad clásica aₚ = q y a_q = p; se pide a_{p+q} (y se comenta a_{pq} = 1). */
function classic(r: Rng, base: Base): Exercise {
  const p = r.int(2, 9); let qq = r.int(3, 14); while (qq === p) qq = r.int(3, 14);
  const dd = Q.ONE.div(q(p * qq)), target = q(p * qq).div(q(p + qq));
  const traps: Trap<Q>[] = [
    { value: q(p + qq).div(q(p * qq)), message: 'Ese es el recíproco $\\frac{1}{a_{p+q}}$; falta invertirlo.' },
    { value: Q.ONE, message: `$1$ es el término $a_{${p * qq}}$ (el de lugar $p\\,q$), no $a_{${p + qq}}$.` },
    { value: q(p + qq).div(q(2)), message: NOT_ARITH },
  ];
  return {
    ...base,
    prompt: `En una progresión armónica, el término de lugar $${p}$ vale $${qq}$ y el de lugar $${qq}$ vale $${p}$, es decir, $a_{${p}} = ${qq}$ y $a_{${qq}} = ${p}$. Halla $a_{${p + qq}}$.`,
    answer: { kind: 'number', value: target, label: `$a_{${p + qq}}$`, traps: distinctTraps(target, traps) },
    answerTex: target.tex(),
    hints: ['Pasa a recíprocos: $\\frac{1}{a_{p}}$ y $\\frac{1}{a_{q}}$ están en una progresión aritmética.', 'Halla su diferencia y su primer término: el término general de los recíprocos queda muy simple.'],
    steps: [
      { text: 'Recíprocos de los datos (están en progresión aritmética):', math: `\\frac{1}{a_{${p}}} = \\frac{1}{${qq}}, \\qquad \\frac{1}{a_{${qq}}} = \\frac{1}{${p}}` },
      { text: `Diferencia: hay $${qq} - ${p}$ saltos entre ellos.`, math: `d = \\frac{\\frac{1}{${p}} - \\frac{1}{${qq}}}{${qq} - ${p}} = \\frac{\\frac{${qq} - ${p}}{${p * qq}}}{${qq - p}} = ${dd.tex()}` },
      { text: 'Primer recíproco y término general de los recíprocos:', math: `\\frac{1}{a_1} = \\frac{1}{${qq}} - (${p} - 1)\\cdot ${dd.tex()} = ${dd.tex()} \\;\\Rightarrow\\; \\frac{1}{a_n} = ${dd.tex()} + (n - 1)\\cdot ${dd.tex()} = \\frac{n}{${p * qq}}` },
      { text: `Por tanto $a_n = \\dfrac{${p * qq}}{n}$, y en particular:`, math: `a_{${p + qq}} = \\frac{${p * qq}}{${p + qq}}${q(p * qq, p + qq).n === BigInt(p * qq) ? '' : ` = ${target.tex()}`}` },
      { text: `Observa que $a_{${p * qq}} = 1$: en general, si $a_p = q$ y $a_q = p$, el término de lugar $p\\,q$ vale $1$ y $a_{p+q} = \\dfrac{p\\,q}{p + q}$.` },
    ],
  };
}

/** Avanzado: primer término menor que una cota (progresión armónica positiva y decreciente). */
function firstBelow(r: Rng, base: Base): Exercise {
  for (;;) {
    const h = niceHP(r, true), N = r.pick([10, 20, 25, 50, 100, 200, 500, 1000]);
    const M = q(1, N);
    // c/(p + (n−1)q) < 1/N  ⇔  p + (n−1)q > cN
    let n = 1; while (hnth(h, n).cmp(M) >= 0) n++;
    if (n < 5 || n > 400) continue;
    const bound = h.c.mul(q(N));
    const exact = bound.sub(h.p).div(h.q).add(Q.ONE); // n > exact
    const traps: Trap<Q>[] = [{ value: q(n - 1), message: `Con $n = ${n - 1}$ el término es $${hnth(h, n - 1).tex()}$, que no es menor que $${M.tex()}$.` }];
    if (!exact.isInt()) traps.push({ value: Q.of(exact.floor()), message: 'Hay que tomar el primer entero **mayor** que el valor obtenido.' });
    const xs = hterms(h, 3), b1 = hrec(h, 1), dd = hdiff(h);
    return {
      ...base,
      prompt: `En la progresión armónica $${listTex(xs)}$, ¿cuál es el primer término menor que $${M.tex()}$? Responde con su lugar $n$.`,
      answer: { kind: 'number', value: q(n), label: '$n$', traps: distinctTraps(q(n), traps) },
      answerTex: String(n),
      hints: ['Como los términos son positivos, $a_n < \\frac{1}{N}$ equivale a $\\frac{1}{a_n} > N$.', 'Los recíprocos forman una progresión aritmética: plantea la desigualdad con su término general.'],
      steps: [
        { text: 'Recíprocos (progresión aritmética):', math: `${recListTex(h, 3)},\\ \\dots \\qquad d = ${dd.tex()}` },
        { text: `Al ser todos los términos positivos, invertir cambia el sentido de la desigualdad: pedir $a_n < ${M.tex()}$ es lo mismo que pedir`, math: `\\frac{1}{a_n} > ${N}` },
        { text: 'Con el término general de los recíprocos:', math: `${b1.tex()} + (n - 1)\\cdot ${par(dd)} > ${N} \\;\\Rightarrow\\; n > ${exact.tex()}` },
        { text: `El primer entero que lo cumple es $n = ${n}$. Comprobación:`, math: `a_{${n - 1}} = ${hnth(h, n - 1).tex()} \\ge ${M.tex()} > a_{${n}} = ${hnth(h, n).tex()}` },
      ],
    };
  }
}
