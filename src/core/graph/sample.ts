// Graficadora: muestreo de curvas en coma flotante. Las poligonales usan [NaN, NaN] como corte entre tramos.

export const BREAK = [NaN, NaN];
export const isBreak = (p: number[]) => Number.isNaN(p[0]);

/**
 * y = f(x) en la ventana [x0, x1] × [y0, y1] con `n` muestras: corta la curva donde no está definida y en
 * los saltos (asíntotas verticales, funciones escalonadas), y acota los valores lejanos a la ventana.
 */
export function sampleFunction(f: (x: number) => number, box: number[], n = 480): number[][] {
  const [x0, x1, y0, y1] = box;
  const H = y1 - y0, lo = y0 - 4 * H, hi = y1 + 4 * H;
  const out: number[][] = [];
  const clamp = (y: number) => Math.min(hi, Math.max(lo, y));
  let prev: number[] | null = null;
  const dx = (x1 - x0) / n;
  for (let k = 0; k <= n; k++) {
    const x = x0 + k * dx, y = f(x);
    if (!Number.isFinite(y)) { if (prev) out.push(BREAK); prev = null; continue; }
    // Un cambio grande entre dos muestras es una pendiente fuerte si los valores intermedios quedan en
    // medio y en orden; si no, es un salto o una asíntota y la curva se corta.
    if (prev && Math.abs(y - prev[1]) > H / 2) {
      const qs = [0.25, 0.5, 0.75].map(t => f(prev![0] + t * dx));
      const seq = [prev[1], ...qs, y];
      const mono = qs.every(Number.isFinite) && seq.every((v, i) => i === 0 || (v - seq[i - 1]) * (y - prev![1]) >= 0);
      if (!mono) out.push(BREAK);
    }
    out.push([x, clamp(y)]);
    prev = [x, y];
  }
  return out;
}

/**
 * Curva implícita F(x, y) = 0 por «marching squares» en una malla de nx × ny celdas. Las celdas con un polo
 * (el valor del centro es mucho mayor que el de las esquinas) se descartan para no dibujar asíntotas.
 */
export function marchingSquares(F: (x: number, y: number) => number, box: number[], nx = 140, ny = 140): number[][] {
  const [x0, x1, y0, y1] = box;
  const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
  const v: Float64Array = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = F(x0 + i * dx, y0 + j * dy);
  const out: number[][] = [];
  const at = (i: number, j: number) => v[j * (nx + 1) + i];
  const lerp = (xa: number, ya: number, fa: number, xb: number, yb: number, fb: number): number[] => {
    const t = fa / (fa - fb);
    return [xa + t * (xb - xa), ya + t * (yb - ya)];
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
    if (![a, b, c, d].every(Number.isFinite)) continue;
    const X = x0 + i * dx, Y = y0 + j * dy;
    // Esquinas: a (X,Y), b (X+dx,Y), c (X+dx,Y+dy), d (X,Y+dy).
    const pts: number[][] = [];
    const edges: [number, number, number, number, number, number][] = [
      [X, Y, a, X + dx, Y, b], [X + dx, Y, b, X + dx, Y + dy, c], [X + dx, Y + dy, c, X, Y + dy, d], [X, Y + dy, d, X, Y, a],
    ];
    for (const e of edges) {
      if (e[2] === 0 && e[5] === 0) continue;
      if ((e[2] <= 0 && e[5] > 0) || (e[2] > 0 && e[5] <= 0)) pts.push(lerp(...e));
    }
    if (pts.length < 2) continue;
    const m = F(X + dx / 2, Y + dy / 2);
    const big = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
    if (!Number.isFinite(m) || Math.abs(m) > 3 * big + 1e-12) continue; // polo dentro de la celda
    if (pts.length === 2) { out.push(pts[0], pts[1], BREAK); continue; }
    // Caso ambiguo (silla): se emparejan según el signo del centro.
    const pos = m > 0;
    const sa = a > 0;
    if (sa === pos) { out.push(pts[0], pts[3], BREAK, pts[1], pts[2], BREAK); }
    else { out.push(pts[0], pts[1], BREAK, pts[2], pts[3], BREAK); }
  }
  return joinSegments(out, Math.min(dx, dy) * 1e-6);
}

