// Condiciones sobre índices: el programa recorre una matriz n × n con los números 1 … n² e imprime cada
// casilla que cumple una condición (y un punto en las demás). Hay que elegir la condición que produce la
// figura dada. Nivel normal: diagonales, triángulos, una fila o columna. Nivel intermedio: triángulos respecto a la
// diagonal secundaria, la X, filas pares, tablero. Nivel difícil: borde, interior, banda alrededor de la
// diagonal, cuartos de la matriz. Las opciones incorrectas son condiciones parecidas que dan otra figura.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { at2, bin, code, decl, listingOf, mat, print, run, type Expr, type Program, type RunOptions, LANGS } from '../lang';
import { BLANK, langOptions, langStep, langText, otherVersions, withOther } from '../blanks';
import { c, outputTex, type Base } from '../shared';
import { I, J, byRows, iff, k } from './lib';

const N = { k: 'var', name: 'n' } as Expr;
const n1 = bin('-', N, k(1));
const and = (a: Expr, b: Expr) => bin('&&', a, b), or = (a: Expr, b: Expr) => bin('||', a, b);
const eq = (a: Expr, b: Expr) => bin('==', a, b);

interface Cond { e: Expr; what: string }
const cd = (e: Expr, what: string): Cond => ({ e, what });

function pool(d: number): Cond[] {
  const sec = bin('+', I, J);
  if (d === 1) return [
    cd(eq(I, J), 'la diagonal principal'), cd(eq(sec, n1), 'la diagonal secundaria'), cd(bin('<', I, J), 'arriba de la diagonal principal'), cd(bin('>', I, J), 'abajo de la diagonal principal'),
    cd(bin('<=', I, J), 'la diagonal principal y lo que está arriba'), cd(bin('>=', I, J), 'la diagonal principal y lo que está abajo'), cd(eq(J, k(0)), 'la primera columna'), cd(eq(I, n1), 'la última fila'), cd(eq(I, k(0)), 'la primera fila'), cd(eq(J, n1), 'la última columna'),
  ];
  if (d === 2) return [
    cd(bin('<', sec, n1), 'arriba de la diagonal secundaria'), cd(bin('>', sec, n1), 'abajo de la diagonal secundaria'), cd(bin('<=', sec, n1), 'la diagonal secundaria y lo que está arriba'),
    cd(or(eq(I, J), eq(sec, n1)), 'las dos diagonales (una X)'), cd(and(eq(I, J), eq(sec, n1)), 'las casillas que están en las dos diagonales'), cd(eq(bin('%', I, k(2)), k(0)), 'las filas pares'), cd(eq(bin('%', J, k(2)), k(0)), 'las columnas pares'), cd(eq(bin('%', sec, k(2)), k(0)), 'las casillas con i + j par (tablero)'), cd(eq(bin('%', sec, k(2)), k(1)), 'las casillas con i + j impar'),
  ];
  return [
    cd(or(or(eq(I, k(0)), eq(I, n1)), or(eq(J, k(0)), eq(J, n1))), 'el borde'), cd(and(and(bin('>', I, k(0)), bin('<', I, n1)), and(bin('>', J, k(0)), bin('<', J, n1))), 'el interior (todo menos el borde)'),
    cd(and(bin('<=', bin('-', I, J), k(1)), bin('<=', bin('-', J, I), k(1))), 'la diagonal principal y sus dos vecinas (una banda)'), cd(or(eq(I, k(0)), eq(J, k(0))), 'la primera fila y la primera columna'),
    cd(and(bin('<', I, bin('/', N, k(2))), bin('<', J, bin('/', N, k(2)))), 'el cuarto superior izquierdo'), cd(and(bin('>=', I, J), bin('>=', bin('+', I, J), n1)), 'el triángulo de abajo, entre las dos diagonales'), cd(and(bin('<=', I, J), bin('<=', bin('+', I, J), n1)), 'el triángulo de arriba, entre las dos diagonales'),
    cd(or(eq(I, k(0)), eq(I, n1)), 'la primera y la última fila'), cd(and(bin('<', bin('-', I, J), k(1)), bin('<', bin('-', J, I), k(1))), 'solo la diagonal principal'),
  ];
}

