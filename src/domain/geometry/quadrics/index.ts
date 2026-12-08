// Superficies cuádricas (Unidad 5 de la guía oficial, primera parte): identificar la cuádrica por su ecuación (forma
// canónica, con coeficientes enteros o general, completando cuadrados) con su eje y su centro o vértice; sus trazas con
// planos; los puntos donde la corta una recta y la curva en que se cortan dos superficies; y las superficies de
// revolución, cilindros y conos a partir de su curva generatriz o directriz.
import type { AnswerSpec, ChoiceOption, Difficulty, Exercise, Generator, PlotItem, PlotSpec, Step } from '../../types';
import type { Rng } from '../../rng';
import { Q } from '../../../core/numbers/rational';
import { type Base, multiExercise, part, vecAns, realAns, comb, sq, shift, sqrtTex, plot3, fit3, gcd, gcdAll, pt, sumSrc, sn } from '../shared';
import { mobileSteps } from '../polar';

type Ax = 'x' | 'y' | 'z';
const V: Ax[] = ['x', 'y', 'z'];
type QType = 'sph' | 'ell' | 'hyp1' | 'hyp2' | 'cone' | 'par' | 'hpar' | 'cylE' | 'cylH' | 'cylP';
const ALL: QType[] = ['sph', 'ell', 'hyp1', 'hyp2', 'cone', 'par', 'hpar', 'cylE', 'cylH', 'cylP'];
const QOPTS: ChoiceOption[] = [
  { id: 'sph', label: 'Esfera' }, { id: 'ell', label: 'Elipsoide' }, { id: 'hyp1', label: 'Hiperboloide de una hoja' },
  { id: 'hyp2', label: 'Hiperboloide de dos hojas' }, { id: 'cone', label: 'Cono' }, { id: 'par', label: 'Paraboloide elíptico' },
  { id: 'hpar', label: 'Paraboloide hiperbólico' }, { id: 'cylE', label: 'Cilindro elíptico' }, { id: 'cylH', label: 'Cilindro hiperbólico' },
  { id: 'cylP', label: 'Cilindro parabólico' },
];
const QNAME = Object.fromEntries(QOPTS.map(o => [o.id, o.label])) as Record<QType, string>;
const ART: Record<QType, string> = {
  sph: 'una esfera', ell: 'un elipsoide', hyp1: 'un hiperboloide de una hoja', hyp2: 'un hiperboloide de dos hojas', cone: 'un cono',
  par: 'un paraboloide elíptico', hpar: 'un paraboloide hiperbólico', cylE: 'un cilindro elíptico', cylH: 'un cilindro hiperbólico', cylP: 'un cilindro parabólico',
};
const AXIS: ChoiceOption[] = V.map(v => ({ id: v, label: `El eje $${v}$` }));
const isCyl = (t: QType) => t === 'cylE' || t === 'cylH' || t === 'cylP';
/** Variable real de cada eje canónico (X, Y, Z), con Z el eje de la superficie. */
const PERM: Record<Ax, number[]> = { z: [0, 1, 2], x: [1, 2, 0], y: [2, 0, 1] };
const THEN = ' \\;\\Rightarrow\\; ';

/** Cuádrica sin términos cruzados: tipo, parámetros (semiejes a, b, c; s = hacia dónde abre), eje y centro o vértice. */
interface QM { t: QType; a: number; b: number; c: number; s: 1 | -1; ax: Ax; ctr: number[] }
/** F = Σ sq·v² + Σ lin·v + c, con coeficientes enteros. */
interface Co { sq: number[]; lin: number[]; c: number }

const lcm = (...xs: number[]) => xs.reduce((m, x) => (m / gcd(m, x)) * x, 1);
const reduce = (co: Co): Co => { const g = gcdAll([...co.sq, ...co.lin, co.c].map(Math.abs)); return { sq: co.sq.map(x => x / g), lin: co.lin.map(x => x / g), c: co.c / g }; };

/** Coeficientes en los ejes canónicos (X, Y, Z), centrada en el origen. */
function canon(m: QM): Co {
  const A2 = m.a * m.a, B2 = m.b * m.b, C2 = m.c * m.c;
  let sqc = [0, 0, 0], lin = [0, 0, 0], k = 0;
  const L3 = lcm(A2, B2, C2), L2 = lcm(A2, B2), Lp = lcm(A2, B2, m.c);
  switch (m.t) {
    case 'sph': sqc = [1, 1, 1]; k = -A2; break;
    case 'ell': sqc = [L3 / A2, L3 / B2, L3 / C2]; k = -L3; break;
    case 'hyp1': sqc = [L3 / A2, L3 / B2, -L3 / C2]; k = -L3; break;
    case 'hyp2': sqc = [-L3 / A2, -L3 / B2, L3 / C2]; k = -L3; break;
    case 'cone': sqc = [L3 / A2, L3 / B2, -L3 / C2]; break;
    case 'par': sqc = [Lp / A2, Lp / B2, 0]; lin = [0, 0, (-m.s * Lp) / m.c]; break;
    case 'hpar': sqc = [-Lp / A2, Lp / B2, 0]; lin = [0, 0, (-m.s * Lp) / m.c]; break;
    case 'cylE': sqc = [L2 / A2, L2 / B2, 0]; k = -L2; break;
    case 'cylH': sqc = [L2 / A2, -L2 / B2, 0]; k = -L2; break;
    case 'cylP': sqc = [m.s * m.a, 0, 0]; lin = [0, -1, 0]; break;
  }
  return reduce({ sq: sqc, lin, c: k });
}
/** Coeficientes en x, y, z (sin trasladar). */
function actual(m: QM): Co {
  const k = canon(m), P = PERM[m.ax], sqa = [0, 0, 0], lin = [0, 0, 0];
  for (let i = 0; i < 3; i++) { sqa[P[i]] = k.sq[i]; lin[P[i]] = k.lin[i]; }
  return { sq: sqa, lin, c: k.c };
}
/** F(x − h, y − k, z − l). */
function shifted(co: Co, ctr: number[]): Co {
  return {
    sq: [...co.sq],
    lin: co.lin.map((d, j) => d - 2 * co.sq[j] * ctr[j]),
    c: co.c + co.sq.reduce((s, A, j) => s + A * ctr[j] * ctr[j], 0) - co.lin.reduce((s, D, j) => s + D * ctr[j], 0),
  };
}
const evalCo = (co: Co, p: number[]) => co.sq.reduce((s, A, j) => s + A * p[j] * p[j] + co.lin[j] * p[j], co.c);

/** Signos y denominadores de los cuadrados canónicos, y qué hay del otro lado del igual. */
function roles(m: QM): { sqd: [number, number][]; rhs: 'one' | 'zero' | 'lin' } {
  const A2 = m.a * m.a, B2 = m.b * m.b, C2 = m.c * m.c;
  switch (m.t) {
    case 'ell': return { sqd: [[1, A2], [1, B2], [1, C2]], rhs: 'one' };
    case 'hyp1': return { sqd: [[1, A2], [1, B2], [-1, C2]], rhs: 'one' };
    case 'hyp2': return { sqd: [[-1, A2], [-1, B2], [1, C2]], rhs: 'one' };
    case 'cone': return { sqd: [[1, A2], [1, B2], [-1, C2]], rhs: 'zero' };
    case 'par': return { sqd: [[1, A2], [1, B2], [0, 1]], rhs: 'lin' };
    case 'hpar': return { sqd: [[-1, A2], [1, B2], [0, 1]], rhs: 'lin' };
    case 'cylE': return { sqd: [[1, A2], [1, B2], [0, 1]], rhs: 'one' };
    case 'cylH': return { sqd: [[1, A2], [-1, B2], [0, 1]], rhs: 'one' };
    default: return { sqd: [[1, 1], [1, 1], [1, 1]], rhs: 'one' };
  }
}
const fr = (num: string, d: number) => (d === 1 ? num : `\\frac{${num}}{${d}}`);
const cf = (k: number) => (k === 1 ? '' : k === -1 ? '-' : String(k));

/** Forma canónica: «\frac{(x − h)^2}{a^2} + … = 1» (o = 0, o con la variable lineal del otro lado). */
function stdTex(m: QM): string {
  const P = PERM[m.ax], c = m.ctr;
  const sqv = (j: number) => sq(V[j], c[j]), lv = (j: number) => shift(V[j], c[j]);
  if (m.t === 'sph') return `${sqv(0)} + ${sqv(1)} + ${sqv(2)} = ${m.a * m.a}`;
  if (m.t === 'cylP') return `${lv(P[1])} = ${cf(m.s * m.a)}${sqv(P[0])}`;
  const { sqd, rhs } = roles(m);
  const terms: { sg: number; tex: string; j: number }[] = [];
  sqd.forEach(([sg, d], i) => { if (sg) terms.push({ sg, tex: fr(sqv(P[i]), d), j: P[i] }); });
  terms.sort((u, v) => u.j - v.j);
  const join = (ts: typeof terms) => ts.map((t, k) => (k === 0 ? (t.sg < 0 ? '-' : '') : t.sg < 0 ? ' - ' : ' + ') + t.tex).join('');
  if (rhs === 'one') return `${join(terms)} = 1`;
  if (rhs === 'zero') return `${join(terms.filter(t => t.sg > 0))} = ${terms.filter(t => t.sg < 0).map(t => t.tex).join(' + ')}`;
  const jz = P[2], num = lv(jz);
  const right = m.c === 1 ? (m.s < 0 ? (c[jz] ? `-\\left(${num}\\right)` : `-${num}`) : num) : `${m.s < 0 ? '-' : ''}\\frac{${num}}{${m.c}}`;
  return `${join(terms)} = ${right}`;
}
/** Con coeficientes enteros: cuadrados a la izquierda, lo demás a la derecha. */
function intTex(co: Co): string {
  const s = co.sq.every(x => x <= 0) ? -1 : 1;
  const L = comb(V.map((v, j) => [s * co.sq[j], `${v}^{2}`] as [number, string]));
  const R = comb([...V.map((v, j) => [-s * co.lin[j], v] as [number, string]), [-s * co.c, '']]);
  return `${L} = ${R}`;
}
/** Forma general «… = 0». */
function genTex(co: Co): string {
  const first = [...co.sq, ...co.lin, co.c].find(x => x !== 0) ?? 1, s = first < 0 ? -1 : 1;
  return `${comb([...V.map((v, j) => [s * co.sq[j], `${v}^{2}`] as [number, string]), ...V.map((v, j) => [s * co.lin[j], v] as [number, string]), [s * co.c, '']])} = 0`;
}

function randModel(r: Rng, t: QType, d: Difficulty, centered: boolean, ax: Ax = r.pick(V)): QM {
  const hi = d === 2 ? 4 : 3; // con centro fuera del origen (Intermedio y Difícil), semiejes chicos: coeficientes legibles
  let a = r.int(1, hi), b = r.int(1, hi), c = r.int(1, hi);
  if (t === 'sph') { a = r.int(2, 5); b = a; c = a; }
  if (t === 'ell') while (a === b && b === c) c = r.int(1, hi);
  if (t === 'par' || t === 'hpar') c = r.int(1, 3);
  if (t === 'cylP') a = r.int(1, 3);
  const ctr: number[] = centered ? [0, 0, 0] : V.map(() => r.int(-3, 3));
  // Un cilindro no cambia al moverlo a lo largo de sus generatrices: su «centro» se toma en el plano eje = 0.
  if (isCyl(t)) ctr[V.indexOf(ax)] = 0;
  if (!centered && !ctr.some(x => x !== 0)) ctr[(V.indexOf(ax) + 1) % 3] = r.pick<number>([-2, 2]);
  return coneLowest({ t, a, b, c, s: t === 'hpar' ? 1 : r.pick([1, -1] as const), ax, ctr });
}
/** La ecuación del cono es homogénea: sus «semiejes» se dividen entre su máximo común divisor (x² + y² = z², no x²/9 + y²/9 = z²/9). */
function coneLowest(m: QM): QM {
  if (m.t !== 'cone') return m;
  const g = gcd(gcd(m.a, m.b), m.c);
  return { ...m, a: m.a / g, b: m.b / g, c: m.c / g };
}

