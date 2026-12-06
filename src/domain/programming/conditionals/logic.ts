// Operadores lógicos: valor de verdad de condiciones con &&, || y !. Nivel normal: dos comparaciones unidas
// con && o ||, o negadas. Nivel intermedio: precedencia (&& antes que ||: a || b && c es a || (b && c)) y leyes de
// De Morgan (!(p && q) no es !p && !q). Nivel difícil: cortocircuito con efectos: en p && ++j > 5, si p es
// falsa, j no se incrementa; se piden los valores finales.
import type { Exercise, Generator, ProofPart, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, code, decl, evaluate, inc, int, listing, not, run, set, v, valStr, type BinOp, type Expr, type Stmt } from '../lang';
import { c, numberSpec, qOf, valuesExercise, type Base } from '../shared';
import { boolParts, decisionStep, ifRows } from './describe';

const REL: BinOp[] = ['>', '<', '>=', '<=', '==', '!='];
function cmp(r: Rng, vs: string[]): Expr {
  const [x, y] = r.sample(vs, 2);
  switch (r.int(0, 3)) {
    case 0: return bin(r.pick(REL.slice(0, 4)), v(x), v(y));
    case 1: return bin(r.pick(['==', '!='] as BinOp[]), bin('%', v(x), int(2)), int(0));
    case 2: return bin(r.pick(REL), v(x), int(r.int(-3, 9)));
    default: return bin(r.pick(['>', '<='] as BinOp[]), bin(r.pick(['+', '-'] as BinOp[]), v(x), v(y)), int(r.int(-4, 12)));
  }
}

const TF = [{ id: 'v', label: 'Verdadera' }, { id: 'f', label: 'Falsa' }];