const program = (n: number, cond: Expr): Program => ({
  funcs: [],
  main: [mat('m', Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j + 1))), decl('int', ['n', k(n)]),
    byRows([iff(cond, [print(false, at2('m', I, J), ' ')], [print(false, '. ')])], [print(true)], N, N)],
});
const outOf = (p: Program, opts: RunOptions = {}) => { try { return run(p, opts).out.replace(/\n+$/, ''); } catch { return null; } };

export const pmCond: Generator = {
  id: 'pm-cond',
  topic: 'matrices',
  title: 'Condiciones sobre índices',
  description: 'Elegir la condición sobre i y j que selecciona una figura dentro de una matriz: diagonales, triángulos, una fila o una columna (normal); respecto a la diagonal secundaria, la X, filas pares y tablero (intermedio); borde, interior, banda y cuartos (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const n = d === 1 ? r.int(4, 5) : r.int(4, 6);
      const conds = r.shuffle(pool(d));
      const correct = conds[0];
      const target = outOf(program(n, correct.e));
      if (!target) continue;
      const seen = new Set([target]);
      const wrong: { c: Cond; out: string }[] = [];
      for (const w of conds.slice(1)) {
        const o = outOf(program(n, w.e));
        if (!o || seen.has(o)) continue;
        seen.add(o); wrong.push({ c: w, out: o });
        if (wrong.length === 3) break;
      }
      if (wrong.length < 3) continue;
      return make(base, r, n, correct, target, wrong);
    }
  },
};

function make(base: Base, r: Rng, n: number, correct: Cond, target: string, wrong: { c: Cond; out: string }[]) {
  const all = r.shuffle([{ c: correct, out: target, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
  // En Python y Rust, cada opción se escribe en ese lenguaje (blanks.ts).
  const ok = all.findIndex(o => o.ok);
  const other = otherVersions(all.map(o => program(n, o.c.e)), ok, all.map(o => code(o.c.e)), { describe: (p, _l, opts) => outOf(p, opts) ?? '(no es válido)' });
  const options = langOptions(all.map(o => code(o.c.e)), other);
  const correctId = options[ok].id;
  const listing = withOther(listingOf(program(n, correct.e)), other);
  const hole = `if (${code(correct.e)})`;
  for (const l of LANGS) {
    if (listing[l]!.split(hole).length !== 2) throw new Error(`el hueco no es único: ${hole}`);
    listing[l] = listing[l]!.replace(hole, `if (${BLANK})`);
  }
  const steps: Step[] = [
    langStep({ text: `La matriz guarda ${c('i * n + j + 1')}: el número de cada casilla dice su posición (fila i, columna j, desde 0). La figura pedida es ${correct.what}. Cada opción selecciona:`, table: { head: ['Opción', 'Condición', 'Selecciona'], rows: all.map((o, i) => [options[i].id + ')', options[i].label, o.c.what]) } }, 1, other),
    langText(lab => `Solo ${lab(ok)} produce exactamente la figura. En la diagonal principal i = j; en la secundaria i + j = n − 1 = ${n - 1}; arriba de una diagonal el índice que se compara es menor.`, all.map(o => code(o.c.e)), other),
  ];
  return {
    ...base,
    prompt: '¿Qué condición debe ir en el espacio en blanco para que el programa imprima la figura de abajo?',
    display: outputTex(target),
    code: listing,
    answer: { kind: 'choice' as const, options, correct: correctId },
    answerTex: `\\texttt{${code(correct.e).replace(/ /g, '~').replace(/%/g, '\\%').replace(/&/g, '\\&')}}`,
    hints: ['Busca en la figura una casilla seleccionada y una que no lo esté, y prueba sus índices en cada opción.', `Con n = ${n}, la última fila y la última columna tienen índice ${n - 1}.`],
    steps,
  };
}
