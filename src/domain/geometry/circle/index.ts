// La circunferencia (Unidad 1; primer parcial): ecuación ordinaria y general a partir del centro y el radio (o un
// punto, o los extremos de un diámetro, o una recta tangente), centro y radio a partir de la ecuación general
// (completando cuadrados), área y perímetro, circunferencia por tres puntos e intersección con una recta.
import type { Generator, Step, Trap, PlotItem, GraphAnswerSpec, GraphTarget, Difficulty, Exercise } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import {
  type Base, multiExercise, q, par, pt, named, comb, sq, lineEq, normInts, root, dec, approxTex, eqAns, vecAns, realAns, part,
  fit2, lineItem, plot2, circlePts, substTex, sqSrc, sn, linSrc
} from '../shared';

type P2 = [number, number];

/** Ecuación ordinaria (x − h)² + (y − k)² = r² con r² racional. */
const ordinary = (h: Q | number, k: Q | number, r2: Q | number) => `${sq('x', h)} + ${sq('y', k)} = ${(typeof r2 === 'number' ? q(r2) : r2).tex()}`;
/** Ecuación general x² + y² + Dx + Ey + F = 0 (centro y r² enteros). */
const general = (h: number, k: number, r2: number) => `${comb([[1, 'x^{2}'], [1, 'y^{2}'], [-2 * h, 'x'], [-2 * k, 'y'], [h * h + k * k - r2, '']])} = 0`;
const expandStep = (h: number, k: number, r2: number): Step => ({
  text: 'Desarrollamos los binomios al cuadrado y pasamos todo a un lado (forma general $x^2 + y^2 + Dx + Ey + F = 0$):',
  math: `${comb([[1, 'x^{2}'], [-2 * h, 'x'], [h * h, '']])} + ${comb([[1, 'y^{2}'], [-2 * k, 'y'], [k * k, '']])} = ${r2} \\quad\\Longrightarrow\\quad ${general(h, k, r2)}`,
});
const figure = (h: number, k: number, r: number, extra: PlotItem[] = [], pts: number[][] = []) => {
  const box = fit2([[h - r, k - r], [h + r, k + r], ...pts], 1);
  return plot2(box, [{ t: 'path', pts: circlePts(h, k, r), closed: true, mark: true, src: `${sqSrc('x', h)} + ${sqSrc('y', k)} = ${sn(r * r)}` }, { t: 'pt', p: [h, k], label: 'C' }, ...extra], `Circunferencia de centro (${h}, ${k}) y radio ${dec(r)}.`);
};
const areaPer = (r2: number) => {
  const r = root(r2);
  const rt = r.tex;
  const per = Number.isInteger(r.v) ? `${2 * r.v}\\pi` : `2${rt}\\pi`;
  return { area: `${r2}\\pi`, per, areaV: Math.PI * r2, perV: 2 * Math.PI * r.v, r };
};

