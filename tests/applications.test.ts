// Aplicaciones de la derivada: comprobación independiente de las respuestas.
//  · Recta tangente/normal: pasa por (a, f(a)) y tiene pendiente f′(a) (derivada numérica de la función
//    del enunciado), o −1/f′(a) la normal.
//  · Puntos críticos: f′ ≈ 0 en ellos; la clasificación coincide con el signo de f′ a ambos lados; los
//    puntos de inflexión anulan f″ y f″ cambia de signo; los intervalos de crecimiento y concavidad
//    coinciden con el signo de f′ y f″ en una malla fina.
//  · Optimización: se rehace el problema a partir del enunciado (volumen, forma, pesos) minimizando
//    numéricamente la función objetivo, sin usar las fórmulas del generador.
//  · Respuestas de tipo «lista de reales»: casos sueltos del corrector.
import { makeExercise } from '../src/domain/registry';
import type { Difficulty, ProofPart } from '../src/domain/types';
import { evalFx, parseFx } from '../src/core/real/fx';
import { realValue } from '../src/core/real/reals';
import { contains } from '../src/core/sets/intervals';
import { Q } from '../src/core/numbers/rational';
import { check } from '../src/checking/check';
import { normalizeInput } from '../src/checking/normalize';

let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };
const N = Number(process.env.N ?? 150);
const close = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const part = (ps: ProofPart[], k: string) => ps.find(p => p.key === k);

// ---------- recta tangente ----------
for (const d of [1, 2, 3] as Difficulty[]) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('app-tan', d, s);
  const w = `app-tan d${d} s${s}`;
  const f = parseFx(ex.display!.replace(/^f\(x\) = /, ''));
  const a = Number(ex.prompt.match(/\$x = (-?\d+)\$/)![1]);
  const F = (x: number) => evalFx(f, x);
  const h = 1e-5, m = (F(a + h) - F(a - h)) / (2 * h);
  const lines = ex.answer.kind === 'proof' ? ex.answer.parts.map(p => (p.spec.kind === 'fx' ? p.spec.target : '')) : [ex.answer.kind === 'fx' ? ex.answer.target : ''];
  const L = parseFx(lines[0]);
  ok(close(evalFx(L, a), F(a)), `${w} la tangente pasa por (a, f(a))`);
  ok(close(evalFx(L, a + 1) - evalFx(L, a), m, 1e-5), `${w} pendiente f'(a)`, [evalFx(L, a + 1) - evalFx(L, a), m]);
  if (d === 3) {
    const Nn = parseFx(lines[1]);
    ok(Math.abs(m) > 1e-9, `${w} pendiente no nula`);
    ok(close(evalFx(Nn, a), F(a)), `${w} la normal pasa por (a, f(a))`);
    ok(close((evalFx(Nn, a + 1) - evalFx(Nn, a)) * m, -1, 1e-5), `${w} normal perpendicular`);
  }
}

