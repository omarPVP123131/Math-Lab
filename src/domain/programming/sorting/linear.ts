// Búsqueda lineal. Nivel normal: buscar x de izquierda a derecha contando comparaciones, con break (primera
// aparición) o sin él (última). Nivel intermedio: funciones busca (devuelve la posición o -1) y cuenta; o la versión
// con el error clásico de devolver -1 en el else dentro del ciclo. Nivel difícil: búsqueda en un arreglo ordenado
// que se detiene en el primer elemento que no es menor que x, con el cortocircuito de i < n && a[i] < x.
// Trampas: con o sin break, posiciones contadas desde 1, la función con o sin el error y < frente a <=.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, call, decl, fn, print, ret, run, set, v, type Func, type Program } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { I, N, brk, each, forI, iff, inc, k, values, whileS } from './lib';

interface Built {
  prog: Program;
  explain: string;
  hint: string;
  table?: { text: string; head: string[]; rows: string[][] };
  calls?: boolean;
  traps: { prog: Program; message: string }[];
}

function level1(r: Rng): Built {
  const n = r.int(7, 9);
  let a: number[], x: number;
  const present = r.int(0, 3) > 0;
  do {
    a = values(r, n, 1, 15);
    x = present ? a[r.int(1, n - 2)] : r.int(1, 15);
  } while (present ? a.filter(y => y === x).length !== 2 || a[0] === x : a.includes(x));
  const first = r.bool();
  const mk = (withBreak: boolean, plus = false): Program => ({ funcs: [], main: [
    arr('a', a), decl('int', ['n', k(n)], ['x', k(x)], ['pos', k(-1)], ['comparaciones', k(0)]),
    each([inc('comparaciones'), iff(bin('==', at('a', I), v('x')), [set('pos', plus ? bin('+', I, k(1)) : I), ...(withBreak ? [brk] : [])])]),
    print(true, 'pos = ', v('pos')),
    print(true, 'comparaciones = ', v('comparaciones')),
  ] });
  const idx = a.map((y, q) => (y === x ? q : -1)).filter(q => q >= 0);
  const stop = first && idx.length ? idx[0] : n - 1;
  const rows = a.slice(0, stop + 1).map((y, q) => [`${q}`, `${y}`, y === x ? `sí: pos = ${q}${first ? ' y break' : ''}` : 'no']);
  return {
    prog: mk(first),
    explain: !present
      ? `${x} no está en el arreglo: el ciclo compara los ${n} elementos, ninguno es igual y ${c('pos')} se queda en −1, el valor que indica «no encontrado» (−1 no es una posición válida).`
      : first
        ? `El ciclo compara ${c('a[i]')} con ${x} de izquierda a derecha. ${x} aparece en las posiciones ${idx.join(' y ')}; en la primera, ${c('pos')} toma el índice y el ${c('break')} termina el ciclo: se encuentra la primera aparición, con ${idx[0] + 1} comparaciones.`
        : `El ciclo compara ${c('a[i]')} con ${x} de izquierda a derecha. ${x} aparece en las posiciones ${idx.join(' y ')}, y como no hay ${c('break')}, el ciclo sigue hasta el final: la segunda vez ${c('pos')} se sobrescribe y queda la última aparición. Siempre hace ${n} comparaciones.`,
    hint: first ? 'El break sale del ciclo en cuanto encuentra el valor.' : 'Sin break, el ciclo recorre todo el arreglo aunque ya haya encontrado el valor.',
    table: { text: 'Comparaciones, una por vuelta (las posiciones empiezan en 0):', head: [c('i'), c('a[i]'), `¿${c(`a[i] == ${x}`)}?`], rows },
    traps: [
      { prog: mk(!first), message: first ? 'Esa sería la salida sin el break: el ciclo seguiría y pos quedaría en la última aparición.' : 'Esa sería la salida con un break: sin él, el ciclo no se detiene en la primera aparición y pos se sobrescribe.' },
      ...(present ? [{ prog: mk(first, true), message: 'Las posiciones de un arreglo empiezan en 0: el primer elemento es a[0].' }] : []),
    ],
  };
}

const busca = (bug: boolean): Func => fn('busca', 'int', [['int[]', 'a'], ['int', 'n'], ['int', 'x']], [
  each([iff(bin('==', at('a', I), v('x')), [ret(I)], bug ? [ret(k(-1))] : undefined)]),
  ret(k(-1)),
]);
const cuenta: Func = fn('cuenta', 'int', [['int[]', 'a'], ['int', 'n'], ['int', 'x']], [
  decl('int', ['c', k(0)]),
  each([iff(bin('==', at('a', I), v('x')), [inc('c')])]),
  ret(v('c')),
]);