export const circleEquation: Generator = {
  id: 'gc-eq', topic: 'circle', title: 'Ecuación de la circunferencia',
  description: 'Ecuación ordinaria y general de la circunferencia dados el centro y el radio, el centro y un punto, los extremos de un diámetro o el centro y una recta tangente; área y perímetro.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const h = r.int(-6, 6), k = r.int(-6, 6);
    if (d === 1) {
      const rad = r.int(1, 7);
      const eq = ordinary(h, k, rad * rad);
      return {
        ...base, prompt: `Halla la ecuación de la circunferencia con centro $${named('C', h, k)}$ y radio $r = ${rad}$. Escríbela en forma ordinaria o general.`,
        answer: eqAns(eq, 'Ecuación de la circunferencia', { traps: [{ value: ordinary(h, k, rad), message: 'En la forma ordinaria el lado derecho es $r^2$, no $r$.' }, { value: ordinary(-h, -k, rad * rad), message: 'Los signos del centro van cambiados dentro de los paréntesis: $(x - h)^2 + (y - k)^2 = r^2$.' }].filter(t => t.value !== eq) }),
        answerTex: `${eq} \\quad\\text{o}\\quad ${general(h, k, rad * rad)}`,
        hints: ['Forma ordinaria: $(x - h)^2 + (y - k)^2 = r^2$, con centro $(h, k)$.'],
        steps: [{ text: 'Forma ordinaria con $(h, k) = ' + pt(h, k) + '$ y $r = ' + rad + '$:', math: eq }, expandStep(h, k, rad * rad), { text: 'Gráfica:', plot: figure(h, k, rad) }],
      };
    }
    let kind = d === 2 ? r.pick(['point', 'diam'] as const) : 'tangent' as const;
    if (kind === 'point' || kind === 'diam') {
      let P: P2;
      do { P = [r.int(-8, 8), r.int(-8, 8)]; } while (P[0] === h && P[1] === k);
      if (kind === 'diam') {
        // Extremos A y B con centro entero: B = 2C − A.
        const A = P, B: P2 = [2 * h - A[0], 2 * k - A[1]];
        const r2 = (A[0] - h) ** 2 + (A[1] - k) ** 2;
        const eq = ordinary(h, k, r2), ap = areaPer(r2);
        return multiExercise(base, {
          prompt: 'Los puntos $A$ y $B$ son los extremos de un diámetro de una circunferencia. Halla su centro, su ecuación y su área.',
          given: [`$${named('A', ...A)}$, $${named('B', ...B)}$`],
          parts: [
            part('c', 'Centro', 'Centro $C$', vecAns([h, k], 'Centro $C$', { noun: 'punto' }), pt(h, k)),
            part('e', 'Ecuación', 'Ecuación (ordinaria o general)', eqAns(eq, 'Ecuación'), eq),
            part('a', 'Área', 'Área', realAns(ap.area, 'Área', [{ value: [`${4 * r2}\\pi`], message: 'Usaste el diámetro como radio: el radio es la mitad de $AB$.' }]), `${ap.area} \\approx ${dec(ap.areaV)}`),
          ],
          hints: ['El centro es el punto medio del diámetro.', 'El radio es la distancia del centro a cualquiera de los extremos.'],
          steps: [
            { text: 'El centro es el punto medio de $\\overline{AB}$:', math: `C = \\left(\\frac{${A[0]} + ${par(B[0])}}{2},\\ \\frac{${A[1]} + ${par(B[1])}}{2}\\right) = ${pt(h, k)}` },
            { text: 'El radio es la distancia de $C$ a $A$:', math: `r^{2} = ${par(A[0] - h)}^{2} + ${par(A[1] - k)}^{2} = ${r2}, \\qquad r = ${ap.r.tex}` },
            { text: 'Ecuación ordinaria:', math: eq }, expandStep(h, k, r2),
            { text: 'Área $\\pi r^2$:', math: `\\mathcal{A} = ${ap.area} \\approx ${dec(ap.areaV)}` },
            { text: 'Gráfica:', plot: figure(h, k, ap.r.v, [{ t: 'path', pts: [A, B], dash: true }, { t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }]) },
          ],
        });
      }
      const r2 = (P[0] - h) ** 2 + (P[1] - k) ** 2;
      const eq = ordinary(h, k, r2), ap = areaPer(r2);
      return multiExercise(base, {
        prompt: `Halla el radio, la ecuación, el área y el perímetro de la circunferencia con centro $C$ que pasa por el punto $P$.`,
        given: [`$${named('C', h, k)}$, $${named('P', ...P)}$`],
        parts: [
          part('r', 'Radio', 'Radio $r$', realAns(ap.r.tex, 'Radio $r$', [{ value: [String(r2)], message: 'Ese es $r^2$; el radio es su raíz.' }]), approxTex(ap.r)),
          part('e', 'Ecuación', 'Ecuación (ordinaria o general)', eqAns(eq, 'Ecuación'), eq),
          part('a', 'Área', 'Área', realAns(ap.area, 'Área'), `${ap.area} \\approx ${dec(ap.areaV)}`),
          part('p', 'Perímetro', 'Perímetro', realAns(ap.per, 'Perímetro'), `${ap.per} \\approx ${dec(ap.perV)}`),
        ],
        hints: ['El radio es la distancia del centro al punto.', 'Área $\\pi r^2$; perímetro (longitud) $2\\pi r$.'],
        steps: [
          { text: 'El radio es la distancia de $C$ a $P$:', math: `r = \\sqrt{\\left(${P[0]} - ${par(h)}\\right)^{2} + \\left(${P[1]} - ${par(k)}\\right)^{2}} = \\sqrt{${r2}}${ap.r.tex === `\\sqrt{${r2}}` ? '' : ` = ${ap.r.tex}`}${Number.isInteger(ap.r.v) ? '' : ` \\approx ${dec(ap.r.v)}`}` },
          { text: 'Ecuación ordinaria:', math: eq }, expandStep(h, k, r2),
          { text: 'Área y perímetro:', math: `\\mathcal{A} = \\pi r^{2} = ${ap.area} \\approx ${dec(ap.areaV)}, \\qquad P = 2\\pi r = ${ap.per} \\approx ${dec(ap.perV)}` },
          { text: 'Gráfica:', plot: figure(h, k, ap.r.v, [{ t: 'pt', p: P, label: 'P' }]) },
        ],
      });
    }
    // Difícil: centro y recta tangente; el radio es la distancia del centro a la recta.
    let L: number[], N = 0, S = 1;
    do { L = normInts([r.nz(-4, 4), r.nz(-4, 4), r.int(-12, 12)]); N = L[0] * h + L[1] * k + L[2]; S = L[0] ** 2 + L[1] ** 2; } while (N === 0);
    const r2 = q(N * N, S);
    const eq = ordinary(h, k, r2);
    const rr = root(r2);
    const t = -N / S, T = [h + t * L[0], k + t * L[1]];
    const e = lineEq(L[0], L[1], L[2]);
    void kind;
    return multiExercise(base, {
      prompt: `Halla el radio, la ecuación y el área de la circunferencia con centro $C$ que es tangente a la recta $\\ell:\\ ${e}$, y el punto de tangencia.`,
      given: [`$${named('C', h, k)}$`],
      parts: [
        part('r', 'Radio', 'Radio $r$', realAns(rr.tex, 'Radio $r$'), approxTex(rr)),
        part('e', 'Ecuación', 'Ecuación (ordinaria o general)', eqAns(eq, 'Ecuación'), eq),
        part('a', 'Área', 'Área', realAns(`${r2.tex()}\\pi`, 'Área'), `${r2.tex()}\\pi \\approx ${dec(Math.PI * r2.toNumber())}`),
        part('t', 'Punto de tangencia', 'Punto de tangencia', vecAns([q(h * S - N * L[0], S), q(k * S - N * L[1], S)], 'Punto de tangencia', { noun: 'punto' }), pt(q(h * S - N * L[0], S), q(k * S - N * L[1], S))),
      ],
      hints: ['El radio es la distancia del centro a la recta tangente: $r = \\frac{|Ah + Bk + C|}{\\sqrt{A^2 + B^2}}$.', 'El punto de tangencia está sobre la perpendicular a $\\ell$ que pasa por el centro.'],
      steps: [
        { text: 'El radio es la distancia del centro a la recta tangente:', math: `r = \\frac{\\left|${substTex([L[0], L[1]], [h, k], L[2])}\\right|}{\\sqrt{${L[0] ** 2} + ${L[1] ** 2}}} = \\frac{${Math.abs(N)}}{\\sqrt{${S}}} = ${approxTex(rr)}, \\qquad r^{2} = ${r2.tex()}` },
        { text: 'Ecuación ordinaria:', math: eq },
        { text: 'Área:', math: `\\mathcal{A} = \\pi r^{2} = ${r2.tex()}\\pi` },
        { text: `El punto de tangencia es el pie de la perpendicular desde $C$: $(h, k) + t(A, B)$ con $t = -\\frac{Ah + Bk + C}{A^2 + B^2} = ${q(-N, S).tex()}$:`, math: `T = ${pt(q(h * S - N * L[0], S), q(k * S - N * L[1], S))}` },
        { text: 'Gráfica:', plot: (() => { const f = figure(h, k, rr.v, [], [T]); return { ...f, items: [...f.items, ...lineItem(L[0], L[1], L[2], f.box, { label: 'ℓ' }), { t: 'path', pts: [[h, k], T], dash: true }, { t: 'pt', p: T, label: 'T' }] }; })() },
      ],
    });
  },
};

