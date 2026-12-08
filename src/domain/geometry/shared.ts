// Utilidades de Geometría analítica: escritura de ecuaciones, puntos y raíces en LaTeX, respuestas de los
// tipos de geometría y gráficas (curvas como poligonales ya recortadas a la ventana).
import { Q } from '../../core/numbers/rational';
import type { AnswerSpec, PlotItem, PlotSpec, ProofPart, Trap } from '../types';
import { sqrtQ, sqrtSplit, rootTex, type Real } from '../calculus/applications/shared';

export { multiExercise, type Base } from '../algebra/polynomials/shared';
export { sqrtQ, sqrtSplit, rootTex, type Real };

export const q = (n: number | bigint, d: number | bigint = 1) => Q.of(n, d);
export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const gcdAll = (xs: number[]) => xs.reduce((g, x) => gcd(g, x), 0) || 1;

/** Número racional en LaTeX, entre paréntesis si es negativo (para sustituir en una fórmula). */
export const par = (x: Q | number) => { const v = typeof x === 'number' ? q(x) : x; return v.sign() < 0 ? `\\left(${v.tex()}\\right)` : v.tex(); };
/** Punto o vector: «(5,\ 3)». */
export const pt = (...xs: (Q | number | string)[]) => `\\left(${xs.map(x => (typeof x === 'string' ? x : typeof x === 'number' ? q(x).tex() : x.tex())).join(',\\ ')}\\right)`;
/** Punto con nombre: «A(5,\ 3)». */
export const named = (n: string, ...xs: (Q | number)[]) => `${n}${pt(...xs)}`;

/**
 * Combinación lineal en LaTeX a partir de [coeficiente, monomio]: [[1, 'x^{2}'], [-4, 'x'], [7, '']] → «x^{2} - 4x + 7».
 * Los coeficientes nulos se omiten; si todo es 0, «0».
 */
export function comb(terms: [Q | number, string][]): string {
  const out: string[] = [];
  for (const [c0, m] of terms) {
    const c = typeof c0 === 'number' ? q(c0) : c0;
    if (c.isZero()) continue;
    const a = c.abs();
    const body = m === '' ? a.tex() : a.isOne() ? m : `${a.tex()}${m}`;
    out.push(out.length ? `${c.sign() < 0 ? ' - ' : ' + '}${body}` : `${c.sign() < 0 ? '-' : ''}${body}`);
  }
  return out.join('') || '0';
}

/** (x − h) en LaTeX: «x - 5», «x + 3», «x». */
export const shift = (v: string, h: Q | number) => { const c = typeof h === 'number' ? q(h) : h; return c.isZero() ? v : `${v} ${c.sign() > 0 ? '-' : '+'} ${c.abs().tex()}`; };
/** (x − h)² en LaTeX: «(x - 5)^{2}» o «x^{2}». */
export const sq = (v: string, h: Q | number) => { const c = typeof h === 'number' ? q(h) : h; return c.isZero() ? `${v}^{2}` : `\\left(${shift(v, c)}\\right)^{2}`; };

/** Ax + By + C = 0 con enteros primos entre sí y el primer coeficiente no nulo positivo. */
export function normInts(cs: number[]): number[] {
  const g = gcdAll(cs.map(Math.abs));
  const first = cs.find(c => c !== 0) ?? 1;
  const s = first < 0 ? -1 : 1;
  return cs.map(c => (s * c) / g + 0);
}
/** «Ax + By + C = 0» (recta en el plano, enteros normalizados). */
export const lineEq = (A: number, B: number, C: number) => { const [a, b, c] = normInts([A, B, C]); return `${comb([[a, 'x'], [b, 'y'], [c, '']])} = 0`; };
/** «Ax + By + Cz + D = 0». */
export const planeEq = (A: number, B: number, C: number, D: number) => { const [a, b, c, d] = normInts([A, B, C, D]); return `${comb([[a, 'x'], [b, 'y'], [c, 'z'], [d, '']])} = 0`; };

