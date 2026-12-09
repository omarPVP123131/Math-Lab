// Ordenamiento paso a paso: el arreglo después de cada pasada de la burbuja, la selección o la inserción.
// Nivel normal: burbuja o selección. Nivel intermedio: inserción, o la burbuja que termina cuando una pasada no intercambia
// nada. Nivel difícil: selección descendente sobre dos arreglos paralelos (identificador y nota), o selección
// que solo intercambia si hace falta y cuenta los intercambios.
// Trampas: la salida de otro de los tres algoritmos con los mismos datos (confundir lo que hace cada pasada),
// la burbuja sin la salida temprana, intercambiar solo las notas y contar un intercambio en cada pasada.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, decl, print, run, v, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import {
  I, J, N, bubble, bubblePasses, each, forI, iff, insertion, insertionPasses, k, muestra, passText, selection, selectionPasses, show, swap, values, type Pass,
} from './lib';

interface Built {
  prog: Program;
  explain: string;
  hint: string;
  passes?: { title: string; rows: Pass[]; start: number[] };
  traps: { prog: Program; message: string }[];
}

const NAMES = { bubble: 'burbuja', selection: 'selección', insertion: 'inserción' } as const;
type Algo = keyof typeof NAMES;
const algoStmt = (a: Algo): Stmt => (a === 'bubble' ? bubble({ passes: true }) : a === 'selection' ? selection({ passes: true }) : insertion({ passes: true }));
const algoPasses = (al: Algo, a: number[]) => (al === 'bubble' ? bubblePasses(a) : al === 'selection' ? selectionPasses(a) : insertionPasses(a));
const WHAT: Record<Algo, string> = {
  bubble: `La burbuja compara cada par de vecinos ${c('a[j]')}, ${c('a[j + 1]')} y los intercambia si están en desorden: en cada pasada el mayor de los que faltan «sube» hasta el final, y la pasada siguiente llega una posición antes (${c('j < n - 1 - i')}).`,
  selection: `La selección busca, en cada pasada i, la posición ${c('m')} del menor entre ${c('a[i]')} y el final, y lo intercambia con ${c('a[i]')}: después de la pasada i, las posiciones 0 … i ya tienen su valor definitivo. Hace un solo intercambio por pasada.`,
  insertion: `La inserción toma ${c('t = a[i]')} y recorre una posición a la derecha los elementos de su izquierda que son mayores que ${c('t')}; después lo coloca en el hueco. La parte izquierda (0 … i) siempre está ordenada, aunque todavía no tenga sus valores definitivos.`,
};
const trapMsg = (al: Algo) => `Esa sería la salida del ordenamiento por ${NAMES[al]}. Al final todos ordenan igual; lo que cambia es el arreglo después de cada pasada.`;
const prog = (a: number[], body: Stmt[], extra: Stmt[] = [], decls: [string, number][] = []): Program => ({
  funcs: [muestra],
  main: [arr('a', a), decl('int', ['n', k(a.length)], ...decls.map(([nm, x]) => [nm, k(x)] as [string, ReturnType<typeof k>])), show(), ...body, ...extra],
});

function level1(r: Rng): Built {
  const a = values(r, 5, 1, 40, true);
  const al: Algo = r.bool() ? 'bubble' : 'selection';
  const others = (['bubble', 'selection', 'insertion'] as Algo[]).filter(x => x !== al);
  return {
    prog: prog(a, [algoStmt(al)]),
    explain: `La primera línea es el arreglo original; después, ${c('muestra')} se llama al final de cada una de las n − 1 = ${a.length - 1} pasadas. ${WHAT[al]}`,
    hint: al === 'bubble' ? 'En cada pasada, compara vecinos de izquierda a derecha con el arreglo ya modificado.' : 'En cada pasada hay un solo intercambio: el menor de lo que falta pasa a la posición i.',
    passes: { title: `Pasadas de la ${NAMES[al]}:`, rows: algoPasses(al, a), start: a },
    traps: others.map(o => ({ prog: prog(a, [algoStmt(o)]), message: trapMsg(o) })),
  };
}

