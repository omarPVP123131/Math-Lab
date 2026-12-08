// Verificación de las respuestas graficadas: el alumno coloca puntos movibles y con ellos se construye cada
// objeto (una recta por dos puntos, una circunferencia con su centro y un punto, una parábola con su vértice y
// su foco, alturas en abscisas fijas…). Se califica cada objeto por separado y el mensaje dice qué falla.
import type { GraphAnswerSpec, GraphTarget } from '../domain/types';
import type { CheckResult } from './check';
import { evaluate, parseExpr, GraphError } from '../core/graph/expr';

const EPS = 1e-6;
/** «P_1», «P_{1}», «P₁» y «P1» son el mismo nombre (P_1). */
export const handleKey = (name: string) => name.trim()
  .replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
  .replace(/^([A-Za-z])_?\{?(\d+)\}?$/, '$1_$2');
/** El nombre para mostrar: «P_1» → «P₁». */
export const handleLabel = (name: string) => handleKey(name).replace(/_(\d+)$/, (_, d: string) => [...d].map(c => String.fromCharCode(0x2080 + Number(c))).join(''));

const NO_CTX = { names: new Set<string>(), fns: new Set<string>(), vars: new Set<string>() };
const num = (src: string): number => {
  const v = evaluate(parseExpr(src, NO_CTX), { get: () => undefined, fn: () => undefined });
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new GraphError(`«${src.trim()}» no es un número.`);
  return v;
};

/** Lee «A = (1, 2); B = (3, -1)» (también con saltos de línea o comas entre puntos). */
export function parseHandles(text: string): Map<string, number[]> {
  const out = new Map<string, number[]>();
  const src = text.replace(/\\left|\\right/g, '').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\[,;! ]/g, ' ').replace(/−/g, '-');
  const re = /([A-Za-z][A-Za-z]*(?:_?\{?\d+\}?)?|[A-Za-z][₀-₉]+)\s*=\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    // Coordenadas polares como en GeoGebra: (r; θ°) en grados o (r; θ) en radianes (con π: «(2; pi/3)»).
    // Solo con ° o π en el ángulo: «(1; 2)» sigue siendo el punto cartesiano (1, 2).
    const pol = !/,(?![^()]*\))/.test(m[2]) && m[2].split(/;(?![^()]*\))/);
    if (pol && pol.length === 2 && /°|\\circ|π|pi/.test(pol[1])) {
      const deg = /°|\^\{?\\circ\}?/.test(pol[1]);
      const r = num(pol[0]), th = num(pol[1].replace(/°|\^\{?\\circ\}?/g, '').replace(/π/g, 'pi')) * (deg ? Math.PI / 180 : 1);
      out.set(handleKey(m[1]), [clean(r * Math.cos(th)), clean(r * Math.sin(th))]);
      continue;
    }
    const parts = m[2].split(/[,;](?![^()]*\))/);
    if (parts.length !== 2) throw new GraphError(`El punto ${handleLabel(m[1])} lleva dos coordenadas: ${handleLabel(m[1])} = (x, y).`);
    out.set(handleKey(m[1]), parts.map(num));
  }
  const rest = src.replace(re, '').replace(/[;,\s]/g, '');
  if (rest) throw new GraphError('Escribe cada punto así: A = (1, 2), separados con punto y coma.');
  return out;
}

/** Quita el ruido de coma flotante (cos 90° = 6e-17). */
const clean = (v: number) => (Math.abs(v - Math.round(v)) < 1e-12 ? Math.round(v) : v);
/** Punto más cercano de la cuadrícula polar (radios múltiplos de dr, ángulos múltiplos de deg grados). */
export function snapPolar(p: number[], polar: { dr: number; deg: number }): number[] {
  const r = Math.round(Math.hypot(p[0], p[1]) / polar.dr) * polar.dr;
  if (r < 1e-12) return [0, 0];
  const st = (polar.deg * Math.PI) / 180, th = Math.round(Math.atan2(p[1], p[0]) / st) * st;
  return [clean(r * Math.cos(th)), clean(r * Math.sin(th))];
}
/** (r, θ en grados en [0, 360)) de un punto. */
export function toPolarDeg(p: number[]): [number, number] {
  const r = Math.hypot(p[0], p[1]);
  let t = (Math.atan2(p[1], p[0]) * 180) / Math.PI;
  if (t < -1e-9) t += 360;
  return [r, Math.abs(t - Math.round(t)) < 1e-6 ? Math.round(t) % 360 : t];
}