/** Une los segmentos sueltos del marching squares en poligonales (menos nodos en el SVG). */
function joinSegments(flat: number[][], eps: number): number[][] {
  const segs: number[][][] = [];
  for (let k = 0; k + 1 < flat.length; k += 3) segs.push([flat[k], flat[k + 1]]);
  if (!segs.length) return [];
  const key = (p: number[]) => `${Math.round(p[0] / (eps * 1e3 || 1e-9))},${Math.round(p[1] / (eps * 1e3 || 1e-9))}`;
  const ends = new Map<string, number[]>();
  segs.forEach((s, i) => { for (const p of s) { const k = key(p); const l = ends.get(k); if (l) l.push(i); else ends.set(k, [i]); } });
  const used = new Uint8Array(segs.length);
  const out: number[][] = [];
  const extend = (chain: number[][], from: number[]) => {
    let tip = from;
    for (;;) {
      const cand = (ends.get(key(tip)) ?? []).find(i => !used[i]);
      if (cand === undefined) return;
      used[cand] = 1;
      const s = segs[cand];
      const next = key(s[0]) === key(tip) ? s[1] : s[0];
      chain.push(next);
      tip = next;
    }
  };
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const fwd: number[][] = [segs[i][0], segs[i][1]];
    extend(fwd, segs[i][1]);
    const back: number[][] = [];
    extend(back, segs[i][0]);
    out.push(...back.reverse(), ...fwd, BREAK);
  }
  return out;
}

/** Curva paramétrica en [a, b] con n tramos; corta donde no está definida. */
export function sampleCurve(f: (t: number) => number[], a: number, b: number, n = 400): number[][] {
  const out: number[][] = [];
  let open = false;
  for (let k = 0; k <= n; k++) {
    const p = f(a + ((b - a) * k) / n);
    if (!p.every(Number.isFinite)) { if (open) out.push(BREAK); open = false; continue; }
    out.push(p); open = true;
  }
  return out;
}

/** Recta p + s·d recortada a la caja (2D: [x0,x1,y0,y1]; 3D: [-L, L]³); null si no la cruza. */
export function clipLine(p: number[], d: number[], lo: number[], hi: number[]): number[][] | null {
  let s0 = -Infinity, s1 = Infinity;
  for (let i = 0; i < p.length; i++) {
    if (Math.abs(d[i]) < 1e-14) { if (p[i] < lo[i] - 1e-9 || p[i] > hi[i] + 1e-9) return null; continue; }
    let a = (lo[i] - p[i]) / d[i], b = (hi[i] - p[i]) / d[i];
    if (a > b) [a, b] = [b, a];
    s0 = Math.max(s0, a); s1 = Math.min(s1, b);
  }
  if (!(s0 < s1)) return null;
  return [p.map((x, i) => x + s0 * d[i]), p.map((x, i) => x + s1 * d[i])];
}

/** Corta un segmento (o semirrecta, con s ≥ 0) a la caja. */
export function clipSegment(a: number[], b: number[], lo: number[], hi: number[], ray = false): number[][] | null {
  const d = b.map((x, i) => x - a[i]);
  let s0 = 0, s1 = ray ? Infinity : 1;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(d[i]) < 1e-14) { if (a[i] < lo[i] - 1e-9 || a[i] > hi[i] + 1e-9) return null; continue; }
    let u = (lo[i] - a[i]) / d[i], v = (hi[i] - a[i]) / d[i];
    if (u > v) [u, v] = [v, u];
    s0 = Math.max(s0, u); s1 = Math.min(s1, v);
  }
  if (!(s0 <= s1)) return null;
  return [a.map((x, i) => x + s0 * d[i]), a.map((x, i) => x + s1 * d[i])];
}

/**
 * Polígono que deja el plano n·p = c dentro del cubo [-L, L]³ (los cortes con las 12 aristas, ordenados
 * por ángulo alrededor de su centro). Vacío si el plano no cruza el cubo.
 */