function level2(r: Rng): Built {
  if (r.bool()) {
    const a = values(r, r.int(5, 6), 1, 40, true);
    return {
      prog: prog(a, [algoStmt('insertion')]),
      explain: `La primera línea es el arreglo original; después, una línea por pasada (i = 1 … ${a.length - 1}). ${WHAT.insertion} El ${c('while')} revisa ${c('j >= 0')} antes que ${c('a[j] > t')}: si ${c('j')} llega a −1, el cortocircuito evita leer ${c('a[-1]')}.`,
      hint: 'Guarda t = a[i]; mueve a la derecha los mayores que t que estén a su izquierda y pon t en el hueco.',
      passes: { title: 'Pasadas de la inserción:', rows: insertionPasses(a), start: a },
      traps: (['bubble', 'selection'] as Algo[]).map(o => ({ prog: prog(a, [algoStmt(o)]), message: trapMsg(o) })),
    };
  }
  // Burbuja con salida temprana sobre un arreglo casi ordenado.
  let a: number[];
  do {
    a = values(r, 6, 1, 40, true).sort((x, y) => x - y);
    for (let s = r.int(1, 2); s > 0; s--) { const q = r.int(0, 4); [a[q], a[q + 1]] = [a[q + 1], a[q]]; }
  } while (bubblePasses(a, true).length >= a.length - 1 || bubblePasses(a, true).length < 2);
  const extra = [print(true, 'pasadas = ', v('pasadas'))];
  const ps = bubblePasses(a, true);
  return {
    prog: prog(a, [bubble({ passes: true, early: true })], extra, [['pasadas', 0]]),
    explain: `Es la burbuja con salida temprana: ${c('cambio')} empieza en 0 en cada pasada y se pone en 1 si hubo algún intercambio. Una pasada sin intercambios prueba que el arreglo ya está ordenado, y el ${c('break')} termina el ciclo. El arreglo estaba casi ordenado: bastan ${ps.length} pasadas (la última no cambia nada, pero hace falta para saberlo) en lugar de n − 1 = ${a.length - 1}.`,
    hint: 'La última pasada que se imprime es la primera que no intercambia nada.',
    passes: { title: 'Pasadas de la burbuja:', rows: ps, start: a },
    traps: [{ prog: prog(a, [bubble({ passes: true })], [print(true, 'pasadas = ', k(a.length - 1))]), message: `Esa sería la salida sin el break: la burbuja daría las n − 1 = ${a.length - 1} pasadas aunque el arreglo ya estuviera ordenado. Una pasada sin intercambios termina el ciclo.` }],
  };
}

