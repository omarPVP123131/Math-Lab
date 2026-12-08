// La recta en el espacio (Unidad 4 de la guía oficial, contenidos 4.2–4.4; segundo parcial, reactivo 1): ecuaciones
// vectorial, paramétricas y simétricas por dos puntos; posición relativa de dos rectas (se cortan, paralelas, se cruzan),
// intersección, ángulo, distancia entre rectas y distancia de un punto a una recta con el pie de la perpendicular.
import type { Generator, AnswerSpec, ChoiceOption, PlotItem, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { type Base, multiExercise, q, pt, named, comb, shift, dec, vecAns, realAns, angleAns, part, plot3, fit3, dot, cross, sub, add, scale, norm2, vtex, dotTex, crossSteps, normTex, root, approxTex, deg, gcdAll, type Real, sqrtTex, tupleSrc } from '../shared';

const rv = (r: Rng, m = 4): number[] => { for (;;) { const v = [r.int(-m, m), r.int(-m, m), r.int(-m, m)]; if (v.some(x => x !== 0) && gcdAll(v) === 1) return v; } };
const lin = (p: number, a: number, t = 't') => comb([[p, ''], [a, t]]) || '0';
export const paramTex3 = (P: number[], u: number[], t = 't') => ['x', 'y', 'z'].map((v, i) => `${v} = ${lin(P[i], u[i], t)}`).join(',\\quad ');
export const vectorTex3 = (P: number[], u: number[], t = 't') => `\\vec{r}(${t}) = ${vtex(P)} + ${t}${vtex(u)}`;
/** Forma simétrica; las componentes nulas del director quedan como «x = c». */
export function symTex(P: number[], u: number[]): string {
  const vs = ['x', 'y', 'z'];
  const fr = vs.flatMap((v, i) => (u[i] === 0 ? [] : [u[i] === 1 ? shift(v, P[i]) : `\\frac{${shift(v, P[i])}}{${u[i]}}`]));
  const fixed = vs.flatMap((v, i) => (u[i] === 0 ? [`${v} = ${P[i]}`] : []));
  // Con una sola componente no nula, la recta queda dada solo por las coordenadas fijas (paralela a un eje).
  return [fr.length > 1 ? fr.join(' = ') : '', ...fixed].filter(Boolean).join(',\\quad ');
}
export const lineParam = (P: number[], u: number[], label: string): AnswerSpec => {
  // Dos planos que contienen la recta: n ⟂ u.
  const [a, b] = basisPerp(u);
  return { kind: 'param', vars: ['x', 'y', 'z'], params: 1, on: [planeThrough(a, P), planeThrough(b, P)], label };
};
export const lineEqAns = (P: number[], u: number[], label: string, form = 'simétrica'): AnswerSpec => ({ kind: 'eq', vars: ['x', 'y', 'z'], affine: { point: P, dirs: [u] }, label, form });
const planeThrough = (n: number[], P: number[]) => `${comb([[n[0], 'x'], [n[1], 'y'], [n[2], 'z']])} = ${dot(n, P)}`;
function basisPerp(u: number[]): [number[], number[]] {
  const a = Math.abs(u[0]) <= Math.abs(u[1]) && Math.abs(u[0]) <= Math.abs(u[2]) ? [0, u[2], -u[1]] : Math.abs(u[1]) <= Math.abs(u[2]) ? [u[2], 0, -u[0]] : [u[1], -u[0], 0];
  return [a, cross(u, a)];
}
const lineFig = (lines: { P: number[]; u: number[]; label: string }[], pts: PlotItem[]) => {
  // Cada recta se dibuja de modo que abarque los puntos de la figura (proyectados sobre ella) y un poco más.
  const all = [...lines.map(l => l.P), ...pts.flatMap(i => (i.t === 'pt' ? [i.p] : []))];
  const span = (l: { P: number[]; u: number[] }) => {
    const ts = all.map(X => dot(sub(X, l.P), l.u) / norm2(l.u)), pad = 1.5 / Math.hypot(...l.u);
    return [add(l.P, scale(Math.min(...ts) - pad, l.u)), add(l.P, scale(Math.max(...ts) + pad, l.u))];
  };
  const items: PlotItem[] = [...lines.map((l): PlotItem => ({ t: 'path', pts: span(l), mark: true, label: l.label, src: `Line(${tupleSrc(l.P)}, ${tupleSrc(add(l.P, l.u))})` })), ...pts];
  return plot3(fit3(items.flatMap(i => (i.t === 'pt' ? [i.p] : i.t === 'path' ? i.pts : []))), items);
};

export const space3Line: Generator = {
  id: 'gs-line', topic: 'line3d', title: 'Ecuaciones de la recta en el espacio',
  description: 'Recta por dos puntos: vector director, ecuación vectorial, ecuaciones paramétricas y simétricas (como en el examen); puntos de la recta y pertenencia de un punto.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    let A: number[], B: number[];
    do { A = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; B = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; if (d >= 2 && r.bool(0.4)) B[r.int(0, 2)] = A[r.int(0, 2)]; } while (sub(B, A).every(x => x === 0) || (d === 1 && sub(B, A).some(x => x === 0)));
    const u = sub(B, A);
    const steps: Step[] = [
      { text: 'Vector director:', math: `\\vec{u} = \\overrightarrow{AB} = B - A = ${vtex(u)}` },
      { text: 'Ecuación vectorial $\\vec{r}(t) = A + t\\,\\vec{u}$:', math: vectorTex3(A, u) },
      { text: 'Ecuaciones paramétricas (cada componente):', math: paramTex3(A, u) },
      { text: u.some(x => x === 0) ? 'Simétricas: se despeja $t$ de cada ecuación con director distinto de 0; la coordenada con director 0 queda fija:' : 'Simétricas: despejamos $t$ de cada paramétrica e igualamos:', math: symTex(A, u) },
    ];
    const parts = [
      part('u', 'Vector director', 'Vector director $\\vec{u}$', vecAns(u, 'Vector director', { parallel: true }), vtex(u)),
      part('v', 'Ecuación vectorial', 'Ecuación vectorial $\\vec{r}(t)$', lineParam(A, u, 'Ecuación vectorial'), vectorTex3(A, u)),
      part('p', 'Paramétricas', 'Ecuaciones paramétricas', lineParam(A, u, 'Paramétricas'), paramTex3(A, u)),
      part('s', 'Simétricas', 'Ecuaciones simétricas', lineEqAns(A, u, 'Simétricas'), symTex(A, u)),
    ];
    const plot = lineFig([{ P: A, u, label: 'ℓ' }], [{ t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }]);
    if (d < 3) return multiExercise(base, {
      prompt: 'Para la recta que pasa por $A$ y $B$, halla un vector director, la ecuación vectorial, las ecuaciones paramétricas y las simétricas.',
      given: [`$${named('A', ...A)}$, $${named('B', ...B)}$`],
      parts: d === 1 ? parts : parts.slice(1),
      hints: ['$\\vec{u} = B - A$; cualquier múltiplo distinto de cero también sirve, y cualquier punto de la recta.', 'Simétricas: $\\frac{x - x_0}{a} = \\frac{y - y_0}{b} = \\frac{z - z_0}{c}$; si una componente del director es 0, esa coordenada queda fija.'],
      steps: [...steps, { text: 'Gráfica:', plot }],
    });
    // Difícil: además, punto para un valor de t y si un punto C está en la recta.
    const k = r.pick([-2, -1, 2, 3]), on = r.bool();
    const C = on ? add(A, scale(k, u)) : add(add(A, scale(k, u)), basisPerp(u)[0].map(x => Math.sign(x)));
    const tVals = u.map((x, i) => (x === 0 ? null : q(C[i] - A[i], x)));
    const YN: ChoiceOption[] = [{ id: 'si', label: 'Sí está' }, { id: 'no', label: 'No está' }];
    const half = q(1, 2);
    const M = A.map((x, i) => q(x).add(half.mul(q(u[i]))));
    return multiExercise(base, {
      prompt: 'Para la recta que pasa por $A$ y $B$, da las ecuaciones paramétricas y simétricas, el punto medio del segmento $\\overline{AB}$ (que corresponde a $t = \\frac{1}{2}$) e indica si el punto $C$ está en la recta.',
      given: [`$${named('A', ...A)}$, $${named('B', ...B)}$, $${named('C', ...C)}$`],
      parts: [parts[2], parts[3], part('m', 'Punto medio', 'Punto medio de $\\overline{AB}$', vecAns(M, 'Punto medio', { noun: 'punto' }), pt(...M)), part('c', 'Pertenencia de $C$', '¿Está $C$ en la recta?', { kind: 'choice', options: YN, correct: on ? 'si' : 'no' }, on ? '\\text{Sí está}' : '\\text{No está}')],
      hints: ['Con $t = \\frac{1}{2}$ en $\\vec{r}(t) = A + t\\,\\overrightarrow{AB}$ se obtiene el punto medio.', 'Sustituye $C$ en las paramétricas: está en la recta si el mismo $t$ cumple las tres.'],
      steps: [...steps.slice(0, 1), steps[2], steps[3],
        { text: 'Punto medio ($t = \\frac{1}{2}$):', math: `M = ${vtex(A)} + \\frac{1}{2}${vtex(u)} = ${pt(...M)}` },
        { text: 'Despejamos $t$ con las coordenadas de $C$ en cada paramétrica:', math: tVals.map((tv, i) => (tv === null ? `${'xyz'[i]}:\\ ${C[i]} ${C[i] === A[i] ? '=' : '\\ne'} ${A[i]}` : `t_{${'xyz'[i]}} = \\frac{${C[i]} - ${A[i] < 0 ? `(${A[i]})` : A[i]}}{${u[i]}} = ${tv.tex()}`)).join(', \\quad ') },
        { text: on ? `El mismo valor $t = ${k}$ cumple las tres: $C$ está en la recta.` : 'No hay un mismo $t$ que cumpla las tres: $C$ no está en la recta.' },
        { text: 'Gráfica:', plot: lineFig([{ P: A, u, label: 'ℓ' }], [{ t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }, { t: 'pt', p: C, label: 'C' }]) }],
    });
  },
};

