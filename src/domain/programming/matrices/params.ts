// Matrices y funciones: en C y C++ el parámetro matriz debe decir cuántas columnas tiene (int m[][3]),
// porque para encontrar m[i][j] hay que saltar i filas completas; en Java basta int[][] m. Como con los
// arreglos, la función trabaja sobre la matriz de quien llama. Nivel normal: una función void que multiplica la
// matriz y otra que la imprime. Nivel intermedio: funciones que devuelven un valor (suma de una fila, traza) y una
// que intercambia dos filas. Nivel difícil: sumas acumuladas por fila seguidas de sumas por columna sobre la
// matriz ya modificada, y una función llamada dos veces.
// Trampa: la salida si la matriz se copiara al pasarla.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { at2, bin, call, decl, exec, fn, mat, mset, print, ret, run, set, v, type Func, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { callsStep } from '../routines/lib';
import { C, F, I, J, byRows, gridStep, k, loop, matValues } from './lib';

interface Built { prog: Program; m: number[][]; explain: string; hint: string }
const P = (cols: number): [['int[][]', string, number], ['int', string], ['int', string]] => [['int[][]', 'm', cols], ['int', 'filas'], ['int', 'cols']];
const muestra = (cols: number) => fn('muestra', 'void', P(cols), [byRows([print(false, at2('m', I, J), ' ')], [print(true)])]);
const show = () => exec('muestra', v('m'), v('filas'), v('cols'));
const dims = (rows: number, cols: number) => decl('int', ['filas', k(rows)], ['cols', k(cols)]);
const langNote = (cols: number) => `En C y C++ el parámetro se declara ${c(`int m[][${cols}]`)}: el compilador necesita el número de columnas para ubicar ${c('m[i][j]')} (salta i filas de ${cols} enteros). En Java se escribe ${c('int[][] m')}.`;

function level1(r: Rng): Built {
  const rows = r.int(2, 3), cols = r.int(3, 4);
  const m = matValues(r, rows, cols, 1, 9);
  const q = r.int(2, 3);
  const kind = r.int(0, 1);
  const f = kind === 0
    ? fn('escala', 'void', [...P(cols), ['int', 'q']], [byRows([mset('m', I, J, v('q'), '*=')]), set('q', k(0))])
    : fn('resta', 'void', [...P(cols), ['int', 'q']], [byRows([mset('m', I, J, v('q'), '-=')]), set('filas', k(0))]);
  const main: Stmt[] = [mat('m', m), dims(rows, cols), decl('int', ['q', k(q)]), exec(f.name, v('m'), v('filas'), v('cols'), v('q')), show(), print(true, 'q = ', v('q'), ', filas = ', v('filas'))];
  return {
    prog: { funcs: [muestra(cols), f], main }, m,
    explain: `${c(f.name)} ${kind === 0 ? `multiplica cada casilla por ${q}` : `resta ${q} a cada casilla`} de la misma matriz de main, así que ${c('muestra')} imprime la matriz modificada. ${kind === 0 ? c('q = 0;') : c('filas = 0;')} solo cambia la copia de la función: los int se pasan por valor. ${langNote(cols)}`,
    hint: 'La matriz no se copia al pasarla; los int sí.',
  };
}

function level2(r: Rng): Built {
  const n = r.int(3, 4);
  const m = matValues(r, n, n, 1, 9);
  const fila = fn('sumaFila', 'int', [...P(n), ['int', 'f']], [decl('int', ['s', k(0)]), loop('j', k(0), '<', C, [set('s', at2('m', v('f'), J), '+=')]), ret(v('s'))]);
  const swap = fn('cambiaFilas', 'void', [...P(n), ['int', 'a'], ['int', 'b']], [loop('j', k(0), '<', C, [decl('int', ['t', at2('m', v('a'), J)]), mset('m', v('a'), J, at2('m', v('b'), J)), mset('m', v('b'), J, v('t'))])]);
  const a = r.int(0, n - 2), b = r.int(a + 1, n - 1);
  const main: Stmt[] = [
    mat('m', m), dims(n, n),
    print(true, 'antes: ', call('sumaFila', v('m'), v('filas'), v('cols'), k(a))),
    exec('cambiaFilas', v('m'), v('filas'), v('cols'), k(a), k(b)),
    print(true, 'despues: ', call('sumaFila', v('m'), v('filas'), v('cols'), k(a))),
    show(),
  ];
  return {
    prog: { funcs: [muestra(n), fila, swap], main }, m,
    explain: `${c('sumaFila')} suma la fila ${c('f')} sin modificar nada. ${c('cambiaFilas')} intercambia, columna por columna, las filas ${a} y ${b} de la matriz de main; por eso la segunda llamada a ${c('sumaFila')} con la fila ${a} suma lo que antes era la fila ${b}. ${langNote(n)}`,
    hint: `Después del intercambio, la fila ${a} tiene los números de la fila ${b}.`,
  };
}

