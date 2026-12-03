// Integral definida: comprobación independiente de las respuestas, rehaciendo cada ejercicio desde el
// enunciado sin usar las fórmulas de los generadores.
//  · Sumas de Riemann: Δx, los puntos xᵢ, cada término y la suma, por suma directa; con n cualquiera,
//    Rₙ comparada con la suma directa para varios n y el límite con la regla de Simpson.
//  · Integral definida: el valor con la regla de Simpson (con valor absoluto incluido) y la primitiva
//    derivada numéricamente, que debe dar el integrando; los cambios de signo en una malla fina.
//  · Teorema fundamental: F′(x) comparada con (F(x + δ) − F(x − δ))/2δ, calculando F con Simpson.
//  · Área entre curvas: cortes por bisección, la curva de arriba en un punto intermedio, el área como
//    ∫|f − g| y la integral con signo.
//  · Cada trampa, escrita como respuesta, recibe su propio mensaje.
import { makeExercise } from '../src/domain/registry';
import type { AnswerSpec, Difficulty, ProofPart } from '../src/domain/types';
import { evalFx, parseFx } from '../src/core/real/fx';
type Ast = ReturnType<typeof parseFx>;
import { realValue } from '../src/core/real/reals';
import { check } from '../src/checking/check';
import { parsePoly } from '../src/core/parsing/poly';
import { Q } from '../src/core/numbers/rational';

let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };
const N = Number(process.env.N ?? 100);
const close = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const part = (ps: ProofPart[], k: string) => ps.find(p => p.key === k)!;
const LEVELS: Difficulty[] = [1, 2, 3];

function simpson(f: (x: number) => number, a: number, b: number, n = 4000): number {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Simpson partiendo en los puntos dados (donde el integrando tiene esquinas). */
const simpsonSplit = (f: (x: number) => number, cuts: number[], n = 2000) => cuts.slice(1).reduce((s, b, i) => s + simpson(f, cuts[i], b, n), 0);

/** Raíces de g en [lo, hi] (cambios de signo en una malla fina desplazada, refinados por bisección). */
function roots(g: (x: number) => number, lo: number, hi: number, step = 1e-3): number[] {
  const out: number[] = [];
  let x0 = lo + 0.000371, y0 = g(x0);
  for (let x = x0 + step; x <= hi; x += step) {
    const y = g(x);
    if (y0 === 0) out.push(x0);
    else if (Math.sign(y) !== Math.sign(y0) && y !== 0) {
      let a = x0, b = x;
      for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (Math.sign(g(m)) === Math.sign(g(a))) a = m; else b = m; }
      out.push((a + b) / 2);
    }
    x0 = x; y0 = y;
  }
  return out;
}

/** El argumento entre llaves que empieza en s[i] = '{'; devuelve el contenido y la posición tras '}'. */
function braced(s: string, i: number): [string, number] {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  throw new Error('llaves sin cerrar: ' + s);
}
/** \int_{L}^{U} cuerpo → [L, U, cuerpo] */
function parseIntegral(s: string): [string, string, string] {
  const i = s.indexOf('\\int_');
  const [L, j] = braced(s, i + 5);
  const [U, k] = braced(s, j + 1);
  return [L, U, s.slice(k).trim()];
}

/** Escribe una trampa como respuesta del alumno. */
function trapInput(spec: AnswerSpec, v: unknown): string {
  switch (spec.kind) {
    case 'number': return (v as { tex(): string }).tex();
    case 'poly': return (v as { tex(v: string): string }).tex(spec.variable);
    case 'fx': return v as string;
    case 'reals': return (v as string[]).length ? (v as string[]).join(', ') : 'ninguno';
    default: return '';
  }
}
function trapsHaveMessages(spec: AnswerSpec, w: string) {
  const traps = (spec as { traps?: { value: unknown; message: string }[] }).traps ?? [];
  for (const t of traps) {
    const res = check(spec, { main: trapInput(spec, t.value) });
    ok(res.status !== 'correct' && res.message.includes(t.message.slice(0, 25)), `${w} trampa con mensaje propio`, [t.message, res]);
  }
}
const allTraps = (ex: { answer: AnswerSpec }, w: string) => {
  if (ex.answer.kind === 'proof') for (const p of ex.answer.parts) trapsHaveMessages(p.spec, `${w} ${p.key}`);
  else trapsHaveMessages(ex.answer, w);
};
const num = (spec: AnswerSpec) => (spec.kind === 'number' ? spec.value.toNumber() : spec.kind === 'reals' ? realValue(spec.targets[0]) : NaN);
const reals = (spec: AnswerSpec) => (spec.kind === 'reals' ? spec.targets.map(realValue).sort((a, b) => a - b) : []);
const sameList = (a: number[], b: number[], tol = 1e-7) => a.length === b.length && a.every((x, i) => close(x, b[i], tol));

