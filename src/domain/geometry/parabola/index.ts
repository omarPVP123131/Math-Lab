// La parábola (Unidad 1; primer parcial): vértice, foco, lado recto y directriz a partir de la ecuación (ordinaria o
// general, completando el cuadrado), y ecuación a partir de sus elementos (vértice y foco, foco y directriz, vértice
// y un punto), en forma ordinaria o general.
import type { Generator, Step, PlotItem, GraphAnswerSpec, GraphTarget, Difficulty, Exercise } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { type Base, multiExercise, q, par, pt, named, comb, sq, shift, eqAns, vecAns, realAns, part, fit2, plot2, curve, lineItem, sqSrc, sn } from '../shared';

/** Parábola: vértice (h, k), parámetro p (foco a distancia p del vértice) y eje vertical u horizontal. */
interface Par { h: Q; k: Q; p: Q; vert: boolean }

const fourP = (c: Par) => c.p.mul(q(4));
/** «(x - h)^{2} = 12(y - 1)», «y^{2} = -20x». */
export function ordinaryP(c: Par): string {
  const [u, a, v, b] = c.vert ? ['x', c.h, 'y', c.k] : ['y', c.k, 'x', c.h];
  const f = fourP(c);
  const right = b.isZero() ? `${f.isOne() ? '' : f.eq(q(-1)) ? '-' : f.tex()}${v}` : f.isOne() ? shift(v, b) : `${f.eq(q(-1)) ? '-' : f.tex()}\\left(${shift(v, b)}\\right)`;
  return `${sq(u, a)} = ${right}`;
}
/** Forma general con coeficientes enteros. */
export function generalP(c: Par): string {
  const f = fourP(c);
  const [h, k] = [c.h, c.k];
  // vertical: x² − 2hx − 4p y + h² + 4pk = 0 ; horizontal: y² − 2ky − 4p x + k² + 4ph = 0
  const cs = c.vert ? [q(1), h.mul(q(-2)), f.neg(), h.mul(h).add(f.mul(k))] : [q(1), k.mul(q(-2)), f.neg(), k.mul(k).add(f.mul(h))];
  const den = cs.reduce((m, x) => lcm(m, Number(x.d)), 1);
  const [a, b, cc, d] = cs.map(x => x.mul(q(den)));
  return c.vert ? `${comb([[a, 'x^{2}'], [b, 'x'], [cc, 'y'], [d, '']])} = 0` : `${comb([[a, 'y^{2}'], [b, 'y'], [cc, 'x'], [d, '']])} = 0`;
}
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const focus = (c: Par) => (c.vert ? [c.h, c.k.add(c.p)] : [c.h.add(c.p), c.k]);
export const directrix = (c: Par) => (c.vert ? `y = ${c.k.sub(c.p).tex()}` : `x = ${c.h.sub(c.p).tex()}`);
const axis = (c: Par) => (c.vert ? `x = ${c.h.tex()}` : `y = ${c.k.tex()}`);
const opens = (c: Par) => (c.vert ? (c.p.sign() > 0 ? 'hacia arriba' : 'hacia abajo') : c.p.sign() > 0 ? 'hacia la derecha' : 'hacia la izquierda');

export function parabolaPlot(c: Par, extra: PlotItem[] = []) {
  const [h, k, p] = [c.h.toNumber(), c.k.toNumber(), c.p.toNumber()];
  const F = focus(c).map(x => x.toNumber());
  const ends = c.vert ? [[h - 2 * p, k + p], [h + 2 * p, k + p]] : [[h + p, k - 2 * p], [h + p, k + 2 * p]];
  const box = fit2([[h, k], F, ...ends, c.vert ? [h, k - p] : [h - p, k]], 1.5, 8);
  const T = (box[1] - box[0]) * 1.5;
  const pts = curve(t => (c.vert ? [h + t, k + (t * t) / (4 * p)] : [h + (t * t) / (4 * p), k + t]), -T, T, 160);
  const dir = c.vert ? lineItem(0, 1, -(k - p), box, { dash: true, label: 'directriz' }) : lineItem(1, 0, -(h - p), box, { dash: true, label: 'directriz' });
  const k4 = 4 * p === 1 ? '' : 4 * p === -1 ? '-' : sn(4 * p);
  const lin = (v: string, c0: number) => `${k4}${c0 ? `(${v} ${c0 > 0 ? '-' : '+'} ${sn(Math.abs(c0))})` : v}`;
  const src = c.vert ? `${sqSrc('x', h)} = ${lin('y', k)}` : `${sqSrc('y', k)} = ${lin('x', h)}`;
  return plot2(box, [{ t: 'path', pts, mark: true, src }, ...dir, { t: 'path', pts: ends, dash: true }, { t: 'pt', p: [h, k], label: 'V' }, { t: 'pt', p: F, label: 'F' }, ...extra], `Parábola con vértice (${c.h.tex()}, ${c.k.tex()}) que abre ${opens(c)}.`);
}

