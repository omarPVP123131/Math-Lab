// El plano (Unidad 4 de la guía oficial, contenidos 4.1, 4.3 y 4.4; segundo parcial, reactivos 3 y 4): ecuación general y
// paramétricas por un punto y la normal, plano por tres puntos, distancia de un punto a un plano, posición relativa de
// dos planos (paralelos, perpendiculares, oblicuos) con su distancia o su recta de intersección, y recta–plano.
import type { Generator, AnswerSpec, ChoiceOption, PlotItem } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { type Base, multiExercise, q, pt, named, comb, dec, vecAns, realAns, angleAns, part, plot3, fit3, planePatch, planeDirs, planeEq, normInts, dot, cross, sub, add, scale, norm2, vtex, dotTex, crossSteps, root, approxTex, deg, gcdAll, mul, type Real, sqrtTex, substTex, linSrc } from '../shared';
import { paramTex3, symTex, lineEqAns } from '../line3d';

const rv = (r: Rng, m = 4): number[] => { for (;;) { const v = [r.int(-m, m), r.int(-m, m), r.int(-m, m)]; if (v.some(x => x !== 0) && gcdAll(v) === 1) return v; } };
const plane2 = (P: number[], u: number[], v: number[]) => ['x', 'y', 'z'].map((c, i) => `${c} = ${comb([[P[i], ''], [u[i], 's'], [v[i], 't']]) || '0'}`).join(',\\quad ');
const planeParam = (n: number[], D: number, label: string): AnswerSpec => ({ kind: 'param', vars: ['x', 'y', 'z'], params: 2, on: [planeEq(n[0], n[1], n[2], D)], label });
const eq3 = (target: string, label: string): AnswerSpec => ({ kind: 'eq', vars: ['x', 'y', 'z'], target, label });
/** Dos directores enteros del plano (perpendiculares a n). */
function dirs(n: number[]): [number[], number[]] {
  const [a, b] = planeDirs(n);
  const ia = normInts(a.map(x => Math.round(x))), ib = normInts(b.map(x => Math.round(x)));
  return [ia, ib];
}
const patch = (P: number[], n: number[], s = 3): PlotItem => { const [a, b] = planeDirs(n); return { t: 'path', pts: planePatch(P, a, b, s), closed: true, fill: true, src: linSrc([[n[0], 'x'], [n[1], 'y'], [n[2], 'z']], dot(n, P)) }; };
const footOf = (P: number[], n: number[], D: number) => { const k = q(-(dot(n, P) + D), norm2(n)); return P.map((x, i) => q(x).add(k.mul(q(n[i])))); };
const distTex = (n: number[], P: number[], D: number): { r: Real; tex: string; N: number } => {
  const N = dot(n, P) + D, r = root(q(N * N, norm2(n)));
  return { r, N, tex: `d = \\frac{|${n.map((c, i) => mul(c, P[i])).join(' + ')} ${D < 0 ? '-' : '+'} ${Math.abs(D)}|}{\\sqrt{${n.map(c => `${c < 0 ? `(${c})` : c}^{2}`).join(' + ')}}} = \\frac{${Math.abs(N)}}{${sqrtTex(norm2(n))}} = ${approxTex(r)}` };
};

