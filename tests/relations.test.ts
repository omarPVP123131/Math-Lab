// Relaciones: propiedades y clausuras comparadas con las definiciones por fuerza bruta (exhaustivo en
// tres elementos), clases, reglas con sus justificaciones, mensajes de calificación y variedad.
import { Rng } from '../src/domain/rng';
import { makeExercise } from '../src/domain/registry';
import { check } from '../src/checking';
import type { AnswerSpec, Difficulty } from '../src/domain/types';
import {
  classes, comboId, comboOptions, equivalenceClosure, isEquivalence, propsOf, reflexiveClosure, symmetricClosure,
  transitiveClosure, type Matrix,
} from '../src/domain/algebra/relations/shared';
import { EQUIVALENCE_RULES, PROP_RULES, ruleRelation } from '../src/domain/algebra/relations/rules';

let fails = 0, checks = 0;
const ok = (c: boolean, ...m: unknown[]) => { checks++; if (!c) { fails++; if (fails < 30) console.log('FALLO', ...m); } };

// Definiciones literales, sin atajos.
const refl = (m: Matrix) => m.every((r, i) => r[i]);
const sym = (m: Matrix) => m.every((r, i) => r.every((v, j) => !v || m[j][i]));
const trans = (m: Matrix) => m.every((r, i) => r.every((v, j) => !v || m[j].every((w, k) => !w || m[i][k])));
const sub = (a: Matrix, b: Matrix) => a.every((r, i) => r.every((v, j) => !v || b[i][j]));
const eq = (a: Matrix, b: Matrix) => sub(a, b) && sub(b, a);
const fromMask = (n: number, mask: number): Matrix => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((mask >> (i * n + j)) & 1) === 1));
const show = (m: Matrix) => m.map(r => r.map(v => (v ? 1 : 0)).join('')).join('/');

// ── 1. Propiedades y clausuras: exhaustivo en 3 elementos ───────────────────
{
  const n = 3, all = Array.from({ length: 1 << 9 }, (_, k) => fromMask(n, k));
  const goals: [string, (m: Matrix) => boolean, (m: Matrix) => Matrix][] = [
    ['reflexiva', refl, reflexiveClosure], ['simétrica', sym, symmetricClosure], ['transitiva', trans, transitiveClosure],
    ['equivalencia', m => refl(m) && sym(m) && trans(m), equivalenceClosure],
  ];
  for (const m of all) {
    const p = propsOf(m);
    ok(p.r === refl(m) && p.s === sym(m) && p.t === trans(m), 'propiedades', show(m));
    for (const [name, has, close] of goals) {
      // La clausura es la intersección de todas las relaciones con la propiedad que contienen a m.
      const sup = all.filter(x => sub(m, x) && has(x));
      const meet = sup.reduce((acc, x) => acc.map((r, i) => r.map((v, j) => v && x[i][j])));
      ok(eq(close(m), meet), `clausura ${name}`, show(m), show(close(m)), show(meet));
    }
  }
}

// ── 2. Aleatorio en 4 a 6 elementos ─────────────────────────────────────────
{
  const r = new Rng(7);
  for (let k = 0; k < 3000; k++) {
    const n = r.int(4, 6);
    const m = Array.from({ length: n }, () => Array.from({ length: n }, () => r.bool(0.25)));
    const p = propsOf(m);
    ok(p.r === refl(m) && p.s === sym(m) && p.t === trans(m), 'propiedades n>3', show(m));
    const t = transitiveClosure(m);
    ok(trans(t) && sub(m, t), 'clausura transitiva', show(m));
    const e = equivalenceClosure(m);
    ok(refl(e) && sym(e) && trans(e) && sub(m, e) && isEquivalence(e), 'clausura de equivalencia', show(m));
    // Clases: partición de A y cada par de una misma clase está relacionado.
    const cs = classes(e);
    ok(cs.flat().sort((a, b) => a - b).join() === Array.from({ length: n }, (_, i) => i).join(), 'partición', show(e));
    ok(cs.every(c => c.every(i => c.every(j => e[i][j]))) && cs.every((c, a) => cs.every((d, b) => a === b || c.every(i => d.every(j => !e[i][j])))), 'clases', show(e));
  }
}

// ── 3. Opciones de propiedades: la correcta y sus tres vecinas ──────────────
for (const id of ['rst', 'rs', 'rt', 'st', 'r', 's', 't', 'ninguna']) {
  const p = { r: id.includes('r'), s: id.includes('s'), t: id.includes('t') };
  const opts = comboOptions(p);
  ok(opts.length === 4 && opts.some(o => o.id === comboId(p)) && new Set(opts.map(o => o.id)).size === 4, 'opciones', id, opts);
}

