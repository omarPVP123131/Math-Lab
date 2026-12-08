// Ecuaciones paramétricas en el plano (Unidad 3 de la guía oficial, contenidos 3.1–3.3; segundo parcial, reactivo 5):
// recta en forma paramétrica y vectorial, cónicas (eliminar el parámetro y parametrizar), circunferencia y parábola en R³
// como en el examen, y la cicloide (punto para un valor del parámetro, altura máxima, ancho de un arco).
import type { Generator, AnswerSpec, ChoiceOption, PlotItem } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { type Base, multiExercise, mul, q, pt, named, comb, sq, shift, lineEq, normInts, dec, eqAns, vecAns, realAns, angleAns, part, fit2, plot2, fit3, plot3, curve, lineItem, circlePts, dot, norm2, deg, gcd, sqrtTex, sn, sumSrc } from '../shared';

const paramAns = (vars: string[], on: string[], label: string): AnswerSpec => ({ kind: 'param', vars, params: 1, on, label });
/** «3 + 2t», «-t», «5». */
const lin = (p: number, a: number, t = 't') => comb([[p, ''], [a, t]]) || '0';
const trig = (c: number, a: number, f: string) => comb([[c, ''], [a, `\\${f} t`]]) || '0';
const paramTex = (cs: string[], vars = ['x', 'y', 'z']) => cs.map((c, i) => `${vars[i]} = ${c}`).join(',\\quad ');

// ——— Recta ———