export const planeEqs: Generator = {
  id: 'gq-plane', topic: 'plane', title: 'Ecuaciones del plano',
  description: 'Plano por un punto con un vector normal (ecuación general y paramétricas, como en el examen), plano por tres puntos y distancia de un punto a un plano con su interpretación.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d === 1 || d === 3) {
      const P = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], n = rv(r, 4);
      const D = -dot(n, P);
      const gen = planeEq(n[0], n[1], n[2], D);
      const [a, b] = dirs(n);
      const pars = plane2(P, a, b);
      const steps = [
        { text: 'Un punto $X = (x, y, z)$ está en el plano si $\\overrightarrow{PX}$ es perpendicular a la normal: $\\vec{n} \\cdot (X - P) = 0$.', math: `${n[0]}\\left(x ${P[0] < 0 ? '+' : '-'} ${Math.abs(P[0])}\\right) ${n[1] < 0 ? '-' : '+'} ${Math.abs(n[1])}\\left(y ${P[1] < 0 ? '+' : '-'} ${Math.abs(P[1])}\\right) ${n[2] < 0 ? '-' : '+'} ${Math.abs(n[2])}\\left(z ${P[2] < 0 ? '+' : '-'} ${Math.abs(P[2])}\\right) = 0 \\;\\Rightarrow\\; ${gen}` },
        { text: `Paramétricas: dos vectores del plano (perpendiculares a $\\vec{n}$), por ejemplo $\\vec{a} = ${vtex(a)}$ y $\\vec{b} = ${vtex(b)}$ (cumplen $\\vec{n} \\cdot \\vec{a} = \\vec{n} \\cdot \\vec{b} = 0$):`, math: pars },
      ];
      const parts = [part('g', 'Ecuación general', 'Ecuación general', eq3(gen, 'Ecuación general'), gen), part('p', 'Paramétricas', 'Ecuaciones paramétricas (dos parámetros)', planeParam(n, D, 'Paramétricas'), pars)];
      if (d === 1) return multiExercise(base, {
        prompt: 'Halla la ecuación general y unas ecuaciones paramétricas del plano que pasa por $P$ con vector normal $\\vec{n}$.',
        given: [`$${named('P', ...P)}$, $\\vec{n} = ${vtex(n)}$`], parts,
        hints: ['General: $a(x - x_0) + b(y - y_0) + c(z - z_0) = 0$ con $\\vec{n} = (a, b, c)$.', 'Paramétricas: $X = P + s\\,\\vec{a} + t\\,\\vec{b}$ con $\\vec{a}$, $\\vec{b}$ no paralelos y perpendiculares a $\\vec{n}$.'],
        steps: [...steps, { text: 'Gráfica:', plot: plot3(fit3([P, add(P, n)]), [patch(P, n), { t: 'vec', from: P, to: add(P, n), label: 'n' }, { t: 'pt', p: P, label: 'P' }]) }],
      });
      let Q: number[];
      do { Q = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; } while (dot(n, Q) + D === 0);
      const dt = distTex(n, Q, D);
      const H = footOf(Q, n, D);
      const SIDE: ChoiceOption[] = [{ id: 'pos', label: 'Hacia la normal' }, { id: 'neg', label: 'Opuesto a la normal' }];
      return multiExercise(base, {
        prompt: 'Para el plano por $P$ con normal $\\vec{n}$: halla su ecuación general, unas paramétricas, la distancia del punto $Q$ al plano y el punto del plano más cercano a $Q$ (pie de la perpendicular).',
        given: [`$${named('P', ...P)}$, $\\vec{n} = ${vtex(n)}$, $${named('Q', ...Q)}$`],
        parts: [...parts, part('d', 'Distancia', 'Distancia de $Q$ al plano', realAns(dt.r.tex, 'Distancia', [{ value: [String(Math.abs(dt.N))], message: 'Falta dividir entre la magnitud de la normal, $\\lVert \\vec{n} \\rVert$.' }]), approxTex(dt.r)), part('h', 'Pie de la perpendicular', 'Punto del plano más cercano a $Q$', vecAns(H, 'Pie de la perpendicular', { noun: 'punto' }), pt(...H)), part('s', 'Lado', '¿De qué lado del plano está $Q$?', { kind: 'choice', options: SIDE, correct: dt.N > 0 ? 'pos' : 'neg' }, dt.N > 0 ? '\\text{Del lado de la normal}' : '\\text{Del lado contrario}')],
        hints: ['$d = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$.', 'El pie es $Q + k\\,\\vec{n}$ con $k = -\\frac{\\vec{n} \\cdot Q + d}{\\lVert \\vec{n} \\rVert^{2}}$; el signo de $\\vec{n} \\cdot Q + d$ dice de qué lado está $Q$.'],
        steps: [...steps,
          { text: 'Distancia de $Q$ al plano:', math: dt.tex },
          { text: `Interpretación: es la longitud del segmento perpendicular de $Q$ al plano. El signo de $\\vec{n} \\cdot Q + d = ${dt.N}$ es ${dt.N > 0 ? 'positivo: $Q$ está del lado al que apunta $\\vec{n}$' : 'negativo: $Q$ está del lado contrario a $\\vec{n}$'}. El pie de la perpendicular:`, math: `H = Q + k\\,\\vec{n}, \\quad k = -\\frac{${dt.N}}{${norm2(n)}} \\;\\Rightarrow\\; H = ${pt(...H)}` },
          { text: 'Gráfica:', plot: plot3(fit3([P, Q, add(P, n)]), [patch(P, n), { t: 'vec', from: P, to: add(P, n), label: 'n' }, { t: 'pt', p: P, label: 'P' }, { t: 'path', pts: [Q, H.map(x => x.toNumber())], dash: true }, { t: 'pt', p: Q, label: 'Q' }]) }],
      });
    }
    // Normal: plano por tres puntos.
    let A: number[], B: number[], C: number[], n: number[];
    do { A = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; B = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; C = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; n = cross(sub(B, A), sub(C, A)); } while (n.every(x => x === 0) || norm2(n) > 900);
    const AB = sub(B, A), AC = sub(C, A);
    const g = gcdAll(n), nn = n.map(x => x / g), D = -dot(nn, A);
    const gen = planeEq(nn[0], nn[1], nn[2], D);
    return multiExercise(base, {
      prompt: 'Halla un vector normal y la ecuación general del plano que pasa por $A$, $B$ y $C$.',
      given: [`$${named('A', ...A)}$, $${named('B', ...B)}$, $${named('C', ...C)}$`],
      parts: [part('n', 'Vector normal', 'Vector normal $\\vec{n}$', vecAns(nn, 'Vector normal', { parallel: true }), vtex(nn)), part('g', 'Ecuación general', 'Ecuación general', eq3(gen, 'Ecuación general'), gen)],
      hints: ['La normal es $\\overrightarrow{AB} \\times \\overrightarrow{AC}$.', 'Sustituye un punto en $ax + by + cz + d = 0$ para hallar $d$.'],
      steps: [
        { text: 'Dos vectores del plano:', math: `\\overrightarrow{AB} = ${vtex(AB)}, \\qquad \\overrightarrow{AC} = ${vtex(AC)}` },
        { text: `Normal (producto cruz)${g > 1 ? `; la simplificamos dividiendo entre $${g}$` : ''}:`, math: crossSteps(AB, AC, '\\overrightarrow{AB} \\times \\overrightarrow{AC}') },
        { text: `Con $\\vec{n} = ${vtex(nn)}$ y el punto $A$:`, math: `\\begin{aligned} &${comb([[nn[0], 'x'], [nn[1], 'y'], [nn[2], 'z']])} + d = 0, \\quad d = -\\left(${dotTex(nn, A)}\\right) = ${D} \\\\ &\\Rightarrow\\; ${gen} \\end{aligned}` },
        { text: 'Comprobación: $B$ y $C$ cumplen la ecuación.', math: `\\begin{aligned} B&:\\ ${substTex(nn, B, D)} = 0 \\\\ C&:\\ ${substTex(nn, C, D)} = 0 \\end{aligned}` },
        { text: 'Gráfica:', plot: plot3(fit3([A, B, C]), [{ t: 'path', pts: [A, B, C], closed: true, fill: true }, { t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }, { t: 'pt', p: C, label: 'C' }]) },
      ],
    });
  },
};

