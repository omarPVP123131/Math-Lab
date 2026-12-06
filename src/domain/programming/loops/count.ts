// Conteo de iteraciones: cuántas veces se ejecuta el cuerpo de un ciclo y con qué valor queda el
// contador. Nivel normal: for con paso constante (i < b o i <= b). Nivel intermedio: ciclos que bajan, que
// multiplican o dividen el contador. Nivel difícil: ciclos anidados con límites que dependen del externo, o un
// while con dos variables que se acercan.
import type { Generator, ProofPart, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { bin, code, decl, int, run, set, step, v, valStr, type BinOp, type Expr, type Stmt } from '../lang';
import { c, numberSpec, qOf, stmtCode, traceTable, valuesExercise, type Base } from '../shared';

type Built = { body: Stmt[]; ask: string[]; explain: (res: ReturnType<typeof run>) => Step[] };

function simpleFor(r: Rng, d: number): Built {
  let init: number, cond: Expr, upd: Stmt;
  if (d === 1) {
    const a = r.int(0, 6), k = r.int(1, 4), b = a + r.int(6, 20);
    init = a; cond = bin(r.pick(['<', '<='] as BinOp[]), v('i'), int(b)); upd = k === 1 ? step('i') : set('i', int(k), '+=');
  } else {
    const kind = r.int(0, 2);
    if (kind === 0) { const a = r.int(15, 40), k = r.int(2, 5); init = a; cond = bin(r.pick(['>', '>='] as BinOp[]), v('i'), int(r.int(0, 8))); upd = set('i', int(k), '-='); }
    else if (kind === 1) { const m = r.pick([2, 3]); init = r.int(1, 3); cond = bin(r.pick(['<', '<='] as BinOp[]), v('i'), int(r.int(30, 200))); upd = set('i', int(m), '*='); }
    else { init = r.int(60, 500); cond = bin('>', v('i'), int(r.int(0, 3))); upd = set('i', int(r.pick([2, 3])), '/='); }
  }
  const loop: Stmt = { k: 'for', init: set('i', int(init)), c: cond, upd, body: [step('cont')], trace: { id: 'l', vars: ['i', 'cont'] } };
  const body: Stmt[] = [decl('int', ['cont', int(0)], ['i']), loop];
  return {
    body, ask: ['cont', 'i'],
    explain: res => {
      const rows = res.traces.l;
      const n = rows.filter(x => x.cond).length;
      return [
        { text: `El ${c('for')} asigna ${c(`i = ${init}`)} una sola vez; después, antes de cada vuelta evalúa ${c(code(cond))}, y al final de cada vuelta ejecuta ${c(stmtCode(upd).slice(0, -1))}. Se rastrea el ciclo:`, table: traceTable(rows, ['i', 'cont'], { cond: code(cond) }) },
        { text: `La condición es verdadera ${n} ${n === 1 ? 'vez' : 'veces'}: el cuerpo se ejecuta ${c(`cont = ${n}`)} veces. El ciclo termina cuando la condición es falsa por primera vez, con ${c(`i = ${valStr(res.env.get('i'))}`)}: ese es el valor que queda en ${c('i')}, el primero que no cumple la condición.` },
      ];
    },
  };
}

function nested(r: Rng): Built {
  const n = r.int(4, 7);
  if (r.bool(0.7)) {
    const kind = r.int(0, 3);
    const [jInit, jCond]: [Expr, Expr] = kind === 0 ? [v('i'), bin('<', v('j'), int(n))]
      : kind === 1 ? [int(0), bin('<=', v('j'), v('i'))]
      : kind === 2 ? [bin('+', v('i'), int(1)), bin('<', v('j'), int(n))]
      : [int(0), bin('<', v('j'), bin('*', int(2), v('i')))];
    const inner: Stmt = { k: 'for', init: set('j', jInit), c: jCond, upd: step('j'), body: [step('cont')] };
    const outer: Stmt = { k: 'for', init: set('i', int(0)), c: bin('<', v('i'), int(n)), upd: step('i'), body: [inner] };
    const body: Stmt[] = [decl('int', ['cont', int(0)], ['i'], ['j', int(0)]), outer];
    return {
      body, ask: ['cont', 'i', 'j'],
      explain: res => {
        const rows: string[][] = [];
        let total = 0;
        for (let i = 0; i < n; i++) {
          const k = run([decl('int', ['cont', int(0)], ['i', int(i)], ['j']), inner]).env.get('cont');
          total += Number(qOf(k).n);
          rows.push([`${i}`, `${c(`j = ${code(jInit).replace('i', String(i))}`)} mientras ${c(code(jCond).replace(/\bi\b/, String(i)))}`, valStr(k)]);
        }
        return [
          { text: `Por cada valor de ${c('i')} (de 0 a ${n - 1}), el ciclo interno se ejecuta completo. Se cuentan sus vueltas para cada ${c('i')}:`, table: { head: [c('i'), 'Ciclo interno', 'Vueltas'], rows } },
          { text: `En total, ${c('cont')} se incrementa ${rows.map(x => x[2]).join(' + ')} = ${total} veces. Al terminar, ${c('i')} vale ${n} (el primer valor con ${c(`i < ${n}`)} falsa) y ${c('j')} conserva el valor con que terminó la última ejecución del ciclo interno: ${c(valStr(res.env.get('j')))}.` },
        ];
      },
    };
  }
  const a = r.int(0, 10), b = a + r.int(15, 40), p = r.int(2, 5), q = r.int(1, 4);
  const loop: Stmt = { k: 'while', c: bin('<', v('a'), v('b')), body: [set('a', int(p), '+='), set('b', int(q), '-='), step('cont')], trace: { id: 'w', vars: ['a', 'b', 'cont'] } };
  const body: Stmt[] = [decl('int', ['a', int(a)], ['b', int(b)], ['cont', int(0)]), loop];
  return {
    body, ask: ['cont', 'a', 'b'],
    explain: res => [
      { text: `En cada vuelta ${c('a')} aumenta ${p} y ${c('b')} disminuye ${q}: la distancia ${c('b - a')} se reduce ${p + q}. Se rastrea el ciclo:`, table: traceTable(res.traces.w, ['a', 'b', 'cont'], { cond: 'a < b' }) },
      { text: `El ciclo se detiene cuando ${c('a < b')} es falsa por primera vez: ${c(`cont = ${valStr(res.env.get('cont'))}`)}, ${c(`a = ${valStr(res.env.get('a'))}`)}, ${c(`b = ${valStr(res.env.get('b'))}`)}.` },
    ],
  };
}

export const plCount: Generator = {
  id: 'pl-count',
  topic: 'loops',
  title: 'Conteo de iteraciones',
  description: 'Cuántas veces se ejecuta el cuerpo de un ciclo y con qué valor queda el contador: for con paso constante, ciclos que bajan, multiplican o dividen, ciclos anidados con límites que dependen del externo y while con dos variables.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 3 ? nested(r) : simpleFor(r, d);
      try {
        const res = run(b.body);
        const n = Number(qOf(res.env.get('cont')).n);
        if (n < 2 || n > 40) continue;
        return make(base, b, res);
      } catch { continue; }
    }
  },
};

