// Asignaciones e incrementos: el valor final de cada variable tras una secuencia de instrucciones.
// Nivel normal: asignaciones compuestas (+=, -=, *=, /=, %=) e intercambio con una variable auxiliar.
// Nivel intermedio: ++ y -- como instrucción y dentro de una expresión (int c = a++ * 2), y a *= b - 3, que
// multiplica por todo el lado derecho. Nivel difícil: tres variables y varias de estas trampas juntas.
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, code, decl, inc, int, run, set, step, v, valStr, type AsgOp, type BinOp, type Expr, type Stmt } from '../lang';
import { c, numberSpec, qOf, stmtCode, valuesExercise } from '../shared';

const k = (r: Rng, a = 2, b = 5) => int(r.int(a, b));
type Pick = (r: Rng, vs: string[]) => Stmt[];
const two = (r: Rng, vs: string[]) => { const [x, y] = r.shuffle(vs).slice(0, 2); return [x, y]; };

const L1: Pick[] = [
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, v(y), r.pick(['+=', '-='] as AsgOp[]))]; },
  (r, vs) => [set(r.pick(vs), k(r), r.pick(['*=', '/=', '%='] as AsgOp[]))],
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin('-', v(y), v(x)))]; },
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin('+', bin('*', v(x), k(r)), v(y)))]; },
  (r, vs) => { const [x, y] = two(r, vs); return [decl('int', ['t', v(x)]), set(x, v(y)), set(y, v('t'))]; },
];
const L2: Pick[] = [
  (r, vs) => [step(r.pick(vs), r.pick(['++', '--']), r.bool())],
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin(r.pick(['*', '+'] as BinOp[]), inc(y, r.pick(['++', '--']), r.bool()), k(r)))]; },
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin(r.pick(['-', '+'] as BinOp[]), v(y), k(r, 1, 4)), r.pick(['*=', '-='] as AsgOp[]))]; },
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin('%', inc(y, '++', r.bool()), k(r, 3, 6)), '+=')]; },
  (r, vs) => { const [x, y] = two(r, vs); return [set(x, bin('+', k(r, 1, 3), v(y)), '/=')]; },
];

/** `a op= e` mal leído como `a = a op e` sin paréntesis (solo cuando cambia algo). */
function flatCompound(s: Stmt): Stmt {
  if (s.k !== 'set' || s.op === '=' || s.e.k !== 'bin') return s;
  const op = s.op[0] as BinOp, e = s.e;
  const P: Record<string, number> = { '*': 2, '/': 2, '%': 2, '+': 1, '-': 1 };
  if (P[e.op] >= P[op] && !(op === '-' && e.op !== '*' && e.op !== '/' && e.op !== '%')) return s;
  return set(s.name, bin(e.op, bin(op, v(s.name), e.a), e.b));
}
/** ++x y x++ intercambiados dentro de las expresiones. */
function swapIncs(s: Stmt): Stmt {
  const sw = (e: Expr): Expr => e.k === 'inc' ? { ...e, post: !e.post } : e.k === 'bin' ? { ...e, a: sw(e.a), b: sw(e.b) } : e.k === 'neg' || e.k === 'cast' || e.k === 'not' ? { ...e, a: sw(e.a) } : e;
  if (s.k === 'set') return { ...s, e: sw(s.e) };
  if (s.k === 'decl') return { ...s, vars: s.vars.map(x => (x.init ? { ...x, init: sw(x.init) } : x)) };
  return s;
}
const incsIn = (e: Expr): Extract<Expr, { k: 'inc' }>[] => e.k === 'inc' ? [e] : e.k === 'bin' ? [...incsIn(e.a), ...incsIn(e.b)] : e.k === 'neg' || e.k === 'cast' || e.k === 'not' ? incsIn(e.a) : [];
const rhs = (s: Stmt): Expr | null => s.k === 'set' ? s.e : s.k === 'decl' ? s.vars[0].init ?? null : null;

