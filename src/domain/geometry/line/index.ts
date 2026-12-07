// La recta (Unidad 1 de la guía oficial; primer parcial): distancia, punto medio, división de un segmento,
// pendiente y ángulo de inclinación; ecuación de la recta en sus formas; triángulo con vértices dados (lados,
// perímetro, área y ángulos interiores, como en el examen); distancia de un punto a una recta, ángulo entre
// rectas e intersección.
import type { Generator, Step, Trap, PlotItem } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import {
  type Base, multiExercise, q, par, pt, named, comb, lineEq, normInts, root, dec, approxTex, deg, eqAns, vecAns, realAns, angleAns, part,
  fit2, lineItem, plot2, dot, gcd, substTex,
  mul,
} from '../shared';

type P2 = [number, number];
const pick2 = (r: Rng, lo: number, hi: number): P2 => [r.int(lo, hi), r.int(lo, hi)];
const range = (d: number) => (d === 1 ? 6 : d === 2 ? 8 : 9);

/** Pendiente como racional (null si la recta es vertical). */
const slope = (A: P2, B: P2): Q | null => (A[0] === B[0] ? null : q(B[1] - A[1], B[0] - A[0]));
/** Ángulo de inclinación en grados, en [0°, 180°). */
const incl = (m: Q | null) => (m === null ? 90 : (() => { const a = deg(Math.atan(m.toNumber())); return a < 0 ? a + 180 : a; })());
/** Recta por dos puntos: coeficientes enteros [A, B, C] de Ax + By + C = 0. */
const through = (P: P2, R: P2): number[] => normInts([R[1] - P[1], -(R[0] - P[0]), (R[0] - P[0]) * P[1] - (R[1] - P[1]) * P[0]]);
const distTex = (A: P2, B: P2) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], n = dx * dx + dy * dy, r = root(n);
  return { n, r, tex: `\\sqrt{\\left(${B[0]} - ${par(A[0])}\\right)^{2} + \\left(${B[1]} - ${par(A[1])}\\right)^{2}} = \\sqrt{${par(dx)}^{2} + ${par(dy)}^{2}} = \\sqrt{${n}}${r.tex === `\\sqrt{${n}}` ? '' : ` = ${r.tex}`}${Number.isInteger(r.v) ? '' : ` \\approx ${dec(r.v)}`}` };
};
const slopeTex = (A: P2, B: P2) => {
  const m = slope(A, B);
  return m === null
    ? `m = \\frac{${B[1]} - ${par(A[1])}}{${B[0]} - ${par(A[0])}} = \\frac{${B[1] - A[1]}}{0}\\ \\text{(no está definida: recta vertical)}`
    : `m = \\frac{${B[1]} - ${par(A[1])}}{${B[0]} - ${par(A[0])}} = \\frac{${B[1] - A[1]}}{${B[0] - A[0]}} = ${m.tex()}`;
};
const inclTex = (m: Q | null) => {
  if (m === null) return '\\theta = 90^{\\circ}';
  if (m.isZero()) return '\\theta = \\tan^{-1}(0) = 0^{\\circ}';
  const a = deg(Math.atan(m.toNumber()));
  return a >= 0 ? `\\theta = \\tan^{-1}\\left(${m.tex()}\\right) \\approx ${dec(a)}^{\\circ}` : `\\theta = 180^{\\circ} + \\tan^{-1}\\left(${m.tex()}\\right) \\approx 180^{\\circ} - ${dec(-a)}^{\\circ} = ${dec(a + 180)}^{\\circ}`;
};
const pts = (...ps: [string, P2][]): PlotItem[] => ps.map(([label, p]) => ({ t: 'pt', p, label }));

// ——— Distancia, punto medio, pendiente ———