const same = (a: number[], b: number[]) => Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) < EPS;
const show = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(Math.round(v * 1e4) / 1e4)).replace(/^-/, '−');
const pt = (p: number[]) => `(${show(p[0])}, ${show(p[1])})`;
const onLine = (abc: number[], p: number[]) => Math.abs(abc[0] * p[0] + abc[1] * p[1] - abc[2]) < EPS * (1 + Math.abs(abc[0]) + Math.abs(abc[1]) + Math.abs(abc[2]));

interface Verdict { ok: boolean; half?: boolean; msg: string }

function judge(t: GraphTarget, P: (n: string) => number[]): Verdict {
  const [n0, n1] = t.names.map(handleLabel);
  switch (t.t) {
    case 'point': {
      const p = P(t.names[0]);
      return same(p, t.p) ? { ok: true, msg: '' } : { ok: false, msg: `${t.what} no está en ${pt(p)}` };
    }
    case 'line': {
      const a = P(t.names[0]), b = P(t.names[1]);
      if (same(a, b)) return { ok: false, msg: `para ${t.what} coloca ${n0} y ${n1} en dos puntos distintos` };
      const ia = onLine(t.abc, a), ib = onLine(t.abc, b);
      if (ia && ib) return { ok: true, msg: '' };
      if (ia || ib) return { ok: false, half: true, msg: `${t.what} pasa por ${ia ? n0 : n1}, pero no por ${ia ? n1 : n0} = ${pt(ia ? b : a)}` };
      return { ok: false, msg: `${t.what} no pasa por ${n0} ni por ${n1}` };
    }
    case 'circle': {
      const c = P(t.names[0]), q = P(t.names[1]);
      const r2 = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2;
      const okC = same(c, t.c), okR = Math.abs(r2 - t.r2) < EPS * (1 + t.r2);
      if (okC && okR) return { ok: true, msg: '' };
      if (okC) return { ok: false, half: true, msg: `el centro de ${t.what} es correcto, pero el radio no: con ${n1} queda r² = ${show(r2)}` };
      if (okR) return { ok: false, half: true, msg: `el radio de ${t.what} es correcto, pero el centro no está en ${pt(c)}` };
      return { ok: false, msg: `ni el centro ni el radio de ${t.what} son correctos` };
    }
    case 'parabola': {
      const v = P(t.names[0]), f = P(t.names[1]);
      const okV = same(v, t.v), okF = same(f, t.f);
      if (okV && okF) return { ok: true, msg: '' };
      if (okV) return { ok: false, half: true, msg: `el vértice de ${t.what} es correcto, pero el foco no está en ${pt(f)}` };
      if (okF) return { ok: false, half: true, msg: `el foco de ${t.what} es correcto, pero el vértice no está en ${pt(v)}` };
      return { ok: false, msg: `ni el vértice ni el foco de ${t.what} son correctos` };
    }
    case 'values': {
      const bad: string[] = [];
      t.names.forEach((n, i) => {
        const p = P(n);
        if (Math.abs(p[0] - t.xs[i]) > EPS || Math.abs(p[1] - t.ys[i]) > t.tol + EPS) bad.push(`x = ${show(t.xs[i])}`);
      });
      if (!bad.length) return { ok: true, msg: '' };
      const list = bad.length === 1 ? bad[0] : `${bad.slice(0, -1).join(', ')} y ${bad[bad.length - 1]}`;
      return { ok: false, half: bad.length < t.names.length, msg: `en ${t.what} no ${bad.length === 1 ? 'es correcta la altura' : 'son correctas las alturas'} en ${list}` };
    }
    case 'pointset': {
      // En cualquier orden: cada punto colocado debe ser uno distinto de los pedidos.
      const left = t.ps.map(p => [...p]);
      const wrong: string[] = [];
      for (const n of t.names) {
        const p = P(n), k = left.findIndex(q => same(p, q));
        if (k >= 0) left.splice(k, 1); else wrong.push(handleLabel(n));
      }
      if (!wrong.length) return { ok: true, msg: '' };
      const list = wrong.length === 1 ? wrong[0] : `${wrong.slice(0, -1).join(', ')} y ${wrong[wrong.length - 1]}`;
      const good = t.names.length - wrong.length;
      return { ok: false, half: good > 0, msg: `${good ? `${good} de los ${t.names.length} puntos de ${t.what} están bien, pero ` : `ningún punto de ${t.what} es correcto: `}${wrong.length === 1 ? `${list} no es uno de ellos (o repite otro)` : `${list} no lo son (o se repiten)`}` };
    }
  }
}