export const peAssign: Generator = {
  id: 'pe-assign',
  topic: 'expressions',
  title: 'Asignaciones e incrementos',
  description: 'Valores finales tras una secuencia de asignaciones: asignación compuesta (+=, *=, %=…), intercambio con una variable auxiliar, ++ y -- prefijos y posfijos dentro de una expresión y a *= b - 3, que multiplica por todo el lado derecho.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const vs = d === 3 ? ['a', 'b', 'c'] : ['a', 'b'];
      const init: Stmt = decl('int', ...vs.map(n => [n, int(r.int(2, 12))] as [string, Expr]));
      const pool = d === 1 ? L1 : [...L1.slice(0, 4), ...L2, ...L2];
      const n = d === 1 ? r.int(3, 4) : d === 2 ? r.int(4, 5) : r.int(5, 6);
      const body: Stmt[] = [init];
      let swapped = false;
      while (body.length - 1 < n) {
        const ss = r.pick(pool)(r, vs);
        if (ss.length > 1) { if (swapped || d > 1) continue; swapped = true; }
        body.push(...ss);
      }
      try {
        const res = run(body);
        const fin = vs.map(x => qOf(res.env.get(x)));
        if (fin.some(x => x.abs().cmp(Q.of(400)) > 0)) continue;
        // Cada variable cambia y ningún valor intermedio se dispara.
        if (vs.some((x, i) => fin[i].eq(qOf(res.snaps[0].get(x))))) continue;
        if (res.snaps.some(m => vs.some(x => qOf(m.get(x)).abs().cmp(Q.of(400)) > 0))) continue;
        const flat = body.map(flatCompound), swp = body.map(swapIncs);
        const hasFlat = flat.some((s, i) => s !== body[i]), hasInc = body.some(s => { const e = rhs(s); return e ? incsIn(e).length > 0 : false; });
        if (d >= 2 && !hasInc) continue;
        if (d === 3 && !hasFlat) continue;
        const traps = new Map<string, Trap<Q>[]>(vs.map(x => [x, []]));
        const alt = (prog: Stmt[], message: string) => {
          try {
            const ar = run(prog);
            vs.forEach(x => { const q = qOf(ar.env.get(x)); if (!q.eq(qOf(res.env.get(x)))) traps.get(x)!.push({ value: q, message }); });
          } catch { /* la variante no es válida */ }
        };
        if (hasInc) alt(swp, `Revisa los incrementos dentro de las expresiones: ${c('x++')} vale el valor anterior de ${c('x')} y ${c('++x')} el nuevo.`);
        if (hasFlat) alt(flat, `En una asignación compuesta se calcula primero todo el lado derecho: ${c('a *= b - 3')} equivale a ${c('a = a * (b - 3)')}.`);
        return make(base, body, vs, res, traps);
      } catch { continue; }
    }
  },
};

function make(base: ReturnType<typeof meta>, body: Stmt[], vs: string[], res: ReturnType<typeof run>, traps: Map<string, Trap<Q>[]>) {
  const cols = [...vs, ...(res.types.has('t') ? ['t'] : [])];
  const rows = body.map((s, i) => {
    const now = res.snaps[i], prev = i ? res.snaps[i - 1] : new Map();
    return [c(stmtCode(s)), ...cols.map(x => { const a = now.get(x), b = prev.get(x); const t = a ? valStr(a) : '—'; return a && (!b || !qOf(a).eq(qOf(b))) ? `**${t}**` : t; })];
  });
  const notes: string[] = [];
  body.forEach((s, i) => {
    const e = rhs(s); if (!e || i === 0) return;
    const prev = res.snaps[i - 1];
    for (const x of incsIn(e)) {
      const old = qOf(prev.get(x.name)), nw = old.add(Q.of(x.op === '++' ? 1 : -1));
      notes.push(x.post
        ? `En ${c(stmtCode(s))}, ${c(code(x))} vale ${c(old.toString())} (el valor anterior) y después ${c(x.name)} pasa a ${c(nw.toString())}.`
        : `En ${c(stmtCode(s))}, ${c(code(x))} primero cambia ${c(x.name)} a ${c(nw.toString())} y vale ${c(nw.toString())}.`);
    }
    if (s.k === 'set' && s.op !== '=') notes.push(`${c(stmtCode(s))} equivale a ${c(`${s.name} = ${s.name} ${s.op[0]} (${code(s.e)})`)}.`);
  });
  const steps: Step[] = [
    { text: 'Se ejecuta una instrucción a la vez y se anota el valor de cada variable después de ella (en negritas, los que cambian):', table: { head: ['Instrucción', ...cols.map(x => c(x))], rows } },
    ...(notes.length ? [{ text: notes.join(' ') }] : []),
    { text: `Valores finales: ${vs.map(x => c(`${x} = ${valStr(res.env.get(x))}`)).join(', ')}.` },
  ];
  const parts: ProofPart[] = vs.map(x => ({
    key: x, title: `Valor de ${x}`, prompt: `El valor final de ${c(x)}.`,
    spec: numberSpec(qOf(res.env.get(x)), c(x), traps.get(x)),
    answerTex: valStr(res.env.get(x)),
  }));
  return valuesExercise(base, {
    prompt: 'Al terminar el programa, ¿qué valor tiene cada variable?',
    body, parts,
    hints: [
      `${c('a op= e')} equivale a ${c('a = a op (e)')}: primero se calcula todo el lado derecho.`,
      `${c('x++')} y ${c('x--')} usan el valor de ${c('x')} y después lo cambian; ${c('++x')} y ${c('--x')} lo cambian primero y usan el valor nuevo. Como instrucción sola (${c('x++;')}), ambos hacen lo mismo.`,
    ],
    steps,
  });
}