// ——— Dibujos (alambre) ———

type Pts = number[][];
const path = (pts: Pts, o: { closed?: boolean; mark?: boolean; dash?: boolean } = {}): PlotItem => ({ t: 'path', pts, ...o });
const sample = (f: (u: number) => number[], u0: number, u1: number, n = 48): Pts => Array.from({ length: n + 1 }, (_, k) => f(u0 + ((u1 - u0) * k) / n));
const TAU = 2 * Math.PI;
const TH = [0, 45, 90, 135, 180, 225, 270, 315].map(dg => (dg * Math.PI) / 180);

function wire(m: QM): PlotItem[] {
  const P = PERM[m.ax];
  const put = (X: number, Y: number, Z: number) => { const p = [0, 0, 0]; p[P[0]] = X; p[P[1]] = Y; p[P[2]] = Z; return p.map((v, j) => v + m.ctr[j]); };
  const { a, b, c, s } = m;
  const out: PlotItem[] = [];
  const cos = Math.cos, sin = Math.sin;
  switch (m.t) {
    case 'sph': case 'ell': {
      for (const ph of [30, 60, 90, 120, 150]) { const f = (ph * Math.PI) / 180; out.push(path(sample(t => put(a * sin(f) * cos(t), b * sin(f) * sin(t), c * cos(f)), 0, TAU), { closed: true, mark: ph === 90 })); }
      for (const th of TH.slice(0, 4)) out.push(path(sample(f => put(a * sin(f) * cos(th), b * sin(f) * sin(th), c * cos(f)), 0, TAU), { closed: true }));
      break;
    }
    case 'hyp1': {
      const S = 1.6;
      for (const z of [-S, -S / 2, 0, S / 2, S]) { const k = Math.sqrt(1 + z * z); out.push(path(sample(t => put(a * k * cos(t), b * k * sin(t), c * z), 0, TAU), { closed: true, mark: z === 0 })); }
      for (const th of TH) out.push(path(sample(z => put(a * Math.sqrt(1 + z * z) * cos(th), b * Math.sqrt(1 + z * z) * sin(th), c * z), -S, S)));
      break;
    }
    case 'hyp2': {
      const S = 1.6;
      for (const sg of [1, -1]) {
        for (const u of [0.8, S]) out.push(path(sample(t => put(a * u * cos(t), b * u * sin(t), sg * c * Math.sqrt(1 + u * u)), 0, TAU), { closed: true, mark: u === S }));
        for (const th of TH) out.push(path(sample(u => put(a * u * cos(th), b * u * sin(th), sg * c * Math.sqrt(1 + u * u)), 0, S)));
      }
      break;
    }
    case 'cone': {
      const S = 1.5;
      for (const u of [-S, -S / 2, S / 2, S]) out.push(path(sample(t => put(a * Math.abs(u) * cos(t), b * Math.abs(u) * sin(t), c * u), 0, TAU), { closed: true, mark: Math.abs(u) === S }));
      for (const th of TH.slice(0, 4)) out.push(path([put(-a * S * cos(th), -b * S * sin(th), -c * S), put(a * S * cos(th), b * S * sin(th), c * S)]));
      break;
    }
    case 'par': {
      const S = 1.5;
      for (const u of [S / 2, S]) out.push(path(sample(t => put(a * u * cos(t), b * u * sin(t), s * c * u * u), 0, TAU), { closed: true, mark: u === S }));
      for (const th of TH) out.push(path(sample(u => put(a * u * cos(th), b * u * sin(th), s * c * u * u), 0, S)));
      break;
    }
    case 'hpar': {
      const S = 1.3;
      for (const u of [-S, -S / 2, 0, S / 2, S]) {
        out.push(path(sample(v => put(a * u, b * v, s * c * (v * v - u * u)), -S, S), { mark: u === 0 }));
        out.push(path(sample(v => put(a * v, b * u, s * c * (u * u - v * v)), -S, S), { mark: u === 0 }));
      }
      break;
    }
    case 'cylE': {
      const S = 2;
      for (const z of [-S, 0, S]) out.push(path(sample(t => put(a * cos(t), b * sin(t), z), 0, TAU), { closed: true, mark: z === 0 }));
      for (const th of TH) out.push(path([put(a * cos(th), b * sin(th), -S), put(a * cos(th), b * sin(th), S)]));
      break;
    }
    case 'cylH': {
      const S = 2, U = 1.3;
      for (const sg of [1, -1]) {
        for (const z of [-S, 0, S]) out.push(path(sample(w => put(sg * a * Math.cosh(w), b * Math.sinh(w), z), -U, U), { mark: z === 0 }));
        for (const w of [-U, 0, U]) out.push(path([put(sg * a * Math.cosh(w), b * Math.sinh(w), -S), put(sg * a * Math.cosh(w), b * Math.sinh(w), S)]));
      }
      break;
    }
    case 'cylP': {
      const k = s * a, S = 2, U = 1.8 / Math.sqrt(a);
      for (const z of [-S, 0, S]) out.push(path(sample(u => put(u, k * u * u, z), -U, U), { mark: z === 0 }));
      for (const u of [-U, -U / 2, 0, U / 2, U]) out.push(path([put(u, k * u * u, -S), put(u, k * u * u, S)]));
      break;
    }
  }
  return out;
}
/** Ecuación en texto plano para la graficadora: «4x^2 + y^2 - 8x = 12». */
const coSrc = (co: Co) => `${sumSrc([...V.map((v, j) => [co.sq[j], `${v}^2`] as [number, string]), ...V.map((v, j) => [co.lin[j], v] as [number, string])])} = ${sn(-co.c)}`;
/** El alambre de una superficie lleva su ecuación en el primer trazo (la graficadora la dibuja) y omite los demás. */
const withSrc = (items: PlotItem[], src: string): PlotItem[] => items.map((it, k) => (it.t === 'path' ? { ...it, src: k === 0 ? src : '' } : it));
const wireS = (m: QM) => withSrc(wire(m), coSrc(shifted(actual(m), m.ctr)));
const fig = (items: PlotItem[]): PlotSpec => plot3(fit3(items.flatMap(it => (it.t === 'path' ? it.pts : it.t === 'pt' ? [it.p] : []))), items);

// ——— Trazas: corte con el plano w = k ———

type TKind = 'circ' | 'ell' | 'hyp' | 'par' | 'lines2' | 'plines' | 'line' | 'point' | 'none';
const TRACE: ChoiceOption[] = [
  { id: 'circ', label: 'Circunferencia' }, { id: 'ell', label: 'Elipse' }, { id: 'hyp', label: 'Hipérbola' }, { id: 'par', label: 'Parábola' },
  { id: 'lines2', label: 'Dos rectas que se cortan' }, { id: 'plines', label: 'Dos rectas paralelas' }, { id: 'line', label: 'Una recta' },
  { id: 'point', label: 'Un punto' }, { id: 'none', label: 'Ninguna: el plano no corta la superficie' },
];
const TNAME = Object.fromEntries(TRACE.map(o => [o.id, o.label])) as Record<TKind, string>;
interface Trace { wi: number; k: number; ui: number; vi: number; A: number; B: number; D: number; E: number; H: number; kind: TKind; tex: string }

function trace(co: Co, wi: number, k: number): Trace {
  const [ui, vi] = [0, 1, 2].filter(j => j !== wi);
  let A = co.sq[ui], B = co.sq[vi], D = co.lin[ui], E = co.lin[vi], H = co.c + co.sq[wi] * k * k + co.lin[wi] * k;
  const g = gcdAll([A, B, D, E, H].map(Math.abs)) || 1, s = ([A, B, D, E].find(x => x !== 0) ?? 1) < 0 ? -1 : 1;
  [A, B, D, E, H] = [A, B, D, E, H].map(x => (s * x) / g);
  let kind: TKind;
  if (A && B) {
    const R = -H + (D * D) / (4 * A) + (E * E) / (4 * B);
    if (A * B > 0) kind = Math.abs(R) < 1e-12 ? 'point' : R / A > 0 ? (A === B ? 'circ' : 'ell') : 'none';
    else kind = Math.abs(R) < 1e-12 ? 'lines2' : 'hyp';
  } else if (A || B) {
    const [AA, DD, EE] = A ? [A, D, E] : [B, E, D];
    if (EE) kind = 'par';
    else { const disc = DD * DD - 4 * AA * H; kind = disc > 0 ? 'plines' : disc === 0 ? 'line' : 'none'; }
  } else kind = D || E ? 'line' : 'none'; // (sin cuadrados: una recta del plano)
  const u = V[ui], v = V[vi];
  const tex = `${comb([[A, `${u}^{2}`], [B, `${v}^{2}`], [D, u], [E, v]])} = ${-H === 0 ? 0 : -H}`;
  return { wi, k, ui, vi, A, B, D, E, H, kind, tex };
}
/** Curvas de la traza, en el espacio (resaltadas en la gráfica). */
function traceItems(T: Trace): PlotItem[] {
  const lift = (u: number, v: number) => { const p = [0, 0, 0]; p[T.wi] = T.k; p[T.ui] = u; p[T.vi] = v; return p; };
  const { A, B, D, E, H } = T, out: PlotItem[] = [];
  if (A && B) {
    const u0 = -D / (2 * A), v0 = -E / (2 * B), R = -H + (D * D) / (4 * A) + (E * E) / (4 * B);
    if (A * B > 0) {
      if (Math.abs(R) < 1e-12) out.push({ t: 'pt', p: lift(u0, v0) });
      else if (R / A > 0) { const ra = Math.sqrt(R / A), rb = Math.sqrt(R / B); out.push(path(sample(t => lift(u0 + ra * Math.cos(t), v0 + rb * Math.sin(t)), 0, TAU, 72), { closed: true, mark: true })); }
    } else if (Math.abs(R) < 1e-12) {
      const m = Math.sqrt(-A / B);
      for (const sg of [1, -1]) out.push(path([lift(u0 - 2, v0 - sg * 2 * m), lift(u0 + 2, v0 + sg * 2 * m)], { mark: true }));
    } else if (R / A > 0) {
      const ra = Math.sqrt(R / A), rb = Math.sqrt(-R / B);
      for (const sg of [1, -1]) out.push(path(sample(w => lift(u0 + sg * ra * Math.cosh(w), v0 + rb * Math.sinh(w)), -1.4, 1.4), { mark: true }));
    } else {
      const ra = Math.sqrt(-R / A), rb = Math.sqrt(R / B);
      for (const sg of [1, -1]) out.push(path(sample(w => lift(u0 + ra * Math.sinh(w), v0 + sg * rb * Math.cosh(w)), -1.4, 1.4), { mark: true }));
    }
  } else if (A || B) {
    const first = A !== 0, AA = A || B, DD = first ? D : E, EE = first ? E : D;
    const mk = (t: number, w: number) => (first ? lift(t, w) : lift(w, t));
    if (EE) { const t0 = -DD / (2 * AA), h = Math.min(2, Math.sqrt((3 * Math.abs(EE)) / Math.abs(AA))); out.push(path(sample(t => mk(t, -(AA * t * t + DD * t + H) / EE), t0 - h, t0 + h), { mark: true })); }
    else {
      const disc = DD * DD - 4 * AA * H;
      if (disc >= 0) for (const sg of disc > 0 ? [1, -1] : [1]) { const t = (-DD + sg * Math.sqrt(disc)) / (2 * AA); out.push(path([mk(t, -3), mk(t, 3)], { mark: true })); }
    }
  } else if (D || E) {
    // D·u + E·v + H = 0: la recta por su punto más cercano al origen, en la dirección (−E, D).
    const n2 = D * D + E * E, u0 = (-H * D) / n2, v0 = (-H * E) / n2, s = 3 / Math.sqrt(n2);
    out.push(path([lift(u0 + E * s, v0 - D * s), lift(u0 - E * s, v0 + D * s)], { mark: true }));
  }
  return out;
}
const quedan = (k: TKind) => (k === 'plines' || k === 'line' ? 'Queda' : 'Quedan');
const TRACE_WHY: Record<TKind, string> = {
  circ: 'dos cuadrados con el mismo coeficiente y el lado derecho positivo: una circunferencia',
  ell: 'dos cuadrados del mismo signo y el lado derecho positivo: una elipse',
  hyp: 'dos cuadrados de signo contrario y el lado derecho distinto de cero: una hipérbola',
  par: 'un cuadrado y la otra variable de primer grado: una parábola',
  lines2: 'dos cuadrados de signo contrario igualados a cero: se factoriza como diferencia de cuadrados en dos rectas que se cortan',
  plines: 'una sola variable, al cuadrado, con dos soluciones: dos rectas paralelas',
  line: 'una sola variable con una solución: una recta',
  point: 'dos cuadrados del mismo signo igualados a cero: solo los anula un punto',
  none: 'dos cuadrados del mismo signo igualados a un número de signo contrario: no hay puntos reales, el plano no corta la superficie',
};
/** La traza cae cerca del alambre de la superficie (si no, la gráfica se aleja y todo se ve diminuto). */
function fits(m: QM, T: Trace): boolean {
  const W = wire(m).flatMap(it => (it.t === 'path' ? it.pts : [])), C = traceItems(T).flatMap(it => (it.t === 'path' ? it.pts : it.t === 'pt' ? [it.p] : []));
  if (!C.length) return false;
  return [0, 1, 2].every(j => {
    const lo = Math.min(...W.map(p => p[j])), hi = Math.max(...W.map(p => p[j])), pad = 0.4 * Math.max(hi - lo, 2);
    return C.every(p => p[j] >= lo - pad && p[j] <= hi + pad);
  });
}
const traceSpec = (T: Trace, label: string): AnswerSpec => ({ kind: 'eq', vars: [V[T.ui], V[T.vi]], target: T.tex, label, plane: { v: V[T.wi], value: T.k } });

