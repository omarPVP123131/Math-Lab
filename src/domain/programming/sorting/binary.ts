// Búsqueda binaria: el programa imprime lo, mid y hi en cada vuelta. Nivel normal: el valor está en el arreglo.
// Nivel intermedio: no está; se imprime también dónde iría (lo al terminar). Nivel difícil: una función que busca la
// primera aparición en un arreglo con repetidos (al encontrarlo sigue buscando a la izquierda) e imprime los
// mid que visita.
// Trampas: redondear mid hacia arriba (la división entera trunca), while (lo < hi), que no revisa el último
// intervalo de un elemento, y detenerse en la primera coincidencia cuando se busca la primera aparición.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, call, decl, fn, print, ret, run, set, v, type Expr, type Func, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { BIN_COND, BIN_MID, HI, LO, MID, N, binBody, binRows, brk, iff, k, sortedDistinct, whileS, type BinParts, type BinRow } from './lib';

interface Built {
  prog: Program;
  explain: string;
  hint: string;
  tables: { text: string; rows: BinRow[] }[];
  traps: { prog: Program; message: string }[];
}

const UP = bin('/', bin('+', bin('+', LO, HI), k(1)), k(2));
const LT = bin('<', LO, HI);
const MSG_UP = 'Esa sería la salida si mid se redondeara hacia arriba. La división entera trunca: (lo + hi) / 2 con lo + hi impar se queda con la parte entera, por ejemplo (0 + 7) / 2 = 3.';
const MSG_LT = `Esa sería la salida con ${c('while (lo < hi)')}: cuando el intervalo se reduce a un solo elemento (lo == hi), el ciclo terminaría sin revisarlo.`;

/** Búsqueda en main que imprime lo, mid y hi en cada vuelta. */
function mainProg(a: number[], x: number, p: BinParts, insert: boolean): Program {
  return { funcs: [], main: [
    arr('a', a), decl('int', ['n', k(a.length)], ['x', k(x)]),
    decl('int', ['lo', k(0)], ['hi', bin('-', N, k(1))], ['pos', k(-1)]),
    whileS(p.cond ?? BIN_COND, binBody(p, [set('pos', MID), brk], [print(true, 'lo = ', LO, ', mid = ', MID, ', hi = ', HI)])),
    print(true, 'pos = ', v('pos')),
    ...(insert ? [print(true, 'lo al terminar = ', LO)] : []),
  ] };
}

function level1(r: Rng): Built {
  const n = r.int(8, 12);
  const a = sortedDistinct((lo, hi) => r.int(lo, hi), n, 60);
  let i: number;
  do i = r.int(0, n - 1); while (binRows(a, a[i]).rows.length < 3);
  const x = a[i];
  const t = binRows(a, x);
  return {
    prog: mainProg(a, x, {}, false),
    explain: `La búsqueda binaria solo funciona en un arreglo ordenado. ${c('lo')} y ${c('hi')} delimitan la parte donde aún puede estar ${x}; cada vuelta mira el centro ${c('mid = (lo + hi) / 2')} (división entera) y descarta la mitad donde no puede estar. ${x} se encuentra en la vuelta ${t.rows.length}, en la posición ${t.pos}: ${t.rows.length} comparaciones en lugar de las ${t.pos + 1} de una búsqueda lineal.`,
    hint: 'En cada vuelta calcula mid con división entera y compara a[mid] con x.',
    tables: [{ text: `Vueltas del while (${c('a[mid]')} frente a ${c(`x = ${x}`)}):`, rows: t.rows }],
    traps: [{ prog: mainProg(a, x, { mid: UP }, false), message: MSG_UP }, { prog: mainProg(a, x, { cond: LT }, false), message: MSG_LT }],
  };
}

function level2(r: Rng): Built {
  const n = r.int(10, 15);
  const a = sortedDistinct((lo, hi) => r.int(lo, hi), n, 80);
  let x: number;
  do x = r.int(a[0] - 3, a[n - 1] + 3); while (a.includes(x) || x < 0);
  const t = binRows(a, x);
  return {
    prog: mainProg(a, x, {}, true),
    explain: `${x} no está en el arreglo. Cada vuelta descarta la mitad donde no puede estar, hasta que el intervalo queda vacío (${c('lo > hi')}) y el while termina con ${c('pos = -1')}. Al terminar, ${c('lo')} = ${t.lo} es justo la posición donde habría que insertar ${x} para que el arreglo siguiera ordenado${t.lo === n ? ' (al final del arreglo)' : `: a la izquierda de ${c(`a[${t.lo}]`)} = ${a[t.lo]}`}.`,
    hint: 'Sigue hasta que lo sea mayor que hi; la última línea usa el lo final.',
    tables: [{ text: `Vueltas del while (${c('a[mid]')} frente a ${c(`x = ${x}`)}):`, rows: t.rows }],
    traps: [{ prog: mainProg(a, x, { mid: UP }, true), message: MSG_UP }, { prog: mainProg(a, x, { cond: LT }, true), message: MSG_LT }],
  };
}