function randPar(r: Rng, d: number): Par {
  const vert = r.bool();
  const p = d === 1 ? q(r.pick([1, 2, 3, 4, 5, -1, -2, -3, -4, -5])) : r.bool(0.7) ? q(r.nz(-5, 5)) : q(r.pick([1, 3, 5, -1, -3, -5, 6, -6, 2, -2]), r.pick([2, 4]));
  const h = d === 1 ? Q.ZERO : q(r.int(-7, 7)), k = d === 1 ? Q.ZERO : q(r.int(-7, 7));
  return { h, k, p, vert };
}

/** Pasos para pasar de la general a la ordinaria completando el cuadrado. */
function completeSteps(c: Par): Step[] {
  const f = fourP(c);
  const [u, a, v, b] = c.vert ? ['x', c.h, 'y', c.k] : ['y', c.k, 'x', c.h];
  return [
    { text: `Dejamos los términos en $${u}$ de un lado y pasamos lo demás al otro:`, math: `${comb([[1, `${u}^{2}`], [a.mul(q(-2)), u]])} = ${comb([[f, v], [a.mul(a).add(f.mul(b)).neg(), '']])}` },
    { text: `Completamos el cuadrado sumando $${par(a)}^{2} = ${a.mul(a).tex()}$ en los dos lados y factorizamos:`, math: ordinaryP(c) },
  ];
}

const elementSteps = (c: Par): Step[] => {
  const f = fourP(c);
  const [F1, F2] = focus(c);
  return [
    { text: `Comparamos con $${c.vert ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$: el vértice es $(h, k)$ y $4p = ${f.tex()}$, así que $p = ${c.p.tex()}$. Abre ${opens(c)} y su eje es $${axis(c)}$.`, math: `V = ${pt(c.h, c.k)}, \\qquad p = \\frac{${f.tex()}}{4} = ${c.p.tex()}` },
    { text: `El foco está a $p$ unidades del vértice sobre el eje; la directriz, a $p$ unidades del otro lado:`, math: `F = ${c.vert ? `\\left(${c.h.tex()},\\ ${c.k.tex()} + ${par(c.p)}\\right)` : `\\left(${c.h.tex()} + ${par(c.p)},\\ ${c.k.tex()}\\right)`} = ${pt(F1, F2)}, \\qquad ${c.vert ? `y = ${c.k.tex()} - ${par(c.p)}` : `x = ${c.h.tex()} - ${par(c.p)}`} \\;\\Rightarrow\\; ${directrix(c)}` },
    { text: 'El lado recto mide $|4p|$:', math: `LR = \\left|${f.tex()}\\right| = ${f.abs().tex()}` },
  ];
};

