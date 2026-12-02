// Progresión geométrica: sumas de exponenciales exactas, parser de expresiones con potencias de n,
// fórmulas contra productos y sumas término a término, calificación del tipo de respuesta nexpr y
// coherencia matemática de cada respuesta oficial (se rehace el problema a partir de sus datos).
import { Q } from '../src/core/numbers/rational';
import { ExpSum } from '../src/core/numbers/expsum';
import { parseNExpr, ParseError } from '../src/core/parsing';
import { gnth, gsum } from '../src/domain/algebra/sequences/geo';
import { answerKindsOf, makeExercise } from '../src/domain/registry';
import { check, normalizeInput, validateField } from '../src/checking';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';
import { Rng } from '../src/domain/rng';

let fails = 0, checks = 0;
const ok = (cond: boolean, msg: string) => { checks++; if (!cond) { fails++; console.log('FALLO', msg); } };
const q = (n: number, d = 1) => Q.of(n, d);
const rejects = (f: () => unknown) => { try { f(); return false; } catch (e) { return e instanceof ParseError; } };

// ── 1. Sumas de exponenciales ─────────────────────────────────────────────────
ok(ExpSum.geometric(q(3), q(2)).equals(new ExpSum([{ c: q(3, 2), r: q(2) }])), '3·2ⁿ⁻¹ = (3/2)·2ⁿ');
ok(new ExpSum([{ c: q(1), r: q(2) }, { c: q(-1), r: q(2) }]).terms.length === 0, 'términos opuestos se anulan');
ok(ExpSum.geometricSum(q(1), q(2)).eval(10).eq(q(1023)), 'S₁₀ de 1, 2, 4, … = 1023');
ok(ExpSum.geometricSum(q(5), q(-1, 2)).eval(3).eq(q(5).add(q(-5, 2)).add(q(5, 4))), 'S₃ con razón negativa fraccionaria');

// ── 2. Expresiones con potencias de n ─────────────────────────────────────────
const E = (s: string) => parseNExpr(normalizeInput({ kind: 'nexpr', variable: 'n', target: ExpSum.geometric(q(1), q(2)) }, 'main', s));
const same = (a: string, b: string) => ok([1, 2, 3, 7, 20].every(k => E(a).at(k).eq(E(b).at(k))), `${a} ≡ ${b}`);
same('3\\cdot 2^{n-1}', '\\frac{3}{2}\\cdot 2^n');
same('a_n = 3*2^(n-1)', '1.5*2^n');
same('5\\left(\\frac{1}{2}\\right)^{n}', '5/2^n');
same('(2^n - 1)/3*3', '2^n-1');
same('S_n = \\frac{5(1-3^n)}{1-3}', '\\frac{5}{2}(3^n-1)');
same('(-2)^{n-1}', '-(-2)^n/2');
same('4^n', '2^{2n}');
same('2^{n}\\cdot 3^{n}', '6^n');
ok(E('2^{-n}').at(3).eq(q(1, 8)) && E('(1/2)^n').at(3).eq(q(1, 8)), 'exponente negativo y base fraccionaria');
ok(E('n\\cdot 2^n').at(3).eq(q(24)) && E('n^2+1').at(4).eq(q(17)), 'también polinomios y productos');
for (const bad of ['x + 1', '2^{n/2}', '\\sqrt{n}', '2i', '\\pi n', '1 \\pm n', '2^{n^{9}}', '2^'])
  ok(rejects(() => E(bad)), `debe rechazar ${bad}`);

