// Progresiones: polinomios exactos, parser de expresiones en n y de listas, fórmulas de la
// progresión aritmética (contra sumas hechas término a término), calificación de los tipos de
// respuesta number, poly y sequence, coherencia de las respuestas oficiales y variedad.
import { Q } from '../src/core/numbers/rational';
import { Poly } from '../src/core/numbers/poly';
import { parseNumberList, parsePoly, ParseError } from '../src/core/parsing';
import { generalTerm, nth, sumN, sumPoly, distinctTraps } from '../src/domain/algebra/sequences/shared';
import { answerKindsOf, makeExercise } from '../src/domain/registry';
import { check, normalizeInput, validateField } from '../src/checking';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';
import { Rng } from '../src/domain/rng';

let fails = 0, checks = 0;
const ok = (cond: boolean, msg: string) => { checks++; if (!cond) { fails++; console.log('FALLO', msg); } };
const q = (n: number, d = 1) => Q.of(n, d);
const n = Poly.X;
const rejects = (f: () => unknown) => { try { f(); return false; } catch (e) { return e instanceof ParseError; } };

// ── 1. Polinomios ─────────────────────────────────────────────────────────────
ok(n.add(Poly.const(q(1))).pow(2).equals(new Poly([q(1), q(2), q(1)])), '(n + 1)² = n² + 2n + 1');
ok(n.sub(n).equals(Poly.ZERO) && Poly.ZERO.degree < 0, 'n − n = 0 y grado del polinomio nulo');
ok(new Poly([q(-27, 2), q(9, 2)]).tex() === '\\frac{9}{2}n - \\frac{27}{2}', 'LaTeX con fracciones y signo');
ok(new Poly([q(0), q(-1), q(1)]).tex() === 'n^{2} - n' && new Poly([q(3)]).tex() === '3' && Poly.ZERO.tex() === '0', 'LaTeX: coeficientes ±1, constante y cero');
ok(new Poly([q(1), q(2)]).eval(q(3, 2)).eq(q(4)), 'evaluación exacta');
ok(new Poly([q(1), q(0), q(0)]).degree === 0, 'los ceros finales no cuentan para el grado');

// ── 2. Parser de expresiones en n y de listas ─────────────────────────────────
const P = (s: string) => parsePoly(normalizeInput({ kind: 'poly', variable: 'n', target: n }, 'main', s));
const same = (a: string, b: string) => ok(P(a).equals(P(b)), `${a} ≡ ${b}`);
same('4n-1', '4\\cdot n - 1');
same('a_n = 4n - 1', '4n-1');
same('a_{n}=3(n-1)+7', '3n+4');
same('S_n = \\frac{n(n+1)}{2}', '\\frac{1}{2}n^2 + \\frac{1}{2}n');
same('n(n+1)/2', '0.5n^2+0.5n');
same('(9n-27)/2', '4.5n - 13.5');
same('-(n-2)', '2 - n');
same('7/2n²-23/2n', '\\frac{7}{2}n^{2}-\\frac{23}{2}n');
same('2(n+1)(n-1)', '2n^2 - 2');
same('n^(2)', 'n\\cdot n');
for (const bad of ['x + 1', '1/n', '\\sqrt{n}', 'n^{-1}', 'n^{1/2}', '4n-', '2i', 'n^{13}', '\\pi n', '1 \\pm n'])
  ok(rejects(() => P(bad)), `debe rechazar ${bad}`);

const L = (s: string) => parseNumberList(s).map(String).join(' | ');
ok(L('5, 9, 13') === '5 | 9 | 13' && L('5;9;13') === '5 | 9 | 13' && L('5 9 13') === '5 | 9 | 13', 'separadores: coma, punto y coma y espacios');
ok(L('(1/2, 1, 3/2)') === '1/2 | 1 | 3/2' && L('\\{-1, 0\\}') === '-1 | 0', 'lista entre paréntesis o llaves');
ok(L('\\frac{88}{5},\\ 15.2') === '88/5 | 76/5', 'fracciones LaTeX y decimales');
ok(L('5 - 3') === '2', 'una resta con espacios no se parte en dos números');
ok(L('22, 24, 26,') === '22 | 24 | 26', 'coma final');
ok(rejects(() => parseNumberList('1, x')) && rejects(() => parseNumberList('')) && rejects(() => parseNumberList('1, \\sqrt{2}')), 'listas inválidas');

