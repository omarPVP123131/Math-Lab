// Funciones: parser de intervalos, aritmética exacta de subconjuntos de ℝ, imagen y preimagen
// (comprobadas punto a punto contra la evaluación directa) y variedad de los ejercicios generados.
import { Q } from '../src/core/numbers/rational';
import { parseIntervals, ParseError } from '../src/core/parsing';
import { closed, complement, contains, equals, intersection, iv, normalize, open, point, REALS, toPlain, toTex, union, type RealSet } from '../src/core/sets/intervals';
import { affine, evalAt, image, injectiveOn, naturalDomain, preimage, quad, rat, type RealFn } from '../src/domain/algebra/functions/real';
import { makeExercise } from '../src/domain/registry';
import { check, normalizeInput, validateField } from '../src/checking';
import type { AnswerSpec, Difficulty } from '../src/domain/types';
import { Rng } from '../src/domain/rng';

let fails = 0, checks = 0;
const ok = (cond: boolean, msg: string) => { checks++; if (!cond) { fails++; console.log('FALLO', msg); } };
const q = (n: number, d = 1) => Q.of(n, d);
const P = (s: string) => parseIntervals(s);

// ── 1. Parser ─────────────────────────────────────────────────────────────────
const same = (a: string, b: string) => ok(equals(P(a), P(b)), `${a} ≡ ${b}`);
same('[2,\\infty)', '\\left[2,\\infty\\right)');
same('\\lbrack 2,\\infty\\rparen', '[2, ∞)');
same('(-\\infty,1)\\cup(1,\\infty)', '\\mathbb{R}\\setminus\\{1\\}');
same('R - {1}', 'ℝ \\setminus \\{1\\}');
same('[0,1)\\cup[1,2]', '[0,2]');
same(']1,3[', '(1,3)');
same('[1,3]\\cap[2,5]', '[2,3]');
same('[1,1]', '\\{1\\}');
same('(2.5, 7)', '(\\frac{5}{2}, 7)');
same('[-1/2, 4)', '[-\\frac{1}{2}, 4)');
same('x \\in [1,2)', '[1,2)');
same('\\varnothing', '\\{\\}');
same('(-oo, 3) u (3, oo)'.replace(/oo/g, '\\infty'), 'R\\setminus\\{3\\}');
for (const bad of ['(1,1)', '[3,1]', '[2,\\infty]', '[\\sqrt{2},3]', '[1,2)(3,4)', '[1,', '(1 2)', '[-\\infty, 0]', '(\\infty, 2)'])
  ok((() => { try { P(bad); return false; } catch (e) { return e instanceof ParseError; } })(), `debe rechazar ${bad}`);

// ── 2. Conjuntos de ℝ ─────────────────────────────────────────────────────────
ok(toTex(P('(-\\infty,1)\\cup(1,\\infty)')) === '\\mathbb{R}\\setminus\\{1\\}', 'forma canónica ℝ ∖ {1}');
ok(toTex(union([closed(q(0), q(1))], [point(q(3))])) === '[0,\\ 1] \\cup \\{3\\}', 'intervalo y punto aislado');
ok(toTex([]) === '\\varnothing' && toTex(REALS) === '\\mathbb{R}', 'vacío y ℝ');
ok(equals(complement(complement(P('[0,1)\\cup\\{4\\}'))), P('[0,1)\\cup\\{4\\}')), 'doble complemento');
ok(contains(P('[0,1)'), q(0)) && !contains(P('[0,1)'), q(1)), 'pertenencia en los extremos');
// Aleatorio: forma canónica, idempotencia de normalize y redondeo en texto plano.
const rng = new Rng(7);
const randSet = (): RealSet => normalize(Array.from({ length: rng.int(0, 3) }, () => {
  const a = rng.int(-6, 6), b = a + rng.int(0, 5);
  return iv(rng.bool(0.15) ? null : q(a), rng.bool(), rng.bool(0.15) ? null : q(b), rng.bool());
}));
for (let k = 0; k < 400; k++) {
  const A = randSet(), B = randSet();
  ok(equals(P(toTex(A)), A), `LaTeX de ida y vuelta ${toTex(A)}`);
  const spec: AnswerSpec = { kind: 'interval', target: A };
  ok(check(spec, { main: normalizeInput(spec, 'main', toPlain(A)) }).status === 'correct', `texto plano de ida y vuelta ${toPlain(A)}`);
  ok(check(spec, { main: normalizeInput(spec, 'main', toTex(A)) }).status === 'correct', `normalizar el LaTeX oficial no lo cambia: ${toTex(A)}`);
  for (let x = -16; x <= 16; x++) {
    const v = q(x, 2);
    ok(contains(union(A, B), v) === (contains(A, v) || contains(B, v)), 'unión punto a punto');
    ok(contains(complement(A), v) === !contains(A, v), 'complemento punto a punto');
  }
}