export const paramLine: Generator = {
  id: 'gpm-line', topic: 'parametric', title: 'La recta en forma paramétrica',
  description: 'De dos puntos a las ecuaciones paramétricas y vectorial de la recta, de las paramétricas a la ecuación cartesiana, puntos para un valor del parámetro e intersección y ángulo de dos rectas dadas en forma paramétrica.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const dir = (): number[] => { for (;;) { const v = [r.int(-5, 5), r.int(-5, 5)]; if (v.some(x => x !== 0) && gcd(v[0], v[1]) === 1) return v; } };
    const cart = (P: number[], u: number[]) => lineEq(u[1], -u[0], u[0] * P[1] - u[1] * P[0]);
    const fig = (lines: { P: number[]; u: number[]; label: string }[], pts: PlotItem[]) => {
      const box = fit2([...lines.flatMap(l => [l.P, [l.P[0] + l.u[0], l.P[1] + l.u[1]]]), ...pts.flatMap(p => (p.t === 'pt' ? [p.p] : []))]);
      return plot2(box, [...lines.flatMap(l => lineItem(l.u[1], -l.u[0], l.u[0] * l.P[1] - l.u[1] * l.P[0], box, { label: l.label })), ...pts]);
    };
    if (d === 1) {
      const P = [r.int(-5, 5), r.int(-5, 5)], u = dir(), k = r.nz(-3, 3);
      const Pk = [P[0] + k * u[0], P[1] + k * u[1]];
      const eq = cart(P, u);
      const solveT = u[0] !== 0 ? `t = \\frac{${shift('x', P[0])}}{${u[0]}}` : `t = \\frac{${shift('y', P[1])}}{${u[1]}}`;
      return multiExercise(base, {
        prompt: `Para la recta dada en forma paramétrica, halla su ecuación cartesiana (general) y el punto que corresponde a $t = ${k}$.`,
        display: paramTex([lin(P[0], u[0]), lin(P[1], u[1])]),
        parts: [part('e', 'Ecuación cartesiana', 'Ecuación cartesiana', eqAns(eq, 'Ecuación cartesiana'), eq), part('p', `Punto para $t = ${k}$`, `Punto para $t = ${k}$`, vecAns(Pk, `Punto para $t = ${k}$`, { noun: 'punto' }), pt(...Pk))],
        hints: ['Despeja $t$ de una ecuación y sustitúyelo en la otra (o usa que el vector director $(a, b)$ da la normal $(b, -a)$).', 'Para el punto, sustituye el valor de $t$ en las dos ecuaciones.'],
        steps: [
          u[0] === 0 || u[1] === 0
            ? { text: `Una coordenada no depende de $t$: la recta es ${u[0] === 0 ? 'vertical' : 'horizontal'}.`, math: eq }
            : { text: 'Despejamos $t$ de la primera ecuación y sustituimos en la segunda:', math: `${solveT} \\;\\Rightarrow\\; y = ${P[1] === 0 ? '' : `${P[1]} ${u[1] < 0 ? '-' : '+'} `}${P[1] === 0 && u[1] < 0 ? '-' : ''}${Math.abs(u[1]) === 1 ? '' : `${Math.abs(u[1])} \\cdot `}\\frac{${shift('x', P[0])}}{${u[0]}} \\;\\Rightarrow\\; ${eq}` },
          { text: `Con $t = ${k}$:`, math: `x = ${P[0]} + ${mul(u[0], k)} = ${Pk[0]}, \\qquad y = ${P[1]} + ${mul(u[1], k)} = ${Pk[1]}` },
          { text: 'Gráfica:', plot: fig([{ P, u, label: 'ℓ' }], [{ t: 'pt', p: P, label: 't=0' }, { t: 'pt', p: Pk, label: `t=${k}` }]) },
        ],
      });
    }
    if (d === 2) {
      let A: number[], B: number[];
      do { A = [r.int(-6, 6), r.int(-6, 6)]; B = [r.int(-6, 6), r.int(-6, 6)]; } while (A[0] === B[0] && A[1] === B[1]);
      const u = [B[0] - A[0], B[1] - A[1]];
      const eq = cart(A, u);
      const par = paramTex([lin(A[0], u[0]), lin(A[1], u[1])]);
      return multiExercise(base, {
        prompt: 'Halla unas ecuaciones paramétricas (o la ecuación vectorial) de la recta que pasa por $A$ y $B$, y su ecuación cartesiana.',
        given: [`$${named('A', ...A)}$ y $${named('B', ...B)}$`],
        parts: [part('p', 'Paramétricas', 'Ecuaciones paramétricas o vectorial', paramAns(['x', 'y'], [eq], 'Paramétricas'), par), part('e', 'Ecuación cartesiana', 'Ecuación cartesiana', eqAns(eq, 'Ecuación cartesiana'), eq)],
        hints: ['Vector director $\\vec{u} = \\overrightarrow{AB} = B - A$; la recta es $\\vec{r}(t) = A + t\\,\\vec{u}$.', 'Hay muchas parametrizaciones correctas: cualquier punto de la recta y cualquier múltiplo del vector director.'],
        steps: [
          { text: 'Vector director:', math: `\\vec{u} = \\overrightarrow{AB} = ${pt(...u)}` },
          { text: 'Ecuación vectorial y paramétricas:', math: `\\vec{r}(t) = ${pt(...A)} + t${pt(...u)} \\quad\\Longleftrightarrow\\quad ${par}` },
          { text: 'Eliminando $t$ (o con la normal $(u_2, -u_1)$ por $A$):', math: eq },
          { text: 'Gráfica:', plot: fig([{ P: A, u, label: 'ℓ' }], [{ t: 'pt', p: A, label: 'A' }, { t: 'pt', p: B, label: 'B' }]) },
        ],
      });
    }
    // Difícil: intersección y ángulo de dos rectas paramétricas.
    let u: number[], v: number[];
    do { u = dir(); v = dir(); } while (u[0] * v[1] - u[1] * v[0] === 0);
    const X = [r.int(-5, 5), r.int(-5, 5)], t0 = r.nz(-3, 3), s0 = r.nz(-3, 3);
    const P = [X[0] - t0 * u[0], X[1] - t0 * u[1]], R = [X[0] - s0 * v[0], X[1] - s0 * v[1]];
    const cosv = Math.abs(dot(u, v)) / Math.sqrt(norm2(u) * norm2(v));
    const ang = deg(Math.acos(Math.min(1, cosv)));
    return multiExercise(base, {
      prompt: 'Halla el punto de intersección de las rectas $\\ell_1$ y $\\ell_2$, los valores de los parámetros en ese punto y el ángulo agudo entre ellas (en grados).',
      given: [`$\\ell_1:\\ ${paramTex([lin(P[0], u[0]), lin(P[1], u[1])])}$`, `$\\ell_2:\\ ${paramTex([lin(R[0], v[0], 's'), lin(R[1], v[1], 's')])}$`],
      parts: [
        part('p', 'Intersección', 'Punto de intersección', vecAns(X, 'Punto de intersección', { noun: 'punto' }), pt(...X)),
        part('t', 'Parámetro $t$', 'Valor de $t$', realAns(String(t0), 'Valor de $t$'), String(t0)),
        part('s', 'Parámetro $s$', 'Valor de $s$', realAns(String(s0), 'Valor de $s$'), String(s0)),
        part('a', 'Ángulo', 'Ángulo agudo (grados)', angleAns(ang, 'Ángulo agudo (grados)'), `${dec(ang)}^{\\circ}`),
      ],
      hints: ['Iguala las $x$ y las $y$ de las dos rectas: queda un sistema de 2 ecuaciones en $t$ y $s$.', 'El ángulo entre las rectas es el de sus vectores directores: $\\cos\\theta = \\frac{|\\vec{u} \\cdot \\vec{v}|}{\\lVert \\vec{u} \\rVert\\,\\lVert \\vec{v} \\rVert}$.'],
      steps: [
        { text: 'Igualamos coordenadas:', math: `\\begin{cases} ${lin(P[0], u[0])} = ${lin(R[0], v[0], 's')} \\\\ ${lin(P[1], u[1])} = ${lin(R[1], v[1], 's')} \\end{cases} \\quad\\Longrightarrow\\quad t = ${t0},\\ s = ${s0}` },
        { text: 'Sustituyendo $t$ en $\\ell_1$ (o $s$ en $\\ell_2$):', math: `${pt(...X)}` },
        { text: `Vectores directores $\\vec{u} = ${pt(...u)}$ y $\\vec{v} = ${pt(...v)}$:`, math: `\\cos\\theta = \\frac{|${dot(u, v)}|}{${sqrtTex(norm2(u))}\\,${sqrtTex(norm2(v))}} \\approx ${dec(cosv, 4)} \\;\\Rightarrow\\; \\theta \\approx ${dec(ang)}^{\\circ}` },
        { text: 'Gráfica:', plot: fig([{ P, u, label: 'ℓ₁' }, { P: R, u: v, label: 'ℓ₂' }], [{ t: 'pt', p: X, label: 'P' }]) },
      ],
    });
  },
};