function level3(r: Rng): Built {
  const n = 5;
  if (r.bool()) {
    // Selección descendente sobre arreglos paralelos.
    const ids = Array.from({ length: n }, (_, q) => 101 + q);
    const notas = values(r, n, 40, 100, true);
    const sortBody = (both: boolean): Stmt => forI(k(0), '<', bin('-', N, k(1)), [
      decl('int', ['m', I]),
      forI(bin('+', I, k(1)), '<', N, [iff(bin('>', at('nota', J), at('nota', v('m'))), [{ k: 'set', name: 'm', op: '=', e: J }])], { name: 'j' }),
      ...swap(I, v('m'), 'nota'),
      ...(both ? swap(I, v('m'), 'id').map(s => (s.k === 'decl' ? { k: 'set' as const, name: 't', op: '=' as const, e: s.vars[0].init! } : s)) : []),
    ]);
    const mk = (both: boolean): Program => ({ funcs: [], main: [
      arr('id', ids), arr('nota', notas), decl('int', ['n', k(n)]),
      sortBody(both),
      each([print(true, at('id', I), ': ', at('nota', I))]),
    ] });
    return {
      prog: mk(true),
      explain: `Es una selección que busca el mayor (${c('nota[j] > nota[m]')}), así que ordena de mayor a menor. ${c('id')} y ${c('nota')} son arreglos paralelos: la casilla i de los dos describe al mismo alumno. Por eso cada intercambio se hace en los dos arreglos (con la misma ${c('t')}); si solo se movieran las notas, cada nota quedaría junto al identificador de otro alumno.`,
      hint: 'Ordena las notas de mayor a menor y lleva cada identificador junto con su nota.',
      traps: [{ prog: mk(false), message: 'Esa sería la salida si solo se intercambiaran las notas: quedan ordenadas, pero cada una con el identificador que estaba en esa casilla. En arreglos paralelos hay que intercambiar en los dos.' }],
    };
  }
  // Selección que solo intercambia si m != i, contando intercambios.
  let a: number[];
  do a = values(r, 6, 1, 40, true); while (selectionPasses(a).filter(p => p.note.includes('ya está')).length < 2);
  const extra = [print(true, 'intercambios = ', v('intercambios'))];
  const real = selectionPasses(a).filter(p => !p.note.includes('ya está')).length;
  return {
    prog: prog(a, [selection({ passes: true, count: true })], extra, [['intercambios', 0]]),
    explain: `${WHAT.selection} Aquí el intercambio solo se hace si ${c('m != i')}: cuando el menor ya está en la posición i, la pasada no mueve nada (la línea se repite) y no se cuenta. Hubo ${real} intercambios en ${a.length - 1} pasadas.`,
    hint: 'Una pasada en la que el menor ya está en su lugar no cuenta como intercambio.',
    passes: { title: 'Pasadas de la selección:', rows: selectionPasses(a), start: a },
    traps: [{ prog: prog(a, [selection({ passes: true })], [print(true, 'intercambios = ', k(a.length - 1))]), message: `Esa salida cuenta un intercambio en cada pasada (${a.length - 1}), pero con ${c('if (m != i)')} las pasadas en que el menor ya está en su lugar no intercambian.` }],
  };
}

export const poSort: Generator = {
  id: 'po-sort',
  topic: 'sorting',
  title: 'Ordenamiento paso a paso',
  description: 'Salida de programas que imprimen el arreglo después de cada pasada: burbuja o selección (normal); inserción, o la burbuja que termina cuando una pasada no intercambia nada (intermedio); selección descendente sobre arreglos paralelos, o selección que cuenta solo los intercambios necesarios (difícil). Las trampas son las salidas de los otros algoritmos con los mismos datos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let main: string;
      try { main = run(b.prog).out.replace(/\n+$/, ''); } catch { continue; }
      if (b.passes) {
        const want = [passText(b.passes.start), ...b.passes.rows.map(p => passText(p.after))].join('\n');
        if (!main.startsWith(want)) throw new Error(`po-sort: las pasadas no coinciden con el intérprete\n${want}\n---\n${main}`);
      }
      const traps = b.traps.flatMap(t => { try { const o = run(t.prog).out.replace(/\n+$/, ''); return o !== main ? [{ expected: o, message: t.message }] : []; } catch { return []; } });
      if (!traps.length) continue;
      return make(base, b, traps);
    }
  },
};

function make(base: Base, b: Built, traps: { expected: string; message: string }[]) {
  const steps = (): Step[] => [
    { text: b.explain },
    ...(b.passes ? [{
      text: b.passes.title,
      table: { head: ['Pasada', 'Qué hace', 'Arreglo después'], rows: [['—', 'arreglo original', c(b.passes.start.join(' '))], ...b.passes.rows.map((p, q) => [`${q + 1}`, p.note, c(p.after.join(' '))])] },
    }] : [{ text: 'Al terminar, el arreglo queda ordenado y el último ciclo lo imprime renglón por renglón.' }]),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Escribe el arreglo completo después de cada pasada del ciclo externo.'],
    steps,
    traps,
    bars: true,
  });
}