export const parabolaElements: Generator = {
  id: 'gp-elem', topic: 'parabola', title: 'Elementos de la parábola',
  description: 'Vértice, foco, directriz y lado recto de una parábola dada en forma ordinaria o general (completando el cuadrado).',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = randPar(r, d);
    const f = fourP(c);
    const F = focus(c);
    const shown = d === 3 ? generalP(c) : d === 1 && r.bool(0.4) ? generalP(c) : ordinaryP(c);
    const dirOther = c.vert ? `y = ${c.k.add(c.p).tex()}` : `x = ${c.h.add(c.p).tex()}`;
    const parts = [
      ...(d > 1 ? [part('v', 'Vértice', 'Vértice $V$', vecAns([c.h, c.k], 'Vértice $V$', { noun: 'punto', traps: [{ value: [c.h.neg().tex(), c.k.neg().tex()], message: 'Revisa los signos: en $(x - h)^2$ el vértice tiene abscisa $h$.' }] }), pt(c.h, c.k))] : []),
      part('f', 'Foco', 'Foco $F$', vecAns(F, 'Foco $F$', { noun: 'punto', traps: [{ value: (c.vert ? [c.h, c.k.add(f)] : [c.h.add(f), c.k]).map(x => x.tex()), message: 'El foco está a $p$ del vértice, no a $4p$.' }, { value: (c.vert ? [c.h, c.k.sub(c.p)] : [c.h.sub(c.p), c.k]).map(x => x.tex()), message: 'El foco queda del lado hacia donde abre la parábola (según el signo de $p$).' }] }), pt(...F)),
      part('d', 'Directriz', 'Ecuación de la directriz', eqAns(directrix(c), 'Directriz', { traps: [{ value: dirOther, message: 'La directriz está del lado contrario al foco: a $p$ del vértice en sentido opuesto.' }] }), directrix(c)),
      part('l', 'Lado recto', 'Longitud del lado recto', realAns(f.abs().tex(), 'Lado recto', [{ value: [c.p.abs().tex()], message: 'El lado recto mide $|4p|$, no $|p|$.' }]), f.abs().tex()),
    ];
    return multiExercise(base, {
      prompt: d === 1 ? 'Para la parábola, halla el foco, la ecuación de la directriz y la longitud del lado recto.' : 'Para la parábola, halla el vértice, el foco, la ecuación de la directriz y la longitud del lado recto.',
      display: shown, parts,
      hints: [shown.includes('= 0') ? 'Completa el cuadrado para llegar a la forma ordinaria $(x - h)^2 = 4p(y - k)$ o $(y - k)^2 = 4p(x - h)$.' : 'Compara con $(x - h)^2 = 4p(y - k)$ o $(y - k)^2 = 4p(x - h)$ para leer el vértice y $p$.', 'Foco a $p$ del vértice hacia donde abre; directriz a $p$ del otro lado; lado recto $|4p|$.'],
      steps: [...(!shown.includes('= 0') ? [] : (c.vert ? c.h : c.k).isZero() ? [{ text: 'Despejamos el término cuadrático:', math: ordinaryP(c) }] : completeSteps(c)), ...elementSteps(c), { text: 'Gráfica (GeoGebra: escribe la ecuación tal cual):', plot: parabolaPlot(c) }],
    });
  },
};

