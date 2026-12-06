// Llenar matrices: dos for anidados asignan m[i][j] y después se imprime la matriz. Nivel normal: fórmulas en
// i y j (i * cols + j, i + j, tabla de multiplicar, i − j). Nivel intermedio: condiciones sobre los índices
// (identidad, tablero, triangulares, diagonal secundaria, borde). Nivel difícil: cada casilla depende de otras
// ya calculadas (triángulo de Pascal, caminos en una cuadrícula) o una serpentina.
// Trampa principal: confundir fila y columna (la matriz transpuesta).
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { at2, bin, decl, mset, mzeros, print, run, type Expr, type Program, type Stmt } from '../lang';
import { c, outputExercise, type Base } from '../shared';
import { C, F, I, J, byRows, gridStep, iff, k, loop, printMat, toNums } from './lib';

interface Built { prog: Program; explain: string; hint: string; trap?: { prog: Program; message: string } }
const SWAP = 'Esa salida intercambia filas y columnas: en m[i][j], i es la fila (el ciclo externo) y j la columna (el interno).';

/** Programa: matriz de ceros, llenado con `fill(i, j)` y la impresión. */
function filled(rows: number, cols: number, fill: (i: Expr, j: Expr) => Stmt[], printer?: Stmt): Program {
  return { funcs: [], main: [mzeros('m', rows, cols), decl('int', ['filas', k(rows)], ['cols', k(cols)]), byRows(fill(I, J)), printer ?? printMat('m')] };
}

function level1(r: Rng): Built {
  const rows = r.int(2, 4);
  let cols = r.int(3, 5);
  if (cols === rows) cols++;
  const kind = r.int(0, 3);
  const a = r.int(1, 3);
  const forms: ((i: Expr, j: Expr) => Expr)[] = [
    (i, j) => bin('+', bin('*', i, C), j),
    (i, j) => bin('+', bin('*', k(a), i), j),
    (i, j) => bin('*', bin('+', i, k(1)), bin('+', j, k(1))),
    (i, j) => bin('-', bin('*', k(a + 1), i), j),
  ];
  const f = forms[kind];
  const what = [`${c('i * cols + j')} numera las casillas de 0 en adelante, fila por fila`, `${c(`${a} * i + j`)} aumenta ${a} al bajar una fila y 1 al avanzar una columna`, `${c('(i + 1) * (j + 1)')} es la tabla de multiplicar`, `${c(`${a + 1} * i - j`)} aumenta ${a + 1} al bajar una fila y disminuye 1 al avanzar una columna`][kind];
  const prog = filled(rows, cols, (i, j) => [mset('m', i, j, f(i, j))]);
  return {
    prog,
    explain: `El ciclo externo recorre las ${rows} filas (i) y el interno las ${cols} columnas (j). ${what}.`,
    hint: 'La primera línea impresa es la fila i = 0; dentro de ella, j va de 0 a cols − 1.',
    trap: kind === 2 ? undefined : { prog: { ...prog, main: [mzeros('m', rows, cols), decl('int', ['filas', k(rows)], ['cols', k(cols)]), byRows([mset('m', I, J, f(J, I))]), printMat('m')] }, message: SWAP },
  };
}

function level2(r: Rng): Built {
  const n = r.int(4, 5);
  const kind = r.int(0, 4);
  const one = (cond: Expr, yes: Expr = k(1)): ((i: Expr, j: Expr) => Stmt[]) => (i, j) => [iff(cond, [mset('m', i, j, yes)])];
  if (kind === 0) return { prog: filled(n, n, one(bin('==', I, J))), explain: `Solo las casillas con ${c('i == j')} (la diagonal principal) valen 1: es la matriz identidad.`, hint: 'Las demás casillas conservan el 0 inicial.' };
  if (kind === 1) return { prog: filled(n, n, (i, j) => [mset('m', i, j, bin('%', bin('+', i, j), k(2)))]), explain: `${c('(i + j) % 2')} vale 0 cuando la suma de los índices es par y 1 cuando es impar: un tablero de ajedrez que empieza con 0 en la esquina.`, hint: 'Al avanzar una casilla en cualquier dirección, i + j cambia de paridad.' };
  if (kind === 2) {
    const upper = r.bool();
    const cond = (i: Expr, j: Expr) => bin(upper ? '<' : '>', i, j);
    const val = (i: Expr, j: Expr) => bin('+', i, j);
    const mk = (sw: boolean) => filled(n, n, (i, j) => [iff(sw ? cond(j, i) : cond(i, j), [mset('m', i, j, val(i, j))])]);
    return { prog: mk(false), explain: `${c(upper ? 'i < j' : 'i > j')} se cumple en las casillas ${upper ? 'arriba' : 'abajo'} de la diagonal principal (la columna es ${upper ? 'mayor' : 'menor'} que la fila); ahí se guarda ${c('i + j')} y lo demás queda en 0.`, hint: 'Marca primero la diagonal (i == j) y decide de qué lado queda cada casilla.', trap: { prog: mk(true), message: `Esa sería la otra mitad: ${c(upper ? 'i < j' : 'i > j')} significa columna ${upper ? 'mayor' : 'menor'} que la fila, ${upper ? 'arriba' : 'abajo'} de la diagonal.` } };
  }
  if (kind === 3) return { prog: filled(n, n, (i, j) => [iff(bin('==', bin('+', i, j), bin('-', F, k(1))), [mset('m', i, j, bin('+', i, k(1)))], [iff(bin('==', i, j), [mset('m', i, j, k(9))])])]), explain: `${c('i + j == filas - 1')} describe la diagonal secundaria (de la esquina superior derecha a la inferior izquierda); ahí se guarda ${c('i + 1')}. El else solo marca con 9 la diagonal principal fuera de ella${n % 2 ? `: la casilla central está en las dos y gana la primera condición` : ''}.`, hint: `En la diagonal secundaria, i + j = ${n - 1}.` };
  const border = bin('||', bin('||', bin('==', I, k(0)), bin('==', I, bin('-', F, k(1)))), bin('||', bin('==', J, k(0)), bin('==', J, bin('-', C, k(1)))));
  return { prog: filled(n, n + 1, (i, j) => [iff(border, [mset('m', i, j, k(1))], [mset('m', i, j, bin('*', i, j))])]), explain: `La condición marca con 1 el borde: la primera y la última fila, y la primera y la última columna. En el interior se guarda ${c('i * j')}.`, hint: 'La última fila es filas − 1 y la última columna es cols − 1.' };
}