// ——— Cómo se reconoce ———

function ruleText(m: QM): string {
  const v = m.ax, round = m.a === m.b;
  switch (m.t) {
    case 'sph': return `Los tres cuadrados tienen el mismo coeficiente y el lado derecho es positivo: es una esfera, de centro $${pt(...m.ctr)}$ y radio $${m.a}$.`;
    case 'ell': return 'Tres cuadrados, todos con signo $+$, igualados a $1$: es un elipsoide. Sus semiejes son las raíces de los denominadores.';
    case 'hyp1': return `Dos cuadrados con signo $+$ y uno con $-$, igualados a $1$: es un hiperboloide de una hoja. Su eje es el de la variable con signo $-$: el eje $${v}$.`;
    case 'hyp2': return `Un cuadrado con signo $+$ y dos con $-$, igualados a $1$: es un hiperboloide de dos hojas. Su eje es el de la variable con signo $+$: el eje $${v}$.`;
    case 'cone': return `Tres cuadrados igualados a cero, dos de un lado del igual y uno del otro: es un cono${round ? ' circular' : ''}. Su eje es el de la variable que queda sola: el eje $${v}$.`;
    case 'par': return `Dos cuadrados del mismo signo y una variable de primer grado: es un paraboloide elíptico${round ? ' (circular)' : ''}. Su eje es el de la variable lineal, el eje $${v}$, y abre hacia los valores ${m.s > 0 ? 'positivos' : 'negativos'} de $${v}$.`;
    case 'hpar': return `Dos cuadrados de signo contrario y una variable de primer grado: es un paraboloide hiperbólico (una «silla de montar»), con eje $${v}$.`;
    case 'cylE': return `Falta la variable $${v}$: es un cilindro con generatrices paralelas al eje $${v}$. Su sección es una ${round ? 'circunferencia, así que es un cilindro circular (un caso particular del elíptico)' : 'elipse: cilindro elíptico'}.`;
    case 'cylH': return `Falta la variable $${v}$: es un cilindro con generatrices paralelas al eje $${v}$, y su sección es una hipérbola: cilindro hiperbólico.`;
    case 'cylP': return `Falta la variable $${v}$: es un cilindro con generatrices paralelas al eje $${v}$, y su sección es una parábola: cilindro parabólico.`;
  }
}
const CTR_TITLE: Record<QType, string> = { sph: 'Centro', ell: 'Centro', hyp1: 'Centro', hyp2: 'Centro', cone: 'Vértice', par: 'Vértice', hpar: 'Punto de silla', cylE: 'Punto del eje', cylH: 'Punto del eje', cylP: 'Vértice de la sección' };
function ctrPart(m: QM) {
  const t = m.t, prompt = t === 'cylE' || t === 'cylH' ? `Punto donde el eje del cilindro corta al plano $${m.ax} = 0$`
    : t === 'cylP' ? `Vértice de la parábola que deja el corte con el plano $${m.ax} = 0$` : t === 'hpar' ? 'Punto de silla (vértice) del paraboloide' : `${CTR_TITLE[t]} de la superficie`;
  return part('c', CTR_TITLE[t], prompt, vecAns(m.ctr, CTR_TITLE[t], { noun: 'punto' }), pt(...m.ctr));
}
function shapePart(m: QM) {
  if (m.t === 'sph') return part('r', 'Radio', 'Radio de la esfera', realAns(String(m.a), 'Radio'), String(m.a));
  if (m.t === 'ell') return part('e', 'Semiejes', 'Longitudes de los tres semiejes, en cualquier orden', { kind: 'reals', targets: [m.a, m.b, m.c].map(String), label: 'Semiejes' }, `${m.a},\\ ${m.b},\\ ${m.c}`);
  return part('e', isCyl(m.t) ? 'Generatrices' : 'Eje', isCyl(m.t) ? 'Eje al que son paralelas sus rectas generatrices' : 'Eje de la superficie', { kind: 'choice', options: AXIS, correct: m.ax }, `\\text{Eje } ${m.ax}`);
}
const typePart = (t: QType) => part('t', 'Superficie', 'Tipo de superficie', { kind: 'choice', options: QOPTS, correct: t }, `\\text{${QNAME[t]}}`);

/** Completar cuadrados en la forma general, hasta la forma canónica. */
function completeSteps(m: QM, co0s: Co, cos: Co): Step[] {
  // Con el mismo signo que la forma general del enunciado (primer coeficiente positivo).
  const sg = ([...cos.sq, ...cos.lin, cos.c].find(x => x !== 0) ?? 1) < 0 ? -1 : 1;
  const neg = (k: Co): Co => ({ sq: k.sq.map(x => sg * x), lin: k.lin.map(x => sg * x), c: sg * k.c });
  const co0 = neg(co0s), co = neg(cos);
  const c = m.ctr, grp: string[] = [], done: string[] = [], add: [number, string][] = [[-co.c, '']];
  V.forEach((v, j) => {
    const A = co.sq[j], D = co.lin[j];
    if (A) {
      const inner = comb([[1, `${v}^{2}`], [D / A, v]]);
      grp.push(D ? `${A}\\left(${inner}\\right)` : `${A}${v}^{2}`);
      done.push(`${A}${sq(v, c[j])}`);
      if (c[j]) add.push([A * c[j] * c[j], '']);
    } else if (D) {
      grp.push(`${D}${v}`); done.push(`${D}${c[j] ? `\\left(${shift(v, c[j])}\\right)` : v}`);
      if (c[j]) add.push([-D * c[j], '']);
    }
  });
  // Términos con signo («16(y^2 - 4y)», « - 9(z^2 + 2z)»); con tres o más, en dos renglones (caben en el celular).
  const signed = (ts: string[]) => ts.map((t, k) => { const ng = t.startsWith('-'); const body = (ng ? t.slice(1) : t).replace(/^1(?=[\\a-z])/, ''); return k === 0 ? (ng ? '-' : '') + body : `${ng ? ' - ' : ' + '}${body}`; });
  const eqRows = (ts: string[], rhs: string[]) => {
    const sp = signed(ts);
    if (sp.length <= 2 && rhs.length === 1) return `${sp.join('')} = ${rhs[0]}`;
    const tail = sp.length > 2 ? ` \\\\ &\\quad ${sp.slice(2).join('').trim()}` : '';
    return `\\begin{aligned} &${sp.slice(0, 2).join('')}${tail}${rhs.map(x => ` \\\\ &\\quad = ${x}`).join('')} \\end{aligned}`;
  };
  const K = -co0.c, sum = comb(add);
  const per: string[] = [];
  V.forEach((v, j) => {
    const A = co.sq[j], D = co.lin[j];
    // Sin el coeficiente (que se aplica al sustituir): renglones cortos.
    if (A && D) per.push(`${comb([[1, `${v}^{2}`], [D / A, v]])} &= ${comb([[1, sq(v, c[j])], [-c[j] * c[j], '']])}`);
    else if (!A && D && c[j]) per.push(`${v} &= ${comb([[1, `\\left(${shift(v, c[j])}\\right)`], [c[j], '']])}`);
  });
  const steps: Step[] = [
    { text: 'Agrupamos los términos de cada variable y pasamos la constante a la derecha:', math: eqRows(grp, [String(-co.c)]) },
    ...(per.length ? [{ text: 'Completamos el cuadrado en cada variable (dentro de los paréntesis):', math: `\\begin{aligned} ${per.join(' \\\\ ')} \\end{aligned}` }] : []),
    { text: 'Sustituimos; las constantes que salen pasan a la derecha:', math: eqRows(done, sum === String(K) ? [String(K)] : [sum, String(K)]) },
  ];
  const std = stdTex(m);
  const lin = m.t === 'par' || m.t === 'hpar' || m.t === 'cylP';
  steps.push({ text: lin ? 'Despejamos el término de primer grado (y dividimos entre su coeficiente):' : K !== 0 && m.t !== 'sph' ? `Dividimos entre $${K}$ para que el lado derecho sea $1$:` : 'En forma canónica:', math: std });
  return steps;
}

// ===================== gsq-id: identifica la cuádrica =====================