export const parabolaEquation: Generator = {
  id: 'gp-eq', topic: 'parabola', title: 'Ecuación de la parábola',
  description: 'Ecuación ordinaria y general de la parábola a partir del vértice y el foco, del foco y la directriz, o del vértice, la dirección del eje y un punto.',
  generate(r, d, seed) {
    const base: Base = meta(this, seed, d);
    const c = randPar(r, d);
    const F = focus(c);
    const ord = ordinaryP(c), gen = generalP(c);
    const wrongP: Par = { ...c, p: c.p.neg() };
    const traps = [{ value: ordinaryP(wrongP), message: 'La parábola abre hacia el lado del foco: revisa el signo de $p$.' }, { value: ordinaryP({ ...c, p: c.p.div(q(4)) }), message: 'El coeficiente es $4p$, no $p$.' }];
    const final: Step[] = [{ text: 'Forma ordinaria y, desarrollando, forma general:', math: `${ord} \\quad\\Longleftrightarrow\\quad ${gen}` }, { text: 'Gráfica:', plot: parabolaPlot(c) }];
    if (d < 3) {
      const byFocusDir = d === 2 && r.bool(0.5);
      const given = byFocusDir ? [`Foco $${named('F', ...F)}$`, `Directriz $${directrix(c)}$`] : [`Vértice $${named('V', c.h, c.k)}$`, `Foco $${named('F', ...F)}$`];
      const steps: Step[] = byFocusDir
        ? [{ text: 'El vértice es el punto medio entre el foco y la directriz (sobre el eje), y $p$ es la distancia (con signo) del vértice al foco:', math: `V = ${pt(c.h, c.k)}, \\qquad p = ${c.p.tex()}` }]
        : [{ text: `El foco y el vértice están sobre una recta ${c.vert ? 'vertical' : 'horizontal'}: el eje es ${c.vert ? 'vertical' : 'horizontal'} y $p$ es la distancia con signo del vértice al foco:`, math: `p = ${c.vert ? `${F[1].tex()} - ${par(c.k)}` : `${F[0].tex()} - ${par(c.h)}`} = ${c.p.tex()}, \\qquad 4p = ${fourP(c).tex()}` }];
      return { ...base, prompt: 'Halla la ecuación de la parábola (en forma ordinaria o general).', given, answer: eqAns(gen, 'Ecuación de la parábola', { traps }), answerTex: `${ord} \\quad\\text{o}\\quad ${gen}`, hints: [byFocusDir ? 'El vértice está a la mitad entre el foco y la directriz.' : 'Si el foco está arriba o abajo del vértice, el eje es vertical: $(x - h)^2 = 4p(y - k)$.', 'Desarrolla la forma ordinaria para obtener la general.'], steps: [...steps, ...final] };
    }
    // Difícil: vértice, dirección del eje y un punto de la parábola.
    let P: [number, number];
    do { P = [r.int(-8, 8), r.int(-8, 8)]; } while ((c.vert ? P[0] === c.h.toNumber() || P[1] === c.k.toNumber() : P[1] === c.k.toNumber() || P[0] === c.h.toNumber()));
    const u = c.vert ? q(P[0]).sub(c.h) : q(P[1]).sub(c.k), v = c.vert ? q(P[1]).sub(c.k) : q(P[0]).sub(c.h);
    const f4 = u.mul(u).div(v);
    const cc: Par = { ...c, p: f4.div(q(4)) };
    const ord2 = ordinaryP(cc), gen2 = generalP(cc), F2 = focus(cc);
    return multiExercise(base, {
      prompt: `Una parábola tiene vértice $V$, su eje es paralelo al eje $${c.vert ? 'y' : 'x'}$ y pasa por el punto $P$. Halla su ecuación y su foco.`,
      given: [`$${named('V', c.h, c.k)}$, $${named('P', ...P)}$`],
      parts: [part('e', 'Ecuación', 'Ecuación (ordinaria o general)', eqAns(gen2, 'Ecuación'), gen2), part('f', 'Foco', 'Foco $F$', vecAns(F2, 'Foco $F$', { noun: 'punto' }), pt(...F2))],
      hints: [`Con eje paralelo al eje $${c.vert ? 'y' : 'x'}$: $${c.vert ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$. Sustituye $P$ para despejar $4p$.`],
      steps: [
        { text: `Forma ordinaria con el vértice dado; sustituimos $P$ para hallar $4p$:`, math: `${c.vert ? `\\left(${P[0]} - ${par(c.h)}\\right)^{2} = 4p\\left(${P[1]} - ${par(c.k)}\\right)` : `\\left(${P[1]} - ${par(c.k)}\\right)^{2} = 4p\\left(${P[0]} - ${par(c.h)}\\right)`} \\;\\Rightarrow\\; ${u.mul(u).tex()} = 4p${par(v)} \\;\\Rightarrow\\; 4p = ${f4.tex()}` },
        { text: 'Ecuación ordinaria y general:', math: `${ord2} \\quad\\Longleftrightarrow\\quad ${gen2}` },
        { text: `El foco está a $p = ${cc.p.tex()}$ del vértice sobre el eje:`, math: `F = ${pt(...F2)}` },
        { text: 'Gráfica:', plot: parabolaPlot(cc, [{ t: 'pt', p: P, label: 'P' }]) },
      ],
    });
  },
};

// ——— Graficar la parábola (respuesta graficada) ———