/** Sustitución en una expresión lineal: «2\left(3\right) - 4\left(-1\right) + 5». */
export function substTex(cs: number[], vals: (number | Q)[], c0 = 0): string {
  const out: string[] = [];
  cs.forEach((c, i) => {
    if (c === 0) return;
    const v = `\\left(${(typeof vals[i] === 'number' ? q(vals[i] as number) : vals[i] as Q).tex()}\\right)`;
    const a = Math.abs(c);
    out.push(`${out.length ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${a === 1 ? '' : a}${v}`);
  });
  if (c0) out.push(`${out.length ? (c0 < 0 ? ' - ' : ' + ') : c0 < 0 ? '-' : ''}${Math.abs(c0)}`);
  return out.join('') || '0';
}
/** √n simplificada como LaTeX («3», «2\\sqrt{3}»). */
export const sqrtTex = (n: number) => root(n).tex;
/** Raíz cuadrada exacta de un racional no negativo (simplificada). */
export const root = (x: Q | number): Real => { const v = typeof x === 'number' ? q(x) : x; return v.isZero() ? { tex: '0', v: 0 } : sqrtQ(v); };
/** Valor con dos decimales, sin ceros de más: «2.24», «12», «10.3». */
export const dec = (v: number, k = 2) => { const s = (Math.round(v * 10 ** k) / 10 ** k).toFixed(k).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
/** «√5 ≈ 2.24» (o solo el número si es exacto con pocas cifras). */
export const approxTex = (r: Real) => (Math.abs(r.v * 100 - Math.round(r.v * 100)) < 1e-9 && /^-?\d+(\.\d+)?$/.test(dec(r.v)) && r.tex === dec(r.v) ? r.tex : `${r.tex} \\approx ${dec(r.v)}`);
/** Grados de un ángulo en radianes. */
export const deg = (rad: number) => (rad * 180) / Math.PI;

// ——— Respuestas ———

export const eqAns = (target: string, label: string, o: { vars?: string[]; form?: string; traps?: Trap<string>[] } = {}): AnswerSpec =>
  ({ kind: 'eq', vars: o.vars ?? ['x', 'y'], target, label, ...(o.form ? { form: o.form } : {}), ...(o.traps?.length ? { traps: o.traps } : {}) });
/** Quita las trampas que coinciden con la respuesta (p. ej. el centro en el origen) y las repetidas. */
const realTraps = (target: string[], traps?: Trap<string[]>[]) => {
  const seen = new Set([target.join('|')]);
  return (traps ?? []).filter(t => { const k = t.value.join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
};
export const vecAns = (target: (Q | number | string)[], label: string, o: { noun?: 'punto' | 'vector'; parallel?: boolean; approx?: number; traps?: Trap<string[]>[] } = {}): AnswerSpec => {
  const t = target.map(x => (typeof x === 'string' ? x : typeof x === 'number' ? q(x).tex() : x.tex()));
  const { traps, ...rest } = o, kept = realTraps(t, traps);
  return { kind: 'vector', target: t, label, ...rest, ...(kept.length ? { traps: kept } : {}) };
};
/** Número real (exacto o con dos decimales). */
export const realAns = (tex: string, label: string, traps?: Trap<string[]>[]): AnswerSpec => {
  const kept = realTraps([tex], traps);
  return { kind: 'reals', targets: [tex], single: true, label, approx: 0.01, ...(kept.length ? { traps: kept } : {}) };
};
/** Ángulo en grados (con dos decimales). */
export const angleAns = (degrees: number, label: string): AnswerSpec => ({ kind: 'reals', targets: [String(degrees)], single: true, label, approx: 0.01 });

type PartSpec = ProofPart['spec'];
export const part = (key: string, title: string, prompt: string, spec: AnswerSpec, answerTex: string): ProofPart => ({ key, title, prompt, spec: spec as PartSpec, answerTex });

// ——— Gráficas ———

/** Ventana cuadrada con enteros que contiene los puntos (con margen). */
export function fit2(points: number[][], margin = 1.5, min = 6): number[] {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  let x0 = Math.min(0, ...xs) - margin, x1 = Math.max(0, ...xs) + margin, y0 = Math.min(0, ...ys) - margin, y1 = Math.max(0, ...ys) + margin;
  const side = Math.max(x1 - x0, y1 - y0, min);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  x0 = Math.floor(cx - side / 2); x1 = Math.ceil(cx + side / 2); y0 = Math.floor(cy - side / 2); y1 = Math.ceil(cy + side / 2);
  const s = Math.max(x1 - x0, y1 - y0);
  return [x0, x0 + s, y0, y0 + s];
}

/** Recta Ax + By + C = 0 recortada a la ventana (dos extremos), o null si no la cruza. */
export function clipLine(A: number, B: number, C: number, box: number[]): number[][] | null {
  const [x0, x1, y0, y1] = box;
  const pts: number[][] = [];
  if (B !== 0) for (const x of [x0, x1]) { const y = (-C - A * x) / B; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) pts.push([x, y]); }
  if (A !== 0) for (const y of [y0, y1]) { const x = (-C - B * y) / A; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) pts.push([x, y]); }
  if (pts.length < 2) return null;
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [pts[0], pts[pts.length - 1]];
}

export const lineItem = (A: number, B: number, C: number, box: number[], o: { label?: string; mark?: boolean; dash?: boolean } = {}): PlotItem[] => {
  const s = clipLine(A, B, C, box);
  return s ? [{ t: 'path', pts: s, ...o, src: linSrc([[A, 'x'], [B, 'y']], -C) }] : [];
};

// ——— Texto para la graficadora (sintaxis de GeoGebra), en `src` de las curvas ———

/** Número en texto plano, sin ruido de coma flotante. */
export const sn = (v: number) => { const r = Math.round(v * 1e6) / 1e6; return Object.is(r, -0) ? '0' : String(r); };
/** «2x - 3y + z = 5» a partir de los coeficientes. */
export function linSrc(terms: [number, string][], rhs: number): string {
  const t = terms.filter(([k]) => Math.abs(k) > 1e-12).map(([k, v], i) => {
    const m = Math.abs(k), c = Math.abs(m - 1) < 1e-12 ? '' : sn(m);
    return `${k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${c}${v}`;
  }).join('');
  return `${t || '0'} = ${sn(rhs)}`;
}
/** «(x - 2)^2», «(y + 1)^2» o «x^2». */
export const sqSrc = (v: string, c: number) => (Math.abs(c) < 1e-12 ? `${v}^2` : `(${v} ${c > 0 ? '-' : '+'} ${sn(Math.abs(c))})^2`);
/** «-2 + 3cos(t)»: suma de términos [coeficiente, factor] sin «+ -» ni coeficientes 1 (factor '' = constante). */
export function sumSrc(terms: [number, string][]): string {
  const t = terms.filter(([k]) => Math.abs(k) > 1e-12).map(([k, v], i) => {
    const m = Math.abs(k), c = v && Math.abs(m - 1) < 1e-12 ? '' : sn(m);
    return `${k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${c}${v}`;
  }).join('');
  return t || '0';
}
/** «(1, -2, 3)». */
export const tupleSrc = (p: number[]) => `(${p.map(sn).join(', ')})`;

/** Curva paramétrica muestreada (t de a a b, n tramos). */
export const curve = (fx: (t: number) => number[], a: number, b: number, n = 96): number[][] => Array.from({ length: n + 1 }, (_, k) => fx(a + ((b - a) * k) / n));

export const circlePts = (h: number, k: number, r: number) => curve(t => [h + r * Math.cos(t), k + r * Math.sin(t)], 0, 2 * Math.PI);

export const plot2 = (box: number[], items: PlotItem[], caption?: string): PlotSpec => ({ dim: 2, box, items, ...(caption ? { caption } : {}) });

/** Ejes del espacio que contienen los puntos (cada eje al menos 3, enteros). */
export function fit3(points: number[][], min = 3): number[] {
  return [0, 1, 2].map(i => Math.max(min, Math.ceil(Math.max(...points.map(p => Math.abs(p[i]))) + 1)));
}
export const plot3 = (box: number[], items: PlotItem[], caption?: string): PlotSpec => ({ dim: 3, box, items, ...(caption ? { caption } : {}) });

/** Paralelogramo de un plano: punto p y dos direcciones u, v (de largo `s` hacia cada lado). */
export function planePatch(p: number[], u: number[], v: number[], s: number): number[][] {
  const nu = Math.hypot(...u), nv = Math.hypot(...v);
  const U = u.map(x => (x / nu) * s), V = v.map(x => (x / nv) * s);
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => p.map((x, i) => x + a * U[i] + b * V[i]));
}