const POS: ChoiceOption[] = [{ id: 'cut', label: 'Se cortan' }, { id: 'par', label: 'Paralelas distintas' }, { id: 'skew', label: 'Se cruzan' }, { id: 'same', label: 'Coincidentes' }];
const posLabel = (id: string) => POS.find(o => o.id === id)!.label;

export const space3Rel: Generator = {
  id: 'gs-rel', topic: 'line3d', title: 'Posiciones, ángulos y distancias entre rectas',
  description: 'Intersección y ángulo de dos rectas del espacio, posición relativa (se cortan, paralelas o se cruzan) con la distancia entre ellas, y distancia de un punto a una recta con el pie de la perpendicular.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d === 1) {
      let u: number[], v: number[];
      do { u = rv(r, 3); v = rv(r, 3); } while (cross(u, v).every(x => x === 0));
      const X = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], t0 = r.nz(-2, 2), s0 = r.nz(-2, 2);
      const P = sub(X, scale(t0, u)), Q = sub(X, scale(s0, v));
      const c = Math.abs(dot(u, v)) / Math.sqrt(norm2(u) * norm2(v)), ang = deg(Math.acos(Math.min(1, c)));
      return multiExercise(base, {
        prompt: 'Las rectas $\\ell_1$ y $\\ell_2$ se cortan. Halla el punto de intersección y el ángulo agudo entre ellas (en grados).',
        given: [`$\\ell_1:\\ ${paramTex3(P, u)}$`, `$\\ell_2:\\ ${paramTex3(Q, v, 's')}$`],
        parts: [part('p', 'Intersección', 'Punto de intersección', vecAns(X, 'Punto de intersección', { noun: 'punto' }), pt(...X)), part('a', 'Ángulo', 'Ángulo agudo (grados)', angleAns(ang, 'Ángulo agudo (grados)'), `${dec(ang)}^{\\circ}`)],
        hints: ['Iguala las coordenadas: son 3 ecuaciones con 2 incógnitas ($t$, $s$); resuelve con dos y comprueba la tercera.', 'El ángulo entre rectas es el de sus directores, con valor absoluto en el producto punto.'],
        steps: [
          { text: 'Igualamos coordenadas y resolvemos:', math: `\\begin{cases} ${lin(P[0], u[0])} = ${lin(Q[0], v[0], 's')} \\\\ ${lin(P[1], u[1])} = ${lin(Q[1], v[1], 's')} \\\\ ${lin(P[2], u[2])} = ${lin(Q[2], v[2], 's')} \\end{cases} \\;\\Rightarrow\\; t = ${t0},\\ s = ${s0}` },
          { text: 'Sustituyendo en $\\ell_1$:', math: pt(...X) },
          { text: `Ángulo entre los directores $\\vec{u} = ${vtex(u)}$ y $\\vec{v} = ${vtex(v)}$:`, math: `\\cos\\theta = \\frac{|${dot(u, v)}|}{${sqrtTex(norm2(u))}\\,${sqrtTex(norm2(v))}} \\approx ${dec(c, 4)} \\;\\Rightarrow\\; \\theta \\approx ${dec(ang)}^{\\circ}` },
          { text: 'Gráfica:', plot: lineFig([{ P: X, u, label: 'ℓ₁' }, { P: X, u: v, label: 'ℓ₂' }], [{ t: 'pt', p: X, label: 'P' }]) },
        ],
      });
    }
    if (d === 2) {
      const kind = r.pick(['cut', 'par', 'skew', 'skew'] as const);
      const u = rv(r, 3);
      let v = rv(r, 3), P = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], Q: number[];
      if (kind === 'par') { v = scale(r.pick([1, -1, 2]), u); do { Q = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; } while (cross(sub(Q, P), u).every(x => x === 0)); }
      else {
        while (cross(u, v).every(x => x === 0)) v = rv(r, 3);
        const n = cross(u, v);
        if (kind === 'cut') { const t0 = r.nz(-2, 2), s0 = r.nz(-2, 2); const X = add(P, scale(t0, u)); Q = sub(X, scale(s0, v)); }
        else { do { Q = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; } while (dot(sub(Q, P), n) === 0); }
      }
      const w = sub(Q, P), n = cross(u, v);
      let dist: Real, how: Step;
      if (kind === 'par') {
        const c = cross(w, u); const rr = root(q(norm2(c), norm2(u))); dist = rr;
        how = { text: 'Paralelas: la distancia es la de un punto de $\\ell_2$ a $\\ell_1$, $d = \\frac{\\lVert \\overrightarrow{PQ} \\times \\vec{u} \\rVert}{\\lVert \\vec{u} \\rVert}$:', math: `\\overrightarrow{PQ} \\times \\vec{u} = ${vtex(c)}, \\qquad d = \\frac{${sqrtTex(norm2(c))}}{${sqrtTex(norm2(u))}} = ${approxTex(rr)}` };
      } else if (kind === 'cut') { dist = { tex: '0', v: 0 }; how = { text: 'Se cortan: la distancia es 0.' }; }
      else {
        const t = dot(w, n); const rr = root(q(t * t, norm2(n))); dist = rr;
        how = { text: 'Se cruzan: la distancia es la proyección de $\\overrightarrow{PQ}$ sobre la perpendicular común $\\vec{u} \\times \\vec{v}$:', math: `d = \\frac{|\\overrightarrow{PQ} \\cdot (\\vec{u} \\times \\vec{v})|}{\\lVert \\vec{u} \\times \\vec{v} \\rVert} = \\frac{|${dotTex(w, n)}|}{${sqrtTex(norm2(n))}} = \\frac{${Math.abs(t)}}{${sqrtTex(norm2(n))}} = ${approxTex(rr)}` };
      }
      const nz = !n.every(x => x === 0);
      return multiExercise(base, {
        prompt: 'Determina la posición relativa de las rectas $\\ell_1$ y $\\ell_2$ y la distancia entre ellas.',
        given: [`$\\ell_1:\\ ${paramTex3(P, u)}$`, `$\\ell_2:\\ ${paramTex3(Q, v, 's')}$`],
        parts: [part('k', 'Posición relativa', 'Posición relativa', { kind: 'choice', options: POS, correct: kind }, `\\text{${posLabel(kind)}}`), part('d', 'Distancia', 'Distancia entre las rectas', realAns(dist.tex, 'Distancia'), approxTex(dist))],
        hints: ['Si los directores son paralelos, las rectas son paralelas (o coincidentes). Si no, se cortan cuando $\\overrightarrow{PQ} \\cdot (\\vec{u} \\times \\vec{v}) = 0$ y se cruzan en otro caso.', 'Cruzadas: $d = \\frac{|\\overrightarrow{PQ} \\cdot (\\vec{u} \\times \\vec{v})|}{\\lVert \\vec{u} \\times \\vec{v} \\rVert}$.'],
        steps: [
          { text: `Puntos y directores: $P = ${vtex(P)}$, $\\vec{u} = ${vtex(u)}$; $Q = ${vtex(Q)}$, $\\vec{v} = ${vtex(v)}$; $\\overrightarrow{PQ} = ${vtex(w)}$.` },
          nz ? { text: '¿Paralelos? El producto cruz de los directores no es cero, así que no lo son:', math: crossSteps(u, v) } : { text: '$\\vec{v}$ es múltiplo de $\\vec{u}$: los directores son paralelos; como $Q$ no está en $\\ell_1$, las rectas son paralelas distintas.' },
          ...(nz ? [{ text: `Triple producto (coplanaridad): ${dot(w, n) === 0 ? 'es 0, las rectas son coplanares y se cortan.' : 'no es 0, las rectas no son coplanares: se cruzan.'}`, math: `\\overrightarrow{PQ} \\cdot (\\vec{u} \\times \\vec{v}) = ${dotTex(w, n)} = ${dot(w, n)}` }] : []),
          how,
          { text: 'Gráfica:', plot: lineFig([{ P, u, label: 'ℓ₁' }, { P: Q, u: v, label: 'ℓ₂' }], [{ t: 'pt', p: P, label: 'P' }, { t: 'pt', p: Q, label: 'Q' }]) },
        ],
      });
    }
    // Difícil: distancia de un punto a una recta y pie de la perpendicular.
    const u = rv(r, 3), P = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
    // Pie H = P + t0 u entero; R = H + w con w ⟂ u.
    const t0 = r.nz(-2, 2), H = add(P, scale(t0, u));
    let w: number[];
    do { const [a, b] = basisPerp(u); w = add(scale(r.int(-2, 2), a.map(x => x / gcdAll(a))), scale(r.int(-1, 1), b.map(x => x / gcdAll(b)))); } while (w.every(x => x === 0) || norm2(w) > 150);
    const R = add(H, w);
    const PR = sub(R, P), c = cross(PR, u), dd = root(q(norm2(c), norm2(u)));
    return multiExercise(base, {
      prompt: 'Halla la distancia del punto $R$ a la recta $\\ell$ y el pie de la perpendicular (el punto de $\\ell$ más cercano a $R$).',
      given: [`$\\ell:\\ ${paramTex3(P, u)}$`, `$${named('R', ...R)}$`],
      parts: [part('d', 'Distancia', 'Distancia de $R$ a $\\ell$', realAns(dd.tex, 'Distancia'), approxTex(dd)), part('h', 'Pie de la perpendicular', 'Pie de la perpendicular $H$', vecAns(H, 'Pie de la perpendicular', { noun: 'punto' }), pt(...H))],
      hints: ['$d = \\frac{\\lVert \\overrightarrow{PR} \\times \\vec{u} \\rVert}{\\lVert \\vec{u} \\rVert}$, con $P$ un punto de la recta.', 'El pie es $H = P + t\\,\\vec{u}$ con $t = \\frac{\\overrightarrow{PR} \\cdot \\vec{u}}{\\lVert \\vec{u} \\rVert^{2}}$ (proyección).'],
      steps: [
        { text: `Punto de la recta $P = ${vtex(P)}$ y director $\\vec{u} = ${vtex(u)}$:`, math: `\\overrightarrow{PR} = ${vtex(PR)}` },
        { text: 'Producto cruz y distancia:', math: `\\overrightarrow{PR} \\times \\vec{u} = ${vtex(c)}, \\qquad d = \\frac{${sqrtTex(norm2(c))}}{${sqrtTex(norm2(u))}} = ${approxTex(dd)}` },
        { text: 'Pie de la perpendicular: proyectamos $\\overrightarrow{PR}$ sobre $\\vec{u}$:', math: `t = \\frac{${dot(PR, u)}}{${norm2(u)}} = ${t0}, \\qquad H = ${vtex(P)} + ${t0 < 0 ? `(${t0})` : t0}${vtex(u)} = ${pt(...H)}` },
        { text: 'Comprobación: $\\overrightarrow{HR} \\perp \\vec{u}$ y su longitud es la distancia.', math: `\\overrightarrow{HR} = ${vtex(w)}, \\quad \\overrightarrow{HR} \\cdot \\vec{u} = 0, \\quad \\lVert \\overrightarrow{HR} \\rVert = ${normTex(w).tex}` },
        { text: 'Gráfica:', plot: lineFig([{ P, u, label: 'ℓ' }], [{ t: 'path', pts: [R, H], dash: true }, { t: 'pt', p: R, label: 'R' }, { t: 'pt', p: H, label: 'H' }]) },
      ],
    });
  },
};

export const line3dGenerators: Generator[] = [space3Line, space3Rel];