// ─── Sumas de Riemann ─────────────────────────────────────────────────────────────────────────
for (const d of LEVELS) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('int-riem', d, s), w = `int-riem d${d} s${s}`;
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const f = parseFx(ex.display!.replace(/^f\(x\) = /, ''));
  const F = (x: number) => evalFx(f, x);
  const [, as, bs] = ex.prompt.match(/\[(-?\d+),\\ (-?\d+)\]/)!;
  const a = Number(as), b = Number(bs);
  if (d < 3) {
    const n = Number(ex.prompt.match(/n = (\d+)/)![1]);
    const off = /derechos/.test(ex.prompt) ? 0 : /izquierdos/.test(ex.prompt) ? -1 : -0.5;
    const dx = (b - a) / n;
    const xs = Array.from({ length: n }, (_, i) => a + (i + 1 + off) * dx);
    const sum = xs.reduce((t, x) => t + F(x) * dx, 0);
    ok(close(num(part(ps, 'dx').spec), dx), `${w} Δx`);
    const xi = part(ps, 'xi').spec, term = part(ps, 'term').spec;
    if (xi.kind === 'poly' && term.kind === 'poly') {
      xs.forEach((x, i) => {
        ok(close(xi.target.eval(Q.of(i + 1)).toNumber(), x), `${w} x_${i + 1}`);
        ok(close(term.target.eval(Q.of(i + 1)).toNumber(), F(x) * dx), `${w} término ${i + 1}`);
      });
      // la respuesta escrita con la letra i se acepta
      ok(parsePoly(`x_i = ${xi.target.tex('i')}`, 'i').equals(xi.target), `${w} i como variable`);
    } else ok(false, `${w} tipos de xi/term`);
    ok(close(num(part(ps, 'sum').spec), sum, 1e-9), `${w} valor de la suma`, [num(part(ps, 'sum').spec), sum]);
  } else {
    const dxS = part(ps, 'dx').spec, rn = part(ps, 'rn').spec;
    if (dxS.kind !== 'fx' || rn.kind !== 'fx') { ok(false, w + ' tipos'); continue; }
    const D = parseFx(dxS.target, 'n'), R = parseFx(rn.target, 'n');
    for (const n of [1, 2, 3, 7, 10, 25]) {
      const dx = (b - a) / n;
      let sum = 0; for (let i = 1; i <= n; i++) sum += F(a + i * dx) * dx;
      ok(close(evalFx(D, n), dx), `${w} Δx(n = ${n})`);
      ok(close(evalFx(R, n), sum, 1e-9), `${w} R_${n}`, [evalFx(R, n), sum]);
    }
    ok(close(num(part(ps, 'lim').spec), simpson(F, a, b), 1e-9), `${w} límite = integral`);
  }
  allTraps(ex, w);
}

// ─── Integral definida ────────────────────────────────────────────────────────────────────────
for (const d of LEVELS) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('int-def', d, s), w = `int-def d${d} s${s}`;
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const [L, U, body] = parseIntegral(ex.display!);
  const a = realValue(L), b = realValue(U);
  const f = parseFx(body.replace(/(\\,)?dx$/, ''));
  const g = (x: number) => evalFx(f, x);
  ok(Number.isFinite(g((a + b) / 2)) && a < b, `${w} integrando definido y a < b`);
  const isAbs = body.startsWith('\\left|');
  const inner = isAbs ? parseFx(body.slice(6, body.lastIndexOf('\\right|'))) : null;
  const cuts = inner ? roots(x => evalFx(inner, x), a, b) : [];
  const I = simpsonSplit(g, [a, ...cuts, b], 4000);
  ok(close(num(part(ps, 'val').spec), I, 1e-8), `${w} valor`, [part(ps, 'val').answerTex, I]);
  if (isAbs) ok(sameList(reals(part(ps, 'cuts').spec), cuts, 1e-6), `${w} cambios de signo`, [reals(part(ps, 'cuts').spec), cuts]);
  else {
    const Fs = part(ps, 'F').spec;
    if (Fs.kind !== 'fx') { ok(false, w + ' F'); continue; }
    const Fa = parseFx(Fs.target), h = 1e-5;
    let used = 0;
    for (const x of Fs.at ?? []) {
      const y = g(x); if (!Number.isFinite(y)) continue;
      used++;
      ok(close((evalFx(Fa, x + h) - evalFx(Fa, x - h)) / (2 * h), y, 1e-5), `${w} F'(${x}) = f(${x})`);
    }
    ok(used >= 4, `${w} puntos de comparación de F`);
    // y la primitiva da el valor: F(b) − F(a)
    if (a > 0 || !/sqrt|ln|frac\{[^}]*\}\{[^}]*x/.test(Fs.target)) ok(close(evalFx(Fa, b) - evalFx(Fa, a), I, 1e-7), `${w} F(b) - F(a)`);
  }
  allTraps(ex, w);
}