/** Dos direcciones perpendiculares a la normal n (para dibujar un plano). */
export function planeDirs(n: number[]): [number[], number[]] {
  const [, b, c] = n;
  const u = Math.abs(c) > 1e-9 || Math.abs(b) > 1e-9 ? [0, c, -b] : [0, 1, 0];
  const v = cross(n, u);
  return [u, v];
}

// ——— Vectores ———

export const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
export const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a: number[], b: number[]) => a.map((x, i) => x - b[i]);
export const add = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);
export const scale = (k: number, a: number[]) => a.map(x => k * x);
export const norm2 = (a: number[]) => dot(a, a);
export const vtex = (a: number[]) => pt(...a);
/** Producto sustituido sin ambigüedad: «2(-1)», «(-2) \cdot 3», «2 \cdot 3». */
export const mul = (a: Q | number, b: Q | number) => { const bv = typeof b === 'number' ? q(b) : b; return bv.sign() < 0 ? `${par(a)}${par(bv)}` : `${par(a)} \\cdot ${bv.tex()}`; };
/** Componentes con signo para sustituir: «2 \cdot 1 + (-1) \cdot 3». */
export const dotTex = (a: number[], b: number[]) => a.map((x, i) => mul(x, b[i])).join(' + ');
/** Producto cruz como determinante en LaTeX y su desarrollo. */
export function crossSteps(a: number[], b: number[], lhs = '\\vec{u} \\times \\vec{v}'): string {
  const c = cross(a, b);
  const m = (i: number, j: number) => `\\left(${mul(a[i], b[j])} - ${mul(a[j], b[i])}\\right)`;
  return `\\begin{aligned} ${lhs} &= \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ ${a.join(' & ')} \\\\ ${b.join(' & ')} \\end{vmatrix} \\\\ &= ${m(1, 2)}\\hat{i} - ${m(0, 2)}\\hat{j} \\\\ &\\quad + ${m(0, 1)}\\hat{k} \\\\ &= ${vtex(c)} \\end{aligned}`;
}
/** Suma de cuadrados para la magnitud: «\sqrt{2^{2} + (-1)^{2} + 3^{2}} = \sqrt{14}». */
export function normTex(a: number[]): { tex: string; r: Real } {
  const r = root(norm2(a));
  const inside = a.map(x => `${par(x)}^{2}`).join(' + ');
  const n2 = norm2(a);
  return { tex: `\\sqrt{${inside}} = \\sqrt{${n2}}${r.tex === `\\sqrt{${n2}}` ? '' : ` = ${r.tex}`}`, r };
}
/** Entero aleatorio distinto de los dados. */
export const distinctPts = (xs: number[][]) => new Set(xs.map(p => p.join(','))).size === xs.length;