function level2(r: Rng): Built {
  const n = r.int(7, 9);
  let a: number[], dup: number, single: number, absent: number;
  for (;;) {
    a = values(r, n, 1, 20);
    const counts = new Map<number, number>();
    for (const y of a) counts.set(y, (counts.get(y) ?? 0) + 1);
    const dups = [...counts].filter(([, q]) => q >= 2).map(([y]) => y), singles = [...counts].filter(([, q]) => q === 1).map(([y]) => y);
    if (!dups.length || singles.length < 2) continue;
    dup = r.pick(dups); single = r.pick(singles.filter(y => y !== a[0]).length ? singles.filter(y => y !== a[0]) : singles);
    do absent = r.int(1, 20); while (a.includes(absent));
    break;
  }
  const bug = r.int(0, 2) === 0;
  // Con el error, buscar a[0] es el único caso que «funciona»: conviene que aparezca.
  if (bug && a.filter(y => y === a[0]).length === 1) single = a[0];
  const qs = r.shuffle([dup, single, absent]);
  const mk = (b: boolean): Program => ({ funcs: [busca(b), cuenta], main: [
    arr('a', a), decl('int', ['n', k(n)]),
    ...qs.map(q => print(true, `busca(${q}) = `, call('busca', v('a'), N, k(q)))),
    print(true, `cuenta(${dup}) = `, call('cuenta', v('a'), N, k(dup))),
  ] });
  return {
    prog: mk(bug),
    explain: bug
      ? `La función tiene el error clásico de la búsqueda lineal: el ${c('else return -1;')} está dentro del ciclo, así que en la primera vuelta siempre devuelve algo. Si ${c('a[0]')} es ${c('x')} devuelve 0; si no, −1 sin mirar el resto del arreglo. El ${c('return -1;')} debe ir después del ciclo, cuando ya se revisaron todos. ${c('cuenta')} sí recorre todo y suma 1 por cada aparición.`
      : `${c('busca')} devuelve en cuanto encuentra el valor (el ${c('return')} sale de la función y del ciclo), así que con repetidos da la primera aparición; si el ciclo termina sin encontrarlo, devuelve −1. ${c('cuenta')} no se detiene: recorre todo y suma 1 por cada aparición de ${dup}.`,
    hint: bug ? 'Rastrea la primera vuelta del ciclo de busca: ¿qué pasa si a[0] no es x?' : 'return sale de la función en ese momento; −1 indica que no está.',
    calls: true,
    traps: [{ prog: mk(!bug), message: bug ? 'Esa sería la salida de una búsqueda correcta, pero el else return -1 está dentro del ciclo: la función decide en la primera vuelta, solo con a[0].' : 'Esa sería la salida si el return -1 estuviera en un else dentro del ciclo: la función se rendiría en cuanto a[0] no coincide.' }],
  };
}

function level3(r: Rng): Built {
  const n = r.int(7, 9);
  let a: number[];
  do a = values(r, n, 2, 30).sort((x, y) => x - y); while (new Set(a).size === n || new Set(a).size < n - 2);
  const counts = new Map<number, number>();
  for (const y of a) counts.set(y, (counts.get(y) ?? 0) + 1);
  const dup = r.pick([...counts].filter(([, q]) => q >= 2).map(([y]) => y));
  let mid: number;
  do mid = r.int(a[0] + 1, a[n - 1] - 1); while (a.includes(mid));
  const big = a[n - 1] + r.int(1, 9);
  const qs = r.shuffle([dup, mid, big]);
  const mk = (op: '<' | '<='): Program => ({ funcs: [], main: [
    arr('a', a), decl('int', ['n', k(n)]), arr('q', qs),
    forI(k(0), '<', k(3), [
      decl('int', ['x', at('q', v('p'))], ['i', k(0)]),
      whileS(bin('&&', bin('<', I, N), bin(op, at('a', I), v('x'))), [inc('i')]),
      iff(bin('&&', bin('<', I, N), bin('==', at('a', I), v('x'))), [print(true, v('x'), ': esta en ', I)], [print(true, v('x'), ': no esta, iria en ', I)]),
    ], { name: 'p' }),
  ] });
  const where = (x: number) => { let i = 0; while (i < n && a[i] < x) i++; return i; };
  const rows = qs.map(x => { const i = where(x); return [`${x}`, `${i}`, i === n ? `llega a i = n = ${n}: ${c('i < n')} es falsa y no se evalúa ${c(`a[${n}]`)}` : `${c(`a[${i}]`)} = ${a[i]} no es menor que ${x}`, i < n && a[i] === x ? `está en ${i}` : `no está; iría en ${i}`]; });
  return {
    prog: mk('<'),
    explain: `Como el arreglo está ordenado, la búsqueda puede detenerse en el primer elemento que no es menor que ${c('x')}: ahí está ${c('x')} (su primera aparición) o, si no es igual, el lugar donde habría que insertarlo. El orden de la condición importa: si ${c('i')} llega a ${n}, ${c('i < n')} es falsa y el cortocircuito de ${c('&&')} evita leer ${c(`a[${n}]`)}, que está fuera del arreglo.`,
    hint: 'Avanza mientras a[i] sea menor que x; luego revisa si a[i] es x.',
    table: { text: 'Dónde se detiene el while para cada valor buscado:', head: [c('x'), `${c('i')} al salir`, 'Por qué se detiene', 'Resultado'], rows },
    traps: [{ prog: mk('<='), message: `Esa sería la salida con ${c('a[i] <= x')}: el ciclo pasaría de largo los elementos iguales a x y nunca los encontraría.` }],
  };
}

export const poLinear: Generator = {
  id: 'po-linear',
  topic: 'sorting',
  title: 'Búsqueda lineal',
  description: 'Salida de programas que buscan un valor recorriendo el arreglo: con break (primera aparición) o sin él (última), contando comparaciones (normal); funciones busca y cuenta, o la búsqueda con el error de devolver -1 dentro del ciclo (intermedio); búsqueda en un arreglo ordenado que se detiene en el primer elemento no menor, con el cortocircuito de i < n && a[i] < x (difícil).',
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
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    ...(b.table ? [{ text: b.table.text, table: { head: b.table.head, rows: b.table.rows } }] : []),
    ...(b.calls ? [callsStep('Llamadas desde main y lo que devuelve cada una:', res.calls)] : []),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Haz una tabla con i, a[i] y el resultado de cada comparación.'],
    steps,
    traps,
  });
}