// ── 3. Fórmulas contra productos y sumas término a término ────────────────────
const rng = new Rng(2027);
for (let t = 0; t < 300; t++) {
  const a1 = q(rng.nz(-40, 40), rng.pick([1, 2, 3])), r = q(rng.nz(-5, 5), rng.pick([1, 2, 3, 4]));
  if (r.isOne()) continue;
  let acc = Q.ZERO, cur = a1, good = true;
  const T = ExpSum.geometric(a1, r), S = ExpSum.geometricSum(a1, r);
  for (let k = 1; k <= 25; k++) {
    acc = acc.add(cur);
    if (!gnth(a1, r, k).eq(cur) || !T.eval(k).eq(cur) || !gsum(a1, r, k).eq(acc) || !S.eval(k).eq(acc)) good = false;
    cur = cur.mul(r);
  }
  ok(good, `fórmulas de a_n y S_n con a1 = ${a1}, r = ${r}`);
}

// ── 4. Calificación de nexpr ──────────────────────────────────────────────────
const grade = (spec: AnswerSpec, s: string) => check(spec, { main: normalizeInput(spec, 'main', s) });
const term: AnswerSpec = { kind: 'nexpr', variable: 'n', seq: 'a', target: ExpSum.geometric(q(3), q(2)), traps: [{ value: ExpSum.geometric(q(6), q(2)), message: 'Exponente n.' }] };
ok(grade(term, '3\\cdot 2^{n-1}').status === 'correct' && grade(term, 'a_n = 1.5*2^n').status === 'correct' && grade(term, '\\frac{3\\cdot 2^n}{2}').status === 'correct', 'nexpr: formas equivalentes');
ok(/Exponente n/.test(grade(term, '3\\cdot 2^{n}').message), 'nexpr: trampa');
ok(/n = 3.*9.*a_\{3\} = 12/.test(grade(term, '3n').message), 'nexpr: contraejemplo con el primer n en que difiere');
ok(/no está definida.*n = 2/.test(grade(term, '\\frac{1}{n-2}').message), 'nexpr: expresión no definida en algún n');
ok(grade(term, 'x+1').status === 'error' && validateField(term, 'main', '3\\cdot 2^{').ok === false && validateField(term, 'main', '3\\cdot 2^{n-1}').ok === true, 'nexpr: errores de escritura');

// ── 5. Respuestas oficiales: se rehace cada problema a partir de sus datos ───
const N = Number(process.env.N ?? 300);
const nums = (s: string) => [...s.matchAll(/(-?)\\frac\{(\d+)\}\{(\d+)\}|(-?\d+(?:\.\d+)?)/g)].map(m => (m[4] !== undefined ? Q.of(Math.round(Number(m[4]) * 1e6), 1e6) : Q.of(BigInt(m[2]) * (m[1] ? -1n : 1n), BigInt(m[3]))));
const firstList = (s: string) => { const m = /\$([^$]*\\dots)\$/.exec(s); return m ? nums(m[1].replace(/\\dots/, '')) : []; };
const isGP = (xs: Q[]) => xs.every(x => !x.isZero()) && xs.every((x, i) => i < 2 || x.div(xs[i - 1]).eq(xs[1].div(xs[0])));
const at = (e: Exercise, k: number) => { const a = e.answer; return a.kind === 'nexpr' ? a.target.eval(k) : null; };