// ——— Cónicas ———

const KINDS: ChoiceOption[] = [{ id: 'circ', label: 'Circunferencia' }, { id: 'ell', label: 'Elipse' }, { id: 'par', label: 'Parábola' }, { id: 'hyp', label: 'Hipérbola' }];
const fr = (num: string, den: number) => (den === 1 ? num : `\\frac{${num}}{${den}}`);
const X0 = (h: number) => (h === 0 ? 'x^{2}' : sq('x', h)), Y0 = (k: number) => (k === 0 ? 'y^{2}' : sq('y', k));

function conicCase(r: Rng, kind: 'circ' | 'ell' | 'hyp' | 'par') {
  const h = r.int(-4, 4), k = r.int(-4, 4);
  if (kind === 'circ') {
    const R = r.int(1, 6);
    return { kind, par: [trig(h, R, 'cos'), trig(k, R, 'sin')], eq: `${X0(h)} + ${Y0(k)} = ${R * R}`, id: `\\cos^{2} t + \\sin^{2} t = 1`, why: `\\cos t = ${fr(shift('x', h), R)},\\quad \\sin t = ${fr(shift('y', k), R)}`, pts: circlePts(h, k, R), c: [h, k] };
  }
  if (kind === 'ell') {
    let a = r.int(2, 6), b = r.int(1, 5); while (a === b) b = r.int(1, 5);
    return { kind, par: [trig(h, a, 'cos'), trig(k, b, 'sin')], eq: `${fr(X0(h), a * a)} + ${fr(Y0(k), b * b)} = 1`, id: `\\cos^{2} t + \\sin^{2} t = 1`, why: `\\cos t = ${fr(shift('x', h), a)},\\quad \\sin t = ${fr(shift('y', k), b)}`, pts: curve(t => [h + a * Math.cos(t), k + b * Math.sin(t)], 0, 2 * Math.PI), c: [h, k] };
  }
  if (kind === 'hyp') {
    const a = r.int(1, 5), b = r.int(1, 5);
    const T = 1.2;
    return { kind, par: [trig(h, a, 'sec'), trig(k, b, 'tan')], eq: `${fr(X0(h), a * a)} - ${fr(Y0(k), b * b)} = 1`, id: `\\sec^{2} t - \\tan^{2} t = 1`, why: `\\sec t = ${fr(shift('x', h), a)},\\quad \\tan t = ${fr(shift('y', k), b)}`, pts: [...curve(t => [h + a / Math.cos(t), k + b * Math.tan(t)], -T, T)], pts2: curve(t => [h - a / Math.cos(t), k + b * Math.tan(t)], -T, T), c: [h, k] };
  }
  const a = r.nz(-2, 2);
  return { kind, par: [lin(h, 1), comb([[k, ''], [a, 't^{2}']]) || '0'], eq: `y ${k === 0 ? '' : k > 0 ? `- ${k}` : `+ ${-k}`} = ${a === 1 ? '' : a === -1 ? '-' : a}${X0(h)}`, id: '', why: `t = ${shift('x', h)}`, pts: curve(t => [h + t, k + a * t * t], -3, 3), c: [h, k] };
}