export const lineBasics: Generator = {
  id: 'gr-basic', topic: 'line', title: 'Distancia, punto medio y pendiente',
  description: 'Distancia entre dos puntos, punto medio, punto que divide un segmento en una razón dada, pendiente y ángulo de inclinación.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const R = range(d);
    let A: P2, B: P2;
    do { A = pick2(r, -R, R); B = pick2(r, -R, R); } while ((A[0] === B[0] && A[1] === B[1]) || (d > 1 && A[0] === B[0]));
    const D = distTex(A, B), m = slope(A, B);
    const given = [`$${named('A', ...A)}$ y $${named('B', ...B)}$`];
    const box = fit2([A, B]);
    const fig = (extra: PlotItem[] = []) => plot2(box, [{ t: 'path', pts: [A, B], mark: true }, ...extra, ...pts(['A', A], ['B', B])], `Segmento de A${pt(...A).replace(/\\left|\\right|\\ /g, '')} a B${pt(...B).replace(/\\left|\\right|\\ /g, '')}.`);
    const distStep: Step = { text: 'Fórmula de la distancia entre dos puntos, $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$:', math: `d(A, B) = ${D.tex}` };
    if (d === 1) {
      const kind = r.pick(['dist', 'mid', 'slope'] as const);
      if (kind === 'dist') return {
        ...base, prompt: 'Calcula la distancia entre los puntos $A$ y $B$ (valor exacto o con dos decimales).', given,
        answer: realAns(D.r.tex, 'Distancia $d(A, B)$'), answerTex: `d(A, B) = ${approxTex(D.r)}`,
        hints: ['$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$: resta las coordenadas, eleva al cuadrado y suma.'],
        steps: [distStep, { text: 'Gráfica del segmento:', plot: fig() }],
      };
      if (kind === 'mid') {
        const M = [q(A[0] + B[0], 2), q(A[1] + B[1], 2)];
        return {
          ...base, prompt: 'Halla el punto medio $M$ del segmento $\\overline{AB}$.', given,
          answer: vecAns(M, 'Punto medio $M$', { noun: 'punto' }), answerTex: `M = ${pt(...M)}`,
          hints: ['El punto medio promedia las coordenadas: $M = \\left(\\frac{x_1 + x_2}{2},\\ \\frac{y_1 + y_2}{2}\\right)$.'],
          steps: [
            { text: 'Promediamos las coordenadas de los extremos:', math: `M = \\left(\\frac{${A[0]} + ${par(B[0])}}{2},\\ \\frac{${A[1]} + ${par(B[1])}}{2}\\right) = ${pt(...M)}` },
            { text: 'Gráfica:', plot: fig([{ t: 'pt', p: M.map(x => x.toNumber()), label: 'M', mark: true }]) },
          ],
        };
      }
      if (m === null) return lineBasics.generate(r, d, seed);
      return {
        ...base, prompt: 'Calcula la pendiente de la recta que pasa por $A$ y $B$.', given,
        answer: realAns(m.tex(), 'Pendiente $m$'), answerTex: `m = ${m.tex()}`,
        hints: ['$m = \\frac{y_2 - y_1}{x_2 - x_1}$: cambio en $y$ entre cambio en $x$, en el mismo orden.'],
        steps: [{ text: 'Pendiente, $m = \\frac{y_2 - y_1}{x_2 - x_1}$:', math: slopeTex(A, B) }, { text: 'Gráfica:', plot: fig() }],
      };
    }
    const th = incl(m);
    if (d === 2) return multiExercise(base, {
      prompt: 'Para el segmento $\\overline{AB}$, calcula su longitud, la pendiente de la recta que pasa por $A$ y $B$ y su ángulo de inclinación (en grados).', given,
      parts: [
        part('d', 'Longitud', 'Longitud $d(A, B)$', realAns(D.r.tex, 'Longitud $d(A, B)$'), approxTex(D.r)),
        part('m', 'Pendiente', 'Pendiente $m$', realAns(m!.tex(), 'Pendiente $m$'), m!.tex()),
        part('t', 'Ángulo de inclinación', 'Ángulo $\\theta$ (grados)', angleAns(th, 'Ángulo $\\theta$ (grados)'), `${dec(th)}^{\\circ}`),
      ],
      hints: ['$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$ y $m = \\frac{y_2 - y_1}{x_2 - x_1}$.', 'El ángulo de inclinación cumple $\\tan\\theta = m$, con $0^{\\circ} \\le \\theta < 180^{\\circ}$: si $m < 0$, suma $180^{\\circ}$ a $\\tan^{-1} m$.'],
      steps: [distStep, { text: 'Pendiente:', math: slopeTex(A, B) }, { text: 'Ángulo de inclinación, $\\tan \\theta = m$ con $0^{\\circ} \\le \\theta < 180^{\\circ}$:', math: inclTex(m) }, { text: 'Gráfica:', plot: fig() }],
    });
    // Difícil: punto que divide el segmento en la razón dada, y longitud y ángulo del segmento.
    const [mm, nn] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]] as const);
    const P = [q(nn * A[0] + mm * B[0], mm + nn), q(nn * A[1] + mm * B[1], mm + nn)];
    return multiExercise(base, {
      prompt: `Halla el punto $P$ del segmento $\\overline{AB}$ tal que $\\frac{AP}{PB} = \\frac{${mm}}{${nn}}$, la longitud del segmento y el ángulo de inclinación de la recta $AB$ (en grados).`, given,
      parts: [
        part('p', 'Punto $P$', 'Punto $P$', vecAns(P, 'Punto $P$', { noun: 'punto', traps: [{ value: [q(mm * A[0] + nn * B[0], mm + nn).tex(), q(mm * A[1] + nn * B[1], mm + nn).tex()], message: `Ese punto divide el segmento en la razón $${nn} : ${mm}$: los pesos van cruzados, $P = \\frac{${nn}A + ${mm}B}{${mm + nn}}$.` }] }), pt(...P)),
        part('d', 'Longitud', 'Longitud $d(A, B)$', realAns(D.r.tex, 'Longitud $d(A, B)$'), approxTex(D.r)),
        part('t', 'Ángulo de inclinación', 'Ángulo $\\theta$ (grados)', angleAns(th, 'Ángulo $\\theta$ (grados)'), `${dec(th)}^{\\circ}`),
      ],
      hints: [`Con $r = \\frac{AP}{PB} = \\frac{${mm}}{${nn}}$: $x = \\frac{x_1 + r x_2}{1 + r}$, $y = \\frac{y_1 + r y_2}{1 + r}$.`, 'El ángulo de inclinación cumple $\\tan\\theta = m$ y está entre $0^{\\circ}$ y $180^{\\circ}$.'],
      steps: [
        { text: `Razón $r = \\frac{${mm}}{${nn}}$; $x = \\frac{x_1 + r x_2}{1 + r}$ (igual para $y$). Multiplicando arriba y abajo por $${nn}$:`, math: `P = \\left(\\frac{${mul(nn, A[0])} + ${mul(mm, B[0])}}{${mm + nn}},\\ \\frac{${mul(nn, A[1])} + ${mul(mm, B[1])}}{${mm + nn}}\\right) = ${pt(...P)}` },
        distStep,
        { text: 'Pendiente y ángulo de inclinación:', math: `${slopeTex(A, B)} \\qquad ${inclTex(m)}` },
        { text: 'Gráfica:', plot: fig([{ t: 'pt', p: P.map(x => x.toNumber()), label: 'P', mark: true }]) },
      ],
    });
  },
};

