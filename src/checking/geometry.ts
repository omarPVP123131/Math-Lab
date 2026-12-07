// Calificación de Geometría analítica: puntos y vectores, ecuaciones (salvo un factor constante, o como
// conjunto de puntos de una recta o un plano) y parametrizaciones (todos sus puntos cumplen las ecuaciones).
import type { AnswerSpec } from '../domain/types';
import { differences, evalAt, parseEquations, parseParam, parseTuple, rank, samplePoints, type Env } from '../core/geometry/geo';
import { realValue } from '../core/real/reals';
import type { CheckResult } from './check';

type VectorSpec = Extract<AnswerSpec, { kind: 'vector' }>;
type EqSpec = Extract<AnswerSpec, { kind: 'eq' }>;
type ParamSpec = Extract<AnswerSpec, { kind: 'param' }>;

const TOL = 1e-7;
const close = (a: number, b: number, approx?: number) => Math.abs(a - b) <= (approx !== undefined ? approx + 1e-9 : TOL * Math.max(1, Math.abs(a), Math.abs(b)));
const fmt = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(3).replace(/0+$/, ''));
const tuple = (xs: number[]) => `$(${xs.map(fmt).join(',\\ ')})$`;

/** Valores de un punto o vector escrito por el alumno. */
export function readTuple(input: string, n: number): number[] {
  return parseTuple(input, n).map(a => evalAt(a, {}));
}

function parallelTo(got: number[], want: number[], approx?: number): boolean {
  const j = want.reduce((b, w, i) => (Math.abs(w) > Math.abs(want[b]) ? i : b), 0);
  const k = got[j] / want[j];
  if (!Number.isFinite(k) || Math.abs(k) < 1e-12) return false;
  const tol = approx !== undefined ? approx * Math.max(1, Math.abs(k)) : undefined;
  return got.every((g, i) => close(g, k * want[i], tol));
}

export function checkVector(spec: VectorSpec, input: string): CheckResult {
  const n = spec.target.length;
  const got = readTuple(input, n);
  if (got.some(v => !Number.isFinite(v))) return { status: 'error', message: 'Una de las componentes no está definida.' };
  const want = spec.target.map(realValue);
  const noun = spec.noun ?? 'vector';
  const same = (w: number[]) => w.every((x, i) => close(got[i], x, spec.approx));
  if (spec.parallel) {
    if (got.every(v => Math.abs(v) < 1e-12)) return { status: 'wrong', message: 'El vector cero no tiene dirección: no sirve como vector director ni como normal.', exact: false };
    if (parallelTo(got, want, spec.approx)) return { status: 'correct', message: same(want) ? '¡Correcto!' : '¡Correcto! Cualquier múltiplo no nulo del vector da la misma dirección.', exact: false };
  } else if (same(want)) return { status: 'correct', message: '¡Correcto!', exact: false };
  const trap = spec.traps?.find(t => { const w = t.value.map(realValue); return spec.parallel ? parallelTo(got, w, spec.approx) : w.every((x, i) => close(got[i], x, spec.approx)); });
  if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: false };
  if (!spec.parallel && want.every((x, i) => close(got[i], -x, spec.approx)) && want.some(x => Math.abs(x) > 1e-12))
    return { status: 'wrong', message: 'Tienes el signo de todas las componentes cambiado: revisa el orden de la resta (final menos inicial).', exact: false };
  if (!spec.parallel && approxOnly(got, want)) return { status: 'wrong', message: 'Casi: alguna componente está redondeada de más. Escribe el valor exacto (fracción o raíz) o más decimales.', exact: false };
  if (spec.parallel) return { status: 'wrong', message: `No es correcto: ${tuple(got)} no tiene la dirección pedida (no es múltiplo de la respuesta).`, exact: false };
  const bad = want.map((w, i) => (close(got[i], w, spec.approx) ? -1 : i)).filter(i => i >= 0);
  const names = n === 2 ? ['primera', 'segunda'] : ['primera', 'segunda', 'tercera'];
  if (bad.length < n) return { status: 'partial', message: `Vas bien, pero ${bad.length === 1 ? `la ${names[bad[0]]} componente no es correcta` : `las componentes ${bad.map(i => names[i]).join(' y ')} no son correctas`}.`, exact: false };
  return { status: 'wrong', message: `No es correcto: ese no es el ${noun}.`, exact: false };
}