for (let s = 1; s <= N; s++) for (const d of [1, 2, 3] as Difficulty[]) for (const id of ['pg-term', 'pg-sum', 'pg-means', 'pg-infinite']) {
  const ex = makeExercise(id, d, s), a = ex.answer, w = `${id}/${d}/${s}`, P = ex.prompt;
  // La respuesta oficial se califica como correcta escrita tal como se muestra.
  if (a.kind !== 'choice') {
    const shown = a.kind === 'sequence' ? a.values.map(v => v.tex()).join(', ') : ex.answerTex.replace(/\\ \\text\{m\}$/, '');
    ok(grade(a, shown).status === 'correct', `${w}: la respuesta oficial «${shown}» no se califica como correcta`);
  }
  if (a.kind === 'number' && a.traps) for (const t of a.traps) ok(!t.value.eq(a.value) && grade(a, t.value.tex()).message.includes(t.message.slice(0, 20)), `${w}: trampa ${t.value}`);
  if (a.kind === 'nexpr' && a.traps) for (const t of a.traps) ok(!t.value.equals(a.target), `${w}: trampa igual a la respuesta`);
  const list = firstList(P);
  if (a.kind === 'nexpr' && a.seq === 'a') ok(list.length >= 3 && isGP(list) && list.every((x, i) => at(ex, i + 1)!.eq(x)), `${w}: a_n reproduce los términos dados`);
  if (a.kind === 'nexpr' && a.seq === 'S') {
    let acc = Q.ZERO;
    ok(list.length >= 3 && list.every((x, i) => { acc = acc.add(x); return at(ex, i + 1)!.eq(acc); }), `${w}: S_n reproduce las sumas parciales`);
  }
  if (/Halla el término \$a_\{(\d+)\}\$ de la progresión/.test(P)) {
    const n = Number(/a_\{(\d+)\}/.exec(P)![1]), r = list[1].div(list[0]);
    ok(isGP(list) && a.kind === 'number' && a.value.eq(gnth(list[0], r, n)), `${w}: a_n`);
  }
  if (/qué lugar ocupa el término/.test(P) && a.kind === 'number') {
    const target = nums(/término \$([^$]*)\$/.exec(P)![1])[0], r = list[1].div(list[0]);
    ok(gnth(list[0], r, Number(a.value.n)).eq(target), `${w}: posición`);
  }
  if (/primer término que supera \$(\d+)\$/.test(P) && a.kind === 'number') {
    const M = q(Number(/supera \$(\d+)\$/.exec(P)![1])), r = list[1].div(list[0]), n = Number(a.value.n);
    ok(gnth(list[0], r, n).cmp(M) > 0 && gnth(list[0], r, n - 1).cmp(M) <= 0, `${w}: primer término por encima de la cota`);
  }
  if (/para que la suma supere \$(\d+)\$/.test(P) && a.kind === 'number') {
    const M = q(Number(/supere \$(\d+)\$/.exec(P)![1])), r = list[1].div(list[0]), n = Number(a.value.n);
    ok(gsum(list[0], r, n).cmp(M) > 0 && gsum(list[0], r, n - 1).cmp(M) <= 0, `${w}: menor número de términos por encima de la cota`);
  }
  if (/Calcula la suma de los (\d+) primeros/.test(P) && a.kind === 'number') {
    const n = Number(/los (\d+) primeros/.exec(P)![1]);
    ok(a.value.eq(gsum(list[0], list[1].div(list[0]), n)), `${w}: S_n`);
  }
  if (/para obtener \$([^$]*)\$/.test(P) && a.kind === 'number') {
    const S = nums(/obtener \$([^$]*)\$/.exec(P)![1])[0];
    ok(gsum(list[0], list[1].div(list[0]), Number(a.value.n)).eq(S), `${w}: número de términos`);
  }
  if (ex.display && /\\cdots/.test(ex.display) && a.kind === 'number') {
    const xs = nums(ex.display.replace(/- /g, '-').replace(/\+ /g, '')), r = xs[1].div(xs[0]), last = xs[xs.length - 1];
    let n = 1; while (!gnth(xs[0], r, n).eq(last) && n < 60) n++;
    ok(n < 60 && a.value.eq(gsum(xs[0], r, n)), `${w}: suma escrita`);
  }
  if (/todos los términos \(infinitos\)/.test(P) && a.kind === 'number') {
    const r = list[1].div(list[0]);
    ok(r.abs().cmp(Q.ONE) < 0 && a.value.eq(list[0].div(Q.ONE.sub(r))), `${w}: suma infinita`);
  }
  if (ex.display?.startsWith('\\sum') && a.kind === 'number') {
    // suma parcial con muchos términos ≈ suma infinita
    const m = /k=(\d+)\}\^\{\\infty\} (-?)(?:(\d+)\\cdot )?\\left\((-?)\\frac\{(\d+)\}\{(\d+)\}\\right\)\^\{k\}/.exec(ex.display);
    ok(!!m, `${w}: serie reconocible`);
    if (m) {
      const k0 = Number(m[1]), c = q(Number(m[3] ?? 1) * (m[2] ? -1 : 1)), r = q(Number(m[5]) * (m[4] ? -1 : 1), Number(m[6]));
      let acc = 0; for (let k = k0; k < k0 + 200; k++) acc += c.toNumber() * r.toNumber() ** k;
      ok(Math.abs(acc - a.value.toNumber()) < 1e-9 * Math.max(1, Math.abs(acc)), `${w}: suma de la serie ${acc} ≠ ${a.value}`);
    }
  }
  if (/decimal periódico/.test(P) && a.kind === 'number') {
    const m = /\$(\d+)\.(\d*)\\overline\{(\d+)\}\$/.exec(P)!;
    const digits = m[1] + '.' + m[2] + m[3].repeat(12);
    ok(Math.abs(Number(digits) - a.value.toNumber()) < 1e-9 && a.value.d > 1n, `${w}: decimal periódico ${digits} ≠ ${a.value}`);
  }
  if (/pelota/.test(P) && a.kind === 'number') {
    const [H, r] = nums(P);
    let dist = H.toNumber(), h = H.toNumber();
    for (let i = 0; i < 2000; i++) { h *= r.toNumber(); dist += 2 * h; }
    ok(Math.abs(dist - a.value.toNumber()) < 1e-6, `${w}: pelota`);
  }
  if (/Al principio de cada año/.test(P) && a.kind === 'number') {
    const [C, pct] = nums(P.replace(/\\,\\%/g, ''));
    const y = Number(/final del año (\d+)/.exec(P)![1]);
    let bal = Q.ZERO; for (let i = 0; i < y; i++) bal = bal.add(C).mul(Q.ONE.add(q(Number(pct.n), 100)));
    ok(bal.eq(a.value) && a.value.isInt(), `${w}: ahorro periódico`);
  } else if (/interés compuesto|pierde cada año/.test(P) && a.kind === 'number') {
    const [C, pct, , years] = nums(P.replace(/\\,\\%/g, ''));
    const y = Number(/al cabo de (\d+) años/.exec(P)![1]);
    let v = C; for (let i = 0; i < y; i++) v = v.mul(Q.ONE.add(q(Number(pct.n) * (/pierde/.test(P) ? -1 : 1), 100)));
    ok(v.eq(a.value) && a.value.isInt(), `${w}: interés o depreciación ${years}`);
  }
  if (a.kind === 'sequence') {
    const v = a.values;
    if (/medios? geométricos?/.test(P)) {
      const [lo, hi] = nums(/entre \$([^$]*)\$ y \$([^$]*)\$/.exec(P)!.slice(1).join(' '));
      ok(isGP([lo, ...v, hi]) && (!/razón positiva/.test(P) || v[0].div(lo).sign() > 0) && (!/razón negativa/.test(P) || v[0].div(lo).sign() < 0), `${w}: medios geométricos`);
    }
    if (/cuatro primeros términos/.test(P)) {
      ok(v.length === 4 && isGP(v), `${w}: cuatro términos en progresión`);
      const g = nums(P);
      if (/a_1 \+ a_2/.test(P)) ok(v[0].add(v[1]).eq(g[2]) && v[2].add(v[3]).eq(g[5]), `${w}: sumas de pares`);
      else { const r = v[1].div(v[0]); ok(gsum(v[0], r, 3).eq(g[1]) && gsum(v[0], r, 6).eq(g[3]), `${w}: S_3 y S_6`); }
    }
    if (/producto es/.test(P)) {
      const [Pr, S] = nums(P.split('producto es')[1]);
      ok(isGP(v) || isGP([v[2], v[1], v[0]]) || isGP([v[0], v[2], v[1]]) || isGP([v[1], v[0], v[2]]) || isGP([v[1], v[2], v[0]]) || isGP([v[2], v[0], v[1]]), `${w}: tres números en progresión`);
      ok(v[0].mul(v[1]).mul(v[2]).eq(Pr) && v[0].add(v[1]).add(v[2]).eq(S) && v.every((x, i) => !i || x.cmp(v[i - 1]) >= 0), `${w}: producto, suma y orden`);
    }
    if (/progresión aritmética (creciente|decreciente)/.test(P)) {
      const sum = nums(/suman \$(\d+)\$/.exec(P)![1])[0];
      const add = [/\$(\d+)\$ al primero/, /\$(\d+)\$ al segundo/, /\$(\d+)\$ al tercero/].map(re => q(Number(re.exec(P)?.[1] ?? 0)));
      const dd = v[1].sub(v[0]);
      ok(v[2].sub(v[1]).eq(dd) && v[0].add(v[1]).add(v[2]).eq(sum) && dd.sign() === (/decreciente/.test(P) ? -1 : 1) && isGP(v.map((x, i) => x.add(add[i]))), `${w}: problema mixto`);
    }
    if (/suma de sus cuadrados/.test(P)) {
      const [S, T] = nums(P), r = v[1].div(v[0]);
      ok(isGP(v) && r.abs().cmp(Q.ONE) < 0 && v[0].div(Q.ONE.sub(r)).eq(S) && v[0].mul(v[0]).div(Q.ONE.sub(r.mul(r))).eq(T), `${w}: suma y suma de cuadrados`);
    }
    if (/razones posibles/.test(P)) {
      const [S, a2] = nums(P);
      ok(v.length === 2 && v.every(r => r.abs().cmp(Q.ONE) < 0 && S.mul(Q.ONE.sub(r)).mul(r).eq(a2)), `${w}: razones a partir de S∞ y a₂`);
    }
    if (/valores de \$x\$/.test(P)) {
      const ex3 = [...P.matchAll(/\$([^$]*x[^$]*)\$/g)].map(m => m[1]).filter(t => t !== 'x').slice(0, 3);
      const lin = (t: string, x: Q) => { const m = /^(-?\d*)x(?: ([+-]) (\d+))?$/.exec(t)!; const k = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]); return q(k).mul(x).add(q(m[3] ? Number(m[3]) * (m[2] === '-' ? -1 : 1) : 0)); };
      ok(v.length === 2 && v.every(x => isGP(ex3.map(t => lin(t, x)))), `${w}: valores de x`);
    }
  }
}