// ——— Ecuación de la recta ———

/** Pasos de la recta por dos puntos (pendiente, punto-pendiente y forma general). */
function twoPointSteps(A: P2, B: P2, L: number[]): Step[] {
  const m = slope(A, B);
  if (m === null) return [{ text: `Las dos abscisas valen $${A[0]}$: la recta es vertical, $x = ${A[0]}$.`, math: lineEq(...(L as [number, number, number])) }];
  return [
    { text: 'Pendiente:', math: slopeTex(A, B) },
    { text: 'Forma punto-pendiente $y - y_1 = m(x - x_1)$ con el punto $A$:', math: `y - ${par(A[1])} = ${m.tex()}\\left(x - ${par(A[0])}\\right)` },
    { text: `Pasamos todo a un lado${m.isInt() ? '' : ` (multiplicando por $${m.d}$)`} para la forma general $Ax + By + C = 0$:`, math: lineEq(...(L as [number, number, number])) },
  ];
}

export const lineEquation: Generator = {
  id: 'gr-eq', topic: 'line', title: 'Ecuación de la recta',
  description: 'Ecuación general de la recta por dos puntos, por un punto con pendiente dada, paralela o perpendicular a otra recta, mediatriz de un segmento y altura de un triángulo.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const R = range(d);
    const kind = d === 1 ? r.pick(['two', 'slope'] as const) : d === 2 ? r.pick(['par', 'perp', 'icpt'] as const) : r.pick(['bisector', 'height'] as const);
    const done = (prompt: string, given: string[], L: number[], steps: Step[], hints: string[], traps: Trap<string>[], extraPts: [string, P2][], label = 'Ecuación general') => {
      const [a, b, c] = L;
      const eq = lineEq(a, b, c);
      const box = fit2(extraPts.map(p => p[1]));
      steps.push({ text: 'Gráfica:', plot: plot2(box, [...lineItem(a, b, c, box, { mark: true, label: 'recta' }), ...pts(...extraPts)]) });
      return { ...base, prompt, given, answer: eqAns(eq, label, { form: 'general', traps }), answerTex: eq, hints, steps };
    };
    if (kind === 'two') {
      let A: P2, B: P2;
      do { A = pick2(r, -R, R); B = pick2(r, -R, R); } while (A[0] === B[0] && (A[1] === B[1] || r.bool(0.8)));
      const L = through(A, B);
      const m = slope(A, B);
      const traps: Trap<string>[] = m && !m.isZero() ? [{ value: `y - ${par(A[1])} = ${m.neg().tex()}\\left(x - ${par(A[0])}\\right)`, message: 'La pendiente tiene el signo cambiado: $m = \\frac{y_2 - y_1}{x_2 - x_1}$, con las restas en el mismo orden.' }, { value: `y - ${par(A[1])} = ${m.inv().tex()}\\left(x - ${par(A[0])}\\right)`, message: 'Invertiste la pendiente: es $\\frac{\\Delta y}{\\Delta x}$, no $\\frac{\\Delta x}{\\Delta y}$.' }].filter(() => !m.abs().isOne()) : [];
      return done('Halla la ecuación general de la recta que pasa por los puntos $A$ y $B$.', [`$${named('A', ...A)}$, $${named('B', ...B)}$`], L, twoPointSteps(A, B, L),
        ['Calcula la pendiente $m = \\frac{y_2 - y_1}{x_2 - x_1}$ y usa $y - y_1 = m(x - x_1)$.', 'Pasa todo a un lado: $Ax + By + C = 0$ con enteros.'], traps, [['A', A], ['B', B]]);
    }
    if (kind === 'slope') {
      const P = pick2(r, -R, R);
      const m = r.bool(0.6) ? q(r.nz(-4, 4)) : q(r.nz(-5, 5), r.pick([2, 3, 4]));
      const L = normInts([Number(m.n), -Number(m.d), Number(m.d) * P[1] - Number(m.n) * P[0]]);
      return done(`Halla la ecuación general de la recta que pasa por $P$ y tiene pendiente $m = ${m.tex()}$.`, [`$${named('P', ...P)}$`], L, [
        { text: 'Forma punto-pendiente $y - y_1 = m(x - x_1)$:', math: `y - ${par(P[1])} = ${m.tex()}\\left(x - ${par(P[0])}\\right)` },
        { text: `Pasamos todo a un lado${m.isInt() ? '' : ` (multiplicando por $${m.d}$)`}:`, math: lineEq(...(L as [number, number, number])) },
      ], ['Usa la forma punto-pendiente $y - y_1 = m(x - x_1)$.'], [{ value: `y - ${par(P[1])} = ${m.tex()}\\left(x + ${par(P[0])}\\right)`, message: 'Revisa el signo al sustituir: es $x - x_1$.' }], [['P', P]]);
    }
    if (kind === 'par' || kind === 'perp') {
      let a = 0, b = 0, c = 0, P: P2;
      do { a = r.int(-5, 5); b = r.int(-5, 5); c = r.int(-9, 9); P = pick2(r, -R, R); } while ((a === 0 && b === 0) || gcd(gcd(a, b), c) !== 1 || a * P[0] + b * P[1] + c === 0 || a === 0 || b === 0);
      [a, b, c] = normInts([a, b, c]);
      const given = lineEq(a, b, c);
      const mL = q(-a, b);
      const L = kind === 'par' ? normInts([a, b, -(a * P[0] + b * P[1])]) : normInts([b, -a, a * P[1] - b * P[0]]);
      const mN = kind === 'par' ? mL : mL.inv().neg();
      const other = kind === 'par' ? normInts([b, -a, a * P[1] - b * P[0]]) : normInts([a, b, -(a * P[0] + b * P[1])]);
      return done(`Halla la ecuación general de la recta que pasa por $P$ y es ${kind === 'par' ? 'paralela' : 'perpendicular'} a la recta $\\ell:\\ ${given}$.`, [`$${named('P', ...P)}$`], L, [
        { text: 'Pendiente de $\\ell$: despejando $y$, $m_\\ell = -\\frac{A}{B}$:', math: `m_\\ell = -\\frac{${a}}{${b}} = ${mL.tex()}` },
        { text: kind === 'par' ? 'Las rectas paralelas tienen la misma pendiente:' : 'Las pendientes de rectas perpendiculares cumplen $m_1 m_2 = -1$:', math: `m = ${mN.tex()}` },
        { text: 'Forma punto-pendiente y forma general:', math: `y - ${par(P[1])} = ${mN.tex()}\\left(x - ${par(P[0])}\\right) \\quad\\Longrightarrow\\quad ${lineEq(...(L as [number, number, number]))}` },
      ], [kind === 'par' ? 'Una paralela tiene la misma pendiente: $m = -\\frac{A}{B}$.' : 'Una perpendicular tiene pendiente $-\\frac{1}{m}$.', 'Usa $y - y_1 = m(x - x_1)$ con el punto $P$.'],
      [{ value: lineEq(...(other as [number, number, number])), message: kind === 'par' ? 'Esa recta es perpendicular a $\\ell$; la paralela tiene la misma pendiente.' : 'Esa recta es paralela a $\\ell$; la perpendicular tiene pendiente $-\\frac{1}{m}$.' }],
      [['P', P]]);
    }
    if (kind === 'icpt') {
      // Recta con intersecciones con los ejes dadas: forma simétrica x/a + y/b = 1.
      const a = r.nz(-7, 7), b = r.nz(-7, 7);
      const L = normInts([b, a, -a * b]);
      return done(`Halla la ecuación general de la recta que corta al eje $x$ en $${a}$ y al eje $y$ en $${b}$.`, [], L, [
        { text: 'Forma simétrica (de las intersecciones con los ejes), $\\frac{x}{a} + \\frac{y}{b} = 1$:', math: `\\frac{x}{${a}} + \\frac{y}{${b}} = 1` },
        { text: `Multiplicamos por $${a * b}$ y pasamos todo a un lado:`, math: lineEq(...(L as [number, number, number])) },
      ], ['Usa la forma simétrica $\\frac{x}{a} + \\frac{y}{b} = 1$.'], [{ value: lineEq(a, b, -a * b), message: 'Intercambiaste $a$ y $b$: el denominador de $x$ es la intersección con el eje $x$.' }], [['', [a, 0]], ['', [0, b]]]);
    }
    let A: P2, B: P2, C: P2;
    do { A = pick2(r, -R, R); B = pick2(r, -R, R); C = pick2(r, -R, R); } while ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) === 0 || (A[0] === B[0] && A[1] === B[1]));
    const dx = B[0] - A[0], dy = B[1] - A[1];
    if (kind === 'bisector') {
      const L = normInts([2 * dx, 2 * dy, -(dx * (A[0] + B[0]) + dy * (A[1] + B[1]))]);
      const M = [q(A[0] + B[0], 2), q(A[1] + B[1], 2)];
      return done('Halla la ecuación general de la mediatriz del segmento $\\overline{AB}$ (la perpendicular que pasa por su punto medio).', [`$${named('A', ...A)}$, $${named('B', ...B)}$`], L, [
        { text: 'Punto medio:', math: `M = ${pt(...M)}` },
        { text: 'La mediatriz es perpendicular a $\\overline{AB}$: el vector $\\overrightarrow{AB}$ es normal a ella, así que $\\overrightarrow{AB} \\cdot (x - x_M,\\ y - y_M) = 0$:', math: `\\overrightarrow{AB} = ${pt(dx, dy)}, \\qquad ${dx}\\left(x - ${par(M[0])}\\right) + ${par(dy)}\\left(y - ${par(M[1])}\\right) = 0` },
        { text: 'Desarrollamos (multiplicando por 2 si hay fracciones):', math: lineEq(...(L as [number, number, number])) },
      ], ['La mediatriz pasa por el punto medio de $\\overline{AB}$ y es perpendicular a $\\overline{AB}$.'], [{ value: lineEq(...(through(A, B) as [number, number, number])), message: 'Esa es la recta $AB$; la mediatriz es perpendicular a ella.' }], [['A', A], ['B', B], ['M', [M[0].toNumber(), M[1].toNumber()]]]);
    }
    const L = normInts([dx, dy, -(dx * C[0] + dy * C[1])]);
    return done('En el triángulo $ABC$, halla la ecuación general de la altura trazada desde el vértice $C$ (la perpendicular al lado $\\overline{AB}$ que pasa por $C$).', [`$${named('A', ...A)}$, $${named('B', ...B)}$, $${named('C', ...C)}$`], L, [
      { text: 'La altura es perpendicular a $\\overline{AB}$, así que $\\overrightarrow{AB}$ es un vector normal:', math: `\\overrightarrow{AB} = ${pt(dx, dy)}` },
      { text: 'Recta con normal $(A, B)$ por el punto $C$: $A(x - x_C) + B(y - y_C) = 0$:', math: `${dx}\\left(x - ${par(C[0])}\\right) + ${par(dy)}\\left(y - ${par(C[1])}\\right) = 0 \\quad\\Longrightarrow\\quad ${lineEq(...(L as [number, number, number]))}` },
    ], ['La altura desde $C$ pasa por $C$ y es perpendicular al lado opuesto $\\overline{AB}$.'], [{ value: lineEq(...(normInts([dy, -dx, dx * C[1] - dy * C[0]]) as [number, number, number])), message: 'Esa recta pasa por $C$ pero es paralela a $\\overline{AB}$, no perpendicular.' }], [['A', A], ['B', B], ['C', C]]);
  },
};

