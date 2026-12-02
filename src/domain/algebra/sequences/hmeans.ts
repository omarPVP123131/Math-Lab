// Medios armónicos y problemas: media armónica de dos números, interpolar medios armónicos, la
// relación G² = A·H entre las medias aritmética, geométrica y armónica, velocidad media y la cadena
// progresión aritmética → geométrica → armónica.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, minus, par, q } from './shared';
import { sqrtQ } from './geo';
import { hdiff, hrec, hterms, hvalid } from './hp';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const harmMeans: Generator = {
  id: 'ph-means', topic: 'sequences', title: 'Medios armónicos y problemas',
  description: 'Media armónica, interpolar medios armónicos, la relación entre las medias aritmética, geométrica y armónica, velocidad media y cadenas de progresiones.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.5) ? harmonicMean(r, base) : interpolate(r, base, false);
    if (d === 2) return r.bool(0.4) ? interpolate(r, base, true) : r.bool(0.55) ? fromAH(r, base) : fromAG(r, base);
    return r.bool(0.5) ? speed(r, base) : chain(r, base);
  },
};

const hm = (a: Q, b: Q) => q(2).mul(a).mul(b).div(a.add(b));

/** Básico: media armónica de dos números (enteros o fracciones). */
function harmonicMean(r: Rng, base: Base): Exercise {
  for (;;) {
    const frac = r.bool(0.35);
    const a = frac ? q(r.int(1, 9), r.int(2, 7)) : q(r.int(2, 30)), b = frac ? q(r.int(1, 9), r.int(2, 7)) : q(r.int(2, 30));
    if (a.eq(b) || a.add(b).isZero()) continue;
    const H = hm(a, b), A = a.add(b).div(q(2));
    const traps: Trap<Q>[] = [
      { value: A, message: 'Esa es la media **aritmética**. La armónica es el recíproco de la media de los recíprocos: $\\dfrac{2ab}{a + b}$.' },
      { value: Q.ONE.div(a).add(Q.ONE.div(b)).div(q(2)), message: 'Esa es la media de los recíprocos; falta invertirla.' },
      { value: a.mul(b).div(a.add(b)), message: 'Falta el factor $2$: $H = \\dfrac{2ab}{a + b}$.' },
    ];
    return {
      ...base,
      prompt: `Calcula la media armónica de $${a.tex()}$ y $${b.tex()}$, es decir, el número $H$ tal que $${a.tex()}$, $H$, $${b.tex()}$ están en progresión armónica.`,
      answer: { kind: 'number', value: H, label: '$H$', traps: distinctTraps(H, traps) },
      answerTex: H.tex(),
      hints: ['Los recíprocos $\\frac{1}{a},\\ \\frac{1}{H},\\ \\frac{1}{b}$ están en progresión aritmética: $\\frac{1}{H}$ es la media de $\\frac{1}{a}$ y $\\frac{1}{b}$.', 'Equivale a $H = \\dfrac{2ab}{a + b}$.'],
      steps: [
        { text: 'Los recíprocos están en progresión aritmética, así que el central es la media de los otros dos:', math: `\\frac{1}{H} = \\frac{1}{2}\\left(\\frac{1}{${a.tex()}} + \\frac{1}{${b.tex()}}\\right) = \\frac{1}{2}\\left(${Q.ONE.div(a).tex()} + ${Q.ONE.div(b).tex()}\\right) = ${Q.ONE.div(H).tex()}` },
        { text: 'Invertimos (es lo mismo que la fórmula $H = \\frac{2ab}{a + b}$):', math: `H = \\frac{2\\cdot ${par(a)}\\cdot ${par(b)}}{${a.tex()} + ${par(b)}} = ${H.tex()}` },
      ],
    };
  }
}

