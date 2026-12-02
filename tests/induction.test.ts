// Verificación independiente de inducción matemática: se analiza el LaTeX que ve el estudiante
// (enunciados, fórmulas y respuestas de cada parte) y se comprueba por fuerza bruta, sin usar las
// fórmulas cerradas exactas (PolyExp, closedSum) con las que se generaron.
import { Q } from '../src/core/numbers/rational';
import { parseNExpr, parsePoly } from '../src/core/parsing';
import { Rng } from '../src/domain/rng';
import { makeExercise } from '../src/domain/registry';
import { check } from '../src/checking';
import type { Difficulty, ProofPart } from '../src/domain/types';
import { pickSum } from '../src/domain/algebra/induction/isum';
import { pickDiv } from '../src/domain/algebra/induction/idiv';
import { pickIneq } from '../src/domain/algebra/induction/iineq';
import { pickRec } from '../src/domain/algebra/induction/irec';

let fails = 0, checks = 0;
const fail = (...m: unknown[]) => { fails++; if (fails < 40) console.log('FALLO', ...m); };
const ok = (c: boolean, ...m: unknown[]) => { checks++; if (!c) fail(...m); };
const N = Number(process.env.N ?? 150);
const D: Difficulty[] = [1, 2, 3];
/** f(n) a partir de su LaTeX en la variable v. */
const fn = (tex: string, v: string) => { const e = parseNExpr(tex, v); return (n: number): Q => e.at(n); };
const fact = (n: number) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return Q.of(r); };

// 1. Sumas: Σ término = fórmula, comprobado sumando término a término; F(k+1) y los pasos intermedios.
for (const d of D) for (let s = 1; s <= N; s++) {
  const f = pickSum(new Rng(s * 7 + d), d);
  const term = fn(f.fTex('n', 0), 'n'), F = fn(f.FTex('n', 0), 'n'), Fk1 = fn(f.FTex('k', 1), 'k');
  let acc = Q.ZERO;
  for (let n = f.n0; n <= f.n0 + 25; n++) {
    acc = acc.add(term(n));
    ok(acc.eq(F(n)), 'suma ≠ fórmula', d, s, f.FTex('n', 0), n);
  }
  for (let k = Math.max(1, f.n0); k <= 15; k++) {
    ok(Fk1(k).eq(F(k + 1)), 'F(k+1) mal escrita', d, s, f.FTex('k', 1));
    const lhs = F(k).add(term(k + 1));
    for (const m of f.mid) {
      let v: Q | null = null;
      try { v = fn(m.replace(/\\left\[/g, '\\left(').replace(/\\right\]/g, '\\right)'), 'k')(k); } catch { /* fracción que se anula en k: se omite */ }
      if (v) ok(v.eq(lhs), 'paso intermedio incorrecto', d, s, m, k);
    }
  }
}

// 2. Divisibilidad: m | g(n) para n = 1…30, y g(k+1) = b·g(k) + m·h(k) con h la respuesta oficial.
for (const d of D) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('in-div', d, s), parts = (ex.answer as { parts: ProofPart[] }).parts;
  const [m, gt] = ex.display!.split(' \\mid ');
  const M = BigInt(m), g = fn(gt, 'n');
  for (let n = 1; n <= 30; n++) { const v = g(n); ok(v.isInt() && v.n % M === 0n, 'no es divisible', ex.display, n); }
  const step = parts.find(p => p.key === 'step')!, base = parts.find(p => p.key === 'base')!;
  const b = Number(/= (?:(\d+)\\,)?g\(k\)/.exec(step.prompt)?.[1] ?? 1), h = fn(step.answerTex, 'k');
  for (let k = 1; k <= 18; k++) ok(g(k + 1).eq(g(k).mul(Q.of(b)).add(h(k).mul(Q.of(M)))), 'identidad del paso', ex.display, step.answerTex, k);
  ok(Q.of(base.answerTex.replace(/[{}]/g, '') as unknown as number).eq(g(1)), 'caso base', ex.display);
}
for (const d of D) for (let s = 1; s <= N; s++) pickDiv(new Rng(s), d); // las familias se generan sin errores

