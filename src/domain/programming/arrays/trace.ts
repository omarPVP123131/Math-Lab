// Recorridos de arreglos: salida de programas que recorren un arreglo de int con un for sobre los índices
// 0 … n − 1. Nivel normal: suma, máximo y su posición, o elementos en posiciones pares y un valor usado como
// índice (a[a[1]]). Nivel intermedio: modificaciones en el mismo arreglo (sumas acumuladas, la «copia hacia
// adelante» que repite el primer elemento, un conteo por residuos en otro arreglo). Nivel difícil: invertir en
// el lugar (hasta n / 2 o, con el error clásico, hasta n), una pasada de burbuja y los «récords».
// Las trampas son los errores de concepto: posiciones contadas desde 1, usar los valores originales cuando
// ya se modificaron, creer que una pasada de burbuja ordena todo.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, aset, astep, at, bin, decl, print, run, set, v, zeros, type Program, type Stmt, type Trace } from '../lang';
import { c, outputExercise, traceTable, type Base } from '../shared';
import { I, N, each, forI, iff, k, values } from './lib';

interface Built {
  prog: Program;
  explain: string;
  hint: string;
  /** ciclo principal rastreado: variables, arreglos y condición */
  trace?: { vars: string[]; arrs: string[]; cond: string };
  traps?: { expected: string; message: string }[];
}
const T = (vars: string[], arrs: string[]): Trace => ({ id: 'A', vars, arrs });
const lines = (...ls: string[]) => ls.join('\n');

function level1(r: Rng): Built {
  const n = r.int(5, 7);
  if (r.bool()) {
    // Suma, máximo y la posición del máximo (único).
    const a = values(r, n, -9, 30, true);
    const main: Stmt[] = [
      arr('a', a), decl('int', ['n', k(n)]),
      decl('int', ['suma', k(0)], ['mayor', at('a', k(0))], ['pos', k(0)]),
      each([set('suma', at('a', I), '+='), iff(bin('>', at('a', I), v('mayor')), [set('mayor', at('a', I)), set('pos', I)])], T(['i', 'suma', 'mayor', 'pos'], [])),
      print(true, 'suma = ', v('suma')),
      print(true, 'mayor = ', v('mayor'), ' en la posicion ', v('pos')),
    ];
    const mx = Math.max(...a), pos = a.indexOf(mx), sum = a.reduce((x, y) => x + y, 0);
    return {
      prog: { funcs: [], main },
      explain: `El ciclo visita ${c('a[0]')} … ${c(`a[${n - 1}]`)}: acumula la suma y, cada vez que encuentra un elemento mayor que ${c('mayor')}, guarda ese valor y su índice. El máximo es ${mx}, en el índice ${pos} (la posición número ${pos + 1} si se cuenta desde 1).`,
      hint: `Los índices de un arreglo de ${n} elementos van de 0 a ${n - 1}.`,
      trace: { vars: ['i', 'suma', 'mayor', 'pos'], arrs: [], cond: 'i < n' },
      traps: [{ expected: lines(`suma = ${sum}`, `mayor = ${mx} en la posicion ${pos + 1}`), message: 'La posición que guarda el programa es el índice, y los índices empiezan en 0, no en 1.' }],
    };
  }
  // Posiciones pares y un elemento usado como índice.
  const a = values(r, n, 0, n - 1).map((x, j) => (j === 1 ? r.int(0, n - 1) : x + r.int(0, 3) * n));
  const j = a[1];
  const main: Stmt[] = [
    arr('a', a), decl('int', ['n', k(n)]),
    forI(k(0), '<', N, [print(false, at('a', I), ' ')], { by: 2 }),
    print(true),
    print(true, 'a[1] = ', at('a', k(1)), ', a[a[1]] = ', at('a', at('a', k(1)))),
    print(true, 'ultimo: ', at('a', bin('-', N, k(1)))),
  ];
  const odd = a.filter((_, q) => q % 2 === 1).join(' ');
  return {
    prog: { funcs: [], main },
    explain: `El ciclo empieza en 0 y avanza de 2 en 2: visita los índices 0, 2, 4, …, que son las posiciones primera, tercera, quinta… ${c('a[a[1]]')} se evalúa de adentro hacia afuera: ${c('a[1]')} vale ${j}, así que es ${c(`a[${j}]`)} = ${a[j]}. El último elemento es ${c('a[n - 1]')}, no ${c('a[n]')}.`,
    hint: 'En a[a[1]], primero se calcula a[1] y ese valor se usa como índice.',
    traps: [{ expected: lines(odd + ' ', `a[1] = ${a[1]}, a[a[1]] = ${a[j]}`, `ultimo: ${a[n - 1]}`), message: 'Los índices pares (0, 2, 4…) corresponden a las posiciones 1.ª, 3.ª, 5.ª: el primer elemento es a[0].' }],
  };
}