/** Interpolar k medios armónicos entre a y b (recíprocos en progresión aritmética). */
function interpolate(r: Rng, base: Base, hard: boolean): Exercise {
  for (;;) {
    const k = hard ? r.int(2, 5) : r.int(2, 4);
    const c = q(hard ? r.pick([1, 2, 3, 5, 7]) : r.pick([1, 2, 3, 4, 6, 12, 60]));
    const p = q(r.int(1, 9)), dq = q(hard ? r.nz(-4, 6) : r.int(1, 5)).div(hard ? q(r.pick([1, 2])) : Q.ONE);
    const h = { c, p, q: dq };
    const all = Array.from({ length: k + 2 }, (_, i) => p.add(dq.mul(q(i))));
    if (!hvalid(h) || all.some(x => x.isZero()) || new Set(all.map(x => x.sign())).size > 1) continue;
    const xs = hterms(h, k + 2), a = xs[0], b = xs[k + 1], means = xs.slice(1, -1);
    if (means.every(m => m.isInt()) && r.bool(0.5)) continue;
    const dd = hdiff(h), ra = hrec(h, 1), rb = hrec(h, k + 2);
    return {
      ...base,
      prompt: `Interpola ${k} medios armónicos entre $${a.tex()}$ y $${b.tex()}$, es decir, ${k} números que, colocados entre ambos, formen con ellos una progresión armónica. Escríbelos en orden.`,
      answer: { kind: 'sequence', values: means, label: 'Medios armónicos' },
      answerTex: listTex(means, false),
      hints: [`Interpola ${k} medios **aritméticos** entre los recíprocos $${ra.tex()}$ y $${rb.tex()}$.`, 'Después invierte cada uno.'],
      steps: [
        { text: 'Los recíprocos de una progresión armónica forman una progresión aritmética. Recíprocos de los extremos:', math: `\\frac{1}{${a.tex()}} = ${ra.tex()}, \\qquad \\frac{1}{${b.tex()}} = ${rb.tex()}` },
        { text: `Con ${k} medios hay $${k + 1}$ saltos de la diferencia:`, math: `d = \\frac{${rb.tex()} ${minus(ra)}}{${k + 1}} = ${dd.tex()}` },
        { text: 'Medios aritméticos entre los recíprocos:', math: listTex(Array.from({ length: k + 2 }, (_, i) => hrec(h, i + 1)), false) },
        { text: 'Invertimos cada uno:', math: listTex(xs, false) },
      ],
    };
  }
}

/** Intermedio: dados la media aritmética y la armónica de dos números positivos, hallar los números. */
function fromAH(r: Rng, base: Base): Exercise {
  for (;;) {
    const x = q(r.int(1, 30)), y = q(r.int(1, 30));
    if (x.cmp(y) >= 0) continue;
    const A = x.add(y).div(q(2)), H = hm(x, y), P = A.mul(H);
    if (A.isInt() && H.isInt() && r.bool(0.3)) continue;
    const S = A.mul(q(2));
    return {
      ...base,
      prompt: `La media aritmética de dos números positivos es $${A.tex()}$ y su media armónica es $${H.tex()}$. Halla los dos números, de menor a mayor.`,
      answer: { kind: 'sequence', values: [x, y], label: 'Los dos números' },
      answerTex: listTex([x, y], false),
      hints: ['Con $A = \\dfrac{a + b}{2}$ y $H = \\dfrac{2ab}{a + b}$ se cumple $A\\cdot H = a\\,b$.', 'Conoces la suma $a + b = 2A$ y el producto $a\\,b = A\\,H$: son las raíces de $t^2 - (a + b)\\,t + a\\,b = 0$.'],
      steps: [
        { text: 'El producto de las dos medias es el producto de los números (por eso $G^2 = A\\cdot H$, con $G$ la media geométrica):', math: `A\\cdot H = \\frac{a + b}{2}\\cdot \\frac{2ab}{a + b} = a\\,b \\;\\Rightarrow\\; a\\,b = ${A.tex()}\\cdot ${par(H)} = ${P.tex()}` },
        { text: 'La media aritmética da la suma:', math: `a + b = 2\\cdot ${par(A)} = ${S.tex()}` },
        { text: 'Los números son las raíces de la ecuación de segundo grado con esa suma y ese producto:', math: `t^2 - ${par(S)}\\,t + ${par(P)} = 0 \\;\\Rightarrow\\; t = ${x.tex()} \\ \\text{o}\\ t = ${y.tex()}` },
        { text: 'Comprobación:', math: `\\frac{${x.tex()} + ${y.tex()}}{2} = ${A.tex()}, \\qquad \\frac{2\\cdot ${x.tex()}\\cdot ${y.tex()}}{${x.tex()} + ${y.tex()}} = ${H.tex()}` },
      ],
    };
  }
}

