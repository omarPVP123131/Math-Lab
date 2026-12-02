// Progresión armónica: funciones racionales exactas, expresiones con n en el denominador,
// calificación de nexpr con fracciones y coherencia matemática de cada respuesta oficial, rehecha a
// partir de los datos del enunciado por un camino independiente (recíprocos, sumas término a término
// del sumando escrito y ecuaciones resueltas de nuevo).
import { Q } from '../src/core/numbers/rational';
import { Poly } from '../src/core/numbers/poly';
import { RatFn } from '../src/core/numbers/ratfn';
import { parseNExpr, ParseError, UndefinedAt } from '../src/core/parsing';
import { hGeneral, hGeneralTex, hnth, hvalid } from '../src/domain/algebra/sequences/hp';
import { sqrtQ } from '../src/domain/algebra/sequences/geo';
import { answerKindsOf, makeExercise } from '../src/domain/registry';
import { check, normalizeInput } from '../src/checking';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';
import { Rng } from '../src/domain/rng';

let fails = 0, checks = 0;
const ok = (cond: boolean, msg: string) => { checks++; if (!cond) { fails++; console.log('FALLO', msg); } };
const q = (n: number, d = 1) => Q.of(n, d);
const rejects = (f: () => unknown) => { try { f(); return false; } catch (e) { return e instanceof ParseError; } };

// ── 1. Funciones racionales ───────────────────────────────────────────────────
const f = new RatFn(Poly.const(q(6)), new Poly([q(-1), q(3)])); // 6/(3n − 1)
ok(f.eval(1).eq(q(3)) && f.eval(3).eq(q(3, 4)), '6/(3n − 1) en n = 1 y n = 3');
ok(f.equals(new RatFn(Poly.const(q(12)), new Poly([q(-2), q(6)]))) && !f.equals(new RatFn(Poly.const(q(6)), new Poly([q(1), q(3)]))), 'igualdad por productos cruzados');
ok(new RatFn(Poly.const(q(1)), new Poly([q(-2), q(1)])).evalOrNull(2) === null, 'no definida donde se anula el denominador');

// ── 2. Expresiones con n en el denominador ────────────────────────────────────
const E = (s: string) => parseNExpr(normalizeInput({ kind: 'nexpr', variable: 'n', target: f }, 'main', s));
const same = (a: string, b: string) => ok([1, 2, 3, 7, 20].every(k => E(a).at(k).eq(E(b).at(k))), `${a} ≡ ${b}`);
same('\\frac{6}{3n-1}', '6/(3n-1)');
same('a_n = \\frac{12}{6n-2}', '\\frac{1}{\\frac{n}{2}-\\frac{1}{6}}');
same('\\frac{1}{n(n+1)}', '\\frac{1}{n}-\\frac{1}{n+1}');
same('S_n=\\frac{n}{4n+16}', '\\frac{1}{4}\\cdot\\frac{n}{n+4}');
ok(rejects(() => E('\\frac{1}{x}')) && rejects(() => E('\\frac{6}{3n-')), 'otra variable o expresión incompleta');
let undef = false; try { E('\\frac{1}{n-2}').at(2); } catch (e) { undef = e instanceof UndefinedAt; }
ok(undef, 'división entre cero en un valor concreto de n');

// ── 3. Progresiones armónicas: término general contra recíprocos ──────────────
const rng = new Rng(2028);
for (let t = 0; t < 300; t++) {
  const h = { c: q(rng.nz(-12, 12), rng.pick([1, 2, 3])), p: q(rng.nz(-9, 9), rng.pick([1, 2])), q: q(rng.nz(-6, 6), rng.pick([1, 1, 2])) };
  if (!hvalid(h)) continue;
  const G = hGeneral(h), Gt = parseNExpr(hGeneralTex(h));
  let good = true, rec = Q.ONE.div(hnth(h, 1));
  const d = Q.ONE.div(hnth(h, 2)).sub(rec);
  for (let k = 1; k <= 30; k++) {
    const a = hnth(h, k);
    if (!G.eval(k).eq(a) || !Gt.at(k).eq(a) || !Q.ONE.div(a).eq(rec)) good = false;
    rec = rec.add(d);
  }
  ok(good, `término general y recíprocos en progresión aritmética (c = ${h.c}, p = ${h.p}, q = ${h.q})`);
}

