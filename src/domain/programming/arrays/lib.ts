// Piezas comunes de «Arreglos y cadenas»: ciclos for sobre índices, textos de arreglos y la tabla de
// índices de una cadena.
import type { Step, TableSpec } from '../../types';
import type { Rng } from '../../rng';
import { bin, decl, int, v, type BinOp, type Expr, type Stmt, type Trace } from '../lang';
import { c } from '../shared';

export const I = v('i'), N = v('n');
export const k = (x: number) => int(x);
export const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });

/** for (int i = from; i op to; upd) { body } */
export function forI(from: Expr, op: BinOp, to: Expr, body: Stmt[], o: { down?: boolean; by?: number; trace?: Trace; name?: string } = {}): Stmt {
  const name = o.name ?? 'i';
  const by = o.by ?? 1;
  const upd: Stmt = by === 1 ? { k: 'step', name, op: o.down ? '--' : '++' } : { k: 'set', name, op: o.down ? '-=' : '+=', e: int(by) };
  return { k: 'for', init: decl('int', [name, from]), c: bin(op, v(name), to), upd, body, ...(o.trace ? { trace: o.trace } : {}) };
}
/** for (int i = 0; i < n; i++) */
export const each = (body: Stmt[], trace?: Trace) => forI(k(0), '<', N, body, { trace });

/** «{3, 1, 4}» */
export const arrText = (a: number[]) => `{${a.join(', ')}}`;
/** Arreglo de `n` enteros distintos o no, en [lo, hi]. */
export function values(r: Rng, n: number, lo: number, hi: number, distinct = false): number[] {
  if (!distinct) return Array.from({ length: n }, () => r.int(lo, hi));
  const pool = r.shuffle(Array.from({ length: hi - lo + 1 }, (_, j) => lo + j));
  return pool.slice(0, n);
}

/** Tabla «índice → carácter» de una cadena (con su código ASCII si `ascii`). */
export function charTable(s: string, ascii = false): TableSpec {
  const show = (ch: string) => (ch === ' ' ? '(espacio)' : c(`'${ch}'`));
  // Una fila por carácter: una tabla horizontal no cabe con cadenas largas (ni en móvil).
  return {
    head: ['Índice', 'Carácter', ...(ascii ? ['ASCII'] : [])],
    rows: [...s].map((ch, j) => [`${j}`, show(ch), ...(ascii ? [`${ch.charCodeAt(0)}`] : [])]),
  };
}
export const charStep = (s: string, n: string, ascii = false): Step => ({
  text: `La cadena ${c(`"${s}"`)} tiene ${s.length} caracteres (${c(n)} = ${s.length}); sus índices van de 0 a ${s.length - 1}.${ascii ? ' Los caracteres son números: su código ASCII.' : ''}`,
  table: charTable(s, ascii),
});

/** Palabras en minúsculas, sin acentos (los programas son ASCII). */
export const WORDS = ['programa', 'arreglo', 'cadena', 'funcion', 'variable', 'ciclo', 'memoria', 'indice', 'caracter', 'compilador', 'lenguaje', 'recursion', 'algoritmo', 'entero', 'puntero', 'clase', 'objeto', 'datos', 'teclado', 'pantalla'];
export const PALINDROMES = ['radar', 'oso', 'reconocer', 'anilina', 'salas', 'somos', 'rotor', 'ala', 'sometemos', 'neuquen'];