// ——— Triángulo ———

export const lineTriangle: Generator = {
  id: 'gr-tri', topic: 'line', title: 'Triángulo con vértices dados',
  description: 'Lados, perímetro, área (con el determinante) y ángulos interiores de un triángulo dado por sus vértices, como en el examen.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const R = range(d);
    let A: P2, B: P2, C: P2, det = 0;
    do { A = pick2(r, -R, R); B = pick2(r, -R, R); C = pick2(r, -R, R); det = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); } while (Math.abs(det) < 6);
    const V: [string, P2][] = [['A', A], ['B', B], ['C', C]];
    const given = [`$${named('A', ...A)}$, $${named('B', ...B)}$, $${named('C', ...C)}$`];
    const area = q(Math.abs(det), 2);
    const sides = [distTex(A, B), distTex(B, C), distTex(C, A)];
    const per = sides.reduce((s, x) => s + x.r.v, 0);
    const perTex = sides.map(s => s.r.tex).join(' + ');
    const ang = (P: P2, Q1: P2, Q2: P2) => { const u = [Q1[0] - P[0], Q1[1] - P[1]], v = [Q2[0] - P[0], Q2[1] - P[1]]; return { u, v, a: deg(Math.acos(dot(u, v) / Math.hypot(...u) / Math.hypot(...v))) }; };
    const angs = [ang(A, B, C), ang(B, C, A), ang(C, A, B)];
    const box = fit2([A, B, C]);
    const fig = plot2(box, [{ t: 'path', pts: [A, B, C], closed: true, fill: true, mark: true }, ...pts(...V)], 'Triángulo ABC.');
    const areaStep: Step = { text: 'Área con el determinante de los vértices, $\\mathcal{A} = \\frac{1}{2}\\left|\\det\\right|$:', math: `\\mathcal{A} = \\frac{1}{2}\\left|\\begin{vmatrix} ${A[0]} & ${A[1]} & 1 \\\\ ${B[0]} & ${B[1]} & 1 \\\\ ${C[0]} & ${C[1]} & 1 \\end{vmatrix}\\right| = \\frac{1}{2}\\left|${det}\\right| = ${area.tex()}` };
    const sideSteps: Step[] = [
      { text: 'Longitudes de los lados con la fórmula de la distancia:', math: `\\begin{aligned} AB &= ${sides[0].tex} \\\\ BC &= ${sides[1].tex} \\\\ CA &= ${sides[2].tex} \\end{aligned}` },
      { text: 'Perímetro:', math: `P = ${perTex} \\approx ${dec(per)}` },
    ];
    const angStep: Step = {
      text: 'Ángulos interiores con el producto punto: $\\cos A = \\frac{\\overrightarrow{AB} \\cdot \\overrightarrow{AC}}{\\lVert \\overrightarrow{AB} \\rVert\\,\\lVert \\overrightarrow{AC} \\rVert}$ (igual en $B$ y en $C$). Su suma es $180^{\\circ}$.',
      math: `\\begin{aligned} ${angs.map((x, i) => `\\angle ${'ABC'[i]} &= \\cos^{-1}\\frac{${dot(x.u, x.v)}}{\\sqrt{${x.u[0] ** 2 + x.u[1] ** 2}}\\,\\sqrt{${x.v[0] ** 2 + x.v[1] ** 2}}} \\approx ${dec(x.a)}^{\\circ}`).join(' \\\\ ')} \\end{aligned}`,
    };
    const perPart = part('p', 'Perímetro', 'Perímetro', realAns(perTex, 'Perímetro'), `${dec(per)}`);
    const areaPart = part('a', 'Área', 'Área', realAns(area.tex(), 'Área', [{ value: [String(Math.abs(det))], message: 'Falta multiplicar por $\\frac{1}{2}$: el determinante da el doble del área.' }]), area.tex());
    if (d === 1) return multiExercise(base, {
      prompt: 'Calcula el perímetro y el área del triángulo con vértices $A$, $B$ y $C$ (valores exactos o con dos decimales).', given,
      parts: [perPart, areaPart],
      hints: ['Calcula cada lado con $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.', 'Área: $\\frac{1}{2}\\left|x_A(y_B - y_C) + x_B(y_C - y_A) + x_C(y_A - y_B)\\right|$.'],
      steps: [...sideSteps, areaStep, { text: 'Gráfica:', plot: fig }],
    });
    const LBC = through(B, C);
    const eqBC = lineEq(...(LBC as [number, number, number]));
    if (d === 2) return multiExercise(base, {
      prompt: 'Para el triángulo con vértices $A$, $B$ y $C$, halla la ecuación general del lado $\\overline{BC}$, su área y el ángulo interior en el vértice $A$ (en grados).', given,
      parts: [
        part('l', 'Lado $BC$', 'Ecuación del lado $BC$', eqAns(eqBC, 'Ecuación del lado $BC$', { form: 'general' }), eqBC),
        areaPart,
        part('A', 'Ángulo en $A$', 'Ángulo $\\angle A$ (grados)', angleAns(angs[0].a, 'Ángulo $\\angle A$ (grados)'), `${dec(angs[0].a)}^{\\circ}`),
      ],
      hints: ['Recta por $B$ y $C$: pendiente y forma punto-pendiente.', 'El ángulo en $A$ es el que forman $\\overrightarrow{AB}$ y $\\overrightarrow{AC}$.'],
      steps: [...twoPointSteps(B, C, LBC), areaStep, { ...angStep, math: angStep.math!.replace(/ \\\\ \\angle B.*\\end/, ' \\end') }, { text: 'Gráfica:', plot: fig }],
    });
    // Difícil: como en el examen, todo el triángulo y la altura desde C.
    const LAB = through(A, B);
    const hC = root(q(det * det, LAB[0] ** 2 + LAB[1] ** 2));
    return multiExercise(base, {
      prompt: 'Analiza el triángulo con vértices $A$, $B$ y $C$: halla su perímetro, su área, sus tres ángulos interiores (en grados) y la longitud de la altura trazada desde $C$.', given,
      parts: [
        perPart, areaPart,
        part('t', 'Ángulos interiores', 'Ángulos interiores (grados, separados por comas)', { kind: 'reals', targets: angs.map(x => String(x.a)), label: 'Ángulos interiores (grados)', approx: 0.01, noun: ['ángulo', 'ángulos'] }, angs.map(x => `${dec(x.a)}^{\\circ}`).join(',\\ ')),
        part('h', 'Altura desde $C$', 'Altura $h_C$', realAns(hC.tex, 'Altura $h_C$'), approxTex(hC)),
      ],
      hints: ['Lados con la fórmula de la distancia; área con el determinante de los vértices.', 'Ángulos con el producto punto (o con $\\tan\\theta = \\frac{m_2 - m_1}{1 + m_1 m_2}$); deben sumar $180^{\\circ}$.', 'La altura desde $C$ es la distancia de $C$ a la recta $AB$ (o $h = \\frac{2\\mathcal{A}}{AB}$).'],
      steps: [...sideSteps, areaStep, angStep,
        { text: `La altura desde $C$ es la distancia de $C$ a la recta $AB:\\ ${lineEq(...(LAB as [number, number, number]))}$:`, math: `h_C = \\frac{\\left|${substTex([LAB[0], LAB[1]], C, LAB[2])}\\right|}{\\sqrt{${LAB[0] ** 2} + ${LAB[1] ** 2}}} = ${approxTex(hC)}` },
        { text: 'Gráfica:', plot: fig }],
    });
  },
};