// ── 6. Variedad ───────────────────────────────────────────────────────────────
const variant = (e: Exercise) => `${e.answer.kind}:${e.prompt.replace(/\$[^$]*\$/g, '#').replace(/\d+/g, '#').slice(0, 30)}`;
for (const id of ['pg-term', 'pg-sum', 'pg-means', 'pg-infinite']) for (const d of [1, 2, 3] as Difficulty[]) {
  const m = new Map<string, number>(), answers = new Set<string>(), prompts = new Set<string>();
  for (let s = 1; s <= N; s++) {
    const e = makeExercise(id, d, s), k = variant(e);
    m.set(k, (m.get(k) ?? 0) + 1); answers.add(e.answerTex); prompts.add(e.prompt + (e.display ?? ''));
  }
  ok(prompts.size > Math.min(N * 0.6, 180), `${id} d${d}: enunciados repetidos (${prompts.size} distintos de ${N})`);
  ok(answers.size > Math.min(N * 0.15, 45), `${id} d${d}: respuestas poco variadas (${answers.size}/${N})`);
  for (const [k, c] of m) ok(c > N * 0.08, `${id} d${d}: la variante «${k}» aparece poco (${c}/${N})`);
}
ok(answerKindsOf('pg-term').join() === 'number,nexpr,sequence', `tipos de respuesta de pg-term: ${answerKindsOf('pg-term')}`);
ok(answerKindsOf('pg-sum').join() === 'number,nexpr,sequence', `tipos de respuesta de pg-sum: ${answerKindsOf('pg-sum')}`);

console.log(`progresión geométrica: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