export const paramConic: Generator = {
  id: 'gpm-conic', topic: 'parametric', title: 'Cónicas en forma paramétrica',
  description: 'Eliminar el parámetro para obtener la ecuación cartesiana de una circunferencia, elipse, parábola o hipérbola, parametrizar una cónica, y la circunferencia y la parábola en $\\mathbb{R}^3$ (como en el examen).',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    if (d < 3) {
      const kind = d === 1 ? r.pick(['circ', 'par'] as const) : r.pick(['ell', 'hyp', 'circ', 'par'] as const);
      const c = conicCase(r, kind);
      const name = KINDS.find(o => o.id === kind)!.label;
      const box = fit2([...c.pts, ...(c.pts2 ?? [])].filter(p => Math.abs(p[0]) < 30 && Math.abs(p[1]) < 30), 1, 6);
      const plot = plot2(box, [{ t: 'path', pts: c.pts, closed: kind === 'circ' || kind === 'ell', mark: true }, ...(c.pts2 ? [{ t: 'path' as const, pts: c.pts2, mark: true }] : []), ...(kind === 'par' ? [] : [{ t: 'pt' as const, p: c.c, label: 'C' }])]);
      const elim = kind === 'par'
        ? { text: 'Despejamos $t$ de la ecuación de $x$ y sustituimos en la de $y$:', math: `${c.why} \\;\\Rightarrow\\; ${c.eq}` }
        : { text: `Despejamos ${kind === 'hyp' ? '$\\sec t$ y $\\tan t$' : '$\\cos t$ y $\\sin t$'} y usamos la identidad $${c.id}$:`, math: `${c.why} \\;\\Rightarrow\\; ${c.eq}` };
      const reverse = d === 2 && r.bool(0.4);
      if (reverse) return multiExercise(base, {
        prompt: `Da ${kind === 'par' ? 'el vértice' : 'el centro'} de la ${name.toLowerCase()} y escribe unas ecuaciones paramétricas de ella.`, display: c.eq,
        parts: [part('c', kind === 'par' ? 'Vértice' : 'Centro', kind === 'par' ? 'Vértice $V$' : 'Centro $C$', vecAns(c.c, kind === 'par' ? 'Vértice $V$' : 'Centro $C$', { noun: 'punto' }), pt(c.c[0], c.c[1])),
          part('p', 'Paramétricas', 'Ecuaciones paramétricas', paramAns(['x', 'y'], [c.eq], 'Paramétricas'), paramTex(c.par))],
        hints: [kind === 'hyp' ? 'Usa $\\sec^2 t - \\tan^2 t = 1$: $x = h + a\\sec t$, $y = k + b\\tan t$.' : kind === 'par' ? 'Toma $x = h + t$ y despeja $y$.' : 'Usa $\\cos^2 t + \\sin^2 t = 1$: $x = h + a\\cos t$, $y = k + b\\sin t$.'],
        steps: [{ text: `${kind === 'par' ? 'Vértice' : 'Centro'}: se lee de los términos $(x - h)$ y $(y - k)$ de la ecuación.`, math: `${kind === 'par' ? 'V' : 'C'} = ${pt(c.c[0], c.c[1])}` }, { text: 'Una parametrización (hay muchas):', math: paramTex(c.par) }, { text: 'Comprobación: al eliminar el parámetro se recupera la ecuación.', math: elim.math }, { text: 'Gráfica:', plot }],
      });
      return multiExercise(base, {
        prompt: 'Elimina el parámetro para hallar la ecuación cartesiana de la curva e identifica qué cónica es.',
        display: paramTex(c.par),
        parts: [part('e', 'Ecuación cartesiana', 'Ecuación cartesiana', eqAns(c.eq, 'Ecuación cartesiana'), c.eq), part('k', 'Tipo de cónica', 'Tipo de cónica', { kind: 'choice', options: KINDS, correct: kind }, `\\text{${name}}`)],
        hints: [kind === 'par' ? 'Despeja $t$ de una ecuación y sustitúyelo en la otra.' : 'Despeja las funciones trigonométricas y usa una identidad pitagórica.'],
        steps: [elim, { text: `Es una ${name.toLowerCase()}.` }, { text: 'Gráfica:', plot }],
      });
    }
    // Difícil, como el reactivo 5 del segundo parcial.
    if (r.bool()) {
      const h = r.int(-4, 4), k = r.int(-4, 4), zc = r.nz(-4, 4), R = r.int(2, 5);
      const circ = `${X0(h)} + ${Y0(k)} = ${R * R}`;
      const par = paramTex([trig(h, R, 'cos'), trig(k, R, 'sin'), String(zc)]);
      return multiExercise(base, {
        prompt: `Una circunferencia tiene centro $C$, radio $${R}$ y está en el plano $z = ${zc}$. Da su ecuación cartesiana en ese plano (en $x$, $y$) y unas ecuaciones paramétricas en $\\mathbb{R}^3$.`,
        given: [`$${named('C', h, k, zc)}$, $r = ${R}$`],
        parts: [part('e', 'Ecuación cartesiana', `Ecuación en $x$, $y$ (con $z = ${zc}$)`, { ...eqAns(circ, 'Ecuación cartesiana'), plane: { v: 'z', value: zc } } as AnswerSpec, `${circ},\\quad z = ${zc}`), part('p', 'Paramétricas', 'Ecuaciones paramétricas $x(t)$, $y(t)$, $z(t)$', paramAns(['x', 'y', 'z'], [circ, `z = ${zc}`], 'Paramétricas'), par)],
        hints: ['En el plano $z = c$ la circunferencia es $(x - h)^2 + (y - k)^2 = r^2$ junto con $z = c$.', 'Paramétricas: $x = h + r\\cos t$, $y = k + r\\sin t$, $z = c$, con $0 \\le t < 2\\pi$.'],
        steps: [
          { text: 'Ecuación cartesiana: la de la circunferencia en $x$, $y$, junto con la del plano.', math: `${circ}, \\qquad z = ${zc}` },
          { text: 'Paramétricas ($0 \\le t < 2\\pi$):', math: par },
          { text: 'Gráfica:', plot: plot3(fit3([[h - R, k - R, 0], [h + R, k + R, zc]]), [{ t: 'path', pts: curve(t => [h + R * Math.cos(t), k + R * Math.sin(t), zc], 0, 2 * Math.PI), closed: true, mark: true, src: `Curve(${sumSrc([[h, ''], [R, 'cos(t)']])}, ${sumSrc([[k, ''], [R, 'sin(t)']])}, ${sn(zc)}, t, 0, 2pi)` }, { t: 'pt', p: [h, k, zc], label: 'C' }]) },
        ],
      });
    }
    const a = r.nz(-2, 2), h = r.int(-3, 3), k = r.int(-4, 4), zc = r.int(-3, 3);
    const xs = lin(h, 1), ys = comb([[k, ''], [a, 't^{2}']]) || '0';
    const eq = `y ${k === 0 ? '' : k > 0 ? `- ${k}` : `+ ${-k}`} = ${a === 1 ? '' : a === -1 ? '-' : a}${X0(h)}`;
    const axis = `x = ${h},\\quad z = ${zc}`;
    return multiExercise(base, {
      prompt: 'Para la curva dada en forma paramétrica, halla su ecuación cartesiana en el plano donde está (en $x$, $y$), su vértice y su eje de simetría.',
      display: paramTex([xs, ys, String(zc)]),
      parts: [
        part('e', 'Ecuación cartesiana', `Ecuación en $x$, $y$ (con $z = ${zc}$)`, { ...eqAns(eq, 'Ecuación cartesiana'), plane: { v: 'z', value: zc } } as AnswerSpec, eq),
        part('v', 'Vértice', 'Vértice $V$', vecAns([h, k, zc], 'Vértice $V$', { noun: 'punto' }), pt(h, k, zc)),
        part('a', 'Eje', 'Eje de simetría (ecuaciones de la recta)', { kind: 'eq', vars: ['x', 'y', 'z'], affine: { point: [h, k, zc], dirs: [[0, 1, 0]] }, label: 'Eje de simetría' }, axis),
      ],
      hints: ['Despeja $t$ de $x(t)$ y sustitúyelo en $y(t)$; $z$ es constante, así que la curva está en un plano horizontal.', 'El vértice corresponde a $t = 0$; el eje es la recta vertical (en el plano) que pasa por él.'],
      steps: [
        { text: `Como $z = ${zc}$ siempre, la curva está en el plano $z = ${zc}$. Eliminamos $t$:`, math: `t = ${shift('x', h)} \\;\\Rightarrow\\; ${eq}` },
        { text: `Es una parábola que abre hacia ${a > 0 ? 'arriba' : 'abajo'} (en la dirección ${a > 0 ? 'positiva' : 'negativa'} del eje $y$); su vértice está en $t = 0$:`, math: `V = ${pt(h, k, zc)}` },
        { text: 'El eje pasa por el vértice en la dirección de $y$:', math: `${axis} \\quad\\Longleftrightarrow\\quad \\vec{r}(s) = ${pt(h, k, zc)} + s\\,(0,\\ 1,\\ 0)` },
        { text: 'Gráfica:', plot: plot3(fit3([[h - 2, k, zc], [h + 2, k + 4 * a, zc], [0, 0, 0]]), [{ t: 'path', pts: curve(t => [h + t, k + a * t * t, zc], -2, 2), mark: true, src: `Curve(${sumSrc([[h, ''], [1, 't']])}, ${sumSrc([[k, ''], [a, 't^2']])}, ${sn(zc)}, t, -2, 2)` }, { t: 'pt', p: [h, k, zc], label: 'V' }]) },
      ],
    });
  },
};

