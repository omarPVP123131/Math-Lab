// Funciones de uso común en los ejercicios de «Funciones y recursión»: cada una se escribe igual en C,
// C++ y Java (solo int, parámetros por valor). Los nombres están en español para no chocar con funciones
// de la biblioteca estándar (max, swap, pow o abs en C++ con using namespace std, o las integradas de gcc).
import type { Step, TableSpec } from '../../types';
import { bin, call, decl, fn, int, neg, ret, set, step, v, valStr, type CallRow, type Expr, type Func, type Stmt } from '../lang';
import { c } from '../shared';

export const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
const N = v('n');

/** Función de un parámetro con un valor de retorno, más una descripción para la solución. */
export interface Lib { f: Func; what: string }

/** Funciones sin ciclos (nivel normal). */
export const simple = {
  cuadrado: (): Lib => ({ f: fn('cuadrado', 'int', [['int', 'x']], [ret(bin('*', v('x'), v('x')))]), what: 'devuelve el cuadrado de su argumento' }),
  mayor: (): Lib => ({ f: fn('mayor', 'int', [['int', 'a'], ['int', 'b']], [iff(bin('>', v('a'), v('b')), [ret(v('a'))]), ret(v('b'))]), what: 'devuelve el mayor de sus dos argumentos' }),
  menor: (): Lib => ({ f: fn('menor', 'int', [['int', 'a'], ['int', 'b']], [iff(bin('<', v('a'), v('b')), [ret(v('a'))]), ret(v('b'))]), what: 'devuelve el menor de sus dos argumentos' }),
  absoluto: (): Lib => ({ f: fn('absoluto', 'int', [['int', 'x']], [iff(bin('<', v('x'), int(0)), [ret(neg(v('x')))]), ret(v('x'))]), what: 'devuelve el valor absoluto' }),
  lineal: (a: number, b: number): Lib => ({ f: fn('f', 'int', [['int', 'x']], [ret(b === 0 ? bin('*', int(a), v('x')) : bin(b > 0 ? '+' : '-', bin('*', int(a), v('x')), int(Math.abs(b))))]), what: `devuelve ${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)}` }),
  signo: (): Lib => ({ f: fn('signo', 'int', [['int', 'x']], [iff(bin('>', v('x'), int(0)), [ret(int(1))], [iff(bin('<', v('x'), int(0)), [ret(int(-1))], [ret(int(0))])])]), what: 'devuelve 1, −1 o 0 según el signo' }),
};

/** Funciones con un ciclo (nivel intermedio). */
export const looped = {
  sumaHasta: (): Lib => ({ f: fn('sumaHasta', 'int', [['int', 'n']], [decl('int', ['s', int(0)]), { k: 'for', init: decl('int', ['i', int(1)]), c: bin('<=', v('i'), N), upd: step('i'), body: [set('s', v('i'), '+=')] }, ret(v('s'))]), what: 'suma los enteros de 1 a n' }),
  factorial: (): Lib => ({ f: fn('factorial', 'int', [['int', 'n']], [decl('int', ['p', int(1)]), { k: 'for', init: decl('int', ['i', int(2)]), c: bin('<=', v('i'), N), upd: step('i'), body: [set('p', v('i'), '*=')] }, ret(v('p'))]), what: 'calcula n! con un ciclo' }),
  potencia: (): Lib => ({ f: fn('potencia', 'int', [['int', 'b'], ['int', 'e']], [decl('int', ['p', int(1)]), { k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), v('e')), upd: step('i'), body: [set('p', v('b'), '*=')] }, ret(v('p'))]), what: 'multiplica b por sí mismo e veces' }),
  sumaDigitos: (): Lib => ({ f: fn('sumaDigitos', 'int', [['int', 'n']], [decl('int', ['s', int(0)]), { k: 'while', c: bin('>', N, int(0)), body: [set('s', bin('%', N, int(10)), '+='), set('n', int(10), '/=')] }, ret(v('s'))]), what: 'suma las cifras de n' }),
  divisores: (): Lib => ({ f: fn('divisores', 'int', [['int', 'n']], [decl('int', ['k', int(0)]), { k: 'for', init: decl('int', ['i', int(1)]), c: bin('<=', v('i'), N), upd: step('i'), body: [iff(bin('==', bin('%', N, v('i')), int(0)), [step('k')])] }, ret(v('k'))]), what: 'cuenta los divisores de n' }),
  esPrimo: (): Lib => ({ f: fn('esPrimo', 'int', [['int', 'n']], [iff(bin('<', N, int(2)), [ret(int(0))]), { k: 'for', init: decl('int', ['i', int(2)]), c: bin('<=', bin('*', v('i'), v('i')), N), upd: step('i'), body: [iff(bin('==', bin('%', N, v('i')), int(0)), [ret(int(0))])] }, ret(int(1))]), what: 'devuelve 1 si n es primo y 0 si no; el return dentro del ciclo termina la función de inmediato' }),
  mcd: (): Lib => ({ f: fn('mcd', 'int', [['int', 'a'], ['int', 'b']], [{ k: 'while', c: bin('!=', v('b'), int(0)), body: [decl('int', ['t', bin('%', v('a'), v('b'))]), set('a', v('b')), set('b', v('t'))] }, ret(v('a'))]), what: 'calcula el máximo común divisor con el algoritmo de Euclides' }),
  invierte: (): Lib => ({ f: fn('invierte', 'int', [['int', 'n']], [decl('int', ['r', int(0)]), { k: 'while', c: bin('>', N, int(0)), body: [set('r', bin('+', bin('*', v('r'), int(10)), bin('%', N, int(10)))), set('n', int(10), '/=')] }, ret(v('r'))]), what: 'invierte las cifras de n' }),
};

/** Argumentos de una fila de llamadas: «5», «12, 18». */
const argsText = (row: CallRow) => row.args.map(a => (typeof a === 'string' ? a : valStr(a))).join(', ');

/**
 * Tabla de llamadas en el orden en que empiezan; la sangría (·) indica la profundidad. Si `out`, la
 * columna «Imprime» muestra lo que sale en pantalla durante cada llamada (incluidas las internas).
 */
export function callTable(calls: CallRow[], o: { max?: number; out?: boolean; from?: number } = {}): TableSpec {
  const max = o.max ?? 18;
  const rows = calls.filter(r => r.depth >= (o.from ?? 1));
  const shown = rows.length > max ? [...rows.slice(0, max - 2), null, rows[rows.length - 1]] : rows;
  const head = ['#', 'Llamada', 'Devuelve', ...(o.out ? ['Imprime'] : [])];
  const printed = (r: CallRow) => { const d = r.outAfter.slice(r.outBefore.length); return d ? c(d.replace(/\n/g, '↵')) : '—'; };
  return {
    head,
    rows: shown.map(r => r === null ? head.map(() => '…')
      : [`${calls.indexOf(r) + 1}`, `${'· '.repeat(r.depth - 1)}${c(`${r.f}(${argsText(r)})`)}`, r.thrown ? `lanza ${c(r.thrown)}` : r.retText ? c(r.retText) : r.ret ? c(valStr(r.ret)) : '(void)', ...(o.out ? [printed(r)] : [])]),
  };
}

/** Paso con la tabla de llamadas. */
export const callsStep = (text: string, calls: CallRow[], o: Parameters<typeof callTable>[1] = {}): Step => ({ text, table: callTable(calls, o) });

/** Llamada `f(args)` con argumentos literales o expresiones. */
export const callOf = (f: Func, ...args: (number | Expr)[]): Expr => call(f.name, ...args.map(a => (typeof a === 'number' ? int(a) : a)));