// ── 3. Fórmulas contra la suma término a término ──────────────────────────────
const rng = new Rng(2026);
for (let t = 0; t < 300; t++) {
  const a1 = q(rng.int(-40, 40), rng.pick([1, 2, 3])), d = q(rng.nz(-12, 12), rng.pick([1, 1, 2, 5]));
  let acc = Q.ZERO, cur = a1, good = true;
  for (let k = 1; k <= 30; k++) {
    acc = acc.add(cur);
    if (!nth(a1, d, k).eq(cur) || !generalTerm(a1, d).eval(q(k)).eq(cur) || !sumN(a1, d, k).eq(acc) || !sumPoly(a1, d).eval(q(k)).eq(acc)) good = false;
    cur = cur.add(d);
  }
  ok(good, `fórmulas de a_n y S_n con a1 = ${a1}, d = ${d}`);
}
ok(distinctTraps(q(5), [{ value: q(5), message: 'a' }, { value: q(3), message: 'b' }, { value: q(3), message: 'c' }]).map(t => t.message).join() === 'b', 'trampas: sin la respuesta ni repetidas');

// ── 4. Calificación ───────────────────────────────────────────────────────────
const grade = (spec: AnswerSpec, s: string) => check(spec, { main: normalizeInput(spec, 'main', s) });
const num: AnswerSpec = { kind: 'number', value: q(11, 3), traps: [{ value: q(25, 6), message: 'Media, no suma.' }] };
ok(grade(num, '11/3').status === 'correct' && grade(num, 'x = \\frac{22}{6}').status === 'correct', 'número: fracción equivalente y «x =»');
ok(/Media, no suma/.test(grade(num, '25/6').message), 'número: mensaje de la trampa');
ok(/valor exacto/.test(grade(num, '3.667').message) && grade(num, '3.667').status === 'wrong', 'número: decimal aproximado de una fracción periódica');
ok(/Revisa/.test(grade(num, '7').message), 'número: respuesta lejana');
ok(grade(num, '1.\\overline{3}').status === 'error' && grade(num, 'n').status === 'error', 'número: escritura no admitida');
ok(grade({ kind: 'number', value: q(1, 4) }, '0.25').status === 'correct', 'número: decimal finito exacto');

const poly: AnswerSpec = { kind: 'poly', variable: 'n', target: new Poly([q(-1), q(4)]), seq: 'a', traps: [{ value: new Poly([q(3), q(4)]), message: 'Saltos.' }] };
ok(grade(poly, '3 + (n-1)4').status === 'correct', 'expresión: forma sin desarrollar');
ok(/Saltos/.test(grade(poly, '4n+3').message), 'expresión: trampa');
ok(/n = 1.*-2.*a_\{1\} = 3/.test(grade(poly, '5n-7').message), 'expresión: contraejemplo con el primer n en que difiere');
ok(/grado 1.*grado 2/.test(grade(poly, 'n^2').message), 'expresión: grado distinto');
ok(/depender/.test(grade(poly, '3').message), 'expresión: constante');
ok(grade(poly, 'x+1').status === 'error' && validateField(poly, 'main', '4n-').ok === false, 'expresión: otra variable o incompleta');