/** int primera(int a[], int n, int x): imprime los mid que visita y devuelve la primera aparición de x, o -1. */
function primera(stopAtMatch: boolean, mid?: Expr): Func {
  const body: Stmt[] = [
    decl('int', ['mid', mid ?? BIN_MID]),
    print(false, MID, ' '),
    ...(stopAtMatch
      ? [iff(bin('==', at('a', MID), v('x')), [print(true), ret(MID)]), iff(bin('<', at('a', MID), v('x')), [set('lo', bin('+', MID, k(1)))], [set('hi', bin('-', MID, k(1)))])]
      : [iff(bin('>=', at('a', MID), v('x')), [iff(bin('==', at('a', MID), v('x')), [set('r', MID)]), set('hi', bin('-', MID, k(1)))], [set('lo', bin('+', MID, k(1)))])]),
  ];
  return fn('primera', 'int', [['int[]', 'a'], ['int', 'n'], ['int', 'x']], [
    decl('int', ['lo', k(0)], ['hi', bin('-', N, k(1))], ['r', k(-1)]),
    whileS(BIN_COND, body),
    print(true),
    ret(v('r')),
  ]);
}

function level3(r: Rng): Built {
  for (;;) {
    const n = r.int(10, 14);
    const base = sortedDistinct((lo, hi) => r.int(lo, hi), n - 3, 50);
    const x = base[r.int(1, base.length - 2)];
    const a = [...base, x, x, x].sort((p, q) => p - q);
    let y: number;
    do y = r.int(a[0], a[n - 1]); while (y === x);
    // La búsqueda clásica debe dar otra posición para que la trampa sea distinta.
    if (binRows(a, x).pos === binRows(a, x, true).pos) continue;
    const mk = (stop: boolean, mid?: Expr): Program => ({ funcs: [primera(stop, mid)], main: [
      arr('a', a), decl('int', ['n', k(n)]),
      decl('int', ['p', call('primera', v('a'), N, k(x))]),
      print(true, `primera(${x}) = `, v('p')),
      decl('int', ['q', call('primera', v('a'), N, k(y))]),
      print(true, `primera(${y}) = `, v('q')),
    ] });
    const tx = binRows(a, x, true), ty = binRows(a, y, true);
    return {
      prog: mk(false),
      explain: `${x} aparece ${a.filter(z => z === x).length} veces (posiciones ${a.map((z, q) => (z === x ? q : -1)).filter(q => q >= 0).join(', ')}). Cuando ${c('a[mid]')} es igual a ${c('x')}, la función guarda ${c('mid')} en ${c('r')} pero no se detiene: sigue buscando a la izquierda (${c('hi = mid - 1')}) por si hay una aparición anterior. Así el while siempre llega a ${c('lo > hi')}, y ${c('r')} queda con la primera aparición (o −1 si no hay ninguna).`,
      hint: 'Al encontrar x, guarda la posición y sigue buscando a la izquierda.',
      tables: [{ text: `Llamada ${c(`primera(a, n, ${x})`)}:`, rows: tx.rows }, { text: `Llamada ${c(`primera(a, n, ${y})`)}:`, rows: ty.rows }],
      traps: [
        { prog: mk(true), message: 'Esa sería la salida de la búsqueda binaria clásica, que se detiene en la primera coincidencia: con repetidos encuentra alguna aparición, no necesariamente la primera.' },
        { prog: mk(false, UP), message: MSG_UP },
      ],
    };
  }
}

export const poBinary: Generator = {
  id: 'po-binary',
  topic: 'sorting',
  title: 'Búsqueda binaria',
  description: 'Salida de programas con búsqueda binaria en un arreglo ordenado, que imprimen lo, mid y hi en cada vuelta: un valor que está (normal); uno que no está, con la posición donde iría (intermedio); la primera aparición en un arreglo con repetidos, que sigue buscando a la izquierda al encontrarlo (difícil). Trampas: redondear mid hacia arriba, while (lo < hi) y detenerse en la primera coincidencia.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let main: string;
      try { main = run(b.prog).out.replace(/\n+$/, ''); } catch { continue; }
      const traps = b.traps.flatMap(t => { try { const o = run(t.prog).out.replace(/\n+$/, ''); return o !== main ? [{ expected: o, message: t.message }] : []; } catch { return []; } });
      if (!traps.length) continue;
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (): Step[] => [
    { text: b.explain },
    ...b.tables.map(t => ({ text: t.text, table: { head: ['#', c('lo'), c('hi'), c('mid'), c('a[mid]'), 'Decisión'], rows: t.rows.map((x, q) => [`${q + 1}`, `${x.lo}`, `${x.hi}`, `${x.mid}`, `${x.v}`, x.what]) } })),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Haz una tabla con lo, hi, mid y a[mid] en cada vuelta; el ciclo sigue mientras lo <= hi.'],
    steps,
    traps,
  });
}