// ── 4. Calificación ───────────────────────────────────────────────────────────
const grade = (spec: AnswerSpec, s: string) => check(spec, { main: normalizeInput(spec, 'main', s) });
const term: AnswerSpec = { kind: 'nexpr', variable: 'n', seq: 'a', target: f, traps: [{ value: new RatFn(new Poly([q(-1), q(3)]), Poly.const(q(6))), message: 'Sin invertir.' }] };
ok(grade(term, '\\frac{6}{3n-1}').status === 'correct' && grade(term, 'a_n = 12/(6n-2)').status === 'correct', 'nexpr con fracción: formas equivalentes');
ok(/Sin invertir/.test(grade(term, '\\frac{3n-1}{6}').message), 'nexpr con fracción: trampa');
ok(/n = 1.*da \$2\$.*a_\{1\} = 3/.test(grade(term, '\\frac{6}{2n+1}').message), 'nexpr con fracción: contraejemplo');
ok(/no está definida.*n = 3/.test(grade(term, '\\frac{6}{n-3}').message), 'nexpr con fracción: no definida en algún n');

// ── 5. Respuestas oficiales rehechas desde el enunciado ───────────────────────
const N = Number(process.env.N ?? 300);
const nums = (s: string) => [...s.matchAll(/(-?)\\frac\{(\d+)\}\{(\d+)\}|(-?\d+)/g)].map(m => (m[4] !== undefined ? q(Number(m[4])) : Q.of(BigInt(m[2]) * (m[1] ? -1n : 1n), BigInt(m[3]))));
const firstList = (s: string) => { const m = /\$([^$]*\\dots)\$/.exec(s); return m ? nums(m[1].replace(/\\dots/, '')) : []; };
const isAP = (xs: Q[]) => xs.every((x, i) => i < 2 || x.sub(xs[i - 1]).eq(xs[1].sub(xs[0])));
const isHP = (xs: Q[]) => xs.every(x => !x.isZero()) && isAP(xs.map(x => Q.ONE.div(x)));
/** término k de la progresión armónica de primeros términos x1, x2 (por los recíprocos) */
const hpAt = (x1: Q, x2: Q, k: number) => { const r1 = Q.ONE.div(x1), d = Q.ONE.div(x2).sub(r1); return Q.ONE.div(r1.add(d.mul(q(k - 1)))); };
/** sumando de un sumatorio «\sum_{k=1}^{n} …» como función de k */
const summand = (display: string) => { const m = /^(?:S_n = )?\\sum_\{k=1\}\^\{([^}]*)\} (.*)$/.exec(display)!; return { top: m[1], f: parseNExpr(m[2], 'k') }; };
const partial = (g: { at(k: number): Q }, n: number) => { let s = Q.ZERO; for (let k = 1; k <= n; k++) s = s.add(g.at(k)); return s; };