// ---------- puntos críticos y concavidad ----------
for (const d of [1, 2, 3] as Difficulty[]) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('app-crit', d, s);
  const w = `app-crit d${d} s${s}`;
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const f = parseFx(ex.display!.replace(/^f\(x\) = /, ''));
  // Polinomio: derivadas numéricas centradas (h moderado; la tolerancia es relativa al tamaño de f).
  const F = (x: number) => evalFx(f, x);
  const h = 1e-3;
  const d1 = (x: number) => (F(x + h) - F(x - h)) / (2 * h);
  const d2 = (x: number) => (F(x + h) - 2 * F(x) + F(x - h)) / (h * h);
  const vals = (k: string) => { const p = part(ps, k)!; return p.spec.kind === 'reals' ? p.spec.targets.map(realValue) : []; };
  const crit = vals('crit'), maxs = vals('max'), mins = vals('min'), infl = vals('infl');
  const scale = Math.max(1, ...[-3, -1, 0, 1, 3].map(x => Math.abs(d1(x))));
  for (const c of crit) ok(Math.abs(d1(c)) < 1e-6 * scale, `${w} f'(${c}) = 0`, d1(c));
  // No hay más puntos críticos: f′ no cambia de signo entre ellos ni fuera (malla fina).
  const grid = Array.from({ length: 1201 }, (_, i) => -12 + i * 0.02 + 0.0037);
  let changes = 0;
  for (let i = 1; i < grid.length; i++) if (Math.sign(d1(grid[i])) * Math.sign(d1(grid[i - 1])) < 0) changes++;
  ok(changes === maxs.length + mins.length, `${w} los extremos son todos los cambios de signo de f'`, [changes, maxs, mins]);
  const e = 1e-3;
  for (const c of crit) {
    const l = Math.sign(d1(c - e)), r = Math.sign(d1(c + e));
    const isMax = maxs.some(x => close(x, c)), isMin = mins.some(x => close(x, c));
    ok(l > 0 && r < 0 ? isMax && !isMin : l < 0 && r > 0 ? isMin && !isMax : !isMax && !isMin, `${w} clasificación de ${c}`);
  }
  for (const x of [...maxs, ...mins]) ok(crit.some(c => close(c, x)), `${w} extremo ${x} es punto crítico`);
  for (const p of infl) {
    ok(Math.abs(d2(p)) < 1e-4 * Math.max(1, ...[-2, 0, 2].map(x => Math.abs(d2(x)))), `${w} f''(${p}) = 0`, d2(p));
    ok(Math.sign(d2(p - e)) * Math.sign(d2(p + e)) < 0, `${w} f'' cambia de signo en ${p}`);
  }
  let changes2 = 0;
  for (let i = 1; i < grid.length; i++) if (Math.sign(d2(grid[i])) * Math.sign(d2(grid[i - 1])) < 0) changes2++;
  ok(changes2 === infl.length, `${w} todos los puntos de inflexión`, [changes2, infl]);
  // Intervalos: en la malla (lejos de los extremos), x ∈ inc ⇔ f′(x) > 0; x ∈ up ⇔ f″(x) > 0.
  const near = (x: number, xs: number[]) => xs.some(c => Math.abs(x - c) < 0.03);
  const inc = part(ps, 'inc'), up = part(ps, 'up');
  if (inc?.spec.kind === 'interval') for (const x of grid) if (!near(x, crit)) ok(contains(inc.spec.target, Q.of(Math.round(x * 10000), 10000)) === d1(x) > 0, `${w} creciente en ${x}`);
  if (up?.spec.kind === 'interval') for (const x of grid) if (!near(x, infl)) ok(contains(up.spec.target, Q.of(Math.round(x * 10000), 10000)) === d2(x) > 0, `${w} cóncava hacia arriba en ${x}`);
  // Nivel 3: siempre hay un punto crítico que no es extremo.
  if (d === 3) ok(crit.length > maxs.length + mins.length, `${w} hay un punto crítico sin extremo`);
}

// ---------- optimización ----------
/** Mínimo de una función convexa en (0, ∞) por sección áurea. */
function argmin(g: (x: number) => number, lo = 1e-3, hi = 200): number {
  const phi = (Math.sqrt(5) - 1) / 2;
  let a = lo, b = hi;
  for (let i = 0; i < 300; i++) {
    const c = b - phi * (b - a), d = a + phi * (b - a);
    if (g(c) < g(d)) b = d; else a = c;
  }
  return (a + b) / 2;
}
for (const d of [1, 2, 3] as Difficulty[]) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('app-opt', d, s);
  const w = `app-opt d${d} s${s}`;
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const P = ex.prompt;
  const V = Number(P.match(/\$(\d+)\\ \\text\{(?:ft|m)\}\^\{3\}\$/)![1]);
  const open = /\*\*abierto\*\*/.test(P);
  let obj: (x: number) => number, height: (x: number) => number;
  if (/cilíndrico/.test(P)) {
    height = r => V / (Math.PI * r * r);
    obj = r => Math.PI * r * r * (open ? 1 : 2) + 2 * Math.PI * r * height(r);
  } else {
    const rect = /rectangular/.test(P);
    const wts = P.match(/pesa \$(\d+)\\ \\text\{lb\/ft\}\^\{2\}\$; las paredes pesan \$(\d+)/);
    const wb = wts ? Number(wts[1]) : 1, ws = wts ? Number(wts[2]) : 1;
    const base = (x: number) => (rect ? 2 * x * x : x * x);
    height = x => V / base(x);
    obj = x => wb * base(x) * (open ? 1 : 2) + ws * (rect ? 6 : 4) * x * height(x);
  }
  const xs = argmin(obj);
  const val = (k: string) => { const p = part(ps, k)!; return p.spec.kind === 'reals' ? realValue(p.spec.targets[0]) : NaN; };
  ok(close(val('x'), xs, 1e-6), `${w} dimensión óptima`, [val('x'), xs]);
  ok(close(val('h'), height(xs), 1e-6), `${w} altura`, [val('h'), height(xs)]);
  ok(close(val('best'), obj(xs), 1e-8), `${w} valor mínimo`, [val('best'), obj(xs)]);
  const why = part(ps, 'why');
  ok(why?.spec.kind === 'choice' && why.spec.options.length === 4, `${w} justificación con 4 opciones`);
  // Los valores de nivel 1 son enteros; los de nivel 2 llevan raíz cúbica.
  if (d === 1) ok(Number.isInteger(Math.round(val('x') * 1e9) / 1e9), `${w} lado entero`, val('x'));
  if (d === 2) ok(/sqrt\[3\]/.test(part(ps, 'x')!.answerTex), `${w} con raíz cúbica`);
}