// 3. Desigualdades: n₀ por fuerza bruta y la diferencia del paso (≥ 0 desde n₀).
for (const d of D) for (let s = 1; s <= N; s++) {
  const ex = makeExercise('in-ineq', d, s), parts = (ex.answer as { parts: ProofPart[] }).parts;
  const [lt, rt] = ex.display!.split(' > ');
  const L = lt === 'n!' ? fact : fn(lt, 'n'), R = fn(rt, 'n');
  const n0 = Number(parts.find(p => p.key === 'base')!.answerTex);
  for (let n = n0; n <= 60; n++) ok(L(n).cmp(R(n)) > 0, 'no se cumple desde n0', ex.display, n0, n);
  if (n0 > 1) ok(L(n0 - 1).cmp(R(n0 - 1)) <= 0, 'n0 no es el menor', ex.display, n0);
  const Dp = parsePoly(parts.find(p => p.key === 'step')!.answerTex, 'k'), Dk = (k: number) => Dp.eval(Q.of(k));
  for (let k = 1; k <= 25; k++) {
    // L(k+1) = μ·L(k): μ = a (potencia) o k + 1 (factorial); la diferencia es μ·R(k) − R(k+1),
    // salvo n! > aⁿ, donde se pide E(k) con (k+1)·aᵏ − a^{k+1} = aᵏ·E(k).
    const a = /^(\d+)\^\{n\}$/.exec(rt)?.[1];
    if (lt === 'n!' && a) ok(Q.of(k + 1).mul(R(k)).sub(R(k + 1)).eq(R(k).mul(Dk(k))), 'factor E(k)', ex.display, k);
    else {
      const mu = lt === 'n!' ? Q.of(k + 1) : L(k + 1).div(L(k));
      ok(mu.mul(R(k)).sub(R(k + 1)).eq(Dk(k)), 'diferencia del paso', ex.display, k);
    }
  }
  for (let k = n0; k <= 200; k++) ok(Dk(k).sign() >= 0, 'la diferencia es negativa desde n0', ex.display, k);
}
for (const d of D) for (let s = 1; s <= N; s++) pickIneq(new Rng(s), d);

// 4. Recurrencias: la fórmula mostrada cumple la recurrencia mostrada y la respuesta del paso es F(k+1).
for (const d of D) for (let s = 1; s <= N; s++) {
  const f = pickRec(new Rng(s * 3 + d), d);
  const F = fn(f.FTex('n', 0), 'n'), Fk1 = fn(f.FTex('k', 1), 'k');
  const qt = f.qTex('n', 0), qn = qt ? fn(qt, 'n') : () => Q.ZERO;
  for (let n = 1; n <= 20; n++) {
    if (f.order === 1) ok(F(n + 1).eq(F(n).mul(Q.of(f.p)).add(qn(n))), 'no cumple la recurrencia', f.FTex('n', 0), qt, n);
    else if (n >= 2) ok(F(n + 1).eq(F(n).mul(Q.of(f.p)).sub(F(n - 1).mul(Q.of(f.t)))), 'no cumple la recurrencia de orden 2', f.FTex('n', 0), n);
    ok(Fk1(n).eq(F(n + 1)), 'F(k+1) mal escrita', f.FTex('k', 1));
  }
}

// 5. Calificación por partes: todo bien ⇒ correcto; una parte mal ⇒ parcial; todo mal ⇒ incorrecto.
for (const id of ['in-sum', 'in-div', 'in-ineq', 'in-rec']) for (const d of D) for (let s = 1; s <= 40; s++) {
  const ex = makeExercise(id, d, s), a = ex.answer as { kind: 'proof'; parts: ProofPart[] };
  const good = Object.fromEntries(a.parts.map(p => [p.key, p.spec.kind === 'choice' ? p.spec.correct : p.answerTex]));
  const bad = (p: ProofPart) => (p.spec.kind === 'choice' ? p.spec.options.find(o => o.id !== (p.spec as { correct: string }).correct)!.id : '123456789');
  ok(check(a, good).status === 'correct', 'oficial no es correcta', id, d, s);
  for (const p of a.parts) ok(check(a, { ...good, [p.key]: bad(p) }).status === 'partial', 'una parte mal no da parcial', id, d, s, p.key);
  ok(check(a, Object.fromEntries(a.parts.map(p => [p.key, bad(p)]))).status === 'wrong', 'todo mal no da incorrecto', id, d, s);
}

// 6. Variedad: ejercicios distintos entre semillas.
for (const id of ['in-sum', 'in-div', 'in-ineq', 'in-rec']) for (const d of D) {
  const seen = new Set<string>();
  for (let s = 1; s <= 100; s++) seen.add(makeExercise(id, d, s).display ?? '');
  ok(seen.size >= (id === 'in-sum' && d < 3 ? 6 : 15), 'poca variedad', id, d, seen.size);
}

console.log(`inducción: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