function level2(r: Rng): Built {
  const n = r.int(5, 6);
  const kind = r.int(0, 2);
  const show = [each([print(false, at('a', I), ' ')]), print(true)];
  if (kind === 0) {
    // Sumas acumuladas en el mismo arreglo.
    const a = values(r, n, 1, 9);
    const naive = a.map((x, q) => (q === 0 ? x : x + a[q - 1]));
    const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), forI(k(1), '<', N, [aset('a', I, at('a', bin('-', I, k(1))), '+=')], { trace: T(['i'], ['a']) }), ...show];
    return {
      prog: { funcs: [], main },
      explain: `${c('a[i] += a[i - 1]')} usa el valor de ${c('a[i - 1]')} que ya se modificó en la vuelta anterior: cada elemento termina siendo la suma de todos los anteriores y él mismo (sumas acumuladas).`,
      hint: 'Cuando se calcula a[2], a[1] ya no tiene su valor original.',
      trace: { vars: ['i'], arrs: ['a'], cond: 'i < n' },
      traps: [{ expected: naive.join(' ') + ' ', message: 'Esa salida suma a cada elemento el valor original de su vecino; pero el arreglo se modifica sobre la marcha, así que a[i - 1] ya es una suma acumulada.' }],
    };
  }
  if (kind === 1) {
    // «Recorrer a la derecha» hacia adelante: copia a[0] en todo el arreglo.
    const a = values(r, n, 1, 20, true);
    const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)]), forI(k(1), '<', N, [aset('a', I, at('a', bin('-', I, k(1))))], { trace: T(['i'], ['a']) }), ...show];
    const shifted = [a[0], ...a.slice(0, n - 1)];
    return {
      prog: { funcs: [], main },
      explain: `La intención parece recorrer los elementos una posición a la derecha, pero el ciclo va hacia adelante: ${c('a[1] = a[0]')} borra el valor de ${c('a[1]')} antes de copiarlo, y después ${c('a[2] = a[1]')} copia otra vez ${a[0]}. Para recorrer a la derecha hay que ir de ${c('n - 1')} hacia abajo.`,
      hint: 'Rastrea el arreglo completo después de cada vuelta.',
      trace: { vars: ['i'], arrs: ['a'], cond: 'i < n' },
      traps: [{ expected: shifted.join(' ') + ' ', message: 'Eso sería recorrer a la derecha, pero el ciclo va hacia adelante y cada asignación copia un valor que ya se sobrescribió: todo termina valiendo a[0].' }],
    };
  }
  // Conteo por residuos en un arreglo de ceros.
  const m = r.int(3, 4);
  const a = values(r, n + 1, 1, 30);
  const main: Stmt[] = [
    arr('a', a), decl('int', ['n', k(n + 1)]), zeros('cuenta', m),
    each([astep('cuenta', bin('%', at('a', I), k(m)))], T(['i'], ['cuenta'])),
    forI(k(0), '<', k(m), [print(true, I, ': ', at('cuenta', I))]),
  ];
  return {
    prog: { funcs: [], main },
    explain: `${c('cuenta')} empieza con ${m} ceros. Para cada elemento, ${c(`a[i] % ${m}`)} es un índice entre 0 y ${m - 1}, y ${c(`cuenta[a[i] % ${m}]++`)} suma 1 en esa casilla: al final, ${c('cuenta[r]')} dice cuántos elementos dejan residuo r.`,
    hint: `Calcula el residuo de cada elemento entre ${m} y lleva una cuenta por residuo.`,
    trace: { vars: ['i'], arrs: ['cuenta'], cond: 'i < n' },
  };
}