function make(base: Base, b: Built, res: ReturnType<typeof run>) {
  const parts: ProofPart[] = b.ask.map(n => ({
    key: n, title: n === 'cont' ? 'Vueltas (cont)' : `Valor de ${n}`, prompt: n === 'cont' ? `El valor final de ${c('cont')} (vueltas del cuerpo más interno).` : `El valor final de ${c(n)}.`,
    spec: numberSpec(qOf(res.env.get(n)), c(n), n === 'cont' ? [{ value: qOf(res.env.get(n)).add(Q.ONE), message: 'Cuenta una vuelta de más: la última evaluación de la condición es falsa y en ella no se ejecuta el cuerpo.' }] : []),
    answerTex: valStr(res.env.get(n)),
  }));
  return valuesExercise(base, {
    prompt: 'Al terminar el programa, ¿qué valor tiene cada variable?',
    body: b.body, parts,
    hints: [
      `El cuerpo se ejecuta mientras la condición sea verdadera; la última evaluación (la que es falsa) no ejecuta el cuerpo, pero el contador del ${c('for')} ya se actualizó antes de ella.`,
      'Haz una tabla con los valores del contador en cada evaluación de la condición; si son muchos, busca el patrón (cuántos múltiplos del paso caben en el intervalo).',
    ],
    steps: b.explain(res),
  });
}
