// Explicación de las decisiones de un programa (if y switch) para los pasos de la solución.
import type { Step } from '../../types';
import { code, evaluate, run, substitute, valStr, varsIn, type RunResult, type Stmt, type Val, type Expr } from '../lang';
import { c } from '../shared';

/** Condición con los valores sustituidos: «x > y» con x = 7, y = 12 → «7 > 12». */
export function condWith(e: Expr, env: Map<string, Val>): string {
  const vs = varsIn(e);
  const base = vs.length ? `${c(code(e))} con ${vs.map(n => c(`${n} = ${valStr(env.get(n))}`)).join(', ')}: ${c(code(substitute(e, env)))}` : c(code(e));
  const parts = boolParts(e, env);
  return parts ? `${base}; ${parts}` : base;
}

/** Valor de cada operando de && o || (de izquierda a derecha, hasta donde llega el cortocircuito). */
export function boolParts(e: Expr, env: Map<string, Val>): string | null {
  if (e.k !== 'bin' || (e.op !== '&&' && e.op !== '||')) return null;
  const op = e.op;
  const ops: Expr[] = [];
  const flat = (x: Expr) => { if (x.k === 'bin' && x.op === op) { flat(x.a); flat(x.b); } else ops.push(x); };
  flat(e);
  const out: string[] = [];
  for (let i = 0; i < ops.length; i++) {
    const b = (evaluate(ops[i], env) as { b: boolean }).b;
    out.push(`${c(code(substitute(ops[i], env)))} es ${b ? 'verdadera' : 'falsa'}`);
    if (b === (op === '||') && i < ops.length - 1) { out.push(`lo demás no se evalúa (cortocircuito de ${c(op)})`); break; }
  }
  return out.join(', ');
}

/** Una fila por cada if evaluado, en el orden de ejecución: condición, resultado y qué se ejecuta. */
export function ifRows(body: Stmt[], max = 14): { rows: string[][]; res: RunResult } {
  const rows: string[][] = [];
  const res = run(body, {
    onIf: (s, taken, before) => {
      const next = !taken
        ? s.els && s.els.length === 1 && s.els[0].k === 'if' ? 'se evalúa el siguiente `else if`'
          : s.els ? 'el bloque `else`' : 'nada (no hay `else`)'
        : 'su bloque';
      rows.push([`${rows.length + 1}`, condWith(s.c, before), taken ? 'verdadera' : 'falsa', next]);
    },
  });
  if (rows.length > max) rows.splice(max - 1, rows.length - max, rows[0].map(() => '…'));
  return { rows, res };
}

/** Paso con la tabla de decisiones. */
export const decisionStep = (rows: string[][], text = 'Se evalúa cada condición con los valores que tienen las variables en ese momento:'): Step =>
  ({ text, table: { head: ['#', 'Condición', 'Resultado', 'Se ejecuta'], rows } });