export function checkGraph(spec: GraphAnswerSpec, text: string): CheckResult {
  if (!text.trim()) return { status: 'error', message: 'Mueve los puntos de la gráfica (o escribe sus coordenadas) y vuelve a verificar.' };
  let got: Map<string, number[]>;
  try { got = parseHandles(text); } catch (e) { return { status: 'error', message: (e as Error).message }; }
  const missing = spec.targets.flatMap(t => t.names).filter(n => !got.has(handleKey(n)));
  if (missing.length) return { status: 'error', message: `Falta${missing.length > 1 ? 'n' : ''} ${missing.map(handleLabel).join(', ')}: escribe cada punto como ${handleLabel(missing[0])} = (x, y).` };
  for (const t of spec.targets) if (t.t === 'values') {
    const off = t.names.findIndex((n, i) => Math.abs(got.get(handleKey(n))![0] - t.xs[i]) > EPS);
    if (off >= 0) return { status: 'error', message: `El punto ${handleLabel(t.names[off])} va en x = ${show(t.xs[off])}: solo se mueve en vertical.` };
  }
  const vs = spec.targets.map(t => judge(t, n => got.get(handleKey(n))!));
  if (vs.every(v => v.ok)) return { status: 'correct', message: '¡Correcto!' };
  const msgs = vs.filter(v => !v.ok).map(v => v.msg);
  const text0 = msgs.join('; ');
  const partial = vs.some(v => v.ok || v.half);
  return { status: partial ? 'partial' : 'wrong', message: `${partial ? 'Vas bien, pero ' : 'No es correcto: '}${text0}.` };
}

/** Puntos de la cuadrícula `snap` sobre la recta, dentro de la ventana. */
function gridOnLine(abc: number[], box: number[], snap: number): number[][] {
  const out: number[][] = [];
  const [a, b, c] = abc;
  for (let x = Math.ceil(box[0] / snap) * snap; x <= box[1] + EPS; x += snap) {
    if (Math.abs(b) < EPS) { if (Math.abs(a * x - c) < EPS) for (let y = Math.ceil(box[2] / snap) * snap; y <= box[3] + EPS; y += snap) out.push([x, y]); continue; }
    const y = (c - a * x) / b;
    if (y >= box[2] - EPS && y <= box[3] + EPS && Math.abs(y / snap - Math.round(y / snap)) < 1e-7) out.push([x, Math.round(y / snap) * snap]);
  }
  return out;
}

/** Puntos de la cuadrícula sobre la circunferencia, dentro de la ventana. */
function gridOnCircle(c: number[], r2: number, box: number[], snap: number): number[][] {
  const out: number[][] = [];
  for (let x = Math.ceil(box[0] / snap) * snap; x <= box[1] + EPS; x += snap) {
    const d = r2 - (x - c[0]) ** 2;
    if (d < -EPS) continue;
    for (const y of d < EPS ? [c[1]] : [c[1] + Math.sqrt(d), c[1] - Math.sqrt(d)]) {
      if (y >= box[2] - EPS && y <= box[3] + EPS && Math.abs(y / snap - Math.round(y / snap)) < 1e-7) out.push([x, Math.round(y / snap) * snap]);
    }
  }
  return out;
}

/**
 * Posiciones correctas de los puntos (la respuesta oficial, para las pruebas y el modo sin interfaz), o `null`
 * si no se puede construir con la cuadrícula dentro de la ventana (un generador mal ajustado).
 */
export function graphSolution(spec: GraphAnswerSpec): Map<string, number[]> | null {
  const out = new Map<string, number[]>();
  for (const t of spec.targets) {
    switch (t.t) {
      case 'point': out.set(t.names[0], t.p); break;
      case 'line': {
        const g = gridOnLine(t.abc, spec.box, spec.snap);
        if (g.length < 2) return null;
        // Dos puntos separados (los más cercanos al centro de la ventana, para que se vean bien).
        out.set(t.names[0], g[Math.floor((g.length - 1) / 3)]); out.set(t.names[1], g[Math.ceil(((g.length - 1) * 2) / 3)]);
        break;
      }
      case 'circle': {
        const g = gridOnCircle(t.c, t.r2, spec.box, spec.snap);
        if (!g.length) return null;
        out.set(t.names[0], t.c); out.set(t.names[1], g[0]);
        break;
      }
      case 'parabola': out.set(t.names[0], t.v); out.set(t.names[1], t.f); break;
      case 'values': t.names.forEach((n, i) => out.set(n, [t.xs[i], t.ys[i]])); break;
      case 'pointset': t.names.forEach((n, i) => out.set(n, t.ps[i])); break;
    }
  }
  return out;
}