const REL: ChoiceOption[] = [{ id: 'par', label: 'Paralelos' }, { id: 'perp', label: 'Perpendiculares' }, { id: 'obl', label: 'Oblicuos' }, { id: 'same', label: 'Coincidentes' }];

export const planePositions: Generator = {
  id: 'gq-pos', topic: 'plane', title: 'Posiciones y distancias entre planos y rectas',
  description: 'Normales, paralelismo y distancia entre dos planos (como en el examen); recta de intersección y ángulo de dos planos; intersección y ángulo de una recta con un plano.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d === 1) {
      // Planos paralelos: n y k·n con D distintos (como el reactivo 4).
      const n = rv(r, 3), k = r.pick([1, 2, -2, 3]);
      const D1 = r.int(-9, 9);
      let D2 = r.int(-12, 12); while (D2 === k * D1) D2 = r.int(-12, 12);
      const n2 = scale(k, n);
      const p1 = `${comb([[n[0], 'x'], [n[1], 'y'], [n[2], 'z'], [D1, '']])} = 0`, p2 = `${comb([[n2[0], 'x'], [n2[1], 'y'], [n2[2], 'z'], [D2, '']])} = 0`;
      const dist = root(q((D2 - k * D1) ** 2, k * k * norm2(n)));
      const dTex = `\\frac{|${D2 / k === Math.trunc(D2 / k) ? D2 / k : `\\frac{${D2}}{${k}}`} - ${D1 < 0 ? `(${D1})` : D1}|}{${sqrtTex(norm2(n))}}`;
      return multiExercise(base, {
        prompt: 'Para los planos $\\Pi_1$ y $\\Pi_2$: da sus vectores normales, indica su posición relativa y calcula la distancia entre ellos.',
        given: [`$\\Pi_1:\\ ${p1}$`, `$\\Pi_2:\\ ${p2}$`],
        parts: [
          part('n1', 'Normal de $\\Pi_1$', 'Normal $\\vec{n}_1$', vecAns(n, 'Normal de $\\Pi_1$', { parallel: true }), vtex(n)),
          part('n2', 'Normal de $\\Pi_2$', 'Normal $\\vec{n}_2$', vecAns(n2, 'Normal de $\\Pi_2$', { parallel: true }), vtex(n2)),
          part('k', 'Posición', 'Posición relativa', { kind: 'choice', options: REL, correct: 'par' }, '\\text{Paralelos}'),
          part('d', 'Distancia', 'Distancia entre los planos', realAns(dist.tex, 'Distancia'), approxTex(dist)),
        ],
        hints: ['Las normales son los coeficientes de $x$, $y$, $z$. Si una es múltiplo de la otra, los planos son paralelos (o coincidentes).', 'Escribe los dos planos con la misma normal; entonces $d = \\frac{|d_2 - d_1|}{\\lVert \\vec{n} \\rVert}$.'],
        steps: [
          { text: 'Normales (coeficientes de $x$, $y$, $z$):', math: `\\vec{n}_1 = ${vtex(n)}, \\qquad \\vec{n}_2 = ${vtex(n2)}${k === 1 ? ' = \\vec{n}_1' : ` = ${k}\\,\\vec{n}_1`}` },
          { text: `$\\vec{n}_2$ es múltiplo de $\\vec{n}_1$ pero las ecuaciones no son proporcionales${k === 1 ? '' : ` (al dividir $\\Pi_2$ entre $${k}$ el término independiente no coincide)`}: los planos son paralelos distintos.` },
          { text: 'Con la misma normal, $d = \\frac{|d_2 - d_1|}{\\lVert \\vec{n} \\rVert}$:', math: `d = ${dTex} = ${approxTex(dist)}` },
          { text: 'Gráfica:', plot: (() => { const P1 = scale(-D1 / norm2(n), n), P2 = scale(-D2 / (k * norm2(n)), n); return plot3(fit3([P1, P2]), [patch(P1, n, 2.5), patch(P2, n, 2.5), { t: 'path', pts: [P1, P2], dash: true }]); })() },
        ],
      });
    }
    if (d === 2) {
      // Dos planos que se cortan: recta de intersección y ángulo.
      let n1: number[], n2: number[];
      do { n1 = normInts(rv(r, 3)); n2 = normInts(rv(r, 3)); } while (cross(n1, n2).every(x => x === 0));
      const X = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
      const D1 = -dot(n1, X), D2 = -dot(n2, X);
      const u = normInts(cross(n1, n2));
      const c = Math.abs(dot(n1, n2)) / Math.sqrt(norm2(n1) * norm2(n2)), ang = deg(Math.acos(Math.min(1, c)));
      const kind = dot(n1, n2) === 0 ? 'perp' : 'obl';
      return multiExercise(base, {
        prompt: 'Para los planos $\\Pi_1$ y $\\Pi_2$: indica su posición relativa, halla el ángulo entre ellos (en grados) y las ecuaciones de su recta de intersección.',
        given: [`$\\Pi_1:\\ ${planeEq(n1[0], n1[1], n1[2], D1)}$`, `$\\Pi_2:\\ ${planeEq(n2[0], n2[1], n2[2], D2)}$`],
        parts: [
          part('k', 'Posición', 'Posición relativa', { kind: 'choice', options: REL, correct: kind }, `\\text{${REL.find(o => o.id === kind)!.label}}`),
          part('a', 'Ángulo', 'Ángulo entre los planos (grados)', angleAns(ang, 'Ángulo (grados)'), `${dec(ang)}^{\\circ}`),
          part('l', 'Recta de intersección', 'Recta de intersección (ecuaciones simétricas)', lineEqAns(X, u, 'Recta de intersección'), symTex(X, u)),
        ],
        hints: ['El ángulo entre planos es el de sus normales: $\\cos\\theta = \\frac{|\\vec{n}_1 \\cdot \\vec{n}_2|}{\\lVert \\vec{n}_1 \\rVert\\,\\lVert \\vec{n}_2 \\rVert}$.', 'La recta de intersección tiene director $\\vec{n}_1 \\times \\vec{n}_2$; un punto se obtiene fijando una coordenada y resolviendo el sistema.'],
        steps: [
          { text: `Normales $\\vec{n}_1 = ${vtex(n1)}$, $\\vec{n}_2 = ${vtex(n2)}$: no son paralelas, así que los planos se cortan.`, math: `\\vec{n}_1 \\cdot \\vec{n}_2 = ${dotTex(n1, n2)} = ${dot(n1, n2)}${kind === 'perp' ? ' \\;\\Rightarrow\\; \\text{perpendiculares}' : ''}` },
          { text: 'Ángulo:', math: `\\cos\\theta = \\frac{|${dot(n1, n2)}|}{${sqrtTex(norm2(n1))}\\,${sqrtTex(norm2(n2))}} \\approx ${dec(c, 4)} \\;\\Rightarrow\\; \\theta \\approx ${dec(ang)}^{\\circ}` },
          { text: 'Director de la recta:', math: crossSteps(n1, n2, '\\vec{n}_1 \\times \\vec{n}_2') },
          { text: `Un punto común (resolviendo el sistema con una coordenada fija): $${named('X', ...X)}$. La recta:`, math: `${paramTex3(X, u)} \\quad\\Longleftrightarrow\\quad ${symTex(X, u)}` },
          { text: 'Gráfica:', plot: plot3(fit3([X, add(X, u)]), [patch(X, n1, 2.5), patch(X, n2, 2.5), { t: 'path', pts: [sub(X, scale(3 / Math.hypot(...u), u)), add(X, scale(3 / Math.hypot(...u), u))], mark: true }, { t: 'pt', p: X, label: 'X' }]) },
        ],
      });
    }
    // Difícil: recta y plano (intersección y ángulo), o recta paralela al plano (distancia).
    const n = normInts(rv(r, 3));
    const X = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], D = -dot(n, X);
    let u: number[];
    do { u = rv(r, 3); } while (dot(u, n) === 0);
    const t0 = r.nz(-2, 2), P = sub(X, scale(t0, u));
    const s = Math.abs(dot(u, n)) / Math.sqrt(norm2(u) * norm2(n)), ang = deg(Math.asin(Math.min(1, s)));
    const A = dot(n, P) + D, B = dot(n, u);
    return multiExercise(base, {
      prompt: 'Halla el punto donde la recta $\\ell$ corta al plano $\\Pi$, el valor del parámetro en ese punto y el ángulo entre la recta y el plano (en grados).',
      given: [`$\\ell:\\ ${paramTex3(P, u)}$`, `$\\Pi:\\ ${planeEq(n[0], n[1], n[2], D)}$`],
      parts: [
        part('p', 'Intersección', 'Punto de intersección', vecAns(X, 'Punto de intersección', { noun: 'punto' }), pt(...X)),
        part('t', 'Parámetro', 'Valor de $t$', realAns(String(t0), 'Valor de $t$'), String(t0)),
        part('a', 'Ángulo', 'Ángulo entre la recta y el plano (grados)', angleAns(ang, 'Ángulo (grados)'), `${dec(ang)}^{\\circ}`),
      ],
      hints: ['Sustituye las paramétricas en la ecuación del plano y despeja $t$.', 'El ángulo con el plano es el complemento del ángulo con la normal: $\\sin\\varphi = \\frac{|\\vec{u} \\cdot \\vec{n}|}{\\lVert \\vec{u} \\rVert\\,\\lVert \\vec{n} \\rVert}$.'],
      steps: [
        { text: 'Sustituimos $x(t)$, $y(t)$, $z(t)$ en el plano:', math: `\\begin{aligned} &${n.flatMap((c, i) => (c === 0 ? [] : [{ c, i }])).map(({ c, i }, j) => `${c < 0 ? (j ? '- ' : '-') : j ? '+ ' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\left(${comb([[P[i], ''], [u[i], 't']]) || '0'}\\right)`).join(' ').trim()}${D === 0 ? '' : ` ${D < 0 ? '-' : '+'} ${Math.abs(D)}`} = 0 \\\\ &\\Rightarrow\\; ${comb([[B, 't'], [A, '']])} = 0 \\;\\Rightarrow\\; t = ${t0} \\end{aligned}` },
        { text: `Con $t = ${t0}$:`, math: pt(...X) },
        { text: `Ángulo: $\\vec{u} = ${vtex(u)}$, $\\vec{n} = ${vtex(n)}$.`, math: `\\sin\\varphi = \\frac{|${dot(u, n)}|}{${sqrtTex(norm2(u))}\\,${sqrtTex(norm2(n))}} \\approx ${dec(s, 4)} \\;\\Rightarrow\\; \\varphi \\approx ${dec(ang)}^{\\circ}` },
        { text: 'Gráfica:', plot: plot3(fit3([X, P]), [patch(X, n, 3), { t: 'path', pts: [sub(X, scale(3 / Math.hypot(...u), u)), add(X, scale(3 / Math.hypot(...u), u))], mark: true, label: 'ℓ' }, { t: 'pt', p: X, label: 'X' }]) },
      ],
    });
  },
};

export const planeGenerators: Generator[] = [planeEqs, planePositions];