function level3(r: Rng): Built {
  const n = r.int(5, 7);
  const kind = r.int(0, 2);
  const show = [each([print(false, at('a', I), ' ')]), print(true)];
  if (kind === 0) {
    // Invertir en el lugar; con «i < n» se invierte dos veces y queda igual.
    const a = values(r, n, 1, 40, true);
    const half = r.bool();
    const lim = half ? bin('/', N, k(2)) : N;
    const j = bin('-', bin('-', N, k(1)), I);
    const main: Stmt[] = [arr('a', a), decl('int', ['n', k(n)], ['t', k(0)]), forI(k(0), '<', lim, [set('t', at('a', I)), aset('a', I, at('a', j)), aset('a', j, v('t'))], { trace: T(['i'], ['a']) }), ...show];
    const rev = [...a].reverse();
    return {
      prog: { funcs: [], main },
      explain: half
        ? `Cada vuelta intercambia ${c('a[i]')} con su simétrico ${c('a[n - 1 - i]')}. Con ${c('i < n / 2')} (${c(`${n} / 2`)} = ${Math.floor(n / 2)} en división entera) cada par se intercambia una sola vez${n % 2 ? ' y el elemento central se queda en su lugar' : ''}: el arreglo queda invertido.`
        : `Cada vuelta intercambia ${c('a[i]')} con ${c('a[n - 1 - i]')}, pero el ciclo llega hasta ${c('i < n')}: en la primera mitad se invierte el arreglo y en la segunda mitad cada par se vuelve a intercambiar. Termina igual que al principio; el límite correcto es ${c('n / 2')}.`,
      hint: half ? 'Cuenta cuántas vueltas da el ciclo: n / 2 es división entera.' : 'Sigue el ciclo más allá de la mitad: ¿qué pasa con un par que ya se intercambió?',
      trace: { vars: ['i'], arrs: ['a'], cond: half ? 'i < n / 2' : 'i < n' },
      traps: [{ expected: (half ? a : rev).join(' ') + ' ', message: half ? 'El ciclo sí invierte: n / 2 vueltas intercambian cada par una vez.' : 'Recorrer hasta n intercambia cada par dos veces: la segunda mitad deshace lo que hizo la primera.' }],
    };
  }
  if (kind === 1) {
    // Una pasada de burbuja.
    let a: number[];
    do a = values(r, n, 1, 50, true); while ([...a].sort((x, y) => x - y).join() === bubble(a).join() || bubble(a).join() === a.join());
    const main: Stmt[] = [
      arr('a', a), decl('int', ['n', k(n)], ['t', k(0)], ['cambios', k(0)]),
      forI(k(0), '<', bin('-', N, k(1)), [iff(bin('>', at('a', I), at('a', bin('+', I, k(1)))), [set('t', at('a', I)), aset('a', I, at('a', bin('+', I, k(1)))), aset('a', bin('+', I, k(1)), v('t')), set('cambios', k(1), '+=')])], { trace: T(['i', 'cambios'], ['a']) }),
      ...show,
      print(true, 'cambios = ', v('cambios')),
    ];
    const once = bubble(a), sorted = [...a].sort((x, y) => x - y);
    const swaps = countSwaps(a);
    return {
      prog: { funcs: [], main },
      explain: `Es una sola pasada del método de la burbuja: compara cada par vecino ${c('a[i]')}, ${c('a[i + 1]')} y los intercambia si están en desorden. El mayor (${Math.max(...a)}) «sube» hasta el final, pero el resto no necesariamente queda ordenado. El ciclo va hasta ${c('i < n - 1')} para que ${c('a[i + 1]')} no se salga del arreglo.`,
      hint: 'Compara pares vecinos de izquierda a derecha con el arreglo ya modificado, no con el original.',
      trace: { vars: ['i', 'cambios'], arrs: ['a'], cond: 'i < n - 1' },
      traps: [{ expected: lines(sorted.join(' ') + ' ', `cambios = ${swaps}`), message: 'Una sola pasada de burbuja no ordena todo el arreglo: solo garantiza que el mayor llegue al final.' }].filter(() => once.join() !== sorted.join()),
    };
  }
  // Récords: elementos mayores que todos los anteriores.
  const a = values(r, n + 1, 1, 60);
  const main: Stmt[] = [
    arr('a', a), decl('int', ['n', k(n + 1)], ['mayor', at('a', k(0))], ['records', k(1)]),
    print(false, at('a', k(0)), ' '),
    forI(k(1), '<', N, [iff(bin('>', at('a', I), v('mayor')), [set('mayor', at('a', I)), step('records'), print(false, at('a', I), ' ')])], { trace: T(['i', 'mayor', 'records'], []) }),
    print(true),
    print(true, 'records = ', v('records')),
  ];
  return {
    prog: { funcs: [], main },
    explain: `${c('mayor')} guarda el máximo visto hasta el momento. Un elemento se imprime solo si supera a todos los anteriores (un «récord»); un empate no cuenta porque la comparación es estricta (${c('>')}).`,
    hint: 'Lleva el máximo hasta el momento; compara cada elemento con él, no con su vecino.',
    trace: { vars: ['i', 'mayor', 'records'], arrs: [], cond: 'i < n' },
  };
}
const step = (name: string): Stmt => ({ k: 'step', name, op: '++' });
function bubble(a: number[]): number[] {
  const b = [...a];
  for (let q = 0; q < b.length - 1; q++) if (b[q] > b[q + 1]) [b[q], b[q + 1]] = [b[q + 1], b[q]];
  return b;
}
function countSwaps(a: number[]): number {
  // Intercambios de la pasada (la trampa conserva este número y solo cambia el arreglo).
  const b = [...a]; let s = 0;
  for (let q = 0; q < b.length - 1; q++) if (b[q] > b[q + 1]) { [b[q], b[q + 1]] = [b[q + 1], b[q]]; s++; }
  return s;
}

export const paTrace: Generator = {
  id: 'pa-trace',
  topic: 'arrays',
  title: 'Recorridos de arreglos',
  description: 'Salida de programas que recorren un arreglo con un for sobre los índices: suma, máximo y su posición, posiciones pares y a[a[1]] (normal); sumas acumuladas, la copia hacia adelante que repite el primer elemento y conteos en un arreglo de ceros (intermedio); invertir en el lugar, una pasada de burbuja y los récords (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      try { run(b.prog); } catch { continue; }
      return make(base, b);
    }
  },
};

function make(base: Base, b: Built) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    ...(b.trace ? [{ text: 'Rastreo del ciclo principal (una fila por cada vez que se evalúa la condición):', table: traceTable(res.traces.A ?? [], b.trace.vars, { cond: b.trace.cond, arrs: b.trace.arrs }) }] : []),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Haz una tabla con el índice i y el contenido del arreglo en cada vuelta.'],
    steps,
    ...(b.traps ? { traps: b.traps } : {}),
  });
}