function truthExercise(r: Rng, base: Base, d: number): Exercise | null {
  const vs = ['a', 'b', 'c'];
  const vals = vs.map(() => r.int(-5, 9));
  const env = new Map(vs.map((n, i) => [n, { t: 'int' as const, v: Q.of(vals[i]) }]));
  const conds: { e: Expr; note?: string }[] = [];
  const P = () => cmp(r, vs);
  const shapes1 = [() => ({ e: bin('&&', P(), P()) }), () => ({ e: bin('||', P(), P()) }), () => ({ e: not(bin(r.pick(['&&', '||'] as BinOp[]), P(), P())) }), () => ({ e: bin('&&', P(), not(P())) })];
  const shapes2 = [
    () => { const [p, q, s] = [P(), P(), P()]; return { e: bin('||', p, bin('&&', q, s)), note: `${c('&&')} tiene mayor precedencia que ${c('||')}: ${c(code(bin('||', p, bin('&&', q, s))))} se agrupa como ${c(`${code(p)} || (${code(bin('&&', q, s))})`)}.`, alt: bin('&&', bin('||', p, q), s) }; },
    () => { const [p, q, s] = [P(), P(), P()]; return { e: bin('||', bin('&&', p, q), s), note: `Primero ${c('&&')}, después ${c('||')}.`, alt: bin('&&', p, bin('||', q, s)) }; },
    () => { const [p, q] = [P(), P()]; return { e: not(bin('&&', p, q)), note: `Por De Morgan, ${c(code(not(bin('&&', p, q))))} equivale a ${c(`${code(not(p))} || ${code(not(q))}`)}, no a ${c(`${code(not(p))} && ${code(not(q))}`)}.`, alt: bin('&&', not(p), not(q)) }; },
    () => { const [p, q] = [P(), P()]; return { e: not(bin('||', p, q)), note: `Por De Morgan, ${c(code(not(bin('||', p, q))))} equivale a ${c(`${code(not(p))} && ${code(not(q))}`)}.`, alt: bin('||', not(p), not(q)) }; },
  ];
  const n = 3;
  const truth = (e: Expr) => (evaluate(e, env) as { b: boolean }).b;
  for (let i = 0; i < n; i++) {
    for (let tries = 0; tries < 40; tries++) {
      const sh = d === 1 ? r.pick(shapes1)() : r.pick(shapes2)();
      // En el nivel intermedio, la lectura equivocada (sin precedencia o sin De Morgan) da otro resultado.
      const alt = (sh as { alt?: Expr }).alt;
      if (alt && truth(alt) === truth(sh.e)) continue;
      if (conds.some(x => code(x.e) === code(sh.e))) continue;
      conds.push(sh); break;
    }
  }
  if (conds.length < n) return null;
  const ts = conds.map(x => truth(x.e));
  if (ts.every(t => t) || ts.every(t => !t)) return null;
  const body: Stmt[] = [decl('int', ...vs.map((x, i) => [x, int(vals[i])] as [string, Expr]))];
  const parts: ProofPart[] = conds.map((x, i) => ({
    key: `c${i + 1}`, title: `Condición ${i + 1}`, prompt: `${c(code(x.e))}`,
    spec: { kind: 'choice', options: TF, correct: ts[i] ? 'v' : 'f' },
    answerTex: ts[i] ? 'v' : 'f',
  }));
  const steps: Step[] = [{ text: `Con ${vs.map((x, i) => c(`${x} = ${vals[i]}`)).join(', ')}, se evalúa cada comparación y después se combinan: ${c('!')} invierte el valor, ${c('&&')} es verdadera solo si ambas lo son y ${c('||')} si al menos una lo es. Precedencia: ${c('!')}, después ${c('&&')} y al final ${c('||')}.` }];
  conds.forEach((x, i) => {
    const inner = x.e.k === 'not' ? x.e.a : x.e;
    const parts = boolParts(inner, env);
    steps.push({ text: `**Condición ${i + 1}:** ${c(code(x.e))}. ${parts ? `${x.e.k === 'not' ? `Dentro del paréntesis: ${parts}; el paréntesis es ${truth(inner) ? 'verdadero' : 'falso'} y ${c('!')} lo invierte` : parts}.` : ''} ${x.note ?? ''} Resultado: **${ts[i] ? 'verdadera' : 'falsa'}**.`.replace(/\s+/g, ' ') });
  });
  return {
    ...base,
    prompt: 'Con los valores del programa, indica si cada condición es verdadera o falsa.',
    code: listing(body, true),
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}${ts.map((t, i) => `&\\text{Condición ${i + 1}: ${t ? 'verdadera' : 'falsa'}}`).join(' \\\\ ')}\\end{aligned}`,
    hints: [
      `Evalúa primero cada comparación (${c('<')}, ${c('==')}, ${c('!=')}…) con los valores de las variables; después combínalas.`,
      `${c('!')} se aplica antes que ${c('&&')}, y ${c('&&')} antes que ${c('||')}. ${c('!(p && q)')} equivale a ${c('!p || !q')}.`,
    ],
    steps,
  };
}

/** Nivel difícil: if cuyas condiciones incrementan variables a la derecha de && o ||. */
function shortCircuit(r: Rng, base: Base): Exercise | null {
  const vals = { i: r.int(1, 8), j: r.int(1, 8), k: 0 };
  const side = (x: 'i' | 'j') => bin(r.pick(['>', '<', '>='] as BinOp[]), inc(x, r.pick(['++', '--']), r.bool()), int(r.int(1, 9)));
  const lhs = (x: 'i' | 'j') => bin(r.pick(['>', '<', '==', '!='] as BinOp[]), v(x), int(r.int(1, 8)));
  const body: Stmt[] = [decl('int', ['i', int(vals.i)], ['j', int(vals.j)], ['k', int(0)])];
  for (let n = 0; n < 3; n++) {
    const [x, y] = r.shuffle(['i', 'j'] as const);
    const op = r.pick(['&&', '||'] as BinOp[]);
    const cnd = n === 2 && r.bool() ? bin(op, bin('>', v('k'), int(r.int(0, 2))), side(x)) : bin(op, lhs(y), side(x));
    body.push({ k: 'if', c: cnd, then: [set('k', int(r.int(1, 4)), r.pick(['+=', '*=']))], ...(r.bool(0.4) ? { els: [set('k', int(1), '-=')] } : {}) });
  }
  const { rows, res } = ifRows(body);
  const ns = run(body, { noShort: true });
  const names = ['i', 'j', 'k'];
  // El cortocircuito debe cambiar algo: alguna variable termina distinta si se evaluara todo.
  if (names.every(n => qOf(ns.env.get(n)).eq(qOf(res.env.get(n))))) return null;
  // Cada if se decide de las dos formas en el conjunto (al menos una vez verdadera y una falsa).
  if (!rows.some(x => x[2] === 'verdadera') || !rows.some(x => x[2] === 'falsa')) return null;
  const msg = `Recuerda el cortocircuito: en ${c('p && q')}, si ${c('p')} es falsa, ${c('q')} no se evalúa (y sus ${c('++')} o ${c('--')} no ocurren); en ${c('p || q')}, lo mismo si ${c('p')} es verdadera.`;
  const parts: ProofPart[] = names.map(n => {
    const val = res.env.get(n), alt = qOf(ns.env.get(n));
    return { key: n, title: `Valor de ${n}`, prompt: `El valor final de ${c(n)}.`, spec: numberSpec(qOf(val), c(n), alt.eq(qOf(val)) ? [] : [{ value: alt, message: msg }]), answerTex: valStr(val) };
  });
  return valuesExercise(base, {
    prompt: 'Al terminar el programa, ¿qué valor tiene cada variable? Ten en cuenta qué partes de cada condición llegan a evaluarse.',
    body, parts,
    hints: [
      `En ${c('p && q')}, si ${c('p')} es falsa el resultado ya es falso y ${c('q')} no se evalúa. En ${c('p || q')}, si ${c('p')} es verdadera, ${c('q')} no se evalúa.`,
      `Un ${c('++j')} o ${c('j--')} que no se evalúa no cambia ${c('j')}. Cuando sí se evalúa, el posfijo compara con el valor anterior y el prefijo con el nuevo.`,
    ],
    steps: [
      decisionStep(rows, 'Cada condición se evalúa de izquierda a derecha y se detiene en cuanto el resultado está decidido:'),
      { text: `Valores finales: ${names.map(n => c(`${n} = ${valStr(res.env.get(n))}`)).join(', ')}. Si se evaluaran ambos lados de cada condición, quedaría ${names.map(n => c(`${n} = ${valStr(ns.env.get(n))}`)).join(', ')}: la diferencia es el cortocircuito.` },
    ],
  });
}

export const pcLogic: Generator = {
  id: 'pc-logic',
  topic: 'conditionals',
  title: 'Operadores lógicos y cortocircuito',
  description: 'Valor de verdad de condiciones con &&, || y !, precedencia (&& antes que ||) y leyes de De Morgan; en el nivel difícil, cortocircuito con ++ y -- dentro de la condición.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      try {
        const ex = d === 3 ? shortCircuit(r, base) : truthExercise(r, base, d);
        if (ex) return ex;
      } catch { /* combinación no válida: se intenta otra */ }
    }
  },
};