/** «A = (1, 2); B = (3, -1)»; con cuadrícula polar, los puntos que no tienen coordenadas exactas, como «A = (2; 30°)». */
export const handlesText = (m: Map<string, number[]>, spec?: Pick<GraphAnswerSpec, 'polar'>) => [...m].map(([n, p]) => {
  const exact = p.every(v => Math.abs(v * 1e6 - Math.round(v * 1e6)) < 1e-6);
  if (spec?.polar && !exact) { const [r, t] = toPolarDeg(p); return `${n} = (${String(Math.round(r * 1e6) / 1e6)}; ${String(Math.round(t * 1e6) / 1e6)}°)`; }
  return `${n} = (${p.map(v => String(Math.round(v * 1e6) / 1e6)).join(', ')})`;
}).join('; ');

/** ¿Están todos los objetos dentro de la cuadrícula y de la ventana? (para las pruebas de los generadores) */
export function graphSolvable(spec: GraphAnswerSpec): boolean {
  const s = graphSolution(spec);
  if (!s) return false;
  const inBox = (p: number[]) => p[0] >= spec.box[0] - EPS && p[0] <= spec.box[1] + EPS && p[1] >= spec.box[2] - EPS && p[1] <= spec.box[3] + EPS;
  const onGrid = (v: number) => Math.abs(v / spec.snap - Math.round(v / spec.snap)) < 1e-7;
  if (spec.polar) return [...s.values()].every(p => inBox(p) && same(snapPolar(p, spec.polar!), p));
  return [...s.values()].every(p => inBox(p) && onGrid(p[0]) && onGrid(p[1]));
}

/** Posiciones iniciales: repartidas en la parte baja de la ventana, sin que formen ya la respuesta. */
export function graphStart(spec: GraphAnswerSpec): Map<string, number[]> {
  const [x0, x1, y0, y1] = spec.box, s = spec.snap;
  const g = (v: number) => Math.round(v / s) * s;
  const out = new Map<string, number[]>();
  const free = spec.targets.flatMap(t => (t.t === 'values' ? [] : t.names));
  const put = (p: number[]) => (spec.polar ? snapPolar(p, spec.polar) : [g(p[0]), g(p[1])]);
  // Con cuadrícula polar, los puntos esperan en una circunferencia que no es la de ninguna respuesta, separados
  // por el paso angular (desde 195°), para que no se encimen.
  const sol = spec.polar ? graphSolution(spec) : null;
  const used = new Set(sol ? [...sol.values()].map(p => Math.round(Math.hypot(p[0], p[1]) / spec.polar!.dr)) : []);
  const kMax = spec.polar ? Math.max(1, Math.floor((0.9 * Math.min(-x0, x1, -y0, y1)) / spec.polar.dr)) : 0;
  let kTray = kMax;
  while (spec.polar && kTray > 1 && used.has(kTray)) kTray--;
  if (used.has(kTray)) kTray = kMax;
  const make = (row: number) => {
    out.clear();
    if (spec.polar) {
      const { dr, deg } = spec.polar;
      free.forEach((n, i) => { const t = ((180 + deg * (i + 1 + row)) * Math.PI) / 180; out.set(n, snapPolar([kTray * dr * Math.cos(t), kTray * dr * Math.sin(t)], spec.polar!)); });
      return;
    }
    free.forEach((n, i) => out.set(n, put([x0 + ((i + 1) * (x1 - x0)) / (free.length + 1), y0 + (y1 - y0) * (0.12 + 0.1 * row) + (i % 2) * s])));
    for (const t of spec.targets) if (t.t === 'values') t.names.forEach((n, i) => out.set(n, [t.xs[i], g(Math.max(y0, Math.min(y1, 0)))]));
  };
  for (let row = 0; row < 6; row++) {
    make(row);
    if (checkGraph(spec, handlesText(out, spec)).status !== 'correct') break;
  }
  return out;
}