// ——— Cicloide ———

/** Ángulos con seno y coseno exactos: t = (p/q)π; sin, cos = (n/d)√k. */
const ANG: { p: number; q: number; s: [number, number, number]; c: [number, number, number] }[] = [
  { p: 1, q: 6, s: [1, 2, 1], c: [1, 2, 3] }, { p: 1, q: 4, s: [1, 2, 2], c: [1, 2, 2] }, { p: 1, q: 3, s: [1, 2, 3], c: [1, 2, 1] },
  { p: 1, q: 2, s: [1, 1, 1], c: [0, 1, 1] }, { p: 2, q: 3, s: [1, 2, 3], c: [-1, 2, 1] }, { p: 3, q: 4, s: [1, 2, 2], c: [-1, 2, 2] },
  { p: 5, q: 6, s: [1, 2, 1], c: [-1, 2, 3] }, { p: 1, q: 1, s: [0, 1, 1], c: [-1, 1, 1] }, { p: 7, q: 6, s: [-1, 2, 1], c: [-1, 2, 3] },
  { p: 4, q: 3, s: [-1, 2, 3], c: [-1, 2, 1] }, { p: 3, q: 2, s: [-1, 1, 1], c: [0, 1, 1] }, { p: 5, q: 3, s: [-1, 2, 3], c: [1, 2, 1] }, { p: 2, q: 1, s: [0, 1, 1], c: [1, 1, 1] },
];
const piTex = (v: Q) => { if (v.isZero()) return '0'; const n = v.n, d = v.d; const a = n < 0n ? -n : n; const top = `${a === 1n ? '' : a}\\pi`; return `${n < 0n ? '-' : ''}${d === 1n ? top : `\\frac{${top}}{${d}}`}`; };
const radTex = (v: Q, k: number) => { if (k === 1) return v.tex(); const n = v.n, d = v.d; const a = n < 0n ? -n : n; const top = `${a === 1n ? '' : a}\\sqrt{${k}}`; return `${n < 0n ? '-' : ''}${d === 1n ? top : `\\frac{${top}}{${d}}`}`; };
/** Suma de términos con signo («A - B + C»), omitiendo ceros. */
const sumTex = (ts: string[]) => ts.filter(t => t !== '0').reduce((acc, t) => (acc ? `${acc} ${t.startsWith('-') ? '-' : '+'} ${t.replace(/^-/, '')}` : t), '') || '0';
const tval = (a: typeof ANG[number]) => (a.p / a.q) * Math.PI;
const trigV = (x: [number, number, number]) => (x[0] / x[1]) * Math.sqrt(x[2]);

