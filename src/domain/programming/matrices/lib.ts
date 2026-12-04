// Piezas comunes de «Matrices»: dos for anidados sobre filas y columnas, la impresión de una matriz y su
// tabla con los índices de fila y columna.
import type { Step, TableSpec } from '../../types';
import type { Rng } from '../../rng';
import { Q } from '../../../core/numbers/rational';
import { at2, bin, decl, int, print, v, type BinOp, type Expr, type Stmt } from '../lang';

export const I = v('i'), J = v('j'), F = v('filas'), C = v('cols');
export const k = (x: number) => int(x);
export const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
export const inc = (name: string): Stmt => ({ k: 'step', name, op: '++' });

/** for (int name = from; name op to; name++) { body } */
export function loop(name: string, from: Expr, op: BinOp, to: Expr, body: Stmt[]): Stmt {
  return { k: 'for', init: decl('int', [name, from]), c: bin(op, v(name), to), upd: { k: 'step', name, op: '++' }, body };
}
/** Recorrido por filas: for i < filas { for j < cols { body } after }. */
export const byRows = (body: Stmt[], after: Stmt[] = [], rows: Expr = F, cols: Expr = C) => loop('i', k(0), '<', rows, [loop('j', k(0), '<', cols, body), ...after]);
/** Imprime la matriz `name`, una fila por línea. */
export const printMat = (name: string, rows: Expr = F, cols: Expr = C) => byRows([print(false, at2(name, I, J), ' ')], [print(true)], rows, cols);

/** Matriz de valores en [lo, hi]. */
export const matValues = (r: Rng, rows: number, cols: number, lo: number, hi: number) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(lo, hi)));
/** Texto de la salida de printMat. */
export const matOut = (m: number[][]) => m.map(row => row.join(' ') + ' ').join('\n');
export const transpose = (m: number[][]) => m[0].map((_, j) => m.map(row => row[j]));
export const toNums = (m: Q[][]) => m.map(row => row.map(q => Number(q.n)));

/** Tabla de una matriz con los índices de fila y columna. */
export function gridTable(m: number[][], caption?: string): TableSpec {
  return {
    head: ['', ...m[0].map((_, j) => `j = ${j}`)],
    rows: m.map((row, i) => [`i = ${i}`, ...row.map(x => `${x}`)]),
    ...(caption ? { caption } : {}),
  };
}
export const gridStep = (text: string, m: number[][]): Step => ({ text, table: gridTable(m) });