// ——— Distancias, ángulos e intersecciones ———

export const lineRelations: Generator = {
  id: 'gr-rel', topic: 'line', title: 'Intersección, distancia y ángulo entre rectas',
  description: 'Punto de intersección de dos rectas, distancia de un punto a una recta, distancia entre rectas paralelas y ángulo entre dos rectas.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const randLine = (P: P2 | null): number[] => {
      for (;;) {
        const a = r.int(-5, 5), b = r.int(-5, 5);
        if (a === 0 && b === 0) continue;
        const c = P ? -(a * P[0] + b * P[1]) : r.int(-10, 10);
        const L = normInts([a, b, c]);
        if (P || gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) === 1) return L;
      }
    };
    const kind = d === 1 ? 'meet' : d === 2 ? r.pick(['dist', 'meet2'] as const) : r.pick(['angle', 'parallel'] as const);
    if (kind === 'meet' || kind === 'meet2') {
      const P = pick2(r, d === 1 ? -5 : -8, d === 1 ? 5 : 8);
      let L1: number[], L2: number[];
      do { L1 = randLine(P); L2 = randLine(P); } while (L1[0] * L2[1] - L2[0] * L1[1] === 0 || (d === 1 && (Math.abs(L1[0] * L2[1] - L2[0] * L1[1]) > 30)));
      const e1 = lineEq(...(L1 as [number, number, number])), e2 = lineEq(...(L2 as [number, number, number]));
      const D = L1[0] * L2[1] - L2[0] * L1[1];
      const box = fit2([P]);
      const fig = plot2(box, [...lineItem(L1[0], L1[1], L1[2], box, { label: 'ℓ₁' }), ...lineItem(L2[0], L2[1], L2[2], box, { label: 'ℓ₂' }), { t: 'pt', p: P, label: 'P', mark: true }]);
      const steps: Step[] = [
        { text: 'Resolvemos el sistema de las dos ecuaciones (regla de Cramer, con $Ax + By = -C$):', math: `\\Delta = \\begin{vmatrix} ${L1[0]} & ${L1[1]} \\\\ ${L2[0]} & ${L2[1]} \\end{vmatrix} = ${D},\\quad x = \\frac{\\begin{vmatrix} ${-L1[2]} & ${L1[1]} \\\\ ${-L2[2]} & ${L2[1]} \\end{vmatrix}}{${D}} = ${P[0]},\\quad y = \\frac{\\begin{vmatrix} ${L1[0]} & ${-L1[2]} \\\\ ${L2[0]} & ${-L2[2]} \\end{vmatrix}}{${D}} = ${P[1]}` },
        { text: 'Comprobación: el punto cumple las dos ecuaciones.', math: `${substTex([L1[0], L1[1]], P, L1[2])} = 0, \\qquad ${substTex([L2[0], L2[1]], P, L2[2])} = 0` },
        { text: 'Gráfica:', plot: fig },
      ];
      if (kind === 'meet') return {
        ...base, prompt: 'Halla el punto de intersección de las rectas $\\ell_1$ y $\\ell_2$.', given: [`$\\ell_1:\\ ${e1}$`, `$\\ell_2:\\ ${e2}$`],
        answer: vecAns([P[0], P[1]], 'Punto de intersección', { noun: 'punto' }), answerTex: pt(...P),
        hints: ['Resuelve el sistema de las dos ecuaciones (sustitución, igualación, suma y resta o Cramer).'], steps,
      };
      const n1 = [L1[0], L1[1]], n2 = [L2[0], L2[1]];
      const th = deg(Math.acos(Math.abs(dot(n1, n2)) / Math.hypot(...n1) / Math.hypot(...n2)));
      steps.splice(2, 0, { text: 'Ángulo agudo entre las rectas con sus vectores normales $(A, B)$:', math: `\\cos\\theta = \\frac{\\left|${dot(n1, n2)}\\right|}{\\sqrt{${n1[0] ** 2 + n1[1] ** 2}}\\,\\sqrt{${n2[0] ** 2 + n2[1] ** 2}}} \\quad\\Longrightarrow\\quad \\theta \\approx ${dec(th)}^{\\circ}` });
      return multiExercise(base, {
        prompt: 'Halla el punto de intersección de las rectas $\\ell_1$ y $\\ell_2$ y el ángulo agudo que forman (en grados).', given: [`$\\ell_1:\\ ${e1}$`, `$\\ell_2:\\ ${e2}$`],
        parts: [part('p', 'Intersección', 'Punto de intersección', vecAns([P[0], P[1]], 'Punto de intersección', { noun: 'punto' }), pt(...P)), part('t', 'Ángulo', 'Ángulo agudo $\\theta$ (grados)', angleAns(th, 'Ángulo agudo $\\theta$ (grados)'), `${dec(th)}^{\\circ}`)],
        hints: ['Resuelve el sistema.', 'El ángulo entre dos rectas es el de sus normales: $\\cos\\theta = \\frac{|A_1A_2 + B_1B_2|}{\\sqrt{A_1^2 + B_1^2}\\sqrt{A_2^2 + B_2^2}}$.'], steps,
      });
    }
    if (kind === 'dist') {
      const L = randLine(null), P = pick2(r, -8, 8);
      const N = L[0] * P[0] + L[1] * P[1] + L[2], S = L[0] ** 2 + L[1] ** 2;
      if (N === 0) return lineRelations.generate(r, d, seed);
      const dd = root(q(N * N, S));
      const e = lineEq(...(L as [number, number, number]));
      const box = fit2([P]);
      // Pie de la perpendicular.
      const t = -N / S, F = [P[0] + t * L[0], P[1] + t * L[1]];
      return {
        ...base, prompt: 'Calcula la distancia del punto $P$ a la recta $\\ell$ (valor exacto o con dos decimales).', given: [`$${named('P', ...P)}$`, `$\\ell:\\ ${e}$`],
        answer: realAns(dd.tex, 'Distancia $d(P, \\ell)$', [{ value: [String(N)], message: 'Falta dividir entre $\\sqrt{A^2 + B^2}$.' }]), answerTex: `d = ${approxTex(dd)}`,
        hints: ['$d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$.'],
        steps: [
          { text: 'Fórmula de la distancia de un punto a una recta, $d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$:', math: `d = \\frac{\\left|${mul(L[0], P[0])} + ${mul(L[1], P[1])} + ${par(L[2])}\\right|}{\\sqrt{${par(L[0])}^{2} + ${par(L[1])}^{2}}} = \\frac{${Math.abs(N)}}{\\sqrt{${S}}} = ${approxTex(dd)}` },
          { text: 'Gráfica (la distancia se mide sobre la perpendicular):', plot: plot2(box, [...lineItem(L[0], L[1], L[2], box, { label: 'ℓ' }), { t: 'path', pts: [P, F], dash: true, mark: true }, { t: 'pt', p: P, label: 'P' }]) },
        ],
      };
    }
    if (kind === 'angle') {
      let L1: number[], L2: number[];
      do { L1 = randLine(null); L2 = randLine(null); } while (L1[0] * L2[1] - L2[0] * L1[1] === 0);
      const n1 = [L1[0], L1[1]], n2 = [L2[0], L2[1]];
      const th = deg(Math.acos(Math.abs(dot(n1, n2)) / Math.hypot(...n1) / Math.hypot(...n2)));
      const e1 = lineEq(...(L1 as [number, number, number])), e2 = lineEq(...(L2 as [number, number, number]));
      const m1 = L1[1] ? q(-L1[0], L1[1]) : null, m2 = L2[1] ? q(-L2[0], L2[1]) : null;
      const D = L1[0] * L2[1] - L2[0] * L1[1];
      const Pi = [q(-(L1[2] * L2[1] - L2[2] * L1[1]), D), q(-(L1[0] * L2[2] - L2[0] * L1[2]), D)];
      const box = fit2([Pi.map(x => x.toNumber())]);
      return multiExercise(base, {
        prompt: 'Para las rectas $\\ell_1$ y $\\ell_2$, halla su punto de intersección y el ángulo agudo que forman (en grados).', given: [`$\\ell_1:\\ ${e1}$`, `$\\ell_2:\\ ${e2}$`],
        parts: [part('p', 'Intersección', 'Punto de intersección', vecAns(Pi, 'Punto de intersección', { noun: 'punto' }), pt(...Pi)), part('t', 'Ángulo', 'Ángulo agudo $\\theta$ (grados)', angleAns(th, 'Ángulo agudo $\\theta$ (grados)'), `${dec(th)}^{\\circ}`)],
        hints: ['Resuelve el sistema; el punto puede tener coordenadas fraccionarias.', m1 && m2 ? 'Con las pendientes: $\\tan\\theta = \\left|\\frac{m_2 - m_1}{1 + m_1 m_2}\\right|$.' : 'Usa los vectores normales $(A, B)$ de las rectas.'],
        steps: [
          { text: 'Sistema por la regla de Cramer:', math: `\\Delta = ${D},\\quad x = ${Pi[0].tex()},\\quad y = ${Pi[1].tex()}` },
          m1 && m2 && !m1.mul(m2).eq(q(-1))
            ? { text: `Pendientes $m_1 = ${m1.tex()}$, $m_2 = ${m2.tex()}$; ángulo agudo:`, math: `\\tan\\theta = \\left|\\frac{${m2.tex()} - ${par(m1)}}{1 + ${mul(m1, m2)}}\\right| = ${m2.sub(m1).div(Q.ONE.add(m1.mul(m2))).abs().tex()} \\quad\\Longrightarrow\\quad \\theta \\approx ${dec(th)}^{\\circ}` }
            : { text: 'Ángulo agudo con los vectores normales:', math: `\\cos\\theta = \\frac{\\left|${dot(n1, n2)}\\right|}{\\sqrt{${n1[0] ** 2 + n1[1] ** 2}}\\,\\sqrt{${n2[0] ** 2 + n2[1] ** 2}}} \\quad\\Longrightarrow\\quad \\theta \\approx ${dec(th)}^{\\circ}` },
          { text: 'Gráfica:', plot: plot2(box, [...lineItem(L1[0], L1[1], L1[2], box, { label: 'ℓ₁' }), ...lineItem(L2[0], L2[1], L2[2], box, { label: 'ℓ₂' }), { t: 'pt', p: Pi.map(x => x.toNumber()), label: 'P', mark: true }]) },
        ],
      });
    }
    // Distancia entre paralelas (la segunda escrita con otro múltiplo).
    let L: number[];
    do { L = randLine(null); } while (L[0] === 0 || L[1] === 0);
    const k = r.pick([1, 2, 3, -2]);
    let c2 = r.int(-12, 12);
    while (c2 === k * L[2]) c2 = r.int(-12, 12);
    const L2 = [k * L[0], k * L[1], c2];
    const S = L[0] ** 2 + L[1] ** 2;
    const N = Math.abs(L[2] * k - c2);
    const dd = root(q(N * N, S * k * k));
    const e1 = lineEq(...(L as [number, number, number])), e2 = `${comb([[L2[0], 'x'], [L2[1], 'y'], [L2[2], '']])} = 0`;
    const box = fit2([[0, -L[2] / L[1]], [0, -c2 / L2[1]]]);
    return {
      ...base, prompt: 'Las rectas $\\ell_1$ y $\\ell_2$ son paralelas. Calcula la distancia entre ellas (valor exacto o con dos decimales).', given: [`$\\ell_1:\\ ${e1}$`, `$\\ell_2:\\ ${e2}$`],
      answer: realAns(dd.tex, 'Distancia entre las rectas'), answerTex: `d = ${approxTex(dd)}`,
      hints: ['Escribe las dos rectas con los mismos $A$ y $B$; entonces $d = \\frac{|C_1 - C_2|}{\\sqrt{A^2 + B^2}}$.'],
      steps: [
        ...(k === 1 ? [] : [{ text: `Multiplicamos $\\ell_1$ por $${k}$ para que tenga los mismos coeficientes que $\\ell_2$:`, math: `${comb([[L2[0], 'x'], [L2[1], 'y'], [k * L[2], '']])} = 0` }]),
        { text: 'Con los mismos $A$ y $B$, $d = \\frac{|C_1 - C_2|}{\\sqrt{A^2 + B^2}}$:', math: `d = \\frac{\\left|${k * L[2]} - ${par(c2)}\\right|}{\\sqrt{${par(L2[0])}^{2} + ${par(L2[1])}^{2}}} = \\frac{${N}}{\\sqrt{${S * k * k}}} = ${approxTex(dd)}` },
        { text: 'Gráfica:', plot: plot2(box, [...lineItem(L[0], L[1], L[2], box, { label: 'ℓ₁' }), ...lineItem(L2[0], L2[1], L2[2], box, { label: 'ℓ₂', mark: true })]) },
      ],
    };
  },
};

export const lineGenerators: Generator[] = [lineBasics, lineEquation, lineTriangle, lineRelations];
