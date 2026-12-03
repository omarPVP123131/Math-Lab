// Verificación independiente de «Dominio y límites»: se lee la función del enunciado (LaTeX) y se
// comprueba la respuesta con aritmética de coma flotante propia, sin usar los generadores.
//  · Dominio: en una rejilla de puntos (incluidos los extremos con denominador 2, 3 y 4) la función
//    está definida —raíces de no negativos, logaritmos de positivos, sin dividir entre 0— si y solo si
//    el punto pertenece al conjunto de la respuesta.
//  · Límites: media de f(a − h) y f(a + h) con h pequeño (error de orden h²).
//  · Derivada por definición: diferencia centrada (f(a + h) − f(a − h)) / 2h.
// Además: la respuesta oficial se acepta escrita de varias formas y las trampas dan su mensaje.
import { makeExercise } from '../src/domain/registry';
import { parseExpr, parseIntervals, type Ast } from '../src/core/parsing';
import { contains, toPlain } from '../src/core/sets/intervals';
import { Q } from '../src/core/numbers/rational';
import { check, normalizeInput } from '../src/checking';
import type { Difficulty, Exercise } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };

function ev(a: Ast, x: number): number {
  switch (a.k) {
    case 'num': return a.v.toNumber();
    case 'var': if (a.name !== 'x') throw new Error('variable ' + a.name); return x;
    case 'neg': return -ev(a.a, x);
    case 'add': return ev(a.a, x) + ev(a.b, x);
    case 'sub': return ev(a.a, x) - ev(a.b, x);
    case 'mul': return ev(a.a, x) * ev(a.b, x);
    case 'div': { const b = ev(a.b, x); return b === 0 ? NaN : ev(a.a, x) / b; }
    case 'pow': return ev(a.a, x) ** ev(a.b, x);
    case 'sqrt': { if (a.n) throw new Error('raíz n-ésima'); const v = ev(a.a, x); return v < 0 ? NaN : Math.sqrt(v); }
    case 'fn': { if (a.name !== 'ln') throw new Error(a.name); const v = ev(a.a, x); return v <= 0 ? NaN : Math.log(v); }
    default: throw new Error('nodo ' + a.k);
  }
}
const fOf = (ex: Exercise) => parseExpr(ex.display!.replace(/^f\(x\) = /, ''));
const value = (ex: Exercise) => (ex.answer.kind === 'number' ? ex.answer.value : (() => { throw new Error('se esperaba number'); })());
const close = (x: number, y: number, tol: number) => Math.abs(x - y) <= tol * Math.max(1, Math.abs(y));

const N = Number(process.env.N ?? 150);
const grid: Q[] = [];
for (let k = -120; k <= 120; k++) grid.push(Q.of(k, 12));
const kinds = new Map<string, number>();

for (const d of [1, 2, 3] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  // ── Dominio ──
  {
    const ex = makeExercise('lim-dom', d, seed), f = fOf(ex);
    ok(ex.answer.kind === 'interval', 'lim-dom: respuesta de intervalos');
    if (ex.answer.kind !== 'interval') continue;
    const target = ex.answer.target;
    for (const x of grid) {
      const v = ev(f, x.toNumber());
      if (Number.isFinite(v) !== contains(target, x)) { ok(false, `lim-dom/${d}/${seed} en x = ${x.toString()}`, ex.answerTex); break; }
    }
    ok(check(ex.answer, { main: normalizeInput(ex.answer, 'main', toPlain(target)) }).status === 'correct', `lim-dom/${d}/${seed}: se acepta la forma en texto plano`, toPlain(target));
    kinds.set('lim-dom', (kinds.get('lim-dom') ?? 0) + 1);
  }
  // ── Límites 0/0 ──
  for (const id of ['lim-fact', 'lim-rad']) {
    const ex = makeExercise(id, d, seed);
    const m = ex.display!.match(/^\\lim_\{x \\to (-?\d+)\} (.*)$/);
    ok(!!m, `${id}/${d}/${seed}: enunciado con límite`, ex.display);
    if (!m) continue;
    const a = Number(m[1]), f = parseExpr(m[2]);
    const atA = ev(f, a);
    ok(Number.isNaN(atA), `${id}/${d}/${seed}: al sustituir sale 0/0`);
    const h = 1e-4, num = (ev(f, a + h) + ev(f, a - h)) / 2, v = value(ex);
    ok(close(num, v.toNumber(), 1e-4), `${id}/${d}/${seed}: valor del límite`, [v.toString(), num]);
    ok(check(ex.answer, { main: v.toString() }).status === 'correct', `${id}/${d}/${seed}: se acepta la fracción`);
    if (ex.answer.kind === 'number') for (const t of ex.answer.traps ?? []) {
      const r = check(ex.answer, { main: t.value.toString() });
      ok(r.status === 'wrong' && r.message.includes(t.message.slice(0, 20)), `${id}/${d}/${seed}: trampa ${t.value.toString()}`);
    }
  }
  // ── Derivada por definición ──
  {
    const ex = makeExercise('lim-def', d, seed), f = fOf(ex);
    const a = Number(ex.prompt.match(/f'\((-?\d+)\)/)![1]);
    const h = 1e-5, num = (ev(f, a + h) - ev(f, a - h)) / (2 * h), v = value(ex);
    ok(close(num, v.toNumber(), 1e-5), `lim-def/${d}/${seed}: f'(a)`, [v.toString(), num]);
    ok(ex.steps[0].math?.includes('\\lim_{h \\to 0}') ?? false, `lim-def/${d}/${seed}: empieza por la definición`);
  }
}
// Ejemplo del examen: √(2x − 1)/(x − 3) tiene dominio [1/2, 3) ∪ (3, ∞); varias formas de escribirlo.
{
  const spec = { kind: 'interval' as const, target: parseIntervals('[1/2, 3) \\cup (3, \\infty)') };
  const got = (t: string) => check(spec, { main: normalizeInput(spec, 'main', t) }).status;
  for (const t of ['[1/2, 3) U (3, oo)', '[0.5, 3) ∪ (3, ∞)', '[1/2, ∞) \\ {3}', '[1/2, inf) - {3}']) ok(got(t) === 'correct', `ejemplo del examen: ${t}`);
  for (const t of ['[1/2, oo)', '(1/2, 3) U (3, oo)', 'R - {3}']) ok(got(t) === 'wrong', `ejemplo del examen (incorrecto): ${t}`);
}

console.log(`límites: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