// ─── Teorema fundamental ──────────────────────────────────────────────────────────────────────
for (const d of LEVELS) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('int-ftc', d, s), w = `int-ftc d${d} s${s}`;
  const spec = ex.answer;
  if (spec.kind !== 'fx') { ok(false, w + ' tipo'); continue; }
  const [Ls, Us, body] = parseIntegral(ex.display!.replace(/^F\(x\) = /, ''));
  const h = parseFx(body.replace(/\\,dt$/, ''), 't');
  const Lf = parseFx(Ls), Uf = parseFx(Us);
  const H = (t: number) => evalFx(h, t);
  const ans = parseFx(spec.target);
  // Diferencia centrada con extrapolación de Richardson (error O(δ⁴)), por los integrandos que oscilan rápido.
  const D = (x: number, dl: number) => (simpson(H, evalFx(Uf, x - dl), evalFx(Uf, x + dl), 200) - simpson(H, evalFx(Lf, x - dl), evalFx(Lf, x + dl), 200)) / (2 * dl);
  for (const x of spec.at ?? []) {
    const want = (4 * D(x, 5e-7) - D(x, 1e-6)) / 3;
    ok(close(evalFx(ans, x), want, 1e-6), `${w} F'(${x})`, [evalFx(ans, x), want, spec.target]);
  }
  allTraps(ex, w);
}

// ─── Área entre curvas ────────────────────────────────────────────────────────────────────────
for (const d of LEVELS) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('int-area', d, s), w = `int-area d${d} s${s}`;
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const curves = ex.display!.split('\\qquad').map(c => parseFx(c.trim().replace(/^y = /, '')));
  const f: Ast = curves[0], g: Ast | null = curves[1] ?? null;
  const diff = (x: number) => evalFx(f, x) - (g ? evalFx(g, x) : 0);
  const all = roots(diff, -30, 30);
  const iv = ex.prompt.match(/intervalo \$\[(-?\d+),\\ (-?\d+)\]\$/);
  if (d < 3) {
    ok(all.length === 2, `${w} dos cortes`, all);
    ok(sameList(reals(part(ps, 'pts').spec), all, 1e-6), `${w} puntos de corte`, [reals(part(ps, 'pts').spec), all]);
    const m = (all[0] + all[1]) / 2;
    const top = part(ps, 'top').spec;
    if (top.kind === 'choice') {
      const label = top.options.find(o => o.id === top.correct)!.label;
      const c = parseFx(label.replace(/^\$y = /, '').replace(/\$$/, ''));
      const other = curves.find(cv => Math.abs(evalFx(cv, m) - evalFx(c, m)) > 1e-12) ?? (g ? null : null);
      ok(other !== undefined && other !== null && evalFx(c, m) > evalFx(other, m), `${w} curva de arriba`);
    } else ok(false, `${w} top`);
    ok(close(num(part(ps, 'area').spec), simpsonSplit(x => Math.abs(diff(x)), all, 4000), 1e-8), `${w} área`);
  } else {
    const [lo, hi] = iv ? [Number(iv[1]), Number(iv[2])] : [all[0], all[all.length - 1]];
    const inside = iv ? all.filter(x => x > lo + 1e-9 && x < hi - 1e-9) : all;
    ok(inside.length >= 1, `${w} hay cortes`);
    ok(sameList(reals(part(ps, 'pts').spec), inside, 1e-6), `${w} puntos de corte`, [reals(part(ps, 'pts').spec), inside]);
    const cuts = [lo, ...inside.filter(x => x > lo + 1e-9 && x < hi - 1e-9), hi];
    const net = simpsonSplit(diff, cuts, 4000), area = simpsonSplit(x => Math.abs(diff(x)), cuts, 4000);
    ok(close(num(part(ps, 'net').spec), net, 1e-8), `${w} integral con signo`, [num(part(ps, 'net').spec), net]);
    ok(close(num(part(ps, 'area').spec), area, 1e-8), `${w} área total`, [num(part(ps, 'area').spec), area]);
    ok(area > Math.abs(net) + 1e-9, `${w} el área supera a |integral|`);
  }
  allTraps(ex, w);
}