function level3(r: Rng): Built {
  const rows = r.int(2, 3), cols = r.int(3, 4);
  const m = matValues(r, rows, cols, 1, 6);
  const acum: Func = fn('acumula', 'void', P(cols), [loop('i', k(0), '<', F, [loop('j', k(1), '<', C, [mset('m', I, J, at2('m', I, bin('-', J, k(1))), '+=')])])]);
  if (r.bool()) {
    const col = fn('sumaColumna', 'int', [...P(cols), ['int', 'c']], [decl('int', ['s', k(0)]), loop('i', k(0), '<', F, [set('s', at2('m', I, v('c')), '+=')]), ret(v('s'))]);
    const main: Stmt[] = [mat('m', m), dims(rows, cols), exec('acumula', v('m'), v('filas'), v('cols')), show(), loop('j', k(0), '<', C, [print(false, call('sumaColumna', v('m'), v('filas'), v('cols'), J), ' ')]), print(true)];
    return { prog: { funcs: [muestra(cols), acum, col], main }, m, explain: `${c('acumula')} convierte cada fila en sus sumas acumuladas (${c('m[i][j] += m[i][j - 1]')}, de izquierda a derecha) dentro de la matriz de main. Después ${c('sumaColumna')} suma cada columna de la matriz ya modificada; la última columna da el total de la matriz original. ${langNote(cols)}`, hint: 'Las sumas por columna se hacen sobre la matriz acumulada, no sobre la original.' };
  }
  const main: Stmt[] = [mat('m', m), dims(rows, cols), exec('acumula', v('m'), v('filas'), v('cols')), show(), exec('acumula', v('m'), v('filas'), v('cols')), show()];
  return { prog: { funcs: [muestra(cols), acum], main }, m, explain: `La primera llamada deja en cada fila sus sumas acumuladas. La segunda recibe la misma matriz ya acumulada y vuelve a acumular: cada casilla termina siendo la suma de las sumas acumuladas anteriores. ${langNote(cols)}`, hint: 'La segunda llamada parte de lo que dejó la primera.' };
}

export const pmParams: Generator = {
  id: 'pm-param',
  topic: 'matrices',
  title: 'Matrices y funciones',
  description: 'Salida de programas que pasan matrices a funciones (int m[][3] en C y C++, int[][] m en Java), que las modifican a diferencia de los int: escalar la matriz (normal), sumar una fila e intercambiar filas (intermedio), sumas acumuladas por fila seguidas de sumas por columna o de otra llamada (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let out: string, copy: string;
      try { out = run(b.prog).out.replace(/\n+$/, ''); copy = run(b.prog, { copyArrays: true }).out.replace(/\n+$/, ''); } catch { continue; }
      if (copy === out) continue;
      return make(base, b, copy);
    }
  },
};

function make(base: Base, b: Built, copy: string) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    gridStep('La matriz inicial (fila i, columna j):', b.m),
    { text: b.explain },
    callsStep('Llamadas (con la matriz como estaba al llamar) y lo que imprime cada una:', res.calls, { out: true }),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Una matriz pasada a una función no se copia: la función trabaja sobre la misma matriz.'],
    steps,
    traps: [{ expected: copy, message: 'Esa sería la salida si la matriz se copiara al pasarla, como un int. La función recibe la misma matriz (su dirección en C y C++, su referencia en Java): sus cambios se ven en main.' }],
  });
}