const approxOnly = (got: number[], want: number[]) => got.every((g, i) => Math.abs(g - want[i]) <= 0.051 * Math.max(1, Math.abs(want[i]))) && got.some((g, i) => !close(g, want[i]));

/** ¿Son proporcionales dos funciones (F y k·F, k ≠ 0) en los puntos de muestra? */
function proportional(f: (e: Env) => number, g: (e: Env) => number, vars: readonly string[]): boolean {
  let k: number | null = null, used = 0;
  for (const p of samplePoints(vars.length, 24)) {
    const env = Object.fromEntries(vars.map((v, i) => [v, p[i]]));
    const a = f(env), b = g(env);
    if (!Number.isFinite(b)) continue;
    if (!Number.isFinite(a)) return false;
    const scale = Math.max(1, Math.abs(a), Math.abs(b));
    if (Math.abs(b) <= 1e-9 * scale) { if (Math.abs(a) > 1e-7 * scale) return false; continue; }
    if (k === null) { k = a / b; if (Math.abs(k) < 1e-10) return false; }
    if (Math.abs(a - k * b) > 1e-7 * Math.max(1, Math.abs(a), Math.abs(k * b))) return false;
    used++;
  }
  return used >= 4;
}

/** «A \quad\text{o}\quad B»: dos formas de la misma ecuación (cada una se califica). */
export const splitAlternatives = (input: string) => input.split(/(?:\\q?quad\s*)?\\text\{\s*o\s*\}(?:\s*\\q?quad)?/).map(s => s.trim()).filter(Boolean);

/** Quita la ecuación del plano (« , z = 2») si la curva está en un plano y el alumno la escribió. */
export function stripPlane(spec: EqSpec, input: string): string | CheckResult {
  if (spec.plane) {
    const { v, value } = spec.plane;
    const re = new RegExp(`(?:^|[,;])\\s*(?:\\\\q?quad\\s*)*(?:\\\\text\\{\\s*(?:y|con)\\s*\\}\\s*)?${v}\\s*=\\s*([^,;=]+?)\\s*(?=[,;]|$)`);
    const m = input.match(re);
    if (m) {
      const got = Number(m[1].replace(/[{}\s]/g, '').replace(/^\\left\(|\\right\)$/g, ''));
      if (got !== value) return { status: 'wrong', message: `La curva está en el plano $${v} = ${value}$, no en $${v} = ${m[1].trim()}$.`, exact: false };
      input = input.replace(m[0], '').replace(/^\s*[,;]\s*/, '').replace(/[,;]\s*(?:\\q?quad\s*)*$/, '');
    }
  }
  return input;
}

export function checkEq(spec: EqSpec, input: string): CheckResult {
  const alts = splitAlternatives(input);
  if (alts.length > 1) {
    const rs = alts.map(a => checkEq(spec, a));
    return rs.find(x => x.status !== 'correct') ?? rs[0];
  }
  const pl = stripPlane(spec, input);
  if (typeof pl !== 'string') return pl;
  input = pl;
  const vars = spec.vars;
  const eqs = parseEquations(input, vars);
  const fs = differences(eqs);
  if (spec.target) {
    if (fs.length !== 1) return { status: 'error', message: 'Escribe una sola ecuación (un solo signo $=$).' };
    const want = differences(parseEquations(spec.target, vars))[0];
    if (proportional(fs[0], want, vars)) return { status: 'correct', message: '¡Correcto!', exact: false };
    const trap = spec.traps?.find(t => proportional(fs[0], differences(parseEquations(t.value, vars))[0], vars));
    if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: false };
    return { status: 'wrong', message: 'No es correcto: tu ecuación no describe el mismo lugar geométrico. Comprueba que los puntos del enunciado la cumplan.', exact: false };
  }
  const af = spec.affine!;
  const n = vars.length;
  const env = (p: number[]): Env => Object.fromEntries(vars.map((v, i) => [v, p[i]]));
  const pts = samplePoints(n, 6);
  for (const f of fs)
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1], m = p.map((x, j) => (x + q[j]) / 2);
      const a = f(env(p)), b = f(env(q)), c = f(env(m));
      if (![a, b, c].every(Number.isFinite) || Math.abs(a + b - 2 * c) > 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))) return { status: 'wrong', message: 'No es correcto: las ecuaciones de una recta o de un plano son de primer grado en las coordenadas.', exact: false };
    }
  const zero = vars.map(() => 0);
  const grads = fs.map(f => vars.map((_, i) => f(env(zero.map((_, j) => (j === i ? 1 : 0)))) - f(env(zero))));
  if (grads.some(g => g.every(x => Math.abs(x) < 1e-12))) return { status: 'wrong', message: 'Una de tus igualdades no depende de las coordenadas (se cumple siempre o nunca).', exact: false };
  const on = (p: number[]) => fs.every((f, k) => Math.abs(f(env(p))) <= 1e-7 * Math.max(1, Math.hypot(...grads[k]) * Math.max(1, Math.hypot(...p))));
  if (!on(af.point)) return { status: 'wrong', message: `No es correcto: el punto ${tuple(af.point)}, que está en la ${af.dirs.length === 1 ? 'recta' : 'figura'}, no cumple tus ecuaciones.`, exact: false };
  for (const coef of [1, -2, 0.5])
    for (const d of af.dirs)
      if (!on(af.point.map((x, i) => x + coef * d[i]))) return { status: 'wrong', message: `No es correcto: tus ecuaciones pasan por ${tuple(af.point)}, pero no tienen la dirección ${tuple(d)}.`, exact: false };
  const want = n - af.dirs.length;
  const rk = rank(grads);
  if (rk < want) return { status: 'partial', message: `Vas bien: el punto y la dirección son correctos, pero ${rk === 1 && n === 3 ? 'una sola ecuación describe un plano, no una recta: en forma simétrica se encadenan las tres razones' : 'faltan ecuaciones'}.`, exact: false };
  return { status: 'correct', message: '¡Correcto!', exact: false };
}