// ─── Casos de los exámenes ────────────────────────────────────────────────────────────────────
// Los ejercicios del segundo parcial de Cálculo integral que cubre este tema salen tal cual de los
// generadores con estas semillas; se escribe la respuesta del examen y el corrector debe aceptarla.
// (Si un generador cambia y la semilla deja de dar el ejercicio, la comprobación del enunciado falla
// y hay que buscar la semilla nueva.)
{
  const exam = (id: string, display: string, answers: Record<string, string>) => {
    const [t, d, s] = id.split('/');
    const ex = makeExercise(t, Number(d) as Difficulty, Number(s));
    ok(ex.display === display, `examen ${id}: enunciado`, [ex.display, display]);
    if (ex.answer.kind === 'proof') {
      for (const [k, v] of Object.entries(answers)) {
        const p = ex.answer.parts.find(pp => pp.key === k);
        if (!p) { ok(false, `examen ${id}: falta la parte ${k}`); continue; }
        if (p.spec.kind === 'choice') { const sp = p.spec; ok(!!sp.options.find(o => o.id === sp.correct)?.label.includes(v), `examen ${id} ${k}`, [sp.options, v]); continue; }
        const res = check(p.spec, { main: v });
        ok(res.status === 'correct', `examen ${id} ${k} = ${v}`, res);
      }
    } else {
      const res = check(ex.answer, { main: answers.main });
      ok(res.status === 'correct', `examen ${id} = ${answers.main}`, res);
    }
  };
  // 1. ∫₋₁² (2x³ − 3x + 4) dx = 15.
  exam('int-def/1/74821', String.raw`\int_{-1}^{2} \left(2x^{3} - 3x + 4\right)dx`, { F: String.raw`\frac{x^4}{2} - \frac{3x^2}{2} + 4x`, val: '15' });
  // 2. F(x) = ∫₀^{x²+1} √(1 + t⁴) dt ⇒ F′(x) = 2x√(1 + (x² + 1)⁴).
  exam('int-ftc/2/1329', String.raw`F(x) = \int_{0}^{x^{2} + 1} \sqrt{1 + t^{4}}\,dt`, { main: String.raw`2x\sqrt{1+(x^2+1)^4}` });
  // 4. Área entre y = 4 − x² y y = x + 2: cortes x = −2 y x = 1, área 9/2.
  exam('int-area/1/2722', String.raw`y = -x^{2} + 4 \qquad y = x + 2`, { pts: '-2, 1', top: '4', area: String.raw`\frac{9}{2}` });
  // 8. Área total entre y = x³ y y = x en [−1, 1]: 1/2 (la integral con signo vale 0).
  exam('int-area/3/42445', String.raw`y = x^{3} \qquad y = x`, { pts: '-1, 0, 1', net: '0', area: String.raw`\frac{1}{2}` });
  // 10. R₈ de f(x) = 2x² + 1 en [0, 4] con extremos derechos: Δx = 1/2, xᵢ = i/2, R₈ = 55.
  const riem = makeExercise('int-riem', 1, 181);
  ok(riem.display === 'f(x) = 2x^{2} + 1' && riem.prompt.includes(String.raw`[0,\ 4]`) && /n = 8\b/.test(riem.prompt), 'examen int-riem/1/181: enunciado', riem.prompt);
  exam('int-riem/1/181', 'f(x) = 2x^{2} + 1', { dx: String.raw`\frac{1}{2}`, xi: String.raw`\frac{i}{2}`, term: String.raw`\left(2\cdot\frac{i^2}{4}+1\right)\cdot\frac{1}{2}`, sum: '55' });
  // Valores de referencia, calculados aquí de forma independiente.
  ok(close(simpson(x => 2 * x ** 3 - 3 * x + 4, -1, 2), 15), 'examen: integral polinómica');
  let r8 = 0; for (let i = 1; i <= 8; i++) r8 += (2 * (i / 2) ** 2 + 1) * 0.5;
  ok(r8 === 55, 'examen: suma de Riemann');
  ok(close(simpson(x => 4 - x * x - (x + 2), -2, 1), 4.5), 'examen: área entre curvas');
  ok(close(simpsonSplit(x => Math.abs(x ** 3 - x), [-1, 0, 1]), 0.5), 'examen: área total de x³ y x');
  // la letra i como índice
  ok(parsePoly('\\frac{i^{2}}{4} + \\frac{1}{2}', 'i').eval(Q.of(2)).toNumber() === 1.5, 'i como índice');
}

console.log(fails ? `integrales: ${fails} fallos de ${checks}` : `integrales: ${checks} comprobaciones, todo bien`);
if (fails) process.exit(1);