/** Intermedio: dadas la media aritmética y la geométrica, la armónica (H = G²/A). */
function fromAG(r: Rng, base: Base): Exercise {
  for (;;) {
    const x = q(r.int(1, 40)), y = q(r.int(1, 40));
    if (x.eq(y)) continue;
    const G = sqrtQ(x.mul(y)); if (!G) continue;
    const A = x.add(y).div(q(2)), H = G.mul(G).div(A);
    const traps: Trap<Q>[] = [
      { value: G.div(A), message: 'Es $G^{2} = A\\cdot H$: hay que elevar $G$ al cuadrado.' },
      { value: A.mul(G), message: 'Despeja $H$ de $G^2 = A\\cdot H$: $H = \\dfrac{G^2}{A}$.' },
      { value: G.mul(q(2)).sub(A), message: 'Las medias no están en progresión aritmética; la relación es $G^2 = A\\cdot H$.' },
    ];
    return {
      ...base,
      prompt: `La media aritmética de dos números positivos es $${A.tex()}$ y su media geométrica es $${G.tex()}$. Halla su media armónica.`,
      answer: { kind: 'number', value: H, label: '$H$', traps: distinctTraps(H, traps) },
      answerTex: H.tex(),
      hints: ['Relaciona las tres medias: $A\\cdot H = a\\,b = G^2$.', 'Despeja $H = \\dfrac{G^2}{A}$.'],
      steps: [
        { text: 'Con $A = \\frac{a + b}{2}$, $G = \\sqrt{a\\,b}$ y $H = \\frac{2ab}{a + b}$:', math: 'A\\cdot H = \\frac{a + b}{2}\\cdot \\frac{2ab}{a + b} = a\\,b = G^2' },
        { text: 'Despejamos $H$:', math: `H = \\frac{G^2}{A} = \\frac{${G.mul(G).tex()}}{${A.tex()}} = ${H.tex()}` },
        { text: `Comprobación: los números son $${x.tex()}$ y $${y.tex()}$ (suma $${x.add(y).tex()}$ y producto $${x.mul(y).tex()}$), y se cumple $H \\le G \\le A$.`, math: `${H.tex()} \\le ${G.tex()} \\le ${A.tex()}` },
      ],
    };
  }
}

/** Avanzado: velocidad media en tramos de igual longitud (media armónica de las velocidades). */
function speed(r: Rng, base: Base): Exercise {
  const legs = r.bool(0.6) ? 2 : 3;
  let vs: Q[];
  do vs = Array.from({ length: legs }, () => q(r.int(2, 12) * r.pick([5, 10]))); while (new Set(vs.map(String)).size < legs);
  const recSum = vs.reduce((s, v) => s.add(Q.ONE.div(v)), Q.ZERO);
  const V = q(legs).div(recSum), A = vs.reduce((s, v) => s.add(v), Q.ZERO).div(q(legs));
  const traps: Trap<Q>[] = [{ value: A, message: 'La media aritmética de las velocidades no sirve: se tarda más tiempo en los tramos lentos, que pesan más.' }];
  const prompt = legs === 2
    ? `Un ciclista va de un pueblo a otro a $${vs[0].tex()}$ km/h y regresa por el mismo camino a $${vs[1].tex()}$ km/h. ¿Cuál es su velocidad media en el viaje de ida y vuelta, en km/h?`
    : `Un corredor recorre tres tramos de la misma longitud a $${vs[0].tex()}$, $${vs[1].tex()}$ y $${vs[2].tex()}$ km/h. ¿Cuál es su velocidad media en todo el recorrido, en km/h?`;
  return {
    ...base,
    prompt,
    answer: { kind: 'number', value: V, label: 'Velocidad media (km/h)', traps: distinctTraps(V, traps) },
    answerTex: V.tex(),
    hints: ['Velocidad media $= \\dfrac{\\text{distancia total}}{\\text{tiempo total}}$; llama $d$ a la longitud de cada tramo.', 'El resultado es la media **armónica** de las velocidades.'],
    steps: [
      { text: 'Si cada tramo mide $d$ km, el tiempo de cada uno es $\\frac{d}{v}$:', math: `t = ${vs.map(v => `\\frac{d}{${v.tex()}}`).join(' + ')} = d\\left(${vs.map(v => `\\frac{1}{${v.tex()}}`).join(' + ')}\\right) = ${recSum.tex()}\\,d` },
      { text: 'Velocidad media = distancia total entre tiempo total ($d$ se simplifica):', math: `v_m = \\frac{${legs}\\,d}{${recSum.tex()}\\,d} = ${V.tex()}` },
      { text: `Es la media armónica de las velocidades, menor que su media aritmética ($${A.tex()}$).` },
    ],
  };
}