for (let s = 1; s <= N; s++) for (const d of [1, 2, 3] as Difficulty[]) for (const id of ['ph-term', 'ph-means', 'ph-sum']) {
  const ex = makeExercise(id, d, s), a = ex.answer, w = `${id}/${d}/${s}`, P = ex.prompt;
  const shown = a.kind === 'sequence' ? a.values.map(v => v.tex()).join(', ') : ex.answerTex;
  ok(grade(a, shown).status === 'correct', `${w}: la respuesta oficial «${shown}» no se califica como correcta`);
  if (a.kind === 'number' && a.traps) for (const t of a.traps) ok(!t.value.eq(a.value) && grade(a, t.value.tex()).message.includes(t.message.slice(0, 20)), `${w}: trampa ${t.value}`);
  const list = firstList(P);
  if (list.length) ok(isHP(list), `${w}: los términos dados forman una progresión armónica`);
  if (/Halla el término \$a_\{(\d+)\}\$ de la progresión armónica/.test(P) && a.kind === 'number')
    ok(a.value.eq(hpAt(list[0], list[1], Number(/a_\{(\d+)\}/.exec(P)![1]))), `${w}: a_n`);
  if (/qué lugar ocupa el término/.test(P) && a.kind === 'number')
    ok(hpAt(list[0], list[1], Number(a.value.n)).eq(nums(/término \$([^$]*)\$/.exec(P)![1])[0]), `${w}: posición`);
  if (a.kind === 'nexpr' && a.seq === 'a') ok(Array.from({ length: 12 }, (_, i) => i + 1).every(k => a.target.eval(k).eq(hpAt(list[0], list[1], k))), `${w}: a_n reproduce la progresión`);
  if (/progresión armónica, \$a_\{(\d+)\} = /.test(P) && a.kind === 'number') {
    const [p, qq, k] = [...P.matchAll(/a_\{(\d+)\}/g)].map(m => Number(m[1]));
    const [ap, aq] = [...P.matchAll(/a_\{\d+\} = ([^$]*)\$/g)].map(m => nums(m[1])[0]);
    const dd = Q.ONE.div(aq).sub(Q.ONE.div(ap)).div(q(qq - p));
    ok(a.value.eq(Q.ONE.div(Q.ONE.div(ap).add(dd.mul(q(k - p))))), `${w}: término a partir de otros dos`);
  }
  if (/el término de lugar/.test(P) && a.kind === 'number') {
    const m = /a_\{(\d+)\} = (\d+)\$ y \$a_\{(\d+)\} = (\d+)\$\. Halla \$a_\{(\d+)\}/.exec(P)!;
    const [p, ap, qq, aq, k] = m.slice(1).map(Number);
    const dd = q(1, aq).sub(q(1, ap)).div(q(qq - p));
    ok(ap === qq && aq === p && k === p + qq && a.value.eq(Q.ONE.div(q(1, ap).add(dd.mul(q(k - p))))), `${w}: propiedad clásica`);
  }
  if (/primer término menor que/.test(P) && a.kind === 'number') {
    const M = nums(/menor que \$([^$]*)\$/.exec(P)![1])[0], n = Number(a.value.n);
    ok(hpAt(list[0], list[1], n).cmp(M) < 0 && hpAt(list[0], list[1], n - 1).cmp(M) >= 0, `${w}: primer término por debajo de la cota`);
  }
  if (/valores de \$x\$/.test(P) && a.kind === 'sequence') {
    const ex3 = [...P.split('para los que')[1].matchAll(/\$([^$]*)\$/g)].map(m => m[1]).slice(0, 3);
    const lin = (t: string) => { const m = /^(-?\d*)x(?: ([+-]) (\d+))?$/.exec(t)!; const k = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]); return new Poly([q(m[3] ? Number(m[3]) * (m[2] === '-' ? -1 : 1) : 0), q(k)]); };
    const [E1, E2, E3] = ex3.map(lin);
    const eq = E1.mul(E3).scale(q(2)).sub(E2.mul(E1.add(E3))); // 2/E2 = 1/E1 + 1/E3
    const [C, B, A] = [eq.coef(0), eq.coef(1), eq.coef(2)];
    const sd = sqrtQ(B.mul(B).sub(q(4).mul(A).mul(C)));
    const roots = sd ? [B.neg().sub(sd).div(A.mul(q(2))), B.neg().add(sd).div(A.mul(q(2)))] : [];
    const valid = roots.filter(x => [E1, E2, E3].every(e => !e.eval(x).isZero())).sort((u, v) => u.cmp(v));
    ok(valid.length === a.values.length && valid.every((x, i) => x.eq(a.values[i])) && a.values.every(x => isHP([E1, E2, E3].map(e => e.eval(x)))), `${w}: valores de x`);
  }
  if (/media armónica de \$/.test(P) && a.kind === 'number') {
    const [x, y] = nums(P.split('media armónica de')[1]);
    ok(isHP([x, a.value, y]), `${w}: media armónica`);
  }
  if (/medios armónicos entre/.test(P) && a.kind === 'sequence') {
    const [lo, hi] = nums(/entre \$([^$]*)\$ y \$([^$]*)\$/.exec(P)!.slice(1).join(' '));
    ok(isHP([lo, ...a.values, hi]), `${w}: medios armónicos`);
  }
  if (/media aritmética de dos números positivos es \$([^$]*)\$ y su media armónica/.test(P) && a.kind === 'sequence') {
    const [A, H] = nums(P), [x, y] = a.values;
    ok(x.sign() > 0 && x.cmp(y) < 0 && x.add(y).div(q(2)).eq(A) && isHP([x, H, y]), `${w}: números a partir de A y H`);
  }
  if (/su media geométrica es/.test(P) && a.kind === 'number') {
    const [A, G] = nums(P);
    // números: raíces de t² − 2A t + G² = 0
    const sd = sqrtQ(A.mul(A).sub(G.mul(G)))!;
    const x = A.sub(sd), y = A.add(sd);
    ok(x.sign() > 0 && isHP([x, a.value, y]), `${w}: media armónica a partir de A y G`);
  }
  if (/km\/h/.test(P) && a.kind === 'number') {
    const vs = nums(P.split('?')[0]);
    const time = vs.reduce((t, v) => t.add(Q.ONE.div(v)), Q.ZERO); // tramos de longitud 1
    ok(a.value.eq(q(vs.length).div(time)), `${w}: velocidad media`);
  }
  if (/progresión armónica\. Halla \$e\$/.test(P) && a.kind === 'number') {
    const [A, B] = nums(P), C = B.mul(q(2)).sub(A), D = C.mul(C).div(B), e = a.value;
    ok(isAP([A, B, C]) && D.div(C).eq(C.div(B)) && isHP([C, D, e]) && C.mul(C).eq(A.mul(e)), `${w}: cadena aritmética, geométrica y armónica`);
  }
  if (/a_1a_2 \+ a_2a_3/.test(P) && a.kind === 'number') {
    const n = Number(/a_\{(\d+)\}\$\.$/.exec(P)![1]);
    let S = Q.ZERO; for (let k = 1; k < n; k++) S = S.add(hpAt(list[0], list[1], k).mul(hpAt(list[0], list[1], k + 1)));
    ok(a.value.eq(S), `${w}: suma de productos consecutivos`);
  }
  if (ex.display?.includes('\\sum_{k=1}^') && /suma exacta/.test(P) && a.kind === 'number') {
    const { top, f: g } = summand(ex.display);
    ok(a.value.eq(partial(g, Number(top))), `${w}: suma con Σ hecha término a término`);
  }
  if (ex.display && /\\cdots/.test(ex.display) && !ex.display.includes('\\sum') && a.kind === 'number') {
    const fr = [...ex.display.matchAll(/\\frac\{(\d+)\}\{(\d+)\\cdot (\d+)\}/g)].map(m => [Number(m[1]), Number(m[2]), Number(m[3])]);
    const [m, b1, b2] = fr[0], dq = b2 - b1, lastB = fr[fr.length - 1][1];
    let S = Q.ZERO; for (let bk = b1; bk <= lastB; bk += dq) S = S.add(q(m, bk * (bk + dq)));
    ok(fr.every(([mm, x, y]) => mm === m && y - x === dq) && a.value.eq(S), `${w}: suma escrita hecha término a término`);
  }
  if (a.kind === 'nexpr' && a.seq === 'S' && ex.display) {
    const { f: g } = summand(ex.display);
    ok([1, 2, 3, 5, 8, 13].every(n => a.target.eval(n).eq(partial(g, n))), `${w}: S_n reproduce las sumas parciales`);
  }
  if (ex.display?.includes('^{\\infty}') && a.kind === 'number') {
    const { f: g } = summand(ex.display);
    // p, q y m del sumando m/(b_k b_{k+1}) con b_k = p + (k − 1)q, buscados por comparación de valores
    let found: { p: number; q: number; m: number } | null = null;
    for (let m = 1; m <= 5 && !found; m++) for (let p = 1; p <= 7 && !found; p++) for (let qq = 1; qq <= 5 && !found; qq++)
      if ([1, 2, 3, 4].every(k => g.at(k).eq(q(m, (p + (k - 1) * qq) * (p + k * qq))))) found = { p, q: qq, m };
    ok(!!found, `${w}: sumando reconocible`);
    if (found) {
      const S = q(found.m, found.p * found.q), K = 3000;
      ok(S.sub(partial(g, K)).sign() > 0 && S.sub(partial(g, K)).toNumber() < 10 / K, `${w}: la serie converge a ${S}`);
      if (/menor \$n\$/.test(P)) {
        const Nb = Number(/< \\frac\{1\}\{(\d+)\}/.exec(P)![1]), n = Number(a.value.n);
        ok(S.sub(partial(g, n)).cmp(q(1, Nb)) < 0 && S.sub(partial(g, n - 1)).cmp(q(1, Nb)) >= 0, `${w}: menor n con S − S_n < 1/${Nb}`);
      } else ok(a.value.eq(S), `${w}: suma de la serie`);
    }
  }
}