/** Valores de los parámetros en los que se comprueba una parametrización. */
const T1 = [-2.3, -1.1, -0.4, 0.3, 0.9, 1.7, 2.6, 3.4, 4.7, 5.9];
const T2 = T1.flatMap((s, i) => [[s, T1[(i + 3) % T1.length]], [s, T1[(i + 6) % T1.length]]]);

export function checkParam(spec: ParamSpec, input: string): CheckResult {
  const vars = spec.vars;
  const { comps, params } = parseParam(input, vars);
  const what = spec.params === 1 ? 'curva' : 'superficie';
  if (params.length === 0) return { status: 'wrong', message: 'Tus coordenadas no dependen de ningún parámetro: eso es un solo punto.', exact: false };
  if (params.length > spec.params) return { status: 'wrong', message: `Usa ${spec.params === 1 ? 'un solo parámetro' : 'dos parámetros'}: escribiste ${params.map(p => `$${p}$`).join(', ')}.`, exact: false };
  if (params.length < spec.params) return { status: 'wrong', message: 'Un plano necesita dos parámetros (dos direcciones); con uno solo se describe una recta.', exact: false };
  const fs = spec.on.flatMap(e => differences(parseEquations(e, vars)));
  const at = (ts: number[]) => comps.map(c => evalAt(c, Object.fromEntries(params.map((p, i) => [p, ts[i]]))));
  const samples = (spec.params === 1 ? T1.map(t => [t]) : T2).map(ts => ({ ts, p: at(ts) })).filter(s => s.p.every(Number.isFinite));
  if (samples.length < 4) return { status: 'wrong', message: 'Tu parametrización no está definida para casi ningún valor del parámetro.', exact: false };
  for (const { ts, p } of samples) {
    const env = Object.fromEntries(vars.map((v, i) => [v, p[i]]));
    const scale = Math.max(1, ...p.map(x => x * x));
    if (!fs.every(f => Math.abs(f(env)) <= 1e-6 * scale)) {
      const tv = params.map((q, i) => `${q} = ${fmt(ts[i])}`).join(',\\ ');
      return { status: 'wrong', message: `No es correcto: con $${tv}$ tu parametrización da el punto ${tuple(p)}, que no está en la ${what}.`, exact: false };
    }
  }
  const h = 1e-5;
  const full = samples.some(({ ts }) => {
    const cols = params.map((_, i) => { const a = at(ts.map((t, j) => t + (j === i ? h : 0))), b = at(ts.map((t, j) => t - (j === i ? h : 0))); return a.map((x, k) => (x - b[k]) / (2 * h)); });
    return rank(cols, 1e-6) === spec.params;
  });
  if (!full) return { status: 'wrong', message: `Tu parametrización no recorre la ${what}: se queda en ${spec.params === 1 ? 'un punto' : 'una curva'}.`, exact: false };
  return { status: 'correct', message: '¡Correcto!', exact: false };
}