/** Avanzado: a, b, c en progresión aritmética; b, c, d en geométrica; c, d, e en armónica. Hallar e. */
function chain(r: Rng, base: Base): Exercise {
  for (;;) {
    const a = q(r.nz(-6, 12)), b = q(r.nz(-6, 15));
    const c = q(2).mul(b).sub(a);
    if (a.eq(b) || c.isZero()) continue;
    const d = c.mul(c).div(b), e = c.mul(d).div(q(2).mul(c).sub(d));
    if (e.abs().cmp(q(500)) > 0 || e.d > 50n) continue;
    const traps: Trap<Q>[] = [
      { value: q(2).mul(d).sub(c), message: 'En una progresión **armónica** son los recíprocos los que están en progresión aritmética: $\\frac{2}{d} = \\frac{1}{c} + \\frac{1}{e}$.' },
      { value: d.mul(d).div(c), message: 'Eso sería si $c,\\ d,\\ e$ estuvieran en progresión geométrica; están en progresión armónica.' },
    ];
    return {
      ...base,
      prompt: `Los números $a = ${a.tex()}$, $b = ${b.tex()}$ y $c$ están en progresión aritmética; $b$, $c$ y $d$ están en progresión geométrica, y $c$, $d$ y $e$ están en progresión armónica. Halla $e$.`,
      answer: { kind: 'number', value: e, label: '$e$', traps: distinctTraps(e, traps) },
      answerTex: e.tex(),
      hints: ['Aritmética: $2b = a + c$. Geométrica: $c^2 = b\\,d$. Armónica: $\\frac{2}{d} = \\frac{1}{c} + \\frac{1}{e}$.', 'Calcula $c$, luego $d$ y por último $e$.'],
      steps: [
        { text: 'Progresión aritmética: el central es la media de los otros dos.', math: `2b = a + c \\;\\Rightarrow\\; c = 2\\cdot ${par(b)} ${minus(a)} = ${c.tex()}` },
        { text: 'Progresión geométrica: el cuadrado del central es el producto de los extremos.', math: `c^2 = b\\,d \\;\\Rightarrow\\; d = \\frac{${par(c)}^2}{${b.tex()}} = ${d.tex()}` },
        { text: 'Progresión armónica: los recíprocos están en progresión aritmética.', math: `\\frac{2}{d} = \\frac{1}{c} + \\frac{1}{e} \\;\\Rightarrow\\; e = \\frac{c\\,d}{2c - d} = \\frac{${par(c)}\\cdot ${par(d)}}{2\\cdot ${par(c)} ${minus(d)}} = ${e.tex()}` },
        { text: 'Observa que $a$, $c$, $e$ están en progresión geométrica: siempre se cumple $c^2 = a\\,e$.', math: `${par(c)}^2 = ${c.mul(c).tex()} = ${par(a)}\\cdot ${par(e)}` },
      ],
    };
  }
}