// ── 6. Variedad ───────────────────────────────────────────────────────────────
const variant = (e: Exercise) => `${e.answer.kind}:${e.prompt.replace(/\$[^$]*\$/g, '#').replace(/\d+/g, '#').slice(0, 30)}`;
for (const id of ['ph-term', 'ph-means', 'ph-sum']) for (const d of [1, 2, 3] as Difficulty[]) {
  const m = new Map<string, number>(), answers = new Set<string>(), prompts = new Set<string>();
  for (let s = 1; s <= N; s++) {
    const e = makeExercise(id, d, s), k = variant(e);
    m.set(k, (m.get(k) ?? 0) + 1); answers.add(e.answerTex); prompts.add(e.prompt + (e.display ?? ''));
  }
  ok(prompts.size > Math.min(N * 0.6, 180), `${id} d${d}: enunciados repetidos (${prompts.size} distintos de ${N})`);
  ok(answers.size > Math.min(N * 0.15, 45), `${id} d${d}: respuestas poco variadas (${answers.size}/${N})`);
  for (const [k, c] of m) ok(c > N * 0.08, `${id} d${d}: la variante «${k}» aparece poco (${c}/${N})`);
}
ok(answerKindsOf('ph-term').join() === 'number,nexpr,sequence', `tipos de respuesta de ph-term: ${answerKindsOf('ph-term')}`);
ok(answerKindsOf('ph-sum').join() === 'number,nexpr', `tipos de respuesta de ph-sum: ${answerKindsOf('ph-sum')}`);

console.log(`progresión armónica: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