function cycloidPoint(R: number, a: typeof ANG[number]) {
  const rt = q(R * a.p, a.q), rs = q(R * a.s[0], a.s[1]), rc = q(R * a.c[0], a.c[1]);
  // x = R t − R sin t ; y = R − R cos t (con cos racional se junta con R).
  const x = sumTex([piTex(rt), radTex(rs.neg(), a.s[2])]);
  const y = a.c[2] === 1 ? q(R).sub(rc).tex() : sumTex([String(R), radTex(rc.neg(), a.c[2])]);
  const xv = R * (tval(a) - trigV(a.s)), yv = R * (1 - trigV(a.c));
  const tT = piTex(q(a.p, a.q));
  const sT = radTex(q(a.s[0], a.s[1]), a.s[2]), cT = radTex(q(a.c[0], a.c[1]), a.c[2]);
  return { x, y, xv, yv, tT, sT, cT };
}
function cycloidPlot(R: number, tv: number, P: number[], arches = 1) {
  const W = 2 * Math.PI * R * arches;
  const box = [-1, W + 1, -1, 2 * R + 1.5];
  const cx = R * tv;
  return plot2(box, [
    { t: 'path', pts: curve(t => [R * (t - Math.sin(t)), R * (1 - Math.cos(t))], 0, 2 * Math.PI * arches, 160), mark: true, src: `Curve(${R === 1 ? '' : sn(R)}(t - sin(t)), ${R === 1 ? '' : sn(R)}(1 - cos(t)), t, 0, ${sn(2 * arches)}pi)` },
    { t: 'path', pts: circlePts(cx, R, R), closed: true, dash: true },
    { t: 'path', pts: [[cx, R], P], dash: true },
    { t: 'pt', p: [cx, R], label: 'C' }, { t: 'pt', p: P, label: 'P' },
  ], `Cicloide de radio ${R}: un arco mide ${dec(W / arches)} de ancho y ${2 * R} de alto.`);
}

