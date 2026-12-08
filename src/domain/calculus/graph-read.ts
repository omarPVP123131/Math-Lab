// Cálculo: leer gráficas (desde 0.44.0).
// - `cg-sign`: con la gráfica de f′ (no la de f), dónde crece f, sus máximos y mínimos locales, su concavidad (dónde
//   crece f′) y sus puntos de inflexión, con las tablas de signos de f′ y f″.
// - `cg-int`: integrales definidas a partir de la gráfica de f, con áreas de figuras (trapecios, triángulos y
//   semicírculos) con signo; área total, límites invertidos y linealidad.
// Todo lo que se lee en la gráfica cae en la cuadrícula (abscisas enteras o de media unidad).
import type { Difficulty, Exercise, Generator, PlotItem, ProofPart, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { Q } from '../../core/numbers/rational';
import { iv, normalize, point, toTex, type Interval, type RealSet } from '../../core/sets/intervals';
import { multiExercise, type Base } from '../algebra/polynomials/shared';
import { realsPart, realPart, rq, type Real } from './applications/shared';
import { q, evalN, der, integ, fromRoots, mul, pSrc, plot, fnPath, type Poly } from './graphing';
import { sn } from '../geometry/shared';

const sortQ = (xs: Q[]) => [...xs].sort((a, b) => a.toNumber() - b.toNumber());
const uniqQ = (xs: Q[]) => sortQ(xs).filter((x, i, a) => i === 0 || !x.eq(a[i - 1]));
/** Puntos de prueba, uno dentro de cada intervalo que determinan `pts` en el dominio (lo, hi; null = infinito). */
function tests(pts: Q[], lo: Q | null, hi: Q | null): number[] {
  const v = pts.map(p => p.toNumber());
  const L = lo ? lo.toNumber() : (v[0] ?? 0) - 1, H = hi ? hi.toNumber() : (v[v.length - 1] ?? 0) + 1;
  const b = [L, ...v, H];
  return b.slice(1).map((x, i) => (x + b[i]) / 2);
}
/** Donde el signo es positivo (intervalos abiertos dentro del dominio), con los puntos sin cambio de signo dentro. */
function posSet(pts: Q[], signs: number[], lo: Q | null, hi: Q | null): RealSet {
  const b = [lo, ...pts, hi];
  const parts: Interval[] = [];
  signs.forEach((s, i) => { if (s > 0) parts.push(iv(b[i], false, b[i + 1], false)); });
  pts.forEach((x, i) => { if (signs[i] > 0 && signs[i + 1] > 0) parts.push(point(x)); });
  return normalize(parts);
}
/** Tabla de signos: una columna por intervalo y una fila por renglón [nombre, celdas]. */
function chart(pts: Q[], lo: Q | null, hi: Q | null, rows: [string, string[]][]): string {
  const b = [lo ? lo.tex() : '-\\infty', ...pts.map(p => p.tex()), hi ? hi.tex() : '\\infty'];
  const cols = b.slice(1).map((x, i) => `(${b[i]},\\ ${x})`);
  return `\\begin{array}{c|${'c'.repeat(cols.length)}} & ${cols.join(' & ')} \\\\ \\hline ${rows.map(([n, c]) => `${n} & ${c.join(' & ')}`).join(' \\\\ ')} \\end{array}`;
}
const xsList = (xs: Q[]) => xs.map(x => `$x = ${x.tex()}$`).join(xs.length === 2 ? ' y ' : ', ');
const ptSrc = (x: number, y: number) => `(${sn(x)}, ${sn(y)})`;

// ——— Signos de f′ y f″ a partir de la gráfica de f′ ———

export const calcSignRead: Generator = {
  id: 'cg-sign', topic: 'applications', title: 'Lee la gráfica de f′',
  description: 'A partir de la gráfica de la derivada (no la de f): dónde crece o decrece f, sus máximos y mínimos locales, su concavidad (dónde crece f′) y sus puntos de inflexión, con las tablas de signos de f′ y f″; en el nivel difícil, f′ formada por segmentos.',
  generate(r, t, seed) { return buildSign(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildSign(r, 1, seed); },
};

interface SignCase {
  fp: (x: number) => number;
  /** signo de f″ (pendiente de f′) cerca de x */
  fpp: (x: number) => number;
  /** una f con esa derivada, para el dibujo */
  f: (x: number) => number;
  lo: Q | null; hi: Q | null;
  zeros: Q[];
  /** candidatos a inflexión: ceros de f″ o vértices de la poligonal */
  cand: Q[];
  fpItems: PlotItem[];
  box: number[];
  intro: string;
}

/** Constante que centra en la ventana los valores de f en sus puntos notables (extremos e inflexiones). */
const center = (vals: number[]) => -Math.round((Math.max(...vals) + Math.min(...vals)) / 2);

function polyCase(fp: Poly, zeros: number[], cand: Q[]): SignCase {
  const fpp = der(fp), F0 = integ(fp, q(0));
  const C = center([...zeros, ...cand.map(c => c.toNumber())].map(x => evalN(F0, x)));
  const box = [-5, 5, -5, 5];
  return {
    fp: x => evalN(fp, x), fpp: x => Math.sign(evalN(fpp, x)), f: x => evalN(F0, x) + C,
    lo: null, hi: null, zeros: uniqQ(zeros.map(z => q(z))), cand: uniqQ(cand), box,
    fpItems: fnPath(x => evalN(fp, x), box, { label: 'f′', src: `g(x) = ${pSrc(fp)}` }),
    intro: 'La figura es la gráfica de la **derivada** $f\'$ de una función $f$ (no la de $f$); $f\'$ es un polinomio y todos sus ceros se ven en la ventana.',
  };
}

function pieceCase(r: Rng): SignCase {
  const X = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  let v: number[] = [];
  for (let tries = 0; tries < 50000; tries++) {
    v = [r.int(-3, 3)];
    let ok = true;
    for (let k = 1; k < 9 && ok; k++) { const w = v[k - 1] + r.pick([-2, -1, 1, 2]); if (Math.abs(w) > 3) ok = false; else v.push(w); }
    if (!ok) continue;
    // Los cruces del eje dentro de un tramo caen en su punto medio (de 1 a −1 o al revés).
    if (v.some((y, k) => k < 8 && y * v[k + 1] < 0 && y !== -v[k + 1])) continue;
    const zeros = zerosOf(v), turns = turnsOf(v);
    const sg = tests(zeros, q(-4), q(4)).map(t => Math.sign(lerp(v, t)));
    const ext = zeros.map((_, i) => sg[i] * sg[i + 1] < 0);
    const nMax = zeros.filter((_, i) => sg[i] > 0 && sg[i + 1] < 0).length, nMin = zeros.filter((_, i) => sg[i] < 0 && sg[i + 1] > 0).length;
    const Fk = [0];
    for (let k = 0; k < 8; k++) Fk.push(Fk[k] + (v[k] + v[k + 1]) / 2);
    const key = [...zeros, ...turns].map(z => { const x = z.toNumber(), k = Math.min(7, Math.floor(x + 4)), t = x + 4 - k; return Fk[k] + v[k] * t + ((v[k + 1] - v[k]) * t * t) / 2; });
    if (Math.max(...key) - Math.min(...key) > 7) continue;
    if (zeros.length >= 2 && zeros.length <= 4 && nMax >= 1 && nMin >= 1 && turns.length >= 2 && turns.length <= 4 && (ext.every(e => e) || r.bool(0.6))) break;
  }
  const zeros = zerosOf(v), cand = turnsOf(v);
  const Fk = [0];
  for (let k = 0; k < 8; k++) Fk.push(Fk[k] + (v[k] + v[k + 1]) / 2);
  const F = (x: number) => { const k = Math.min(7, Math.max(0, Math.floor(x + 4))), t = x - X[k]; return Fk[k] + v[k] * t + ((v[k + 1] - v[k]) * t * t) / 2; };
  const C = center([...zeros, ...cand].map(z => F(z.toNumber())));
  return {
    fp: x => lerp(v, x),
    fpp: x => { const k = Math.min(7, Math.max(0, Math.floor(x + 4 + 1e-9))); return Math.sign(v[k + 1] - v[k]); },
    f: x => F(x) + C,
    lo: q(-4), hi: q(4), zeros, cand, box: [-5, 5, -4, 4],
    fpItems: [{ t: 'path', pts: X.map((x, k) => [x, v[k]]), label: 'f′', src: `g = Polyline(${X.map((x, k) => ptSrc(x, v[k])).join(', ')})` }],
    intro: 'La figura es la gráfica de la **derivada** $f\'$ de una función $f$ definida en $[-4, 4]$ (no la de $f$): $f\'$ está formada por segmentos con vértices en abscisas enteras. Los puntos que se piden están en el interior, $(-4, 4)$.',
  };
}
const lerp = (v: number[], x: number) => { const k = Math.min(7, Math.max(0, Math.floor(x + 4))), t = x + 4 - k; return v[k] + (v[k + 1] - v[k]) * t; };
function zerosOf(v: number[]): Q[] {
  const z: Q[] = [];
  for (let k = 1; k < 8; k++) if (v[k] === 0) z.push(q(k - 4));
  for (let k = 0; k < 8; k++) if (v[k] * v[k + 1] < 0) z.push(q(2 * (k - 4) + 1, 2));
  return sortQ(z);
}
const turnsOf = (v: number[]) => { const o: Q[] = []; for (let k = 1; k < 8; k++) if ((v[k] - v[k - 1]) * (v[k + 1] - v[k]) < 0) o.push(q(k - 4)); return o; };

function buildSign(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-sign', seed, difficulty: d };
  let c: SignCase;
  if (d === 1) {
    const a = r.pick([q(1), q(-1), q(2), q(-2), q(1, 2), q(-1, 2)]), p = r.int(-3, 3);
    c = polyCase(fromRoots(a, [p]), [p], []);
  } else if (d === 2) {
    if (r.bool(0.25)) {
      // Raíz doble: f′ toca el eje sin cruzarlo (punto crítico que no es extremo). Con a > 0, f crece en todo ℝ
      // (con a < 0 el conjunto de crecimiento sería vacío).
      const a = r.pick([q(1, 2), q(1, 4)]), p = r.int(-2, 2);
      c = polyCase(fromRoots(a, [p, p]), [p], [q(p)]);
    } else {
      let a = q(1), p = 0, w = 2;
      for (let tries = 0; tries < 4000; tries++) {
        a = r.pick([q(1, 2), q(-1, 2), q(1), q(-1), q(2), q(-2), q(1, 4), q(-1, 4)]); w = r.pick([2, 4, 6]); p = r.int(-4, 4 - w);
        // El vértice de f′ se ve y los extremos de f (que difieren en |a|·w³/6) caben en la ventana del dibujo.
        const vert = Math.abs(a.toNumber()) * (w / 2) ** 2;
        if (vert >= 1 && vert <= 4.5 && (Math.abs(a.toNumber()) * w ** 3) / 6 <= 8) break;
      }
      c = polyCase(fromRoots(a, [p, p + w]), [p, p + w], [q(2 * p + w, 2)]);
    }
  } else if (d === 3) {
    // f′ = a(x − p)²(x − s) con s = p ± 3: f″ = a(x − p)(3x − p − 2s) se anula en p y en (p + 2s)/3, entero.
    let a = q(1), p = 0, s = 3;
    for (let tries = 0; tries < 4000; tries++) {
      a = r.pick([q(1, 2), q(-1, 2), q(1), q(-1), q(1, 4), q(-1, 4)]); p = r.int(-4, 4); s = p + r.pick([3, -3]);
      if (Math.abs(s) <= 4) break;
    }
    c = polyCase(mul(fromRoots(a, [p, p]), fromRoots(q(1), [s])), [p, s], [q(p), q((p + 2 * s) / 3)]);
  } else {
    c = pieceCase(r);
  }
  const { lo, hi, zeros, cand } = c;
  const sg = tests(zeros, lo, hi).map(t => Math.sign(c.fp(t)));
  const sg2 = tests(cand, lo, hi).map(t => c.fpp(t));
  if (sg.some(s => s === 0) || sg2.some(s => s === 0)) throw new Error('cg-sign: signo nulo en un intervalo');
  const kind = zeros.map((_, i) => (sg[i] > 0 && sg[i + 1] < 0 ? 'max' : sg[i] < 0 && sg[i + 1] > 0 ? 'min' : 'none'));
  const maxs = zeros.filter((_, i) => kind[i] === 'max'), mins = zeros.filter((_, i) => kind[i] === 'min');
  const flats = zeros.filter((_, i) => kind[i] === 'none');
  const infl = cand.filter((_, i) => sg2[i] !== sg2[i + 1]);
  const inc = posSet(zeros, sg, lo, hi), up = posSet(cand, sg2, lo, hi);
  const R = (xs: Q[]) => xs.map(rq);
  const sym = (s: number) => (s > 0 ? '+' : '-');
  const t1 = chart(zeros, lo, hi, [["f'(x)", sg.map(sym)], ['f', sg.map(s => (s > 0 ? '\\nearrow' : '\\searrow'))]]);
  const word = (k: string) => (k === 'max' ? 'máximo local' : k === 'min' ? 'mínimo local' : 'no es extremo');
  const classify = zeros.map((x, i) => `x = ${x.tex()} &:\\ ${sym(sg[i])} \\to ${sym(sg[i + 1])} \\Rightarrow \\text{${word(kind[i])}}`).join(' \\\\ ');
  const steps: Step[] = [
    { text: `Signo de $f'$ en la gráfica: positivo donde la curva está **arriba** del eje $x$ y negativo donde está abajo. Los ceros de $f'$ (puntos críticos de $f$) son ${xsList(zeros)}.`, math: t1 },
    { text: "Criterio de la primera derivada: de $+$ a $-$ hay un máximo; de $-$ a $+$, un mínimo; si $f'$ no cambia de signo, no hay extremo.", math: `\\begin{aligned} ${classify} \\end{aligned}` },
  ];
  if (flats.length) steps.push({ text: `En ${xsList(flats)} la gráfica de $f'$ **toca** el eje sin cruzarlo: $f'$ se anula pero no cambia de signo, así que $f$ sigue ${sg[zeros.findIndex(z => z.eq(flats[0])) + 1] > 0 ? 'creciendo' : 'decreciendo'}. Es un punto crítico que no es máximo ni mínimo.` });
  if (d > 1) {
    const t2 = chart(cand, lo, hi, [["f'", sg2.map(s => (s > 0 ? '\\nearrow' : '\\searrow'))], ["f''(x)", sg2.map(sym)], ['f', sg2.map(s => (s > 0 ? '\\cup' : '\\cap'))]]);
    steps.push(
      { text: `Concavidad: $f''$ es la derivada de $f'$, así que su signo se lee en la **inclinación** de la gráfica de $f'$: $f'' > 0$ donde $f'$ sube (cóncava hacia arriba, $\\cup$) y $f'' < 0$ donde baja ($\\cap$). La gráfica de $f'$ cambia de subir a bajar (o al revés) en ${xsList(cand)}${d === 4 ? ' (sus vértices de pico o de valle; ahí $f\'\'$ no existe, pero $f$ sí cambia de concavidad)' : ''}.`, math: t2 },
      { text: `Los puntos de inflexión son donde $f'$ tiene un máximo o un mínimo local (no donde $f' = 0$): ${xsList(infl)}.` },
    );
  }
  // Dibujo: f′ punteada y una f posible.
  const fItems = fnPath(c.f, c.box, { mark: true, label: 'f' });
  const fp0 = c.fpItems.map((it): PlotItem => (it.t === 'path' ? { ...it, dash: true, mark: false } : it));
  steps.push({
    text: `Una $f$ con esa derivada (salvo una constante, que solo la sube o la baja): crece donde $f' > 0$ y tiene sus extremos en los ceros de $f'$${d > 1 ? ', y su curvatura cambia en los puntos de inflexión' : ''}.`,
    plot: plot(c.box, [...fp0, ...fItems, ...zeros.map((z): PlotItem => ({ t: 'pt', p: [z.toNumber(), c.f(z.toNumber())] }))], "f′ punteada y una f posible resaltada."),
  });
  const swapMsg = (m: 'max' | 'min') => (m === 'max'
    ? "Al revés: si $f'$ pasa de $+$ a $-$ (de arriba a abajo del eje) hay un máximo; de $-$ a $+$, un mínimo."
    : "Al revés: si $f'$ pasa de $-$ a $+$ (de abajo a arriba del eje) hay un mínimo; de $+$ a $-$, un máximo.");
  const extTraps = (mine: Q[], other: Q[], m: 'max' | 'min'): Trap<Real[]>[] => [
    ...(other.length ? [{ value: R(other), message: swapMsg(m) }] : []),
    ...(flats.length ? [{ value: R(sortQ([...mine, ...flats])), message: `En ${xsList(flats)} la gráfica de $f'$ toca el eje pero no lo cruza: no hay máximo ni mínimo.` }] : []),
    { value: R(zeros), message: "No todo cero de $f'$ es un " + (m === 'max' ? 'máximo' : 'mínimo') + ": mira cómo cambia su signo." },
    ...(infl.length ? [{ value: R(infl), message: "Esos son los puntos de inflexión (donde $f'$ tiene sus máximos y mínimos). Los extremos de $f$ están donde $f'$ **cruza** el eje." }] : []),
  ];
  const where = lo ? ' en $(-4, 4)$' : '';
  const parts: ProofPart[] = [];
  if (d >= 3) parts.push(realsPart('crit', 'Puntos críticos', `Valores de $x$ donde $f'(x) = 0$${where}`, R(zeros), [
    ...(flats.length ? [{ value: R(zeros.filter(z => !flats.some(f => f.eq(z)))), message: `También cuenta${flats.length > 1 ? 'n' : ''} ${xsList(flats)}: ahí $f' = 0$ aunque no cambie de signo.` }] : []),
    { value: R(infl), message: "Esos son los puntos donde $f'$ tiene un máximo o un mínimo; los críticos de $f$ son donde $f'$ **vale cero** (la gráfica toca o cruza el eje $x$)." },
  ], ['punto crítico', 'puntos críticos']));
  parts.push({ key: 'inc', title: 'Crecimiento', prompt: `Intervalo(s) donde $f$ es creciente, abiertos${lo ? ' (dentro de $(-4, 4)$)' : ''}; une varios con $\\cup$`, spec: { kind: 'interval', target: inc }, answerTex: toTex(inc) });
  parts.push(
    realsPart('max', 'Máximos locales', `Valores de $x$ donde $f$ tiene un máximo local${where} (o «ninguno»)`, R(maxs), extTraps(maxs, mins, 'max'), ['máximo local', 'máximos locales']),
    realsPart('min', 'Mínimos locales', `Valores de $x$ donde $f$ tiene un mínimo local${where} (o «ninguno»)`, R(mins), extTraps(mins, maxs, 'min'), ['mínimo local', 'mínimos locales']),
  );
  if (d > 1) {
    parts.push({ key: 'up', title: 'Concavidad', prompt: `Intervalo(s) donde $f$ es cóncava hacia arriba, abiertos${lo ? ' (dentro de $(-4, 4)$)' : ''}`, spec: { kind: 'interval', target: up }, answerTex: toTex(up) });
    parts.push(realsPart('infl', 'Puntos de inflexión', `Valores de $x$ donde $f$ cambia de concavidad${where}`, R(infl), [
      { value: R(zeros), message: "Los puntos de inflexión no son los ceros de $f'$: son donde $f'$ deja de subir y empieza a bajar (o al revés), es decir, sus máximos y mínimos." },
      ...(flats.length && !infl.every(x => flats.some(f => f.eq(x))) ? [{ value: R(infl.filter(x => !flats.some(f => f.eq(x)))), message: `En ${xsList(flats)} $f'$ tiene un máximo o un mínimo (toca el eje y regresa): también es punto de inflexión.` }] : []),
    ], ['punto de inflexión', 'puntos de inflexión']));
  }
  const ex = multiExercise(base, {
    prompt: `${c.intro} ${d === 1 ? 'Di dónde crece $f$ y dónde tiene sus máximos y mínimos locales.' : 'Estudia el crecimiento, los extremos locales, la concavidad y los puntos de inflexión de $f$.'}`,
    parts,
    hints: [
      "Donde la gráfica de $f'$ está arriba del eje, $f$ crece; donde está abajo, decrece. Los extremos están donde $f'$ cruza el eje.",
      ...(d > 1 ? ["$f''$ es la pendiente de $f'$: donde la gráfica de $f'$ sube, $f$ es cóncava hacia arriba. Los puntos de inflexión están en los picos y valles de $f'$."] : []),
    ],
    steps,
  });
  return { ...ex, plot: plot(c.box, c.fpItems, "Gráfica de la derivada f′.") };
}

// ——— Integral definida a partir de la gráfica ———

export const calcIntegralRead: Generator = {
  id: 'cg-int', topic: 'integrals', title: 'Integral a partir de la gráfica',
  description: 'Calcular integrales definidas leyendo la gráfica de f: áreas de trapecios, triángulos y semicírculos con signo (lo que está bajo el eje resta), área total frente a integral, límites invertidos y linealidad.',
  generate(r, t, seed) { return buildInt(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildInt(r, 1, seed); },
};

type Piece = { t: 'seg'; x0: number; y0: number; x1: number; y1: number } | { t: 'arc'; c: number; R: number; s: 1 | -1 };
const lo0 = (p: Piece) => (p.t === 'seg' ? p.x0 : p.c - p.R);
const hi0 = (p: Piece) => (p.t === 'seg' ? p.x1 : p.c + p.R);
/** Valor exacto «A + Bπ». */
interface Val { a: Q; b: Q }
const vAdd = (u: Val, w: Val): Val => ({ a: u.a.add(w.a), b: u.b.add(w.b) });
const vScale = (u: Val, k: Q): Val => ({ a: u.a.mul(k), b: u.b.mul(k) });
const piTex = (b: Q) => {
  const n = b.abs();
  const body = n.isOne() ? '\\pi' : n.isInt() ? `${n.tex()}\\pi` : `\\frac{${Number(n.n) === 1 ? '' : n.n.toString()}\\pi}{${n.d.toString()}}`;
  return { sign: b.sign(), body };
};
function vTex(u: Val): string {
  if (u.b.isZero()) return u.a.tex();
  const p = piTex(u.b);
  if (u.a.isZero()) return `${p.sign < 0 ? '-' : ''}${p.body}`;
  return `${u.a.tex()} ${p.sign < 0 ? '-' : '+'} ${p.body}`;
}
const vReal = (u: Val): Real => ({ tex: vTex(u), v: u.a.toNumber() + u.b.toNumber() * Math.PI });
/** Integral con signo de un tramo. */
const segInt = (p: Piece): Val => (p.t === 'seg' ? { a: q(p.y0 + p.y1).mul(q(p.x1 - p.x0)).div(q(2)), b: q(0) } : { a: q(0), b: q(p.s * p.R * p.R, 2) });
/** Área (sin signo) de un tramo y, si cruza el eje, el punto de corte. */
function segArea(p: Piece): { v: Val; z?: Q } {
  if (p.t === 'arc') return { v: { a: q(0), b: q(p.R * p.R, 2) } };
  if (p.y0 * p.y1 >= 0) { const s = segInt(p); return { v: { a: s.a.abs(), b: q(0) } }; }
  const z = q(p.x0).add(q(p.y0).mul(q(p.x1 - p.x0)).div(q(p.y0 - p.y1)));
  const A = q(Math.abs(p.y0)).mul(z.sub(q(p.x0))).add(q(Math.abs(p.y1)).mul(q(p.x1).sub(z))).div(q(2));
  return { v: { a: A, b: q(0) }, z };
}
/** Polilínea por nodos enteros consecutivos con saltos acotados. */
function walk(r: Rng, n: number, start: number, min: number, max: number, steps: number[]): number[] | null {
  const v = [start];
  for (let k = 1; k < n; k++) { const w = v[k - 1] + r.pick(steps); if (w < min || w > max) return null; v.push(w); }
  return v;
}
const segsOf = (x0: number, v: number[]): Piece[] => v.slice(1).map((y, k): Piece => ({ t: 'seg', x0: x0 + k, y0: v[k], x1: x0 + k + 1, y1: y }));
const within = (ps: Piece[], a: number, b: number) => ps.filter(p => lo0(p) >= a && hi0(p) <= b);
const sum = (vs: Val[]) => vs.reduce(vAdd, { a: q(0), b: q(0) });

function pieceLine(p: Piece): string {
  const v = vTex(segInt(p));
  if (p.t === 'arc') return `\\int_{${p.c - p.R}}^{${p.c + p.R}} f = ${p.s < 0 ? '-' : ''}\\frac{\\pi \\cdot ${p.R}^{2}}{2} = ${v}`;
  const w = p.x1 - p.x0;
  return `\\int_{${p.x0}}^{${p.x1}} f = \\frac{${p.y0} + ${p.y1 < 0 ? `(${p.y1})` : p.y1}}{2}${w === 1 ? '' : `\\cdot ${w}`} = ${v}`;
}
function regions(ps: Piece[]): PlotItem[] {
  const out: PlotItem[] = [];
  for (const p of ps) {
    if (p.t === 'arc') {
      const pts = Array.from({ length: 41 }, (_, i) => { const x = p.c - p.R + (2 * p.R * i) / 40; return [x, p.s * Math.sqrt(Math.max(0, p.R * p.R - (x - p.c) ** 2))]; });
      out.push({ t: 'path', pts, closed: true, fill: true, neg: p.s < 0 });
      continue;
    }
    const { z } = segArea(p);
    if (z) {
      const zx = z.toNumber();
      out.push({ t: 'path', pts: [[p.x0, 0], [p.x0, p.y0], [zx, 0]], closed: true, fill: true, neg: p.y0 < 0 });
      out.push({ t: 'path', pts: [[zx, 0], [p.x1, p.y1], [p.x1, 0]], closed: true, fill: true, neg: p.y1 < 0 });
    } else if (p.y0 !== 0 || p.y1 !== 0) {
      out.push({ t: 'path', pts: [[p.x0, 0], [p.x0, p.y0], [p.x1, p.y1], [p.x1, 0]], closed: true, fill: true, neg: p.y0 + p.y1 < 0 });
    }
  }
  return out;
}
/** La gráfica de f: cada cadena de segmentos como poligonal y cada semicírculo como función. */
function curve(ps: Piece[]): PlotItem[] {
  const out: PlotItem[] = [];
  let chain: number[][] = [];
  const flush = () => { if (chain.length > 1) out.push({ t: 'path', pts: chain, src: `Polyline(${chain.map(([x, y]) => ptSrc(x, y)).join(', ')})` }); chain = []; };
  for (const p of ps) {
    if (p.t === 'seg') { if (!chain.length) chain.push([p.x0, p.y0]); chain.push([p.x1, p.y1]); continue; }
    flush();
    const pts = Array.from({ length: 61 }, (_, i) => { const x = p.c - p.R + (2 * p.R * i) / 60; return [x, p.s * Math.sqrt(Math.max(0, p.R * p.R - (x - p.c) ** 2))]; });
    const sh = p.c === 0 ? 'x' : `(x ${p.c > 0 ? '-' : '+'} ${Math.abs(p.c)})`;
    out.push({ t: 'path', pts, src: `y = ${p.s < 0 ? '-' : ''}sqrt(${p.R * p.R} - ${sh}^2)` });
  }
  flush();
  return out.map((it, i) => (i === 0 && it.t === 'path' ? { ...it, label: 'f' } : it));
}

/** «A = t₁ + t₂ + … = total», partido en renglones de cuatro términos (para pantallas angostas). */
function sumLines(name: string, terms: string[], total: string): string {
  const rows: string[] = [];
  for (let i = 0; i < terms.length; i += 4) rows.push(terms.slice(i, i + 4).join(' + '));
  return `\\begin{aligned} ${name} &= ${rows.join(' \\\\ &\\quad + ')} \\\\ &= ${total} \\end{aligned}`;
}

function buildInt(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-int', seed, difficulty: d };
  let ps: Piece[] = [], a = -4, b = 4, c0 = 0, c1 = 0;
  for (let tries = 0; tries < 20000; tries++) {
    if (d === 1) {
      const v = walk(r, 9, r.int(1, 4), 0, 4, [-2, -1, 0, 1, 2]);
      if (!v) continue;
      ps = segsOf(-4, v);
      const w = r.pick([2, 3, 4]); a = r.int(-4, 4 - w); b = a + w;
      const sel = within(ps, a, b);
      if (sel.every(p => p.t === 'seg' && p.y0 === p.y1) || sel.every(p => p.t === 'seg' && p.y0 === 0 && p.y1 === 0)) continue;
      break;
    }
    if (d === 2 || d === 3) {
      const v = walk(r, 9, r.int(-3, 3), -3, 3, [-2, -1, 1, 2, 0]);
      if (!v) continue;
      ps = segsOf(-4, v);
      if (d === 2) { const w = r.pick([5, 6, 7, 8]); a = r.int(-4, 4 - w); b = a + w; } else { a = -4; b = 4; }
      const sel = within(ps, a, b);
      const I = sum(sel.map(segInt)).a, A = sum(sel.map(p => segArea(p).v)).a;
      if (!sel.some(p => p.t === 'seg' && (p.y0 < 0 || p.y1 < 0)) || !sel.some(p => p.t === 'seg' && (p.y0 > 0 || p.y1 > 0)) || I.eq(A) || I.isZero()) continue;
      // Difícil: al menos un cruce del eje dentro de un tramo (el área total necesita el punto de corte).
      if (d === 3 && !sel.some(p => segArea(p).z)) continue;
      if (d === 3) { c1 = r.int(-4, 1); c0 = c1 + r.pick([3, 4, 5]); if (c0 > 4) continue; }
      break;
    }
    // Difícil: segmentos y un semicírculo (centro en el eje, radio 1 o 2).
    const R = r.pick([1, 2]), c = r.int(-4 + R, 4 - R), s = r.pick([1, -1] as const);
    const L = walk(r, c - R + 4 + 1, 0, -3, 3, [-2, -1, 1, 2]), Rt = walk(r, 4 - (c + R) + 1, 0, -3, 3, [-2, -1, 1, 2]);
    if (!L || !Rt) continue;
    const left = segsOf(-4, [...L].reverse()), right = segsOf(c + R, Rt);
    if (left.length + right.length < 3) continue;
    ps = [...left, { t: 'arc', c, R, s }, ...right];
    const segs = [...left, ...right];
    if (!segs.some(p => p.t === 'seg' && (p.y0 !== 0 || p.y1 !== 0))) continue;
    const I = sum(ps.map(segInt));
    if (I.a.isZero() || !ps.some(p => segArea(p).z || (p.t === 'seg' && p.y0 + p.y1 < 0 && s > 0) || (p.t === 'seg' && p.y0 + p.y1 > 0 && s < 0))) continue;
    a = -4; b = 4;
    break;
  }
  const sel = within(ps, a, b);
  const I = sum(sel.map(segInt)), A = sum(sel.map(p => segArea(p).v));
  const intTex = (x: number, y: number, body = 'f(x)') => `\\int_{${x}}^{${y}} ${body}\\,dx`;
  const box = [-5, 5, -4, 5];
  const figure = plot(box, curve(ps), d === 4 ? 'Gráfica de f: segmentos y una semicircunferencia.' : 'Gráfica de f, formada por segmentos.');
  const areaStep: Step = {
    text: `En cada tramo, la integral es el área de un trapecio${d === 4 ? ', triángulo o semicírculo' : ' o un triángulo'} **con signo**: positiva si está arriba del eje $x$ y negativa si está abajo (trapecio: semisuma de las alturas por el ancho):`,
    math: `\\begin{gathered} ${sel.map(pieceLine).join(' \\\\ ')} \\end{gathered}`,
  };
  const sumStep: Step = { text: 'Sumamos los tramos (propiedad aditiva de la integral):', math: `${intTex(a, b)} = ${vTex(I)}`, plot: plot(box, [...regions(sel), ...curve(ps).map(it => (it.t === 'path' ? { ...it, mark: true } : it))], 'Región arriba del eje (suma) y debajo (resta).') };
  const hints = [
    'La integral definida es el área con signo entre la gráfica y el eje $x$: lo de arriba suma y lo de abajo resta.',
    `Parte el intervalo en los tramos de la gráfica y usa áreas de figuras: trapecio $\\frac{h_1 + h_2}{2}\\cdot b$, triángulo $\\frac{b\\,h}{2}$${d === 4 ? ', semicírculo $\\frac{\\pi r^{2}}{2}$' : ''}.`,
  ];
  if (d <= 2) {
    const traps: Trap<Q>[] = [];
    if (!A.a.eq(I.a)) traps.push({ value: A.a, message: 'Eso es el área total (todo sumado); la integral resta lo que está debajo del eje.' });
    if (!I.a.isZero()) traps.push({ value: I.a.neg(), message: 'El signo está al revés: lo de arriba del eje suma y lo de abajo resta.' });
    return {
      ...base,
      prompt: `La figura es la gráfica de $f$, formada por segmentos. Calcula $${intTex(a, b)}$ con áreas de figuras geométricas.`,
      plot: figure,
      answer: { kind: 'number', value: I.a, label: `$${intTex(a, b)} =$`, traps },
      answerTex: `${intTex(a, b)} = ${I.a.tex()}`,
      hints,
      steps: [areaStep, sumStep],
    };
  }
  const steps: Step[] = [areaStep, sumStep];
  const crosses = sel.flatMap(p => { const { z } = segArea(p); return z && p.t === 'seg' ? [{ p, z }] : []; });
  const absLine = (p: Piece) => `\\left|${vTex(segInt(p))}\\right|`;
  steps.push({
    text: `Área total: ahora todo suma (valor absoluto de cada parte).${crosses.length ? ` Donde $f$ cruza el eje dentro de un tramo, se parte en dos triángulos; el corte sale por triángulos semejantes: ${crosses.map(({ p, z }) => `entre $${p.x0}$ y $${p.x1}$, en $x = ${z.tex()}$`).join('; ')}.` : ''}`,
    math: `\\begin{gathered} ${[
      ...crosses.map(({ p, z }) => p.t === 'seg' ? `[${p.x0}, ${p.x1}]:\\quad \\frac{${Math.abs(p.y0)}\\cdot ${z.sub(q(p.x0)).tex()}}{2} + \\frac{${Math.abs(p.y1)}\\cdot ${q(p.x1).sub(z).tex()}}{2} = ${segArea(p).v.a.tex()}` : ''),
      sumLines('A', sel.flatMap(p => { const sa = segArea(p), si = segInt(p); return sa.z ? [vTex(sa.v)] : si.a.isZero() && si.b.isZero() ? [] : [si.a.sign() < 0 || si.b.sign() < 0 ? absLine(p) : vTex(si)]; }), vTex(A)),
    ].join(' \\\\ ')} \\end{gathered}`,
  });
  const parts: ProofPart[] = [
    realPart('int', 'Integral', `Integral (con signo) de $f$ en $[${a}, ${b}]$`, vReal(I), [
      { value: [vReal(A)], message: 'Eso es el área total; la integral resta lo que está debajo del eje.' },
      { value: [vReal(vScale(I, q(-1)))], message: 'El signo está al revés: lo de arriba del eje suma y lo de abajo resta.' },
    ], `$${intTex(a, b)} =$`),
    realPart('area', 'Área total', `Área total entre la gráfica de $f$ y el eje $x$ en $[${a}, ${b}]$`, vReal(A), [
      { value: [vReal(I)], message: 'Esa es la integral con signo: para el área, lo que está debajo del eje también suma.' },
    ], '$A =$'),
  ];
  if (d === 3) {
    const sub = within(ps, c1, c0), J = sum(sub.map(segInt));
    steps.push({ text: `Con los límites al revés la integral cambia de signo: $${intTex(c0, c1)} = -${intTex(c1, c0)}$.`, math: `${intTex(c0, c1)} = -\\left(${sub.map(p => vTex(segInt(p))).join(' + ').replace(/\+ -/g, '- ')}\\right) = ${vTex(vScale(J, q(-1)))}` });
    parts.push(realPart('rev', 'Integral invertida', `Integral de $${c0}$ a $${c1}$: el límite superior es menor que el inferior`, vReal(vScale(J, q(-1))), [
      { value: [vReal(J)], message: `Con el límite superior menor que el inferior, $${intTex(c0, c1)} = -${intTex(c1, c0)}$: falta cambiar el signo.` },
    ], `$${intTex(c0, c1)} =$`));
  } else {
    const k = r.pick([2, 3, -2, -1]), m = r.pick([1, 2, -1, -3]);
    const body = `\\left[${k === -1 ? '-' : k}f(x) ${m < 0 ? '-' : '+'} ${Math.abs(m)}\\right]`;
    const L = vAdd(vScale(I, q(k)), { a: q(m * (b - a)), b: q(0) });
    steps.push({ text: `Linealidad: $\\int (k f + m)\\,dx = k\\int f\\,dx + m\\,(b - a)$; la constante $${m}$ integrada en $[${a}, ${b}]$ es el rectángulo de base $${b - a}$.`, math: `\\begin{gathered} ${intTex(a, b, body)} \\\\ = ${k}\\left(${vTex(I)}\\right) ${m < 0 ? '-' : '+'} ${Math.abs(m)}\\cdot ${b - a} = ${vTex(L)} \\end{gathered}` });
    parts.push(realPart('lin', 'Linealidad', `Integral de $${k === -1 ? '-' : k}f(x) ${m < 0 ? '-' : '+'} ${Math.abs(m)}$ en $[${a}, ${b}]$`, vReal(L), [
      { value: [vReal(vAdd(vScale(I, q(k)), { a: q(m), b: q(0) }))], message: `La constante también se integra: $\\int_{${a}}^{${b}} ${Math.abs(m)}\\,dx = ${Math.abs(m)}\\cdot ${b - a}$, no $${Math.abs(m)}$.` },
      { value: [vReal(vAdd(I, { a: q(m * (b - a)), b: q(0) }))], message: `Falta multiplicar la integral de $f$ por $${k}$.` },
    ], `$${intTex(a, b, body)} =$`));
  }
  const ex = multiExercise(base, {
    prompt: `La figura es la gráfica de $f$${d === 4 ? ', formada por segmentos y una semicircunferencia centrada en el eje $x$' : ', formada por segmentos'}. Calcula con áreas de figuras geométricas (valores exactos${d === 4 ? ', con $\\pi$' : ''}):`,
    parts,
    hints: [...hints, 'El área total suma todo en valor absoluto; si $f$ cruza el eje dentro de un tramo, busca el corte con triángulos semejantes.'],
    steps,
  });
  return { ...ex, plot: figure };
}