const seq: AnswerSpec = { kind: 'sequence', values: [q(22), q(24), q(26)] };
ok(grade(seq, '22, 24, 26').status === 'correct', 'lista: correcta');
ok(grade(seq, '26, 24, 22').status === 'partial' && /orden/.test(grade(seq, '26, 24, 22').message), 'lista: números correctos en otro orden');
ok(grade(seq, '22, 25, 26').status === 'partial' && /2\.º/.test(grade(seq, '22, 25, 26').message), 'lista: señala la posición incorrecta');
ok(grade(seq, '1, 2, 3').status === 'wrong', 'lista: ninguno correcto');
ok(/3 números.*2/.test(grade(seq, '22, 24').message) && /5/.test(grade(seq, '20, 22, 24, 26, 28').message), 'lista: cantidad de números (p. ej. con los extremos incluidos)');

// ── 5. Respuestas oficiales coherentes ────────────────────────────────────────
const N = Number(process.env.N ?? 300);
const isAP = (xs: Q[]) => xs.every((x, i) => i < 2 || x.sub(xs[i - 1]).eq(xs[1].sub(xs[0])));
for (let s = 1; s <= N; s++) for (const d of [1, 2, 3] as Difficulty[]) {
  for (const id of ['pa-term', 'pa-sum', 'pa-means']) {
    const ex = makeExercise(id, d, s), a = ex.answer, w = `${id}/${d}/${s}`;
    if (a.kind === 'poly') {
      const t = a.target;
      if (a.seq === 'a') ok(t.degree === 1, `${w}: a_n es de grado 1`);
      if (a.seq === 'S') {
        // S_n de una progresión: S_0 = 0, grado ≤ 2, y S_n − S_{n−1} forma una progresión aritmética.
        const diffs = [1, 2, 3, 4].map(k => t.eval(q(k)).sub(t.eval(q(k - 1))));
        ok(t.eval(q(0)).eq(Q.ZERO) && t.degree === 2 && isAP(diffs), `${w}: S_n bien formada`);
      }
    }
    if (a.kind === 'sequence') ok(a.values.length >= 2 && isAP(a.values), `${w}: los números forman una progresión`);
    if (a.kind === 'number' && /qué lugar|Cuántos términos/.test(ex.prompt)) ok(a.value.isInt() && a.value.sign() > 0, `${w}: posición o cantidad entera positiva`);
    if (a.kind === 'sequence' && /creciente/.test(ex.prompt)) ok(a.values.every((v, i) => !i || v.cmp(a.values[i - 1]) > 0), `${w}: orden creciente`);
  }
}

// ── 6. Variedad ───────────────────────────────────────────────────────────────
const variant = (e: Exercise) => `${e.answer.kind}:${e.prompt.replace(/\$[^$]*\$/g, '#').replace(/\d+/g, '#').slice(0, 30)}`;
for (const id of ['pa-term', 'pa-sum', 'pa-means']) for (const d of [1, 2, 3] as Difficulty[]) {
  const m = new Map<string, number>(), answers = new Set<string>(), prompts = new Set<string>();
  for (let s = 1; s <= N; s++) {
    const e = makeExercise(id, d, s), k = variant(e);
    m.set(k, (m.get(k) ?? 0) + 1); answers.add(e.answerTex); prompts.add(e.prompt + (e.display ?? ''));
  }
  // Cotas absolutas (el número de ejercicios posibles es finito): con N = 300 equivalen al 80 % y al 30 %.
  ok(prompts.size > Math.min(N * 0.8, 240), `${id} d${d}: enunciados repetidos (${prompts.size} distintos de ${N})`);
  ok(answers.size > Math.min(N * 0.3, 90), `${id} d${d}: respuestas poco variadas (${answers.size}/${N})`);
  for (const [k, c] of m) ok(c > N * 0.1, `${id} d${d}: la variante «${k}» aparece poco (${c}/${N})`);
}
// El catálogo y el modo sin interfaz deducen los tipos de respuesta de una muestra de semillas.
ok(answerKindsOf('pa-term').join() === 'number,poly' && answerKindsOf('pa-sum').join() === 'number,poly'
  && answerKindsOf('pa-means').join() === 'sequence,number', 'tipos de respuesta de cada tipo de ejercicio');

console.log(`progresiones: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