// ── 3. Imagen y preimagen exactas, contra la evaluación directa ───────────────
const fns: RealFn[] = [];
for (const m of [1, -1, 2, -3]) fns.push(affine(m, rng.int(-4, 4)));
for (const a of [1, -1, 2, -2]) fns.push(quad(a, rng.int(-3, 3), rng.int(-4, 4)));
for (const n of [1, -2, 3, -4]) fns.push(rat(n, rng.int(-3, 3), rng.int(-2, 2)));
const xs = Array.from({ length: 161 }, (_, i) => q(i - 80, 4)); // −20 … 20 de 1/4 en 1/4
for (const f of fns) {
  const dom = naturalDomain(f);
  for (let k = 0; k < 25; k++) {
    // J con extremos que son imágenes de enteros (preimágenes racionales) o el valor asintótico
    const ys = [-3, -1, 0, 1, 2, 4].map(x => (f.k === 'rat' && q(x).eq(f.p) ? f.q : evalAt(f, q(x))));
    const a = rng.pick(ys), b = rng.pick(ys);
    const [lo, hi] = a.cmp(b) <= 0 ? [a, b] : [b, a];
    const J = normalize([iv(rng.bool(0.15) ? null : lo, rng.bool(), rng.bool(0.15) ? null : hi, rng.bool())]);
    let pre: RealSet;
    try { pre = preimage(f, J); } catch { continue; } // extremo irracional (cuadrática): no se usa en ejercicios
    for (const x of xs) if (contains(dom, x)) ok(contains(pre, x) === contains(J, evalAt(f, x)), `preimagen de ${toTex(J)} en x=${x}`);
    // imagen de un intervalo dentro del dominio
    const x1 = rng.int(-5, 3), x2 = x1 + rng.int(1, 5);
    const Sok = intersection(normalize([iv(q(x1), rng.bool(), rng.bool(0.2) ? null : q(x2), rng.bool())]), dom);
    if (!Sok.length) continue;
    const img = image(f, Sok);
    for (const x of xs) if (contains(Sok, x) && contains(dom, x)) ok(contains(img, evalAt(f, x)), `f(x) ∈ f(S) para x=${x}`);
    // cada extremo cerrado de la imagen se alcanza; f⁻¹(f(S)) ∩ S = S
    for (const T of img) for (const [e, c] of [[T.lo, T.loC], [T.hi, T.hiC]] as const) if (e && c) ok(normalize(preimage(f, [point(e)], Sok)).length > 0, `extremo ${e} alcanzado`);
  }
}
ok(!injectiveOn(quad(1, 0, 0), P('[-1, 2]')) && injectiveOn(quad(1, 0, 0), P('[0, 2]')) && injectiveOn(quad(1, 0, 0), P('(-\\infty, 0]')), 'inyectividad de x² según el dominio');
ok(injectiveOn(rat(1, 0, 0), naturalDomain(rat(1, 0, 0))), '1/x es inyectiva en su dominio');
ok(equals(image(rat(2, 1, 3), naturalDomain(rat(2, 1, 3))), P('\\mathbb{R}\\setminus\\{3\\}')), 'rango de 2/(x−1)+3');
ok(equals(image(quad(-2, 1, 5), REALS), P('(-\\infty, 5]')), 'rango de −2(x−1)²+5');
ok(equals(preimage(quad(1, 1, -4), P('(-\\infty,-4]')), P('\\{1\\}')), 'preimagen que es un solo punto');
ok(equals(preimage(rat(2, 1, 3), [open(q(3), null)]), P('(1, \\infty)')), 'preimagen con el valor asintótico como extremo');

// ── 4. Calificación de intervalos ─────────────────────────────────────────────
const spec: AnswerSpec = { kind: 'interval', target: P('[1, 3)') };
const grade = (s: string) => check(spec, { main: normalizeInput(spec, 'main', s) });
ok(grade('[1, 3)').status === 'correct' && grade('[1,2]U[2,3)').status === 'correct', 'equivalentes son correctos');
ok(/corchete/.test(grade('(1, 3]').message), 'extremos bien, cierres mal: lo dice');
ok(/faltan/.test(grade('[1, 2]').message) && /no pertenecen/.test(grade('[0, 3)').message), 'subconjunto y superconjunto');
ok(grade('[3, 1)').status === 'error', 'intervalo al revés: error de escritura');
ok(validateField(spec, 'main', '[1, \\infty)').ok === true && validateField(spec, 'main', '[1, \\infty]').ok === false, 'validación en vivo');

// ── 5. Variedad de los ejercicios ─────────────────────────────────────────────
const N = Number(process.env.N ?? 400);
const tally = (id: string, d: Difficulty, key: (e: ReturnType<typeof makeExercise>) => string) => {
  const m = new Map<string, number>();
  for (let s = 1; s <= N; s++) { const k = key(makeExercise(id, d, s)); m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
};
for (const d of [1, 2, 3] as Difficulty[]) {
  const m = tally('f-class', d, e => (e.answer.kind === 'choice' ? e.answer.correct : '?'));
  for (const c of ['bij', 'iny', 'sob', 'nin']) ok((m.get(c) ?? 0) > N * 0.12, `f-class d${d}: la clase ${c} aparece poco (${m.get(c) ?? 0}/${N})`);
}
for (const id of ['f-range', 'f-img']) for (const d of [1, 2, 3] as Difficulty[]) {
  const m = tally(id, d, e => e.answerTex);
  ok(m.size > N * 0.05, `${id} d${d}: respuestas poco variadas (${m.size} distintas)`);
  const empties = (m.get('\\varnothing') ?? 0) / N;
  ok(empties < 0.25, `${id} d${d}: demasiadas respuestas vacías (${Math.round(empties * 100)} %)`);
}
const r3 = tally('f-img', 3, e => (e.answer.kind === 'interval' ? String(e.answer.target.length) : '?'));
ok((r3.get('2') ?? 0) > 0, 'f-img d3: hay preimágenes de dos intervalos');

console.log(`funciones: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