export const paramCycloid: Generator = {
  id: 'gpm-cyc', topic: 'parametric', title: 'La cicloide',
  description: 'Curva que describe un punto de una circunferencia que rueda sin resbalar: $x = r(t - \\sin t)$, $y = r(1 - \\cos t)$. Punto para un valor del parámetro, altura máxima, ancho de un arco y valores del parámetro para una altura dada.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const R = r.int(1, 6);
    const pool = d === 1 ? ANG.filter(a => a.q <= 2) : d === 2 ? ANG.filter(a => a.q > 2 && a.p / a.q < 1) : ANG.filter(a => a.q > 2);
    const a = r.pick(pool);
    const P = cycloidPoint(R, a);
    const display = `x = ${R === 1 ? '' : R}\\left(t - \\sin t\\right),\\quad y = ${R === 1 ? '' : R}\\left(1 - \\cos t\\right)`;
    const pointSteps = [
      { text: `Sustituimos $t = ${P.tT}$, con $\\sin t = ${P.sT}$ y $\\cos t = ${P.cT}$:`, math: `x = ${R}\\left(${P.tT} - ${P.sT.startsWith('-') ? `\\left(${P.sT}\\right)` : P.sT}\\right) = ${P.x} \\approx ${dec(P.xv)}, \\qquad y = ${R}\\left(1 - ${P.cT.startsWith('-') ? `\\left(${P.cT}\\right)` : P.cT}\\right) = ${P.y}${Number.isInteger(P.yv * 1e6) ? '' : ` \\approx ${dec(P.yv)}`}` },
    ];
    const ptParts = [part('x', 'Coordenada $x$', `Coordenada $x$ para $t = ${P.tT}$`, realAns(P.x, 'Coordenada $x$'), `${P.x} \\approx ${dec(P.xv)}`), part('y', 'Coordenada $y$', `Coordenada $y$ para $t = ${P.tT}$`, realAns(P.y, 'Coordenada $y$'), P.y)];
    const plot = cycloidPlot(R, tval(a), [P.xv, P.yv]);
    if (d < 3) {
      const extra = d === 1
        ? part('h', 'Altura máxima', 'Altura máxima de la cicloide', realAns(String(2 * R), 'Altura máxima', [{ value: [String(R)], message: 'Ese es el radio: el punto más alto está a un diámetro del suelo.' }]), String(2 * R))
        : part('w', 'Ancho de un arco', 'Ancho de un arco (distancia entre dos puntos consecutivos sobre el eje $x$)', realAns(`${2 * R}\\pi`, 'Ancho de un arco', [{ value: [`${R}\\pi`], message: 'Eso es medio arco: una vuelta completa recorre la circunferencia entera, $2\\pi r$.' }]), `${piTex(q(2 * R))} \\approx ${dec(2 * Math.PI * R)}`);
      return multiExercise(base, {
        prompt: `Una circunferencia de radio $${R}$ rueda sobre el eje $x$; un punto de ella describe la cicloide. Halla el punto que corresponde a $t = ${P.tT}$ y ${d === 1 ? 'la altura máxima que alcanza' : 'el ancho de un arco'}.`,
        display, parts: [...ptParts, extra],
        hints: ['Sustituye el valor de $t$ en las dos ecuaciones (en radianes).', d === 1 ? 'La altura $y = r(1 - \\cos t)$ es máxima cuando $\\cos t = -1$.' : 'Un arco corresponde a una vuelta completa: $t$ va de $0$ a $2\\pi$.'],
        steps: [...pointSteps, d === 1
          ? { text: '$y$ es máxima cuando $\\cos t = -1$ ($t = \\pi$):', math: `y_{\\max} = ${R}\\left(1 - (-1)\\right) = ${2 * R}` }
          : { text: 'Un arco va de $t = 0$ a $t = 2\\pi$ ($y = 0$ en ambos):', math: `x(2\\pi) - x(0) = ${R}\\left(2\\pi - 0\\right) = ${piTex(q(2 * R))} \\approx ${dec(2 * Math.PI * R)}` },
        { text: 'Gráfica:', plot }],
      });
    }
    // Difícil: valores de t en [0, 2π) para una altura dada, más el punto y el centro de la rueda.
    const H = r.pick([{ y: q(R, 2), cos: '\\frac{1}{2}', ts: [q(1, 3), q(5, 3)] }, { y: q(R), cos: '0', ts: [q(1, 2), q(3, 2)] }, { y: q(3 * R, 2), cos: '-\\frac{1}{2}', ts: [q(2, 3), q(4, 3)] }]);
    return multiExercise(base, {
      prompt: `Para la cicloide de radio $${R}$: halla el punto para $t = ${P.tT}$, el centro de la rueda en ese instante y los valores de $t$ en $[0, 2\\pi)$ en los que el punto está a la altura $y = ${H.y.tex()}$.`,
      display,
      parts: [...ptParts,
        part('c', 'Centro de la rueda', `Centro de la rueda para $t = ${P.tT}$`, vecAns([piTex(q(R * a.p, a.q)), String(R)], 'Centro de la rueda', { noun: 'punto', approx: 0.01 }), pt(piTex(q(R * a.p, a.q)), R)),
        part('t', 'Valores de $t$', `Valores de $t$ con $y = ${H.y.tex()}$`, { kind: 'reals', targets: H.ts.map(v => piTex(v)), label: 'Valores de $t$', approx: 0.01 }, H.ts.map(piTex).join(',\\ '))],
      hints: ['La rueda avanza lo que ha girado: su centro está en $(rt, r)$.', `Iguala $y(t) = ${H.y.tex()}$ y despeja $\\cos t$; en $[0, 2\\pi)$ hay dos soluciones.`],
      steps: [...pointSteps,
        { text: 'Sin resbalar, la rueda avanza la longitud de arco girada, $rt$; su centro está a la altura $r$:', math: `C = \\left(${R}\\cdot ${P.tT},\\ ${R}\\right) = ${pt(piTex(q(R * a.p, a.q)), R)}` },
        { text: 'Altura dada:', math: `${R}\\left(1 - \\cos t\\right) = ${H.y.tex()} \\;\\Rightarrow\\; \\cos t = ${H.cos} \\;\\Rightarrow\\; t = ${H.ts.map(piTex).join(' \\ \\text{o}\\ ')}` },
        { text: 'Gráfica:', plot }],
    });
  },
};

export const parametricGenerators: Generator[] = [paramLine, paramConic, paramCycloid];
void normInts; void Q;