/** Completar cuadrados de x² + Dx (D par o no): pasos en LaTeX. */
export const completeSq = (v: string, D: Q) => (D.isZero() ? `${v}^{2}` : `${v}^{2} ${D.sign() < 0 ? '-' : '+'} ${D.abs().isOne() ? '' : D.abs().tex()}${v}`);

export const circleGeneral: Generator = {
  id: 'gc-gen', topic: 'circle', title: 'Centro y radio desde la ecuación general',
  description: 'Centro, radio, área y perímetro de una circunferencia dada en forma general (completando cuadrados), y qué representa la ecuación cuando no es una circunferencia real.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const A = d === 1 ? 1 : r.pick([1, 2, 3, 4]);
    // Centro (entero, o con mitades en los niveles altos) y r² entero.
    const half = d === 3 && r.bool(0.5);
    const h = half ? q(2 * r.int(-4, 3) + 1, 2) : q(r.int(-7, 7)), k = half ? q(2 * r.int(-4, 3) + 1, 2) : q(r.int(-7, 7));
    const r2 = d === 1 ? q(r.pick([1, 4, 9, 16, 25, 36, 49])) : q(r.int(1, 40));
    const D = h.mul(q(-2)), E = k.mul(q(-2)), F = h.mul(h).add(k.mul(k)).sub(r2);
    const cs = [q(A), q(A), D.mul(q(A)), E.mul(q(A)), F.mul(q(A))];
    const den = cs.reduce((m, c) => m * Number(c.d) / gcdN(m, Number(c.d)), 1);
    const ints = cs.map(c => c.mul(q(den)));
    const eqTex = `${comb([[ints[0], 'x^{2}'], [ints[1], 'y^{2}'], [ints[2], 'x'], [ints[3], 'y'], [ints[4], '']])} = 0`;
    const a0 = ints[0];
    const rr = root(r2);
    const steps: Step[] = [];
    if (!a0.isOne()) steps.push({ text: `Dividimos entre $${a0.tex()}$ para que $x^2$ y $y^2$ tengan coeficiente 1:`, math: `${comb([[1, 'x^{2}'], [1, 'y^{2}'], [D, 'x'], [E, 'y'], [F, '']])} = 0` });
    steps.push(
      { text: 'Agrupamos y completamos cuadrados: sumamos $\\left(\\frac{D}{2}\\right)^2$ y $\\left(\\frac{E}{2}\\right)^2$ en los dos lados:', math: `\\left(${completeSq('x', D)} + ${h.mul(h).tex()}\\right) + \\left(${completeSq('y', E)} + ${k.mul(k).tex()}\\right) = ${F.neg().tex()} + ${h.mul(h).tex()} + ${k.mul(k).tex()}` },
      { text: 'Forma ordinaria:', math: ordinary(h, k, r2) },
      { text: 'Centro y radio:', math: `C = ${pt(h, k)}, \\qquad r = \\sqrt{${r2.tex()}}${rr.tex === `\\sqrt{${r2.tex()}}` ? '' : ` = ${rr.tex}`}` },
    );
    const plot = figure(h.toNumber(), k.toNumber(), rr.v);
    const parts = [
      part('c', 'Centro', 'Centro $C$', vecAns([h, k], 'Centro $C$', { noun: 'punto', traps: [{ value: [D.tex(), E.tex()], message: 'El centro es $\\left(-\\frac{D}{2},\\ -\\frac{E}{2}\\right)$: falta dividir entre 2 y cambiar el signo.' }, { value: [h.neg().tex(), k.neg().tex()], message: 'El centro tiene el signo contrario: $(x - h)^2$ corresponde a $h$, no a $-h$.' }] }), pt(h, k)),
      part('r', 'Radio', 'Radio $r$', realAns(rr.tex, 'Radio $r$', r2.isOne() ? [] : [{ value: [r2.tex()], message: 'Ese es $r^2$; el radio es su raíz cuadrada.' }]), approxTex(rr)),
    ];
    if (d === 1) return multiExercise(base, { prompt: 'Halla el centro y el radio de la circunferencia.', display: eqTex, parts, hints: ['Completa cuadrados en $x$ y en $y$ para llegar a $(x - h)^2 + (y - k)^2 = r^2$.'], steps: [...steps, { text: 'Gráfica:', plot }] });
    const ap = { area: `${r2.tex()}\\pi`, per: rr.tex === '1' ? '2\\pi' : `2${rr.tex.startsWith('\\frac') ? `\\cdot ${rr.tex}` : rr.tex}\\pi` };
    steps.push({ text: 'Área y perímetro:', math: `\\mathcal{A} = \\pi r^{2} = ${ap.area} \\approx ${dec(Math.PI * r2.toNumber())}, \\qquad P = 2\\pi r \\approx ${dec(2 * Math.PI * rr.v)}` });
    return multiExercise(base, {
      prompt: 'Halla el centro, el radio, el área y el perímetro de la circunferencia.', display: eqTex,
      parts: [...parts, part('a', 'Área', 'Área', realAns(ap.area, 'Área'), `${ap.area} \\approx ${dec(Math.PI * r2.toNumber())}`), part('p', 'Perímetro', 'Perímetro', realAns(String(2 * Math.PI * rr.v), 'Perímetro'), `${dec(2 * Math.PI * rr.v)}`)],
      hints: ['Si $x^2$ y $y^2$ tienen un coeficiente distinto de 1, divide primero toda la ecuación entre él.', 'Completa cuadrados en $x$ y en $y$.'],
      steps: [...steps, { text: 'Gráfica:', plot }],
    });
  },
};
const gcdN = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcdN(b, a % b));