// ---------- corrector de listas de reales ----------
const run = (spec: any, t: string) => check(spec, { main: normalizeInput(spec, 'main', t) });
const crit: any = { kind: 'reals', targets: ['-\\sqrt{2}', '0', '\\sqrt{2}'], noun: ['punto crítico', 'puntos críticos'], traps: [{ value: ['0', '2'], message: 'TRAMPA' }] };
const one: any = { kind: 'reals', targets: ['2\\sqrt[3]{200}'], single: true };
const none: any = { kind: 'reals', targets: [], noun: ['máximo local', 'máximos locales'] };
const expect = (spec: any, t: string, status: string, has = '') => { const r = run(spec, t); ok(r.status === status && r.message.includes(has), `reals «${t}» → ${status}`, r); };
expect(crit, '\\pm\\sqrt{2},0', 'correct');
expect(crit, 'sqrt(2), -sqrt(2), 0', 'correct');
expect(crit, 'x = 0, x = ±√2', 'correct');
expect(crit, '\\left\\{-\\sqrt{2},0,\\sqrt{2}\\right\\}', 'correct');
expect(crit, '-\\sqrt{2};\\ 0;\\ \\sqrt{2}', 'correct');
expect(crit, '0, 2', 'wrong', 'TRAMPA');
expect(crit, '0', 'partial', 'faltan 2 puntos críticos');
expect(crit, '0, 1.4142, -1.4142', 'wrong', 'aproximaciones decimales');
expect(crit, '0, sqrt2, -sqrt2, 3', 'partial', 'sobra');
expect(crit, '5, 6', 'wrong');
expect(crit, 'ninguno', 'wrong', 'sí hay');
expect(crit, '\\sqrt{2}x', 'error', 'sin variables');
expect(crit, '\\sqrt{-2}', 'error', 'no está definido');
expect(one, '2\\sqrt[3]{200}', 'correct');
expect(one, '\\sqrt[3]{1600}', 'correct');
expect(one, '1600^(1/3) ft', 'correct');
expect(one, '2\\sqrt[3]{200}\\ \\text{ft}', 'correct');
expect(one, '11.696', 'wrong', 'aproximaciones decimales');
expect(one, '1, 2', 'error', 'un solo número');
expect(one, '12', 'wrong');
for (const t of ['ninguno', 'Ninguna', '\\varnothing', '∅', '\\text{ninguno}', 'No hay', '\\emptyset']) expect(none, t, 'correct');
expect(none, '3', 'wrong', 'Si no hay ninguno');
ok(close(realValue('\\frac{10}{\\sqrt[3]{\\pi}}'), 10 / Math.cbrt(Math.PI), 1e-12), 'valor con π');
console.log(fails ? `aplicaciones: ${fails} fallos de ${checks}` : `aplicaciones: ${checks} comprobaciones, todo bien`);
process.exit(fails ? 1 : 0);