function level3(r: Rng): Built {
  const kind = r.int(0, 2);
  if (kind === 0) {
    // Triángulo de Pascal: solo j <= i.
    const n = r.int(5, 7);
    const fill: Stmt = loop('i', k(0), '<', F, [mset('m', I, k(0), k(1)), loop('j', k(1), '<=', I, [mset('m', I, J, bin('+', at2('m', bin('-', I, k(1)), bin('-', J, k(1))), at2('m', bin('-', I, k(1)), J)))])]);
    const printer = loop('i', k(0), '<', F, [loop('j', k(0), '<=', I, [print(false, at2('m', I, J), ' ')]), print(true)]);
    return { prog: { funcs: [], main: [mzeros('m', n, n), decl('int', ['filas', k(n)]), fill, printer] }, explain: `Cada fila empieza con 1 y cada casilla es la suma de la de arriba a la izquierda y la de arriba: ${c('m[i - 1][j - 1] + m[i - 1][j]')}. La casilla ${c('m[i - 1][i]')} vale 0 (nunca se asignó), por eso cada fila termina en 1. Es el triángulo de Pascal: la fila i tiene los coeficientes binomiales de grado i.`, hint: 'Calcula fila por fila: la fila i solo usa la fila i − 1.' };
  }
  if (kind === 1) {
    // Caminos en una cuadrícula.
    const rows = r.int(3, 4), cols = r.int(4, 5);
    const fill = byRows([iff(bin('||', bin('==', I, k(0)), bin('==', J, k(0))), [mset('m', I, J, k(1))], [mset('m', I, J, bin('+', at2('m', bin('-', I, k(1)), J), at2('m', I, bin('-', J, k(1)))))])]);
    return { prog: { funcs: [], main: [mzeros('m', rows, cols), decl('int', ['filas', k(rows)], ['cols', k(cols)]), fill, printMat('m')] }, explain: `La primera fila y la primera columna valen 1. Cada otra casilla es la de arriba más la de la izquierda, que ya están calculadas porque el recorrido va por filas y de izquierda a derecha. ${c('m[i][j]')} cuenta los caminos de la esquina a la casilla moviéndose solo hacia abajo o a la derecha.`, hint: 'Llena la tabla fila por fila; cada casilla usa la de arriba y la de la izquierda.' };
  }
  // Serpentina.
  const rows = r.int(3, 4), cols = r.int(3, 5);
  const fill = (i: Expr, j: Expr): Stmt[] => [iff(bin('==', bin('%', i, k(2)), k(0)), [mset('m', i, j, bin('+', bin('+', bin('*', i, C), j), k(1)))], [mset('m', i, j, bin('-', bin('*', bin('+', i, k(1)), C), j))])];
  return { prog: filled(rows, cols, fill), explain: `En las filas pares los números crecen de izquierda a derecha (${c('i * cols + j + 1')}); en las impares, ${c('(i + 1) * cols - j')} los hace decrecer: el recorrido va y viene como una serpiente.`, hint: 'Calcula el primer y el último número de cada fila.', trap: { prog: filled(rows, cols, (i, j) => [mset('m', i, j, bin('+', bin('+', bin('*', i, C), j), k(1)))]), message: 'En las filas impares se usa la otra fórmula: los números van de derecha a izquierda.' } };
}

export const pmFill: Generator = {
  id: 'pm-fill',
  topic: 'matrices',
  title: 'Llenar matrices',
  description: 'Salida de programas que llenan una matriz con dos for anidados y la imprimen: fórmulas en i y j (normal); identidad, tablero, triangulares, diagonal secundaria y borde (intermedio); triángulo de Pascal, caminos en una cuadrícula y serpentina (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const b = d === 1 ? level1(r) : d === 2 ? level2(r) : level3(r);
      let trap: string | null = null;
      try { run(b.prog); if (b.trap) trap = run(b.trap.prog).out.replace(/\n+$/, ''); } catch { continue; }
      return make(base, b, trap);
    }
  },
};

function make(base: Base, b: Built, trap: string | null) {
  const steps = (res: ReturnType<typeof run>): Step[] => [
    { text: b.explain },
    gridStep('La matriz al terminar el llenado (fila i, columna j):', toNums(res.matrices.get('m')!)),
  ];
  return outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: b.prog,
    hints: [b.hint, 'Dibuja la matriz como una tabla: el índice de fila i a la izquierda y el de columna j arriba.'],
    steps,
    ...(trap && b.trap ? { traps: [{ expected: trap, message: b.trap.message }] } : {}),
  });
}