export const quadricId: Generator = {
  id: 'gsq-id', topic: 'quadrics', title: 'Identifica la cuádrica',
  description: 'Reconocer esferas, elipsoides, hiperboloides de una y dos hojas, conos, paraboloides elípticos e hiperbólicos y cilindros por su ecuación: su eje (o sus semiejes, o su radio) y la curva que deja el corte con un plano; en Intermedio y Difícil, con la ecuación en forma general, completando cuadrados para hallar el centro o vértice.',
  generate(r, t, seed) { return mobileSteps(buildId(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildId(r, 1, seed)); },
};

function buildId(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gsq-id', seed, difficulty: d };
  const t = r.pick(ALL);
  const m = randModel(r, t, d, d <= 2);
  const co0 = actual(m), co = shifted(co0, m.ctr);
  const display = d === 1 ? stdTex(m) : d === 2 ? intTex(co0) : genTex(co);
  const hints = [
    'Cuenta los cuadrados y sus signos: tres del mismo signo igualados a un positivo (elipsoide o esfera); dos y uno de signo contrario igualados a $1$ (hiperboloide: una hoja si hay un solo $-$, dos hojas si hay dos); igualados a $0$ (cono); dos cuadrados y una variable lineal (paraboloide); si falta una variable, es un cilindro paralelo a ese eje.',
    ...(d >= 3 ? ['Completa el cuadrado en cada variable: $A\\left(x^2 - 2hx\\right) = A(x - h)^2 - Ah^2$. El centro o vértice queda en los números que se restan.'] : []),
  ];
  const plot: Step = { text: `La superficie es ${ART[t]}:`, plot: fig(wireS(m)) };
  const why: Step = { text: ruleText(m) };
  if (d === 1) {
    return multiExercise(base, { prompt: 'Identifica la superficie cuádrica.', display, parts: [typePart(t), shapePart(m)], hints, steps: [why, plot] });
  }
  if (d === 2) {
    const wi = t === 'sph' || t === 'ell' ? r.int(0, 2) : V.indexOf(m.ax);
    const k = r.int(-3, 3);
    const T = trace(co, wi, k);
    const tPart = part('k', 'Corte', `Curva que deja el corte con el plano $${V[wi]} = ${k}$`, { kind: 'choice', options: TRACE, correct: T.kind }, `\\text{${TNAME[T.kind]}}`);
    const divide: Step = { text: 'Dividimos entre el número del lado derecho para llevarla a la forma canónica:', math: stdTex(m) };
    return multiExercise(base, {
      prompt: `Identifica la superficie cuádrica y la curva en que la corta el plano $${V[wi]} = ${k}$.`, display, parts: [typePart(t), shapePart(m), tPart], hints,
      steps: [...(co0.c !== 0 && !['par', 'hpar', 'cylP', 'sph'].includes(t) ? [divide] : []), why,
        { text: `Sustituimos $${V[wi]} = ${k}$ en la ecuación:`, math: T.tex }, { text: `${quedan(T.kind)} ${TRACE_WHY[T.kind]}.`, ...(T.kind === 'none' ? {} : {}) },
        { text: `La superficie es ${ART[t]}${T.kind === 'none' ? '' : '; resaltado, el corte con el plano'}:`, plot: fig([...wireS(m), ...traceItems(T)]) }],
    });
  }
  const cSteps = completeSteps(m, co0, co);
  if (d === 3) {
    return multiExercise(base, { prompt: 'Identifica la superficie cuádrica y su centro o vértice (completa cuadrados).', display, parts: [typePart(t), ctrPart(m), shapePart(m)], hints, steps: [...cSteps, why, plot] });
  }
  // Difícil: también el corte con un plano (que sí la corte).
  let T = trace(co, 0, 0);
  for (let tries = 0; tries < 30; tries++) {
    const wi = r.int(0, 2), k = m.ctr[wi] + r.int(-2, 2);
    T = trace(co, wi, k);
    if (T.kind !== 'none' && T.kind !== 'point' && fits(m, T)) break;
  }
  const eqPart = part('q', 'Ecuación del corte', `Ecuación de la curva que deja el corte con el plano $${V[T.wi]} = ${T.k}$ (en $${V[T.ui]}$ y $${V[T.vi]}$)`, traceSpec(T, 'Ecuación del corte'), `${T.tex},\\quad ${V[T.wi]} = ${T.k}`);
  const kPart = part('k', 'Tipo de corte', 'Curva que deja el corte', { kind: 'choice', options: TRACE.filter(o => o.id !== 'none'), correct: T.kind }, `\\text{${TNAME[T.kind]}}`);
  return multiExercise(base, {
    prompt: `Identifica la superficie cuádrica y su centro o vértice, y halla la curva que deja el corte con el plano $${V[T.wi]} = ${T.k}$.`, display, parts: [typePart(t), ctrPart(m), eqPart, kPart], hints,
    steps: [...cSteps, why, { text: `Corte con el plano $${V[T.wi]} = ${T.k}$: sustituimos en la forma general y simplificamos.`, math: T.tex }, { text: `${quedan(T.kind)} ${TRACE_WHY[T.kind]}.` },
      { text: `La superficie y, resaltado, el corte con el plano $${V[T.wi]} = ${T.k}$:`, plot: fig([...wireS(m), ...traceItems(T)]) }],
  });
}

// ===================== gsq-trace: trazas e intersecciones =====================

export const quadricTrace: Generator = {
  id: 'gsq-trace', topic: 'quadrics', title: 'Trazas e intersecciones',
  description: 'La curva que deja el corte de una cuádrica con un plano coordenado o paralelo a uno (su ecuación y de qué curva se trata); en Intermedio, los puntos donde una recta corta a la superficie; en Difícil, la curva en que se cortan dos superficies (esfera, cono y paraboloides): el plano en que está, su radio y su proyección sobre el plano $xy$.',
  generate(r, t, seed) { return mobileSteps(buildTrace(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildTrace(r, 1, seed)); },
};

function buildTrace(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gsq-trace', seed, difficulty: d };
  if (d === 3) return lineHit(r, base);
  if (d === 4) return twoSurfaces(r, base);
  let m: QM, T: Trace;
  for (;;) {
    m = randModel(r, r.pick(ALL), d, true);
    const co = actual(m);
    const opts = r.shuffle([0, 1, 2]).flatMap(wi => (d === 1 ? [0] : r.shuffle([-3, -2, -1, 1, 2, 3]).slice(0, 2)).map(k => trace(co, wi, k)));
    const ok = opts.find(x => !['none', 'point', 'line'].includes(x.kind) && fits(m, x));
    if (ok) { T = ok; break; }
  }
  const co = actual(m);
  const display = d === 1 ? stdTex(m) : intTex(co);
  const plane = `${V[T.wi]} = ${T.k}`;
  const parts = [
    part('q', 'Ecuación del corte', `Ecuación de la curva en el plano $${plane}$ (en $${V[T.ui]}$ y $${V[T.vi]}$)`, traceSpec(T, 'Ecuación del corte'), `${T.tex},\\quad ${plane}`),
    part('k', 'Curva', 'Tipo de curva', { kind: 'choice', options: TRACE.filter(o => o.id !== 'none'), correct: T.kind }, `\\text{${TNAME[T.kind]}}`),
  ];
  return multiExercise(base, {
    prompt: `Halla la ecuación de la curva en que el plano $${plane}$ corta a la superficie, y di qué curva es.`, display, parts,
    hints: [`Sustituye $${plane}$ en la ecuación de la superficie y simplifica: queda una ecuación en $${V[T.ui]}$ y $${V[T.vi]}$, que es la de una cónica en ese plano.`, 'Mismo signo en los dos cuadrados: elipse o circunferencia; signos contrarios: hipérbola; un solo cuadrado y la otra variable lineal: parábola.'],
    steps: [{ text: `Sustituimos $${plane}$ en la ecuación${d === 1 ? '' : ' y simplificamos'}:`, math: T.tex }, { text: `${quedan(T.kind)} ${TRACE_WHY[T.kind]}. Las dos ecuaciones juntas, $${T.tex}$ y $${plane}$, describen la curva en el espacio.` },
      { text: `La superficie (${QNAME[m.t].toLowerCase()}) y, resaltado, el corte:`, plot: fig([...wireS(m), ...traceItems(T)]) }],
  });
}

/** Intermedio: los dos puntos donde una recta corta a una cuádrica (valores enteros del parámetro). */
function lineHit(r: Rng, base: Base): Exercise {
  for (;;) {
    const m = randModel(r, r.pick(['sph', 'ell', 'hyp1', 'hyp2', 'cone', 'par', 'hpar', 'cylE'] as QType[]), 3, true);
    const co = actual(m);
    const on: number[][] = [];
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) if (evalCo(co, [x, y, z]) === 0) on.push([x, y, z]);
    if (on.length < 2) continue;
    const P1 = r.pick(on), cands = on.filter(p => { const dd = p.map((v, j) => v - P1[j]); const g = gcdAll(dd.map(Math.abs)); return g > 0 && dd.every(v => Math.abs(v / g) <= 3) && dd.some(v => v !== 0); });
    if (!cands.length) continue;
    const P2 = r.pick(cands), diff = P2.map((v, j) => v - P1[j]), g = gcdAll(diff.map(Math.abs)), dv = diff.map(v => v / g);
    const al = co.sq.reduce((s, A, j) => s + A * dv[j] * dv[j], 0);
    if (al === 0) continue; // la recta está contenida en la superficie (o es paralela a una generatriz)
    const t0 = r.pick([-2, -1, 1, 2]), Qp = P1.map((v, j) => v + t0 * dv[j]);
    const be = co.sq.reduce((s, A, j) => s + 2 * A * Qp[j] * dv[j] + co.lin[j] * dv[j], 0), ga = evalCo(co, Qp);
    const tA = -t0, tB = g - t0, [t1, t2] = tA < tB ? [tA, tB] : [tB, tA];
    const [Pa, Pb] = tA < tB ? [P1, P2] : [P2, P1];
    const comp = V.map((_, j) => comb([[Qp[j], ''], [dv[j], 't']]));
    const lineTex = `x = ${comp[0]},\\quad y = ${comp[1]},\\quad z = ${comp[2]}`;
    const subst = (j: number) => (comp[j] === 't' ? 't' : `\\left(${comp[j]}\\right)`);
    const s = co.sq.every(x => x <= 0) ? -1 : 1;
    // Componente constante: su cuadrado ya evaluado (4·(−3)² → 36), como al hacer la cuenta a mano.
    const left = V.map((_, j) => (!co.sq[j] ? [0, ''] : dv[j] === 0 ? [s * co.sq[j] * Qp[j] * Qp[j], ''] : [s * co.sq[j], `${subst(j)}^{2}`])).filter(x => x[0] !== 0).sort((p, q) => Number(!p[1]) - Number(!q[1])) as [number, string][];
    const right = [...V.map((_, j) => [comp[j] === '0' ? 0 : -s * co.lin[j], subst(j)] as [number, string]), [-s * co.c, ''] as [number, string]];
    const gg = gcdAll([al, be, ga].map(Math.abs)), sg = al < 0 ? -1 : 1;
    const quad = comb([[(sg * al) / gg, 't^{2}'], [(sg * be) / gg, 't'], [(sg * ga) / gg, '']]);
    const fac = `${t1 === 0 ? 't' : `\\left(${comb([[1, 't'], [-t1, '']])}\\right)`}${t2 === 0 ? 't' : `\\left(${comb([[1, 't'], [-t2, '']])}\\right)`}`;
    const ptAt = (tv: number) => `\\left(${V.map((_, j) => `${Qp[j] + tv * dv[j]}`).join(',\\ ')}\\right)`;
    const plotItems: PlotItem[] = [...wireS(m), path([Qp.map((v, j) => v + (t1 - 1.5) * dv[j]), Qp.map((v, j) => v + (t2 + 1.5) * dv[j])], { mark: true }), { t: 'pt', p: Pa, label: 'P₁' }, { t: 'pt', p: Pb, label: 'P₂' }];
    return multiExercise(base, {
      prompt: 'Halla los puntos donde la recta corta a la superficie.', given: [`Superficie: $${intTex(co)}$`, `Recta: $${lineTex}$`],
      parts: [
        part('a', 'Primer punto', 'Punto de corte con el menor valor de $t$', vecAns(Pa, 'Primer punto', { noun: 'punto' }), pt(...Pa)),
        part('b', 'Segundo punto', 'Punto de corte con el mayor valor de $t$', vecAns(Pb, 'Segundo punto', { noun: 'punto' }), pt(...Pb)),
      ],
      hints: ['Sustituye $x$, $y$ y $z$ de la recta en la ecuación de la superficie: queda una ecuación de segundo grado en $t$.', 'Cada solución $t$ da un punto: sustitúyela en las ecuaciones de la recta.'],
      steps: [
        { text: 'Sustituimos las ecuaciones de la recta en la de la superficie:', math: left.filter(x => x[1]).length <= 2 ? `\\begin{aligned} &${comb(left)} \\\\ &\\quad = ${comb(right)} \\end{aligned}` : `\\begin{aligned} &${comb(left.slice(0, 2))}${left.length > 2 ? ` \\\\ &\\quad ${((t: string) => (t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`))(comb(left.slice(2)))}` : ''} \\\\ &\\quad = ${comb(right)} \\end{aligned}` },
        { text: 'Desarrollamos y simplificamos:', math: `${quad} = 0${THEN}${fac} = 0` },
        { text: `Las soluciones son $t = ${t1}$ y $t = ${t2}$. Sustituimos en la recta:`, math: `\\begin{aligned} t = ${t1}: &\\quad P_1 = ${ptAt(t1)} \\\\ t = ${t2}: &\\quad P_2 = ${ptAt(t2)} \\end{aligned}` },
        { text: 'La superficie, la recta y los dos puntos de corte:', plot: fig(plotItems) },
      ],
    });
  }
}

const ringZ = (z: number, R: number): Pts => sample(t => [R * Math.cos(t), R * Math.sin(t), z], 0, TAU, 72);
const sqSrcZ = (c: number) => (c === 0 ? 'z^2' : `(z ${c > 0 ? '-' : '+'} ${Math.abs(c)})^2`);
const roundWire = (f: (rr: number) => number, R: number, o: { neg?: boolean; src?: string } = {}): PlotItem[] => (o.src ? withSrc(roundWire0(f, R, o), o.src) : roundWire0(f, R, o));
const roundWire0 = (f: (rr: number) => number, R: number, o: { neg?: boolean } = {}): PlotItem[] => [
  ...[R / 2, R].map(rr => path(ringZ(f(rr), rr), { closed: true, dash: true })),
  ...TH.slice(0, 4).map(th => path(sample(u => [u * Math.cos(th), u * Math.sin(th), f(Math.abs(u))], o.neg ? 0 : -R, R))),
];

/** Difícil: la curva en que se cortan dos superficies de revolución con eje z (una circunferencia horizontal). */
function twoSurfaces(r: Rng, base: Base): Exercise {
  const kind = r.pick(['sphPar', 'sphCone', 'parPar', 'sphSph'] as const);
  let S1: string, S2: string, steps: Step[], zs: string[], r2: number, items: PlotItem[], why: string;
  const sphW = (R: number, c = 0): PlotItem[] => withSrc(sphW0(R, c), `x^2 + y^2 + ${sqSrcZ(c)} = ${sn(R * R)}`);
  const sphW0 = (R: number, c = 0): PlotItem[] => [-0.5, 0, 0.5].map(f => path(ringZ(c + f * R, R * Math.sqrt(1 - f * f)), { closed: true, dash: true })).concat(TH.slice(0, 4).map(th => path(sample(u => [R * Math.sin(u) * Math.cos(th), R * Math.sin(u) * Math.sin(th), c + R * Math.cos(u)], 0, TAU), { closed: true })));
  if (kind === 'sphPar') {
    const h = r.int(1, 3), R2 = h * h + h;
    S1 = `x^{2} + y^{2} + z^{2} = ${R2}`; S2 = 'z = x^{2} + y^{2}'; zs = [String(h)]; r2 = h;
    why = 'En el paraboloide, $x^2 + y^2 = z$: lo sustituimos en la esfera.';
    steps = [{ text: why, math: `z + z^{2} = ${R2}${THEN}z^{2} + z - ${R2} = 0${THEN}\\left(z - ${h}\\right)\\left(z + ${h + 1}\\right) = 0` },
      { text: `$z = -${h + 1}$ no sirve: en el paraboloide $z = x^2 + y^2 \\ge 0$. Queda $z = ${h}$, y entonces $x^2 + y^2 = z = ${h}$.` }];
    items = [...sphW(Math.sqrt(R2)), ...roundWire(u => u * u, Math.sqrt(h) * 1.3, { src: 'z = x^2 + y^2' })];
  } else if (kind === 'sphCone') {
    const mm = r.pick([1, 3]), rr = r.int(1, 3), R2 = rr * rr * (1 + mm);
    S1 = `x^{2} + y^{2} + z^{2} = ${R2}`; S2 = mm === 1 ? 'z = \\sqrt{x^{2} + y^{2}}' : 'z = \\sqrt{3\\left(x^{2} + y^{2}\\right)}';
    const zt = mm === 1 ? String(rr) : `${rr === 1 ? '' : rr}\\sqrt{3}`;
    zs = [zt]; r2 = rr * rr;
    why = `Del cono, $x^2 + y^2 = ${mm === 1 ? 'z^2' : '\\frac{z^2}{3}'}$ (con $z \\ge 0$): lo sustituimos en la esfera.`;
    steps = [{ text: why, math: mm === 1 ? `z^{2} + z^{2} = ${R2}${THEN}z^{2} = ${R2 / 2}${THEN}z = ${zt}` : `\\frac{z^{2}}{3} + z^{2} = ${R2}${THEN}\\frac{4z^{2}}{3} = ${R2}${THEN}z^{2} = ${(3 * R2) / 4}${THEN}z = ${zt}` },
      { text: `Solo la raíz positiva: el cono es $z \\ge 0$. Entonces $x^2 + y^2 = ${R2} - z^2 = ${r2}$.` }];
    items = [...sphW(Math.sqrt(R2)), ...roundWire(u => Math.sqrt(mm) * u, rr * 1.3, { neg: true, src: mm === 1 ? 'z = sqrt(x^2 + y^2)' : 'z = sqrt(3x^2 + 3y^2)' })];
  } else if (kind === 'parPar') {
    const a = r.int(1, 3), b = r.int(1, 3), n = r.int(1, 3), c = (a + b) * n;
    const R = '\\left(x^{2} + y^{2}\\right)', pos = (k: number) => (k === 1 ? 'x^{2} + y^{2}' : `${k}${R}`), minus = (k: number) => (k === 1 ? ' - x^{2} - y^{2}' : ` - ${k}${R}`);
    S1 = `z = ${pos(a)}`; S2 = `z = ${c}${minus(b)}`;
    zs = [String(a * n)]; r2 = n;
    why = 'Igualamos las dos expresiones de $z$ y despejamos $x^2 + y^2$:';
    steps = [{ text: why, math: `${pos(a)} = ${c}${minus(b)}${THEN}${a + b}${R} = ${c}${THEN}x^{2} + y^{2} = ${n}` },
      { text: a === 1 ? `Entonces $z = x^2 + y^2 = ${n}$.` : `Entonces $z = ${a} \\cdot ${n} = ${a * n}$.` }];
    items = [...roundWire(u => a * u * u, Math.sqrt(n) * 1.25, { src: `z = ${sumSrc([[a, 'x^2'], [a, 'y^2']])}` }), ...roundWire(u => c - b * u * u, Math.sqrt(n) * 1.25, { src: `z = ${sumSrc([[c, ''], [-b, 'x^2'], [-b, 'y^2']])}` })];
  } else {
    const z0 = r.int(1, 2), dd = r.pick([3, 4]), rr2 = r.pick([3, 4, 5, 8, 9]);
    const R1 = rr2 + z0 * z0, R2 = rr2 + (z0 - dd) * (z0 - dd);
    S1 = `x^{2} + y^{2} + z^{2} = ${R1}`; S2 = `x^{2} + y^{2} + \\left(z - ${dd}\\right)^{2} = ${R2}`; zs = [String(z0)]; r2 = rr2;
    why = 'Restamos las dos ecuaciones: los términos $x^2 + y^2$ se cancelan y queda una ecuación de primer grado en $z$.';
    steps = [{ text: why, math: `z^{2} - \\left(z - ${dd}\\right)^{2} = ${R1 - R2}${THEN}${2 * dd}z - ${dd * dd} = ${R1 - R2}${THEN}z = ${z0}` },
      { text: `Sustituimos en la primera: $x^2 + y^2 = ${R1} - ${z0 * z0} = ${rr2}$.` }];
    items = [...sphW(Math.sqrt(R1)), ...sphW(Math.sqrt(R2), dd)];
  }
  const rt = sqrtTex(r2), z = zs[0];
  const zv = Number(z) || (kind === 'sphCone' ? Math.sqrt(r2 * 3) : 0);
  items.push(path(ringZ(kind === 'sphCone' && z.includes('sqrt') ? zv : Number(z), Math.sqrt(r2)), { closed: true, mark: true }));
  return multiExercise(base, {
    prompt: 'Las dos superficies se cortan en una circunferencia horizontal. Halla el plano $z = k$ en que está, su radio y la ecuación de su proyección sobre el plano $xy$.',
    given: [`$S_1:\\ ${S1}$`, `$S_2:\\ ${S2}$`],
    parts: [
      part('z', 'Plano', 'Valor de $k$ (la circunferencia está en el plano $z = k$)', realAns(z, 'Valor de k'), z),
      part('r', 'Radio', 'Radio de la circunferencia', realAns(rt, 'Radio'), rt),
      part('p', 'Proyección', 'Ecuación de la proyección sobre el plano $xy$ (en $x$ e $y$)', { kind: 'eq', vars: ['x', 'y'], target: `x^{2} + y^{2} = ${r2}`, label: 'Proyección' }, `x^{2} + y^{2} = ${r2}`),
    ],
    hints: ['Elimina una variable: despeja $x^2 + y^2$ (o $z$) de una ecuación y sustitúyelo en la otra.', 'La proyección sobre el plano $xy$ es la circunferencia $x^2 + y^2 = r^2$: se obtiene al eliminar $z$.'],
    steps: [...steps, { text: `La curva es la circunferencia $x^2 + y^2 = ${r2}$ en el plano $z = ${z}$, de radio $${rt}$; su proyección sobre el plano $xy$ es $x^2 + y^2 = ${r2}$.` },
      { text: 'Las dos superficies y, resaltada, la curva en que se cortan:', plot: fig(items) }],
  });
}

// ===================== gsq-rev: superficies de revolución, cilindros y conos =====================

export const quadricRevolution: Generator = {
  id: 'gsq-rev', topic: 'quadrics', title: 'Superficies de revolución, cilindros y conos',
  description: 'La ecuación de la superficie que genera una curva de un plano coordenado al girar alrededor de un eje (conos, paraboloides, elipsoides, hiperboloides y cilindros de revolución) y de qué cuádrica se trata; en Intermedio, al revés: el eje de giro y una curva generatriz; en Difícil, cilindros oblicuos y conos a partir de su directriz, con el corte por un plano horizontal.',
  generate(r, t, seed) { return mobileSteps(buildRev(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildRev(r, 1, seed)); },
};

type CurveK = 'line' | 'par' | 'ell' | 'hyp1' | 'hyp2' | 'vline';
/** Curva generatriz en el plano (p, w) que gira alrededor del eje w, y la cuádrica que genera. */
function revCase(r: Rng, k: CurveK, p: Ax, w: Ax): { curve: string; m: QM; pts: number[][]; gen: (u: number) => number[]; u0: number; u1: number; sub: string } {
  const a = r.int(1, 3), c = r.int(1, 4);
  const P = (s: string) => s; // nombres de variables ya en LaTeX
  let m: QM, curve: string, f: (u: number) => [number, number], u0: number, u1: number, sub: string, ptsU: number[];
  const sqp = `${p}^{2}`, sqw = `${w}^{2}`;
  switch (k) {
    case 'line': { const mm = r.int(1, 3); m = { t: 'cone', a: 1, b: 1, c: mm, s: 1, ax: w, ctr: [0, 0, 0] }; curve = `${w} = ${cf(mm)}${p}`; f = u => [u, mm * u]; u0 = -1.5; u1 = 1.5; ptsU = [-1.2, -0.5, 0.7, 1.4];
      sub = `${sqw} = ${mm * mm === 1 ? '' : mm * mm}${sqp}`; break; }
    case 'par': { const kk = r.int(1, 3) * r.pick([1, -1]); m = { t: 'par', a: 1, b: 1, c: Math.abs(kk), s: kk > 0 ? 1 : -1, ax: w, ctr: [0, 0, 0] }; curve = `${w} = ${cf(kk)}${sqp}`; f = u => [u, kk * u * u]; u0 = -1.5; u1 = 1.5; ptsU = [0.3, 0.8, 1.1, 1.5]; sub = curve; break; }
    case 'ell': { let cc = c; if (cc === a) cc = a + 1; m = { t: 'ell', a, b: a, c: cc, s: 1, ax: w, ctr: [0, 0, 0] }; curve = `${fr(sqp, a * a)} + ${fr(sqw, cc * cc)} = 1`; f = u => [a * Math.cos(u), cc * Math.sin(u)]; u0 = 0; u1 = TAU; ptsU = [-1.2, -0.4, 0.5, 1.3]; sub = curve; break; }
    case 'hyp1': { m = { t: 'hyp1', a, b: a, c, s: 1, ax: w, ctr: [0, 0, 0] }; curve = `${fr(sqp, a * a)} - ${fr(sqw, c * c)} = 1`; f = u => [a * Math.cosh(u), c * Math.sinh(u)]; u0 = -1.3; u1 = 1.3; ptsU = [-1.1, -0.3, 0.4, 1.2]; sub = curve; break; }
    case 'hyp2': { m = { t: 'hyp2', a, b: a, c, s: 1, ax: w, ctr: [0, 0, 0] }; curve = `${fr(sqw, c * c)} - ${fr(sqp, a * a)} = 1`; f = u => [a * Math.sinh(u), c * Math.cosh(u)]; u0 = 0; u1 = 1.3; ptsU = [0.2, 0.7, 1.1, 1.3]; sub = curve; break; }
    default: { const aa = r.int(1, 3); m = { t: 'cylE', a: aa, b: aa, c: 1, s: 1, ax: w, ctr: [0, 0, 0] }; curve = `${p} = ${aa}`; f = u => [aa, u]; u0 = -2; u1 = 2; ptsU = [-1.5, -0.2, 0.6, 1.7]; sub = `${sqp} = ${aa * aa}`; }
  }
  void P;
  const pi = V.indexOf(p), wi = V.indexOf(w);
  const gen = (u: number) => { const [pp, ww] = f(u); const q = [0, 0, 0]; q[pi] = pp; q[wi] = ww; return q; };
  // Puntos de la curva (en el plano), con las variables en orden x, y, z; para la hipérbola de dos hojas, en las dos ramas.
  const order = pi < wi;
  const pts = ptsU.flatMap(u => { const [pp, ww] = f(u); const both = k === 'hyp2' ? [[pp, ww], [pp, -ww]] : [[pp, ww]]; return both.map(([x1, x2]) => (order ? [Math.abs(x1) * (k === 'line' || k === 'par' ? Math.sign(x1) || 1 : 1), x2] : [x2, Math.abs(x1) * (k === 'line' || k === 'par' ? Math.sign(x1) || 1 : 1)])); });
  return { curve, m, pts, gen, u0, u1, sub };
}

function buildRev(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gsq-rev', seed, difficulty: d };
  if (d === 4) return directrix(r, base);
  const k = r.pick(['line', 'par', 'ell', 'hyp1', 'hyp2', 'vline'] as CurveK[]);
  const [p, w] = d === 1 ? (['y', 'z'] as Ax[]) : r.pick([['y', 'z'], ['x', 'z'], ['x', 'y'], ['y', 'x'], ['z', 'x'], ['z', 'y']] as Ax[][]);
  const o = V.find(v => v !== p && v !== w)!;
  const C = revCase(r, k, p, w);
  const surf = stdTex(C.m);
  const planeName = [p, w].sort().join('');
  const genItems: PlotItem[] = [path(sample(C.gen, C.u0, C.u1, 64), { mark: true })];
  const pl: Step = { text: 'La curva generatriz (resaltada) y la superficie que genera:', plot: fig([...wireS(C.m), ...genItems]) };
  if (d <= 2) {
    const replaced = C.sub.split(`${p}^{2}`).join(`\\left(${[p, o].sort().map(v => `${v}^{2}`).join(' + ')}\\right)`);
    return multiExercise(base, {
      prompt: `La curva del plano $${planeName}$ gira alrededor del eje $${w}$. Escribe la ecuación de la superficie de revolución que genera y di qué superficie es.`,
      display: `${C.curve},\\quad ${o} = 0`,
      parts: [part('q', 'Ecuación', `Ecuación de la superficie (en $x$, $y$, $z$)`, { kind: 'eq', vars: ['x', 'y', 'z'], target: surf, label: 'Ecuación de la superficie' }, surf), typePart(C.m.t)],
      hints: [`Al girar alrededor del eje $${w}$, cada punto de la curva describe una circunferencia de radio $|${p}|$: en la ecuación, $${p}^2$ se cambia por $${[p, o].sort().map(v => `${v}^2`).join(' + ')}$ (la distancia al eje, al cuadrado).`, ...(k === 'line' || k === 'vline' ? [`Primero escribe la curva con $${p}^2$: ${k === 'line' ? 'eleva al cuadrado los dos lados' : `$${p} = a$ da $${p}^2 = a^2$`}.`] : [])],
      steps: [
        ...(k === 'line' || k === 'vline' ? [{ text: `Escribimos la curva en términos de $${p}^2$${k === 'line' ? ' (elevando al cuadrado)' : ''}:`, math: C.sub }] : []),
        { text: `La distancia de un punto al eje $${w}$ es $\\sqrt{${[p, o].sort().map(v => `${v}^2`).join(' + ')}}$: cambiamos $${p}^2$ por $${[p, o].sort().map(v => `${v}^2`).join(' + ')}$.`, math: replaced },
        { text: `Es ${ART[C.m.t]}${C.m.t === 'cylE' ? ' (circular)' : C.m.t === 'sph' ? '' : ' de revolución'}, con eje $${w}$:`, math: surf },
        pl,
      ],
    });
  }
  // Intermedio: al revés. Se muestra la superficie y se pide el eje y una curva generatriz en un plano que lo contiene.
  const co = actual(C.m);
  const gTarget = (() => { const q2 = { ...co, sq: co.sq.map((x, j) => (V[j] === o ? 0 : x)) }; const L = comb(V.map((v, j) => [q2.sq[j], `${v}^{2}`] as [number, string])); const R = comb([...V.map((v, j) => [-q2.lin[j], v] as [number, string]), [-q2.c, '']]); return `${L} = ${R}`; })();
  const vars = [p, w].sort() as Ax[];
  const which = k === 'line' ? ` (la recta con $${w}$ y $${p}$ del mismo signo)` : k === 'hyp1' || k === 'ell' || k === 'par' ? '' : '';
  return multiExercise(base, {
    prompt: `La superficie es de revolución. Di alrededor de qué eje gira, una curva generatriz en el plano $${o} = 0$${which} y qué superficie es.`,
    display: intTex(co),
    parts: [
      part('e', 'Eje de giro', 'Eje de revolución', { kind: 'choice', options: AXIS, correct: w }, `\\text{Eje } ${w}`),
      part('g', 'Generatriz', `Ecuación de una curva generatriz en el plano $${o} = 0$ (en $${vars[0]}$ y $${vars[1]}$)`, { kind: 'eq', vars, target: gTarget, label: 'Curva generatriz', plane: { v: o, value: 0 }, onPts: C.pts }, `${gTarget},\\quad ${o} = 0`),
      typePart(C.m.t),
    ],
    hints: ['En una superficie de revolución, dos variables aparecen solo como suma de cuadrados con el mismo coeficiente, $u^2 + v^2$: el eje de giro es el de la tercera variable.', `Una generatriz es el corte con un plano que contiene al eje: haz $${o} = 0$.`],
    steps: [
      { text: `Las variables $${[p, o].sort().join('$ y $')}$ aparecen solo en $${[p, o].sort().map(v => `${v}^2`).join(' + ')}$ (mismo coeficiente): la superficie es de revolución alrededor del eje $${w}$.` },
      { text: `Cortamos con el plano $${o} = 0$, que contiene al eje:`, math: gTarget },
      { text: `${ruleText(C.m)}` },
      pl,
    ],
  });
}

/** Difícil: cilindro oblicuo o cono a partir de su directriz (circunferencia en z = 0), y el corte con un plano z = k. */
function directrix(r: Rng, base: Base): Exercise {
  const a = r.int(-2, 2), b = r.int(-2, 2), R = r.int(1, 3), R2 = R * R;
  const sqw = (s: string) => (/^[a-z]$/.test(s) ? `${s}^{2}` : `\\left(${s}\\right)^{2}`);
  const dirTex = `${sq('x', a)} + ${sq('y', b)} = ${R2},\\quad z = 0`;
  const thetas = [0.4, 2.2, 4.1];
  if (r.bool()) {
    let p = r.int(-2, 2), q = r.int(-2, 2);
    if (p === 0 && q === 0) p = r.pick([-1, 1]);
    const X = comb([[1, 'x'], [-p, 'z'], [-a, '']]), Y = comb([[1, 'y'], [-q, 'z'], [-b, '']]);
    const target = `${sqw(X)} + ${sqw(Y)} = ${R2}`;
    const k = r.pick([-2, -1, 1, 2, 3]);
    const C = [a + p * k, b + q * k, k];
    const pts = [-1, 0.5, 2].flatMap(z => thetas.map(t => [a + p * z + R * Math.cos(t), b + q * z + R * Math.sin(t), z]));
    const vt = pt(p, q, 1);
    const items: PlotItem[] = [
      ...[-2, 0, 2].map(z => path(sample(t => [a + p * z + R * Math.cos(t), b + q * z + R * Math.sin(t), z], 0, TAU, 72), { closed: true, mark: z === 0, dash: z !== 0 })),
      ...TH.slice(0, 8).filter((_, i) => i % 2 === 0).map(th => path([[a - 2 * p + R * Math.cos(th), b - 2 * q + R * Math.sin(th), -2], [a + 2 * p + R * Math.cos(th), b + 2 * q + R * Math.sin(th), 2]])),
      path(sample(t => [C[0] + R * Math.cos(t), C[1] + R * Math.sin(t), k], 0, TAU, 72), { closed: true, mark: true }),
    ];
    return multiExercise(base, {
      prompt: `Un cilindro tiene como directriz la circunferencia del plano $z = 0$ y sus generatrices son paralelas al vector $\\vec{v} = ${vt}$. Halla su ecuación y el centro y el radio de su corte con el plano $z = ${k}$.`,
      display: dirTex,
      parts: [
        part('q', 'Ecuación', 'Ecuación del cilindro (en $x$, $y$, $z$)', { kind: 'eq', vars: ['x', 'y', 'z'], target, label: 'Ecuación del cilindro', onPts: pts }, target),
        part('c', 'Centro del corte', `Centro de la circunferencia que deja el plano $z = ${k}$`, vecAns(C, 'Centro', { noun: 'punto' }), pt(...C)),
        part('r', 'Radio del corte', 'Radio de esa circunferencia', realAns(String(R), 'Radio'), String(R)),
      ],
      hints: ['Un punto $(x, y, z)$ está en el cilindro si la recta que pasa por él con dirección $\\vec{v}$ corta a la directriz.', `Esa recta, $(x, y, z) + \\lambda\\vec{v}$, llega al plano $z = 0$ con $\\lambda = -z$: en el punto $${pt(comb([[1, 'x'], [-p, 'z']]), comb([[1, 'y'], [-q, 'z']]), 0)}$. Sustitúyelo en la directriz.`],
      steps: [
        { text: `La recta por $(x, y, z)$ con dirección $\\vec{v}$ es $(x, y, z) + \\lambda${vt}$. Llega al plano $z = 0$ cuando $z + \\lambda = 0$, o sea $\\lambda = -z$, en el punto:`, math: pt(comb([[1, 'x'], [-p, 'z']]), comb([[1, 'y'], [-q, 'z']]), 0) },
        { text: 'Ese punto debe estar en la directriz:', math: target },
        { text: `Con $z = ${k}$ queda una circunferencia del mismo radio, trasladada $${k}\\vec{v}$:`, math: `${sq('x', C[0])} + ${sq('y', C[1])} = ${R2}${THEN}C = ${pt(...C)},\\ r = ${R}` },
        { text: 'El cilindro, su directriz y el corte con el plano (resaltados):', plot: fig(items) },
      ],
    });
  }
  // Cono con vértice (0, 0, h).
  const h = r.pick([2, 3, 4]);
  const k = r.pick(h % 2 === 0 ? [h / 2, -h, 2 * h] : [-h, 2 * h]);
  const f = Q.of(h - k, h); // factor de escala del corte
  const X = comb([[h, 'x'], [a, 'z'], [-a * h, '']]), Y = comb([[h, 'y'], [b, 'z'], [-b * h, '']]);
  const target = `${sqw(X)} + ${sqw(Y)} = ${cf(R2)}${sq('z', h)}`;
  const C = [f.mul(Q.of(a)), f.mul(Q.of(b)), Q.of(k)];
  const rad = f.abs().mul(Q.of(R));
  const pts = [-1, 0.5, 1.5].flatMap(z => thetas.map(t => { const s = (h - z) / h; return [s * (a + R * Math.cos(t)), s * (b + R * Math.sin(t)), z]; }));
  const V0 = [0, 0, h];
  const items: PlotItem[] = [
    path(sample(t => [a + R * Math.cos(t), b + R * Math.sin(t), 0], 0, TAU, 72), { closed: true, mark: true }),
    ...[0, 1, 2, 3].map(i => { const t = (i * Math.PI) / 2, e = [a + R * Math.cos(t), b + R * Math.sin(t), 0]; const far = Math.max(1.5, Math.abs(f.toNumber()) + 0.3); return path([V0.map((v, j) => v + (e[j] - v) * -0.6), V0.map((v, j) => v + (e[j] - v) * far)]); }),
    path(sample(t => [C[0].toNumber() + rad.toNumber() * Math.cos(t), C[1].toNumber() + rad.toNumber() * Math.sin(t), k], 0, TAU, 72), { closed: true, mark: true }),
    { t: 'pt', p: V0, label: 'V' },
  ];
  return multiExercise(base, {
    prompt: `Un cono tiene vértice $V = ${pt(0, 0, h)}$ y como directriz la circunferencia del plano $z = 0$. Halla su ecuación y el centro y el radio de su corte con el plano $z = ${k}$.`,
    display: dirTex,
    parts: [
      part('q', 'Ecuación', 'Ecuación del cono (en $x$, $y$, $z$)', { kind: 'eq', vars: ['x', 'y', 'z'], target, label: 'Ecuación del cono', onPts: pts }, target),
      part('c', 'Centro del corte', `Centro de la circunferencia que deja el plano $z = ${k}$`, vecAns(C, 'Centro', { noun: 'punto' }), pt(...C)),
      part('r', 'Radio del corte', 'Radio de esa circunferencia', realAns(rad.tex(), 'Radio'), rad.tex()),
    ],
    hints: ['Un punto $P = (x, y, z)$ está en el cono si la recta de $V$ a $P$ corta a la directriz.', `La recta $V + \\lambda(P - V)$ llega a $z = 0$ cuando $${h} + \\lambda\\left(z - ${h}\\right) = 0$, o sea $\\lambda = \\frac{${h}}{${h} - z}$.`],
    steps: [
      { text: `La recta de $V$ a $P = (x, y, z)$ es $V + \\lambda(P - V)$. Llega a $z = 0$ con $\\lambda = \\frac{${h}}{${h} - z}$, en el punto:`, math: `\\left(\\frac{${h}x}{${h} - z},\\ \\frac{${h}y}{${h} - z},\\ 0\\right)` },
      { text: `Debe cumplir la ecuación de la directriz; multiplicamos por $\\left(${h} - z\\right)^2$:`, math: `\\left(\\frac{${h}x}{${h} - z} ${a < 0 ? '+' : '-'} ${Math.abs(a)}\\right)^{2} + \\left(\\frac{${h}y}{${h} - z} ${b < 0 ? '+' : '-'} ${Math.abs(b)}\\right)^{2} = ${R2}${THEN}${target}`.replace(/ [+-] 0\\right\)/g, '\\right)') },
      { text: `Con $z = ${k}$, cada punto de la directriz se escala por $\\frac{${h} - z}{${h}} = ${f.tex()}$ desde el eje: una circunferencia de centro $${pt(...C)}$ y radio $${f.abs().isOne() ? '' : `${f.abs().tex()} \\cdot `}${R} = ${rad.tex()}$.` },
      { text: 'El cono (con su vértice), la directriz y el corte con el plano (resaltados):', plot: fig(items) },
    ],
  });
}

// ===================== gsq-param: parametriza curvas y superficies =====================

export const quadricParam: Generator = {
  id: 'gsq-param', topic: 'quadrics', title: 'Parametriza curvas y superficies',
  description: 'Ecuaciones paramétricas de una elipse o circunferencia de un plano (Básico); de cilindros y de paraboloides como gráficas $z = f(x, y)$ (Normal); de esferas, elipsoides, conos y paraboloides con coordenadas esféricas o cilíndricas (Intermedio); y de la curva en que se cortan dos superficies (Difícil). Vale cualquier parametrización correcta.',
  generate(r, t, seed) { return mobileSteps(buildParam(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildParam(r, 1, seed)); },
};

/** «c·f» con c en LaTeX (sin el 1). */
const cfx = (c: string, f: string) => (c === '1' ? f : c === '-1' ? `-${f}` : `${c}${f}`);
/** «h + c·f». */
const off = (h: number, c: string, f: string) => { const t = cfx(c, f); return h === 0 ? t : t.startsWith('-') ? `${h} - ${t.slice(1)}` : `${h} + ${t}`; };
/** m·√ρ² en LaTeX («2\sqrt{5}», «-6»). */
const mulRoot = (m: number, r2: number) => (m === 0 ? '0' : `${m < 0 ? '-' : ''}${sqrtTex(m * m * r2)}`);
const paramTex = (comps: string[]) => V.map((v, j) => `${v} = ${comps[j]}`).join(',\\ ');
/** La misma parametrización, una coordenada por renglón (para los pasos). */
const paramRows = (comps: string[]) => `\\begin{aligned} ${V.map((v, j) => `${v} &= ${comps[j]}`).join(' \\\\ ')} \\end{aligned}`;
const paramSpec = (params: 1 | 2, on: string[], label: string): AnswerSpec => ({ kind: 'param', vars: ['x', 'y', 'z'], params, on, label });
const ID: Step = { text: 'La identidad que se usa: $\\cos^2 t + \\sin^2 t = 1$. Si $\\frac{u}{a} = \\cos t$ y $\\frac{v}{b} = \\sin t$, entonces $\\frac{u^2}{a^2} + \\frac{v^2}{b^2} = 1$.' };

function buildParam(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gsq-param', seed, difficulty: d };
  const one = (o: { prompt: string; display?: string; given?: string[]; params: 1 | 2; on: string[]; comps: string[]; label: string; hints: string[]; steps: Step[] }) => ({
    // Una sola respuesta: ejercicio simple (no de varias partes).
    ...base, prompt: o.prompt, ...(o.display ? { display: o.display } : {}), ...(o.given ? { given: o.given } : {}),
    answer: paramSpec(o.params, o.on, o.label), answerTex: paramTex(o.comps),
    hints: o.hints, steps: o.steps,
  }) as Exercise;
  if (d === 1) {
    const wi = r.int(0, 2), k = r.int(-3, 3), a = r.int(1, 4), b = r.int(1, 4);
    const [ui, vi] = [0, 1, 2].filter(j => j !== wi), u = V[ui], v = V[vi], w = V[wi];
    const eq = `${fr(`${u}^{2}`, a * a)} + ${fr(`${v}^{2}`, b * b)} = 1`;
    const comps = ['', '', ''];
    comps[ui] = cfx(String(a), '\\cos t'); comps[vi] = cfx(String(b), '\\sin t'); comps[wi] = String(k);
    const lift = (t: number) => { const q = [0, 0, 0]; q[ui] = a * Math.cos(t); q[vi] = b * Math.sin(t); q[wi] = k; return q; };
    return one({
      prompt: `Parametriza la ${a === b ? 'circunferencia' : 'elipse'} del plano $${w} = ${k}$.`, display: `${eq},\\quad ${w} = ${k}`, params: 1,
      on: [eq, `${w} = ${k}`], comps, label: 'Ecuaciones de la curva',
      hints: [`Usa $\\cos^2 t + \\sin^2 t = 1$: haz $\\frac{${u}}{${a}} = \\cos t$ y $\\frac{${v}}{${b}} = \\sin t$.`, `La coordenada $${w}$ vale siempre $${k}$.`],
      steps: [ID, { text: `Con $a = ${a}$ y $b = ${b}$, y $${w} = ${k}$ fijo:`, math: paramRows(comps) }, { text: 'Con $t$ de $0$ a $2\\pi$ se recorre la curva una vez:', plot: fig([path(sample(lift, 0, TAU, 72), { closed: true, mark: true })]) }],
    });
  }
  if (d === 2) {
    const t = r.pick(['par', 'hpar', 'cylE', 'cylP'] as QType[]);
    const m = randModel(r, t, 2, true);
    const P = PERM[m.ax], co = actual(m), comps = ['', '', ''];
    let on: string, hint: string, why: string;
    if (t === 'par' || t === 'hpar') {
      const [ui, vi] = [0, 1, 2].filter(j => j !== P[2]), wi = P[2];
      comps[ui] = 's'; comps[vi] = 't';
      comps[wi] = comb([[Q.of(-co.sq[ui], co.lin[wi]), 's^{2}'], [Q.of(-co.sq[vi], co.lin[wi]), 't^{2}']]);
      on = intTex(co);
      hint = `Despeja $${V[wi]}$: la superficie es una gráfica sobre el plano $${V[ui]}${V[vi]}$. Toma $${V[ui]} = s$, $${V[vi]} = t$.`;
      why = `Despejamos $${V[wi]}$ y tomamos como parámetros las otras dos coordenadas, $${V[ui]} = s$ y $${V[vi]} = t$:`;
    } else if (t === 'cylE') {
      comps[P[0]] = cfx(String(m.a), '\\cos s'); comps[P[1]] = cfx(String(m.b), '\\sin s'); comps[P[2]] = 't';
      on = stdTex(m);
      hint = `La sección es una elipse: parametrízala con $\\cos s$ y $\\sin s$. La variable que falta, $${m.ax}$, es libre: $${m.ax} = t$.`;
      why = `La sección es la elipse $${stdTex(m)}$: la recorremos con $\\cos s$ y $\\sin s$, y $${m.ax}$ queda libre:`;
    } else {
      comps[P[0]] = 's'; comps[P[1]] = cfx(String(m.s * m.a), 's^{2}'); comps[P[2]] = 't';
      on = stdTex(m);
      hint = `La sección es una parábola: haz $${V[P[0]]} = s$ y despeja $${V[P[1]]}$. La variable que falta, $${m.ax}$, es libre: $${m.ax} = t$.`;
      why = `La sección es la parábola $${stdTex(m)}$: tomamos $${V[P[0]]} = s$, y $${m.ax}$ queda libre:`;
    }
    return one({
      prompt: `Parametriza la superficie (${QNAME[t].toLowerCase()}).`, display: on, params: 2, on: [on], comps, label: 'Ecuaciones de la superficie',
      hints: [hint], steps: [...(t === 'cylE' ? [ID] : []), { text: why, math: paramRows(comps) }, { text: 'Cada pareja $(s, t)$ da un punto de la superficie:', plot: fig(wireS(m)) }],
    });
  }
  if (d === 3) {
    const t = r.pick(['sph', 'ell', 'cone', 'par'] as QType[]);
    let m = randModel(r, t, 3, t !== 'sph', t === 'ell' ? 'z' : r.pick(V));
    if (t === 'cone' || t === 'par') m = coneLowest({ ...m, b: m.a });
    const P = PERM[m.ax], comps = ['', '', ''], c = m.ctr;
    let hint: string, why: string;
    if (t === 'sph' || t === 'ell') {
      const [A, B, C] = t === 'sph' ? [m.a, m.a, m.a] : [m.a, m.b, m.c];
      comps[0] = off(c[0], String(A), '\\sin\\varphi\\cos\\theta'); comps[1] = off(c[1], String(B), '\\sin\\varphi\\sin\\theta'); comps[2] = off(c[2], String(C), '\\cos\\varphi');
      hint = t === 'sph' ? `Coordenadas esféricas desde el centro: $x = h + R\\sin\\varphi\\cos\\theta$, $y = k + R\\sin\\varphi\\sin\\theta$, $z = l + R\\cos\\varphi$.` : 'Esféricas «estiradas»: cada coordenada se multiplica por su semieje, $x = a\\sin\\varphi\\cos\\theta$, $y = b\\sin\\varphi\\sin\\theta$, $z = c\\cos\\varphi$.';
      why = t === 'sph' ? `Coordenadas esféricas con centro $${pt(...c)}$ y $\\rho = ${m.a}$ fijo; $\\varphi \\in [0, \\pi]$ y $\\theta \\in [0, 2\\pi)$:` : `Esféricas con los semiejes $${m.a}$, $${m.b}$ y $${m.c}$: así $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} + \\frac{z^2}{c^2} = \\sin^2\\varphi\\left(\\cos^2\\theta + \\sin^2\\theta\\right) + \\cos^2\\varphi = 1$:`;
    } else {
      comps[P[0]] = 'r\\cos\\theta'; comps[P[1]] = 'r\\sin\\theta';
      comps[P[2]] = t === 'cone' ? comb([[Q.of(m.c, m.a), 'r']]) : comb([[Q.of(m.s * m.c, m.a * m.a), 'r^{2}']]);
      const u = V[P[0]], v = V[P[1]];
      hint = `Es de revolución alrededor del eje $${m.ax}$: usa coordenadas cilíndricas, $${u} = r\\cos\\theta$, $${v} = r\\sin\\theta$, con lo que $${u}^2 + ${v}^2 = r^2$; despeja $${m.ax}$ en función de $r$.`;
      why = `Cilíndricas alrededor del eje $${m.ax}$: $${u}^2 + ${v}^2 = r^2$, así que ${t === 'cone' ? `$${m.ax}^2 = ${Q.of(m.c * m.c, m.a * m.a).tex()}r^2$ y basta $${m.ax} = ${comps[P[2]]}$ con $r \\in \\mathbb{R}$ (los $r$ negativos dan la otra hoja)` : `$${m.ax} = ${comps[P[2]]}$ con $r \\ge 0$`}:`.replace('= 1r^2', '= r^2');
    }
    const on = stdTex(m);
    return one({
      prompt: `Parametriza la superficie con coordenadas ${t === 'sph' || t === 'ell' ? 'esféricas' : 'cilíndricas'} (${QNAME[t].toLowerCase()}).`, display: on, params: 2, on: [on], comps, label: 'Ecuaciones de la superficie',
      hints: [hint], steps: [{ text: why, math: paramRows(comps) }, { text: 'La superficie que recorren los dos parámetros:', plot: fig(wireS(m)) }],
    });
  }
  // Difícil: la curva en que se cortan dos superficies.
  const kind = r.pick(['cylPlane', 'sphPlane', 'parPlane', 'cylSaddle'] as const);
  const tt = TAU;
  if (kind === 'cylPlane' || kind === 'cylSaddle') {
    const R = r.int(1, 3), R2 = R * R;
    const S1 = `x^{2} + y^{2} = ${R2}`;
    let S2: string, z: string, zf: (t: number) => number, why: string;
    if (kind === 'cylPlane') {
      const p = r.nz(-2, 2), q = r.int(-2, 2), c0 = r.int(-3, 3);
      S2 = `z = ${comb([[p, 'x'], [q, 'y'], [c0, '']])}`;
      z = comb([[c0, ''], [p * R, '\\cos t'], [q * R, '\\sin t']]);
      zf = t => c0 + p * R * Math.cos(t) + q * R * Math.sin(t);
      why = 'y $z$ sale de la ecuación del plano:';
    } else {
      const k = r.pick([1, 2, -1, -2]);
      S2 = `z = ${cf(k)}xy`;
      z = cfx(String(k * R2), '\\cos t\\sin t');
      zf = t => k * R2 * Math.cos(t) * Math.sin(t);
      why = `y $z = ${cf(k)}xy = ${cfx(String(k * R2), '\\cos t\\sin t')}$:`;
    }
    const comps = [cfx(String(R), '\\cos t'), cfx(String(R), '\\sin t'), z];
    const curve = (t: number) => [R * Math.cos(t), R * Math.sin(t), zf(t)];
    const mz = Math.max(2, ...sample(curve, 0, tt, 36).map(p => Math.abs(p[2]))) + 0.5;
    const cyl: PlotItem[] = [...[-mz, 0, mz].map(h => path(ringZ(h, R), { closed: true, dash: true })), ...TH.map(th => path([[R * Math.cos(th), R * Math.sin(th), -mz], [R * Math.cos(th), R * Math.sin(th), mz]]))];
    return one({
      prompt: 'Parametriza la curva en que se cortan las dos superficies.', given: [`$S_1:\\ ${S1}$`, `$S_2:\\ ${S2}$`], params: 1, on: [S1, S2], comps, label: 'Ecuaciones de la curva',
      hints: ['La curva está sobre el cilindro: parametriza primero su sección, $x = r\\cos t$, $y = r\\sin t$.', 'Sustituye $x$ e $y$ en la otra ecuación para obtener $z$.'],
      steps: [{ text: `Sobre el cilindro, $x = ${comps[0]}$ e $y = ${comps[1]}$ (así $x^2 + y^2 = ${R2}$), ${why}`, math: paramRows(comps) }, { text: 'El cilindro y, resaltada, la curva:', plot: fig([...cyl, path(sample(curve, 0, tt, 96), { closed: true, mark: true })]) }],
    });
  }
  if (kind === 'sphPlane') {
    const R = r.int(2, 6), k = r.int(1, R - 1) * r.pick([1, -1]), rho2 = R * R - k * k, rho = sqrtTex(rho2);
    const wi = r.int(0, 2), [ui, vi] = [0, 1, 2].filter(j => j !== wi);
    const comps = ['', '', ''];
    comps[ui] = cfx(rho, '\\cos t'); comps[vi] = cfx(rho, '\\sin t'); comps[wi] = String(k);
    const S1 = `x^{2} + y^{2} + z^{2} = ${R * R}`, S2 = `${V[wi]} = ${k}`;
    const rv = Math.sqrt(rho2), lift = (t: number) => { const q = [0, 0, 0]; q[ui] = rv * Math.cos(t); q[vi] = rv * Math.sin(t); q[wi] = k; return q; };
    const m: QM = { t: 'sph', a: R, b: R, c: R, s: 1, ax: 'z', ctr: [0, 0, 0] };
    return one({
      prompt: 'Parametriza la curva en que el plano corta a la esfera.', given: [`$S_1:\\ ${S1}$`, `$S_2:\\ ${S2}$`], params: 1, on: [S1, S2], comps, label: 'Ecuaciones de la curva',
      hints: [`Sustituye $${S2}$ en la esfera: queda una circunferencia en $${V[ui]}$ y $${V[vi]}$.`, 'Una circunferencia de radio $\\rho$ con centro en el origen: $\\rho\\cos t$, $\\rho\\sin t$.'],
      steps: [{ text: `Con $${S2}$:`, math: `${V[ui]}^{2} + ${V[vi]}^{2} = ${R * R} - ${k * k} = ${rho2}` }, { text: `Es una circunferencia de radio $${rho}$ en el plano $${S2}$:`, math: paramRows(comps) },
        { text: 'La esfera y, resaltada, la curva:', plot: fig([...wireS(m), path(sample(lift, 0, tt, 96), { closed: true, mark: true })]) }],
    });
  }
  // Paraboloide z = x² + y² y plano z = 2ax + 2by + c: la curva está sobre el cilindro (x − a)² + (y − b)² = ρ².
  const a = r.int(-2, 2), b = r.int(-2, 2), rho2 = r.pick([1, 2, 4, 5, 9]), c0 = rho2 - a * a - b * b, rho = sqrtTex(rho2);
  const S1 = 'z = x^{2} + y^{2}', S2 = `z = ${comb([[2 * a, 'x'], [2 * b, 'y'], [c0, '']]) || '0'}`;
  const zc = 2 * a * a + 2 * b * b + c0;
  const zTex = (() => { const ts = [zc ? String(zc) : '', a ? mulRoot(2 * a, rho2) + '\\cos t' : '', b ? mulRoot(2 * b, rho2) + '\\sin t' : ''].filter(Boolean); return ts.map((x, i) => (i === 0 ? x : x.startsWith('-') ? ` - ${x.slice(1)}` : ` + ${x}`)).join('') || '0'; })();
  const comps = [off(a, rho, '\\cos t'), off(b, rho, '\\sin t'), zTex];
  const rv = Math.sqrt(rho2), curve = (t: number) => { const x = a + rv * Math.cos(t), y = b + rv * Math.sin(t); return [x, y, x * x + y * y]; };
  const Rw = Math.hypot(a, b) + rv;
  return one({
    prompt: 'Parametriza la curva en que el plano corta al paraboloide.', given: [`$S_1:\\ ${S1}$`, `$S_2:\\ ${S2}$`], params: 1, on: [S1, S2], comps, label: 'Ecuaciones de la curva',
    hints: ['Iguala las dos expresiones de $z$ y completa cuadrados: la proyección de la curva sobre el plano $xy$ es una circunferencia.', 'Parametriza esa circunferencia y saca $z$ de la ecuación del plano.'],
    steps: [
      { text: 'Igualamos las dos expresiones de $z$ y completamos cuadrados:', math: `x^{2} + y^{2} = ${comb([[2 * a, 'x'], [2 * b, 'y'], [c0, '']]) || '0'}${THEN}${sq('x', a)} + ${sq('y', b)} = ${rho2}` },
      { text: `La proyección es la circunferencia de centro $${pt(a, b)}$ y radio $${rho}$: $x = ${comps[0]}$, $y = ${comps[1]}$. Del plano, $z = ${comb([[2 * a, 'x'], [2 * b, 'y'], [c0, '']]) || '0'}$:`, math: paramRows(comps) },
      { text: 'El paraboloide y, resaltada, la curva:', plot: fig([...roundWire(u => u * u, Rw, { src: 'z = x^2 + y^2' }), path(sample(curve, 0, tt, 96), { closed: true, mark: true })]) },
    ],
  });
}

export const quadricGenerators: readonly Generator[] = [quadricId, quadricTrace, quadricRevolution, quadricParam];
