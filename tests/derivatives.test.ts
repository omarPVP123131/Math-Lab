// Verificación independiente de «Reglas de derivación»: se lee la función del enunciado (LaTeX), se
// deriva numéricamente con una diferencia centrada y se compara con la respuesta oficial en los puntos
// del ejercicio. Además:
//  · cada igualdad «f'(x) = …» de la solución paso a paso es aceptada por el verificador (los pasos
//    intermedios son correctos, no solo el resultado);
//  · en «Logaritmo: dominio y derivada», la función está definida en un punto de la rejilla si y solo
//    si el punto pertenece al dominio de la respuesta;
//  · las trampas reciben su mensaje y la respuesta se acepta con prefijos «y =» o «f'(x) =».
import { makeExercise } from '../src/domain/registry';
import { parseExpr, type Ast } from '../src/core/parsing';
import { contains } from '../src/core/sets/intervals';
import { Q } from '../src/core/numbers/rational';
import { check } from '../src/checking';
import type { AnswerSpec, Difficulty, Exercise } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };

function ev(a: Ast, x: number): number {
  switch (a.k) {
    case 'num': return a.v.toNumber();
    case 'e': return Math.E;
    case 'var': if (a.name !== 'x') throw new Error('variable ' + a.name); return x;
    case 'neg': return -ev(a.a, x);
    case 'add': return ev(a.a, x) + ev(a.b, x);
    case 'sub': return ev(a.a, x) - ev(a.b, x);
    case 'mul': return ev(a.a, x) * ev(a.b, x);
    case 'div': { const b = ev(a.b, x); return b === 0 ? NaN : ev(a.a, x) / b; }
    case 'pow': return ev(a.a, x) ** ev(a.b, x);
    case 'sqrt': {
      const n = a.n ? ev(a.n, x) : 2, v = ev(a.a, x);
      if (n % 2 === 1) return Math.sign(v) * Math.abs(v) ** (1 / n);
      return v < 0 ? NaN : v ** (1 / n);
    }
    case 'fn': {
      const v = ev(a.a, x);
      if (a.name === 'ln') return v <= 0 ? NaN : Math.log(v);
      if (a.name === 'exp') return Math.exp(v);
      throw new Error(a.name);
    }
    default: throw new Error('nodo ' + a.k);
  }
}
const fOf = (ex: Exercise) => parseExpr(ex.display!.replace(/^f\(x\) = /, ''));
const close = (x: number, y: number, tol: number) => Math.abs(x - y) <= tol * Math.max(1, Math.abs(y));
type Fx = Extract<AnswerSpec, { kind: 'fx' }>;

const N = Number(process.env.N ?? 150);
const grid: Q[] = [];
for (let k = -120; k <= 120; k++) grid.push(Q.of(k, 12));
let minTraps = 99;

for (const id of ['der-prod', 'der-coc', 'der-cad', 'der-exp', 'der-log']) for (const d of [1, 2, 3] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  const w = `${id} d${d} s${seed}`;
  const ex = makeExercise(id, d, seed);
  const f = fOf(ex);
  const a = ex.answer;
  const part = a.kind === 'proof' ? a.parts.find(p => p.key === 'der')! : null;
  const spec = (part ? part.spec : a) as Fx;
  ok(spec.kind === 'fx', `${w} tipo de respuesta`);
  const target = parseExpr(spec.target);
  const at = spec.at!;
  // Derivada numérica en los puntos del ejercicio.
  let used = 0;
  for (const x of at) {
    const h = 1e-5 * Math.max(1, Math.abs(x));
    const num = (ev(f, x + h) - ev(f, x - h)) / (2 * h);
    if (!Number.isFinite(num) || !Number.isFinite(ev(f, x))) continue;
    used++;
    ok(close(ev(target, x), num, 1e-4), `${w} derivada en x=${x}`, { f: ex.display, target: spec.target, got: ev(target, x), num });
  }
  ok(used >= 4, `${w} puntos útiles`, used);
  // Cada igualdad «f'(x) = A = B …» de los pasos es aceptada.
  const sub = (main: string) => (part ? check(a, { ...(a.kind === 'proof' ? Object.fromEntries(a.parts.map(p => [p.key, p.answerTex])) : {}), der: main }) : check(a, { main }));
  for (const s of ex.steps) {
    if (!s.math?.startsWith("f'(x) = ")) continue;
    for (const piece of s.math.slice(8).split(' = ')) {
      const r = sub(piece);
      ok(r.status === 'correct', `${w} paso «${piece.slice(0, 80)}»`, r);
    }
  }
  // Prefijos.
  for (const pre of ['y = ', "f'(x)=", '']) ok(sub(pre + spec.target).status === 'correct', `${w} prefijo ${pre}`);
  // Trampas.
  // Puntos de comparación: entre 8 y 12, todos distintos.
  { const n = (spec.at ?? []).length; ok(n >= 8 && n <= 12 && new Set(spec.at).size === n, `${w} puntos de comparación`, spec.at); }
  minTraps = Math.min(minTraps, spec.traps?.length ?? 0);
  for (const t of spec.traps ?? []) {
    const r = sub(t.value);
    ok(r.status !== 'correct' && r.message.includes(t.message), `${w} trampa ${t.value}`, r);
  }
  // Una respuesta cualquiera incorrecta da un contraejemplo concreto.
  const wrong = sub(`${spec.target} + x`);
  ok(wrong.status !== 'correct' && /x = /.test(wrong.message), `${w} contraejemplo`, wrong);
  // Dominio (der-log).
  if (part && a.kind === 'proof') {
    const dom = a.parts.find(p => p.key === 'dom')!.spec;
    if (dom.kind !== 'interval') { ok(false, `${w} dominio`); continue; }
    for (const x of grid) {
      const v = ev(f, x.toNumber());
      ok(Number.isFinite(v) === contains(dom.target, x), `${w} dominio en x=${x.toString()}`, { f: ex.display, v });
    }
  }
}
ok(minTraps >= 3, 'al menos 3 trampas por ejercicio', minTraps);
console.log(fails ? `derivadas: ${fails} fallos de ${checks}` : `derivadas: ${checks} comprobaciones, todo bien (mínimo de trampas: ${minTraps})`);
process.exit(fails ? 1 : 0);