export const graphParabola: Generator = {
  id: 'gg-parab', topic: 'parabola', title: 'Grafica la parábola',
  description: 'Graficar una parábola colocando su vértice y su foco: a partir de la ecuación con vértice en el origen, de la ordinaria, de la general (completando el cuadrado) o del vértice y un punto por el que pasa.',
  generate(r, t, seed) { return buildGraphParabola(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildGraphParabola(r, 1, seed); },
};

function buildGraphParabola(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gg-parab', seed, difficulty: d };
  const vert = r.bool();
  const box = [-9, 9, -9, 9];
  let h = 0, k = 0, f4: number;
  let A: number[] | null = null;
  if (d === 1) f4 = 4 * r.pick([1, 2, -1, -2]);
  else if (d === 4) {
    // Vértice y un punto: (Δu)² = 4p·Δv con 4p par, para que el foco quede en la cuadrícula de 0.5.
    const [du, f] = r.pick([[2, 2], [2, 4], [4, 4], [4, 8], [6, 6]] as const);
    f4 = f * r.pick([1, -1]);
    h = r.int(-3, 3); k = r.int(-3, 3);
    const dv = (du * du) / f4, su = du * r.pick([1, -1]);
    if (Math.abs(dv) > 6) return buildGraphParabola(r, d, seed);
    A = vert ? [h + su, k + dv] : [k + dv, k + su].map((_, i) => (i === 0 ? h + dv : k + su));
  } else { f4 = 2 * r.pick([1, 2, 3, 4, -1, -2, -3, -4]); h = r.int(-4, 4); k = r.int(-4, 4); }
  const c: Par = { h: q(h), k: q(k), p: q(f4, 4), vert };
  const p = f4 / 4;
  const F = vert ? [h, k + p] : [h + p, k];
  const snap = Number.isInteger(p) ? 1 : 0.5;
  const target: GraphTarget = { t: 'parabola', names: ['V', 'F'], v: [h, k], f: F, what: 'la parábola' };
  const ord = ordinaryP(c), gen = generalP(c);
  const given = A ? [`A = (${A[0]}, ${A[1]})`] : undefined;
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], ...(given ? { given } : {}), label: 'Tu parábola' };
  const place = 'coloca $V$ en su vértice y $F$ en su foco';
  const pT = c.p.tex(), Ft = pt(...focus(c));
  const opens = vert ? (p > 0 ? 'hacia arriba' : 'hacia abajo') : p > 0 ? 'hacia la derecha' : 'hacia la izquierda';
  const readStep: Step = { text: `En la forma ordinaria $${vert ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$ el vértice es $(h, k)$ y $4p = ${f4}$, así que $p = ${pT}$: abre ${opens} y el foco está a $|p|$ del vértice sobre el eje.`, math: `V = ${pt(h, k)},\\qquad F = ${Ft}` };
  const fig = parabolaPlot(c, A ? [{ t: 'pt', p: A, label: 'A' }] : []);
  const answerTex = `V = ${pt(h, k)},\\quad F = ${Ft}\\qquad ${ord}`;
  const hints = ['$4p$ es el coeficiente del término lineal en la forma ordinaria: el foco está a una distancia $|p|$ del vértice.', `Si se eleva al cuadrado la $x$, el eje es vertical (abre hacia arriba si $p > 0$); si se eleva la $y$, es horizontal.`];
  if (d === 1 || d === 2) return {
    ...base, prompt: `Grafica la parábola $${ord}$: ${place}.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex, hints, steps: [readStep, { text: 'Gráfica (con la directriz, a la misma distancia del vértice del otro lado):', plot: fig }],
  };
  if (d === 3) {
    const [u, v, a0, b0] = vert ? ['x', 'y', h, k] : ['y', 'x', k, h];
    return {
      ...base, prompt: `Grafica la parábola $${gen}$: ${place}.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
      answer, answerTex, hints: ['Deja de un lado los términos en la variable al cuadrado y completa el cuadrado; luego factoriza el coeficiente de la otra variable.', ...hints.slice(0, 1)],
      steps: [
        { text: `Dejamos los términos en $${u}$ de un lado${a0 ? `, sumamos $${a0 * a0}$ a los dos lados para completar el cuadrado` : ''} y factorizamos el coeficiente de $${v}$:`, math: `${comb([[1, `${u}^{2}`], [-2 * a0, u]])} = ${comb([[f4, v], [-a0 * a0 - f4 * b0, '']])}${a0 ? ` \\;\\Rightarrow\\; ${sq(u, a0)} = ${comb([[f4, v], [-f4 * b0, '']])}` : ''}${b0 || !a0 ? ` \\;\\Rightarrow\\; ${ord}` : ''}` },
        readStep, { text: 'Gráfica:', plot: fig },
      ],
    };
  }
  const Pa = A!;
  const du = vert ? Pa[0] - h : Pa[1] - k, dv = vert ? Pa[1] - k : Pa[0] - h;
  return {
    ...base, prompt: `Una parábola de eje ${vert ? 'vertical' : 'horizontal'} tiene su vértice en $${named('V_0', h, k)}$ y pasa por el punto $A$. Grafícala: ${place}.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    given: [`$${named('A', Pa[0], Pa[1])}$`],
    answer, answerTex, hints: [`Con eje ${vert ? 'vertical' : 'horizontal'}: $${vert ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$. Sustituye el vértice y el punto $A$ para despejar $4p$.`, hints[0]],
    steps: [
      { text: 'Sustituimos el punto $A$ en la forma ordinaria con el vértice dado:', math: `${par(du)}^2 = 4p\\left(${par(dv)}\\right) \\;\\Rightarrow\\; 4p = ${f4},\\quad p = ${pT}` },
      { text: `Ecuación: $${ord}$. El foco está a $|p|$ del vértice, ${opens}:`, math: `V = ${pt(h, k)},\\qquad F = ${Ft}` },
      { text: 'Gráfica:', plot: fig },
    ],
  };
}

export const parabolaGenerators: Generator[] = [parabolaElements, parabolaEquation, graphParabola];