/** Puntos enteros (a, b) con a² + b² = n. */
const lattice = (n: number): P2[] => { const out: P2[] = []; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) if (a * a + b * b === n) out.push([a, b]); return out; };
const RICH = [5, 10, 13, 17, 25, 26, 29, 34, 50, 65];

export const circleThree: Generator = {
  id: 'gc-three', topic: 'circle', title: 'Circunferencia por tres puntos e intersección con una recta',
  description: 'Ecuación de la circunferencia que pasa por tres puntos (sistema de ecuaciones con la forma general) y puntos de intersección de una circunferencia con una recta.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const h = r.int(-5, 5), k = r.int(-5, 5);
    const n = d === 1 ? r.pick([5, 10, 25]) : r.pick(RICH);
    const L = lattice(n);
    if (d < 3) {
      let ps: P2[];
      do { ps = r.sample(L, 3); } while (ps.some((p, i) => ps.some((p2, j) => i < j && p[0] === -p2[0] && p[1] === -p2[1]) && r.bool(0.7)));
      const P = ps.map(([a, b]) => [a + h, b + k] as P2);
      const D = -2 * h, E = -2 * k, F = h * h + k * k - n;
      const gen = general(h, k, n), ord = ordinary(h, k, n);
      const sys = P.map(([x, y]) => `${x * x + y * y} + ${par(x)}D + ${par(y)}E + F = 0`).join(' \\\\ ');
      const steps: Step[] = [
        { text: 'Sustituimos cada punto en la forma general $x^2 + y^2 + Dx + Ey + F = 0$:', math: `\\begin{aligned} ${sys.replace(/ = 0/g, ' &= 0')} \\end{aligned}` },
        { text: 'Restando la primera ecuación de las otras dos se elimina $F$; resolvemos el sistema:', math: `D = ${D}, \\quad E = ${E}, \\quad F = ${F}` },
        { text: 'Ecuación general y, completando cuadrados, ordinaria:', math: `${gen} \\quad\\Longleftrightarrow\\quad ${ord}` },
        { text: 'Gráfica:', plot: figure(h, k, Math.sqrt(n), P.map((p, i) => ({ t: 'pt' as const, p, label: 'PQR'[i] }))) },
      ];
      const given = [`$${named('P', ...P[0])}$, $${named('Q', ...P[1])}$, $${named('R', ...P[2])}$`];
      if (d === 1) return { ...base, prompt: 'Halla la ecuación de la circunferencia que pasa por los puntos $P$, $Q$ y $R$.', given, answer: eqAns(gen, 'Ecuación de la circunferencia'), answerTex: `${gen} \\quad\\text{o}\\quad ${ord}`, hints: ['Sustituye los tres puntos en $x^2 + y^2 + Dx + Ey + F = 0$ y resuelve el sistema para $D$, $E$ y $F$.', 'Otra forma: el centro es la intersección de las mediatrices de $\\overline{PQ}$ y $\\overline{QR}$.'], steps };
      const rr = root(n);
      return multiExercise(base, {
        prompt: 'Halla la ecuación de la circunferencia que pasa por los puntos $P$, $Q$ y $R$, su centro y su radio.', given,
        parts: [part('e', 'Ecuación', 'Ecuación', eqAns(gen, 'Ecuación'), gen), part('c', 'Centro', 'Centro', vecAns([h, k], 'Centro', { noun: 'punto' }), pt(h, k)), part('r', 'Radio', 'Radio', realAns(rr.tex, 'Radio'), approxTex(rr))],
        hints: ['Sustituye los tres puntos en $x^2 + y^2 + Dx + Ey + F = 0$.', 'Centro $\\left(-\\frac{D}{2},\\ -\\frac{E}{2}\\right)$; radio $\\sqrt{\\frac{D^2 + E^2}{4} - F}$.'],
        steps,
      });
    }
    // Difícil: intersección con una recta que corta en dos puntos enteros.
    let A: P2, B: P2;
    do { [A, B] = r.sample(L, 2); } while (A[0] === B[0] && A[1] === B[1]);
    const P1: P2 = [A[0] + h, A[1] + k], P2p: P2 = [B[0] + h, B[1] + k];
    const Lc = normInts([P2p[1] - P1[1], -(P2p[0] - P1[0]), (P2p[0] - P1[0]) * P1[1] - (P2p[1] - P1[1]) * P1[0]]);
    const [first, second] = [P1, P2p].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    const gen = general(h, k, n);
    const e = lineEq(Lc[0], Lc[1], Lc[2]);
    const solveVar = Lc[1] !== 0 ? 'y' : 'x';
    const f = figure(h, k, Math.sqrt(n), [], [P1, P2p]);
    const traps: Trap<string[]>[] = [];
    return multiExercise(base, {
      prompt: `Halla los puntos de intersección de la circunferencia $${gen}$ con la recta $\\ell:\\ ${e}$.`,
      parts: [
        part('p', 'Primer punto', 'Punto con menor abscisa (o menor ordenada si coinciden)', vecAns(first, 'Primer punto', { noun: 'punto', traps }), pt(...first)),
        part('q', 'Segundo punto', 'Punto con mayor abscisa', vecAns(second, 'Segundo punto', { noun: 'punto' }), pt(...second)),
      ],
      hints: [`Despeja $${solveVar}$ de la recta y sustitúyela en la ecuación de la circunferencia.`, 'Resuelve la ecuación de segundo grado que resulta; cada raíz da un punto.'],
      steps: [
        { text: `Despejamos $${solveVar}$ de la recta y sustituimos en la circunferencia; queda una ecuación de segundo grado en ${solveVar === 'y' ? '$x$' : '$y$'}:`, math: solveVar === 'y' ? `y = ${comb([[q(-Lc[0], Lc[1]), 'x'], [q(-Lc[2], Lc[1]), '']])}` : `x = ${comb([[q(-Lc[1], Lc[0]), 'y'], [q(-Lc[2], Lc[0]), '']])}` },
        { text: solveVar === 'y' ? `Sus raíces son $x = ${first[0]}$ y $x = ${second[0]}$; sustituyendo en la recta:` : `Sus raíces son $y = ${first[1]}$ y $y = ${second[1]}$; sustituyendo en la recta:`, math: `${pt(...first)} \\quad\\text{y}\\quad ${pt(...second)}` },
        { text: 'Comprobación en la circunferencia:', math: (() => { const s = substTex([-2 * h, -2 * k], first, h * h + k * k - n); const sq2 = (v: number) => (v < 0 ? `\\left(${v}\\right)^{2}` : `${v}^{2}`); return `${sq2(first[0])} + ${sq2(first[1])} ${s.startsWith('-') ? s.replace(/^-/, '- ') : `+ ${s}`} = 0`; })() },
        { text: 'Gráfica:', plot: { ...f, items: [...f.items, ...lineItem(Lc[0], Lc[1], Lc[2], f.box, { label: 'ℓ' }), { t: 'pt', p: first, label: 'P₁', mark: true }, { t: 'pt', p: second, label: 'P₂', mark: true }] } },
      ],
    });
  },
};