export function planeInCube(n: number[], c: number, L: number): number[][] {
  const V: number[][] = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) V.push([sx * L, sy * L, sz * L]);
  const E: [number, number][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const diff = V[i].filter((x, k) => x !== V[j][k]).length;
    if (diff === 1) E.push([i, j]);
  }
  const f = (p: number[]) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - c;
  const pts: number[][] = [];
  for (const [i, j] of E) {
    const a = f(V[i]), b = f(V[j]);
    if (a === 0) pts.push(V[i]);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); pts.push(V[i].map((x, k) => x + t * (V[j][k] - x))); }
  }
  const uniq = pts.filter((p, k) => pts.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-9) === k);
  if (uniq.length < 3) return [];
  const ctr = [0, 1, 2].map(k => uniq.reduce((s, p) => s + p[k], 0) / uniq.length);
  // Base del plano para ordenar por ángulo.
  const nn = Math.hypot(...n);
  const nu = n.map(x => x / nn);
  const ref = Math.abs(nu[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = [nu[1] * ref[2] - nu[2] * ref[1], nu[2] * ref[0] - nu[0] * ref[2], nu[0] * ref[1] - nu[1] * ref[0]];
  const w = [nu[1] * u[2] - nu[2] * u[1], nu[2] * u[0] - nu[0] * u[2], nu[0] * u[1] - nu[1] * u[0]];
  const ang = (p: number[]) => { const d = p.map((x, k) => x - ctr[k]); return Math.atan2(d[0] * w[0] + d[1] * w[1] + d[2] * w[2], d[0] * u[0] + d[1] * u[1] + d[2] * u[2]); };
  return uniq.sort((a, b) => ang(a) - ang(b));
}

/** Raíces de g en [a, b] (cambios de signo en n tramos, refinadas por bisección). */
export function roots(g: (x: number) => number, a: number, b: number, n = 2000): number[] {
  const out: number[] = [];
  const h = (b - a) / n;
  let xp = a, gp = g(a);
  for (let k = 1; k <= n; k++) {
    const x = a + k * h, gx = g(x);
    if (Number.isFinite(gp) && Number.isFinite(gx)) {
      if (gp === 0) { if (!out.length || Math.abs(out[out.length - 1] - xp) > h / 2) out.push(xp); }
      else if (gp * gx < 0) {
        let lo = xp, hi = x, flo = gp;
        for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2, fm = g(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
        const r = (lo + hi) / 2;
        // Descarta los saltos (asíntotas): ahí |g| no se hace pequeño.
        const scale = Math.max(1, Math.abs(gp), Math.abs(gx));
        if (Math.abs(g(r)) < 1e-6 * scale || Math.abs(g(r)) < 1e-9) out.push(r);
      }
    }
    xp = x; gp = gx;
  }
  if (Number.isFinite(gp) && gp === 0 && (!out.length || Math.abs(out[out.length - 1] - xp) > h / 2)) out.push(xp);
  return out;
}

/** Paso «bonito» (1, 2 o 5 por una potencia de 10) para que el intervalo tenga unas `target` divisiones. */
export function niceStep(range: number, target = 10): number {
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/** Número legible: hasta 4 decimales, sin ceros sobrantes y con signo menos tipográfico opcional. */
export function fmt(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : 'indefinido';
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  const s = (Object.is(r, -0) ? 0 : r).toString();
  return s.includes('e') ? v.toPrecision(digits) : s;
}

/**
 * Alambre de una superficie F(x, y, z) = 0 dentro del cubo [−L, L]³: las curvas de nivel de los cortes con planos
 * z = k (más) y x = k, y = k (menos), con [NaN, NaN] entre trazos.
 */
export function surfaceSlices(F: (x: number, y: number, z: number) => number, L: number, levels = 7, grid = 56): number[][] {
  const out: number[][] = [];
  const box = [-L, L, -L, L];
  const ks = (n: number) => Array.from({ length: n }, (_, i) => -L + (2 * L * (i + 0.5)) / n);
  const lift = (seg: number[][], put: (a: number, b: number) => number[]) => { for (const q of seg) out.push(Number.isNaN(q[0]) ? BREAK : put(q[0], q[1])); out.push(BREAK); };
  for (const k of ks(levels)) lift(marchingSquares((a, b) => F(a, b, k), box, grid, grid), (a, b) => [a, b, k]);
  for (const k of ks(Math.max(3, levels - 2))) {
    lift(marchingSquares((a, b) => F(k, a, b), box, grid, grid), (a, b) => [k, a, b]);
    lift(marchingSquares((a, b) => F(a, k, b), box, grid, grid), (a, b) => [a, k, b]);
  }
  return out;
}