// ── 4. Reglas: combinación, justificaciones y hechos coherentes ─────────────
const NEG: Record<string, RegExp> = {
  mod: /no es múltiplo/, mod10: /no es múltiplo/, sumeven: /es impar/, squares: /distintos/, leq: />/, geq: /</, divides: /no es múltiplo/,
  near: />/, samesign: /no es positivo/, leq1: />/, sumodd: /es par/, neq: /^\$-?\d+ = -?\d+\$$/, lt: /\\ge/, succ: /\\neq/, double: /\\neq/,
};
{
  const r = new Rng(11);
  for (const [combo, makers] of Object.entries(PROP_RULES)) for (const make of makers) for (let k = 0; k < 150; k++) {
    const rule = make(r, r.int(5, 8));
    ok(rule.combo === combo, 'combinación declarada', rule.id);
    const rel = ruleRelation(rule);
    const p = propsOf(rel.m);
    for (const prop of ['r', 's', 't'] as const) if (p[prop] && comboId(p) === combo) ok(!!rule.why[prop], `falta la justificación ${prop}`, rule.id);
    // Lo que la regla declara como válido en general debe cumplirse en cualquier conjunto.
    for (const prop of ['r', 's', 't'] as const) if (rule.why[prop]) ok(p[prop], `la regla ${rule.id} justifica ${prop} pero no se cumple`, rule.items);
    for (const a of rule.items) for (const b of rule.items) {
      const f = rule.fact(a, b);
      ok(rule.holds(a, b) === !NEG[rule.id].test(f), 'hecho incoherente', rule.id, a, b, f);
    }
  }
  for (const make of EQUIVALENCE_RULES) for (let k = 0; k < 100; k++) {
    const rule = make(r, r.int(6, 9));
    ok(isEquivalence(ruleRelation(rule).m) && !!rule.classWords, 'regla de equivalencia', rule.id);
  }
}

// ── 5. Mensajes de calificación ─────────────────────────────────────────────
{
  const ex = makeExercise('r-close', 2, 3);
  const a = ex.answer as Extract<AnswerSpec, { kind: 'setLiteral' }>;
  ok(check(a, { main: ex.answerTex }).status === 'correct', 'respuesta oficial');
  const known = a.known![0];
  const withKnown = ex.answerTex.replace(/\\\}$/, `, ${known}\\}`);
  const res = check(a, { main: withKnown });
  ok(res.status === 'wrong' && /sobra 1 par\b/.test(res.message) && /ya está en el enunciado/.test(res.message), 'mensaje de par ya dado', res.message);
  const q = makeExercise('r-classes', 3, 1);
  const qa = q.answer as Extract<AnswerSpec, { kind: 'setLiteral' }>;
  const flat = q.answerTex.replace(/\\\{(?=\\\{)|\\\}(?=\\\})/g, '');
  const rq = check(qa, { main: q.answerTex.replace(/^\\\{\\\{[^}]*\\\},\s*/, '\\{') });
  ok(rq.status === 'wrong' && /falta 1 clase/.test(rq.message), 'mensaje de clase que falta', rq.message);
  ok(check(qa, { main: flat }).status !== 'correct', 'un conjunto plano no es el cociente', flat);
}

// ── 6. Variedad ─────────────────────────────────────────────────────────────
{
  const N = Number(process.env.N ?? 300);
  const tally = (id: string, d: Difficulty, key: (ex: ReturnType<typeof makeExercise>) => string) => {
    const t = new Map<string, number>();
    for (let s = 1; s <= N; s++) { const k = key(makeExercise(id, d, s)); t.set(k, (t.get(k) ?? 0) + 1); }
    return t;
  };
  for (const d of [1, 2, 3] as Difficulty[]) {
    const t = tally('r-props', d, ex => (ex.answer as { correct: string }).correct);
    ok(t.size === 8 && Math.min(...t.values()) > N / 20, `r-props/${d}: las ocho combinaciones`, [...t]);
  }
  const goals = tally('r-close', 2, ex => (/transitiva/.test(ex.prompt) ? 't' : 'rs'));
  ok(goals.size === 2, 'r-close/2: los dos objetivos', [...goals]);
  const sizes = tally('r-close', 3, ex => String((ex.answer as { canon: string }).canon.split('),(').length));
  ok(sizes.size >= 4, 'r-close/3: número de pares variado', [...sizes]);
  const rules = tally('r-classes', 2, ex => ex.display!.replace(/\d+/g, 'k'));
  ok(rules.size >= 4, 'r-classes/2: reglas variadas', [...rules]);
  const views = tally('r-classes', 3, ex => (ex.display!.startsWith('M_') ? 'matriz' : 'regla'));
  ok(views.size === 2, 'r-classes/3: matriz y regla', [...views]);
}

console.log(`relaciones: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