// ——— Graficar la circunferencia (respuesta graficada) ———

/** Desplazamientos enteros (a, b) con a² + b² = r²: puntos de la cuadrícula sobre la circunferencia. */
const LATTICE: P2[] = [[2, 0], [3, 0], [4, 0], [5, 0], [1, 1], [2, 2], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3], [1, 4], [4, 1], [2, 4], [4, 2]];
const circleSrc = (h: number, k: number, r2: number) => `${sqSrc('x', h)} + ${sqSrc('y', k)} = ${r2}`;

export const graphCircle: Generator = {
  id: 'gg-circle', topic: 'circle', title: 'Grafica la circunferencia',
  description: 'Graficar una circunferencia colocando su centro y uno de sus puntos: a partir de la ecuación ordinaria o de la general (completando cuadrados), de los extremos de un diámetro, del centro y una recta tangente, o de tres de sus puntos.',
  generate(r, t, seed) { return buildGraphCircle(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildGraphCircle(r, 1, seed); },
};

function buildGraphCircle(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gg-circle', seed, difficulty: d };
  const box = [-9, 9, -9, 9];
  const h = r.int(-3, 3), k = r.int(-3, 3);
  const o0 = d === 1 ? r.pick(LATTICE.slice(0, 3)) : r.pick(d === 4 ? LATTICE.filter(([a, b]) => a && b && a !== b) : LATTICE);
  const off: P2 = [o0[0] * r.pick([1, -1]), o0[1] * r.pick([1, -1])];
  const r2 = off[0] ** 2 + off[1] ** 2, rad = root(r2);
  const target: GraphTarget = { t: 'circle', names: ['O', 'P'], c: [h, k], r2, what: 'la circunferencia' };
  const answer = (given?: string[]): GraphAnswerSpec => ({ kind: 'graph', box, snap: 1, targets: [target], ...(given ? { given } : {}), label: 'Tu circunferencia' });
  const ord = ordinary(h, k, r2), gen = general(h, k, r2);
  const P: P2 = [h + off[0], k + off[1]];
  const fig = (extra: PlotItem[] = []) => plot2(box, [{ t: 'path', pts: circlePts(h, k, rad.v), closed: true, mark: true, src: circleSrc(h, k, r2) }, { t: 'pt', p: [h, k], label: 'O' }, ...extra], `Circunferencia de centro (${h}, ${k}) y radio ${dec(rad.v)}.`);
  const radStep: Step = { text: `Radio $r = ${approxTex(rad)}$. Un punto de la cuadrícula sobre ella: desde el centro se avanza $${off[0]}$ en $x$ y $${off[1]}$ en $y$, porque $${par(off[0])}^2 + ${par(off[1])}^2 = ${r2} = r^2$:`, math: named('P', ...P) };
  const place = 'coloca $O$ en su centro y $P$ en uno de sus puntos';
  if (d === 1 || d === 2) {
    const steps: Step[] = d === 1
      ? [{ text: 'En la forma ordinaria $(x - h)^2 + (y - k)^2 = r^2$ se leen el centro y el radio (los signos del centro van cambiados):', math: `O = ${pt(h, k)},\\qquad r^2 = ${r2}` }]
      : [{ text: 'Completamos cuadrados en $x$ y en $y$ (sumamos a los dos lados el cuadrado de la mitad de cada coeficiente lineal):', math: `${comb([[1, 'x^{2}'], [-2 * h, 'x']])} + ${comb([[1, 'y^{2}'], [-2 * k, 'y']])} = ${-(h * h + k * k - r2)} \\;\\Rightarrow\\; ${ord}` },
        { text: 'Centro y radio al cuadrado:', math: `O = ${pt(h, k)},\\qquad r^2 = ${r2}` }];
    return {
      ...base, prompt: `Grafica la circunferencia $${d === 1 ? ord : gen}$: ${place}.`,
      answer: answer(), answerTex: `O = ${pt(h, k)},\\quad r = ${approxTex(rad)}\\qquad ${ord}`,
      hints: d === 1 ? ['La forma ordinaria es $(x - h)^2 + (y - k)^2 = r^2$: el centro es $(h, k)$ y el lado derecho es $r^2$, no $r$.'] : ['Agrupa $x^2 + Dx$ y $y^2 + Ey$ y completa cada cuadrado: $x^2 + Dx = \\left(x + \\frac{D}{2}\\right)^2 - \\frac{D^2}{4}$.', 'El centro es $\\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$.'],
      steps: [...steps, radStep, { text: 'Gráfica:', plot: fig([{ t: 'pt', p: P, label: 'P' }]) }],
    };
  }
  if (d === 3) {
    if (r.bool()) {
      // Extremos de un diámetro: el centro es el punto medio y cada extremo está en la circunferencia.
      const A = P, B: P2 = [2 * h - P[0], 2 * k - P[1]];
      return {
        ...base, prompt: `Los puntos $A$ y $B$ son los extremos de un diámetro. Grafica la circunferencia: ${place}.`,
        given: [`$${named('A', ...A)}$ y $${named('B', ...B)}$`],
        answer: answer([`A = (${A[0]}, ${A[1]})`, `B = (${B[0]}, ${B[1]})`, 'Segment(A, B)']), answerTex: `O = ${pt(h, k)},\\quad r = ${approxTex(rad)}\\qquad ${ord}`,
        hints: ['El centro es el punto medio del diámetro.', 'Los extremos del diámetro están sobre la circunferencia: $P$ puede ir en $A$ o en $B$.'],
        steps: [
          { text: 'Centro: punto medio de $\\overline{AB}$:', math: `O = \\left(\\frac{${A[0]} + ${par(B[0])}}{2},\\ \\frac{${A[1]} + ${par(B[1])}}{2}\\right) = ${pt(h, k)}` },
          { text: 'Radio: distancia del centro a un extremo, y $P$ puede ser ese extremo:', math: `r = \\sqrt{${par(off[0])}^2 + ${par(off[1])}^2} = ${approxTex(rad)},\\qquad P = A = ${pt(...A)}` },
          { text: 'Gráfica:', plot: fig([{ t: 'path', pts: [A, B] }, { t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }]) },
        ],
      };
    }
    // Centro K y recta tangente: el radio es la distancia del centro a la recta; el punto de tangencia está en la cuadrícula.
    const [A, B, C] = normInts([off[0], off[1], -(off[0] * P[0] + off[1] * P[1])]);
    const num = A * h + B * k + C;
    return {
      ...base, prompt: `Grafica la circunferencia con centro en $K$ que es tangente a la recta $\\ell$: ${place}.`,
      given: [`$${named('K', h, k)}$`, `$\\ell: ${lineEq(A, B, C)}$`],
      answer: answer([`K = (${h}, ${k})`, `l: ${linSrc([[A, 'x'], [B, 'y']], -C)}`]), answerTex: `O = ${pt(h, k)},\\quad r = ${approxTex(rad)}\\qquad ${ord}`,
      hints: ['El radio de una circunferencia tangente a una recta es la distancia del centro a esa recta: $d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$.', 'El punto de tangencia es el pie de la perpendicular desde el centro.'],
      steps: [
        { text: 'Radio = distancia de $K$ a $\\ell$:', math: `r = \\frac{\\left|${substTex([A, B], [h, k], C)}\\right|}{\\sqrt{${A * A + B * B}}} = \\frac{${Math.abs(num)}}{\\sqrt{${A * A + B * B}}} = ${approxTex(rad)}` },
        { text: `El punto de tangencia $T$ está sobre la perpendicular a $\\ell$ por $K$, a distancia $r$; $P$ puede ir ahí:`, math: `T = ${pt(...P)}` },
        { text: 'Gráfica:', plot: fig([...lineItem(A, B, C, box, { dash: true, label: 'ℓ' }), { t: 'pt', p: P, label: 'T' }]) },
      ],
    };
  }
  // Difícil: por tres puntos (de la cuadrícula) — el centro es el cruce de dos mediatrices.
  const all: P2[] = [];
  for (const [a, b] of [[off[0], off[1]], [off[1], off[0]]]) for (const sa of [1, -1]) for (const sb of [1, -1]) all.push([h + sa * a, k + sb * b]);
  const uniq = all.filter((p, i) => all.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i);
  const [A, B, Cp] = r.sample(uniq, 3);
  const mid = (U: P2, V: P2) => pt(q(U[0] + V[0], 2), q(U[1] + V[1], 2));
  return {
    ...base, prompt: `Grafica la circunferencia que pasa por los puntos $A$, $B$ y $C$: ${place}.`,
    given: [`$${named('A', ...A)}$, $${named('B', ...B)}$ y $${named('C', ...Cp)}$`],
    answer: answer([`A = (${A[0]}, ${A[1]})`, `B = (${B[0]}, ${B[1]})`, `C = (${Cp[0]}, ${Cp[1]})`]), answerTex: `O = ${pt(h, k)},\\quad r = ${approxTex(rad)}\\qquad ${ord}`,
    hints: ['El centro equidista de los tres puntos: está en la mediatriz de $\\overline{AB}$ y en la de $\\overline{BC}$.', `Otra forma: sustituye los tres puntos en $x^2 + y^2 + Dx + Ey + F = 0$ y resuelve el sistema.`],
    steps: [
      { text: 'Las mediatrices de $\\overline{AB}$ y de $\\overline{BC}$ pasan por los puntos medios y son perpendiculares a los segmentos:', math: `M_{AB} = ${mid(A, B)},\\qquad M_{BC} = ${mid(B, Cp)}` },
      { text: 'Su intersección es el centro (equidista de $A$, $B$ y $C$); el radio es la distancia a cualquiera de ellos:', math: `O = ${pt(h, k)},\\qquad r = \\sqrt{${par(A[0] - h)}^2 + ${par(A[1] - k)}^2} = ${approxTex(rad)}` },
      { text: 'Ecuación (para comprobar) y gráfica; $P$ puede ir en $A$, $B$ o $C$:', math: `${ord} \\quad\\Longleftrightarrow\\quad ${gen}` },
      { text: 'Gráfica:', plot: fig([{ t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }, { t: 'pt', p: Cp, label: 'C' }]) },
    ],
  };
}

export const circleGenerators: Generator[] = [circleEquation, circleGeneral, circleThree, graphCircle];
void Q;
