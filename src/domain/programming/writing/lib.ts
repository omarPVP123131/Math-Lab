// Piezas comunes de «Escritura de programas»: una tarea es la función que hay que escribir (nombre, firma,
// enunciado), su solución oficial escrita en C (se lee con el mismo analizador que el código del alumno y
// se escribe en los tres lenguajes con el emisor de lang.ts) y los casos de prueba. La salida esperada de
// cada caso se calcula ejecutando la solución con el intérprete en modo estricto, que también garantiza
// que el listado de la solución sea válido y se comporte igual en C, C++ y Java.
import type { CodeListing, CodeParam, CodeSpec, CodeTest, Exercise, Step } from '../../types';
import type { Rng } from '../../rng';
import { emitProgram, pyVersion, rsVersion, type Func, type Lang } from '../lang';
import { parseProgram } from '../parse';
import { callText, harness, runTest, rustSignature } from '../harness';
import { c, outputTex, type Base } from '../shared';

export type Args = (number | number[] | string | number[][])[];

export interface Task {
  fn: string;
  ret: 'int' | 'void';
  params: CodeParam[];
  mode: CodeSpec['mode'];
  arg?: number;
  /** qué hace la función (texto con `código`), después de «Escribe la función …» */
  what: string;
  /** solución oficial en C (solo funciones; la primera es la pedida) */
  sol: string;
  /** casos de prueba; los primeros `shown` se muestran como ejemplos */
  tests: (r: Rng) => Args[];
  shown?: number;
  /** idea de la solución (primer paso) */
  idea: string;
  hints: string[];
  recursion?: boolean;
}

const parsed = new Map<string, Func[]>();
/** Funciones de la solución oficial (se leen una sola vez). */
export function solFuncs(src: string): Func[] {
  let f = parsed.get(src);
  if (!f) { f = parseProgram(src, 'c').funcs; parsed.set(src, f); }
  return f;
}

/** Un parámetro en C, C++ o Java: `int a[]`, `int[] a`, `int m[][3]`, `int[][] m`, `char s[]`, `string s`, `String s`. */
export function paramText(x: CodeParam, lang: Lang): string {
  if (x.t === 'int[]') return lang === 'java' ? `int[] ${x.name}` : `int ${x.name}[]`;
  if (x.t === 'int[][]') return lang === 'java' ? `int[][] ${x.name}` : `int ${x.name}[][${x.cols}]`;
  if (x.t === 'string') return lang === 'c' ? `char ${x.name}[]` : lang === 'cpp' ? `string ${x.name}` : `String ${x.name}`;
  return `int ${x.name}`;
}

/** Firma de la función en un lenguaje. */
export function signature(t: Pick<Task, 'fn' | 'ret' | 'params'>, lang: Lang): string {
  const p = t.params.map(x => paramText(x, lang));
  return `${lang === 'java' ? 'static ' : ''}${t.ret} ${t.fn}(${p.length ? p.join(', ') : lang === 'c' ? 'void' : ''})`;
}

/** Código inicial del editor: la firma y el cuerpo vacío. */
const NO_PY = 'Este ejercicio no se ofrece en Python: con números negativos, // y % redondean hacia abajo en Python, y la misma solución daría otros resultados en algunas pruebas.';

export function starter(t: Task, py = true): CodeListing {
  const body = (lang: Lang) => `${signature(t, lang)} {\n    \n}\n`;
  return {
    c: `#include <stdio.h>\n${t.params.some(x => x.t === 'string') ? '#include <string.h>\n' : ''}\n${body('c')}`,
    cpp: `#include <iostream>\n${t.params.some(x => x.t === 'string') ? '#include <string>\n' : ''}using namespace std;\n\n${body('cpp')}`,
    java: body('java'),
    ...(py ? { py: `def ${t.fn}(${t.params.map(x => x.name).join(', ')}):\n    \n` } : {}),
    rs: `${rustSignature(t)} {\n    \n}\n`,
  };
}

/** Salida de un caso para leerla en una línea: «7», «* ↵ ** ↵ ***». */
const oneLine = (s: string) => s.replace(/\n+$/, '').replace(/[ \t]+$/gm, '').replace(/\n/g, ' ↵ ');

/** Texto de \texttt con llaves, espacios y símbolos escapados. */
const tt = (s: string) => `\\texttt{${s.replace(/\\/g, '').replace(/([{}#%&_$])/g, '\\$1').replace(/\^/g, '\\textasciicircum{}').replace(/~/g, '\\textasciitilde{}').replace(/ /g, '~')}}`;

/** Resultado de un caso de prueba en palabras, según lo que se compara. */
function resultText(t: Task, out: string): string {
  const o = out.replace(/\n+$/, '');
  if (t.mode === 'ret') return `devuelve ${c(o)}`;
  if (t.mode === 'out') return o.includes('\n') || /^ /.test(o) ? `imprime $${outputTex(o)}$` : `imprime ${c(o)}`;
  const lines = o.split('\n');
  const m = t.params[t.arg ?? 0];
  if (m?.t === 'int[][]') {
    const rows = lines.slice(t.ret === 'void' ? 0 : 1).map(l => `{${l.trim().split(/\s+/).join(', ')}}`).join(', ');
    return t.ret === 'void' ? `deja la matriz en ${c(`{${rows}}`)}` : `devuelve ${c(lines[0])} y deja la matriz en ${c(`{${rows}}`)}`;
  }
  const a = lines[lines.length - 1].trim().split(/\s+/).join(', ');
  return t.ret === 'void' ? `deja el arreglo en ${c(`{${a}}`)}` : `devuelve ${c(lines[0])} y deja el arreglo en ${c(`{${a}}`)}`;
}

/** Ejercicio a partir de una tarea. Devuelve null si algún caso no sirve (la solución falla). */
export function writingExercise(base: Base, r: Rng, t: Task, extraGiven: string[] = []): Exercise | null {
  const funcs = solFuncs(t.sol);
  const shape = { fn: t.fn, ret: t.ret, params: t.params, mode: t.mode, ...(t.arg !== undefined ? { arg: t.arg } : {}) };
  const tests: CodeTest[] = [];
  let noPy = false;
  const seen = new Set<string>();
  for (const args of t.tests(r)) {
    const key = JSON.stringify(args);
    if (seen.has(key)) continue;
    seen.add(key);
    const tc: CodeTest = { args, expected: '' };
    try { tc.expected = runTest(funcs, shape, tc, false).out.replace(/\n+$/, ''); } catch { return null; }
    // En Python, // y % redondean hacia abajo: si la misma solución da otra salida, el ejercicio no se ofrece en Python.
    try { if (runTest(funcs, shape, tc, false, true).out.replace(/\n+$/, '') !== tc.expected) noPy = true; } catch { noPy = true; }
    if (t.mode === 'out' && !tc.expected.trim()) return null;
    tests.push(tc);
  }
  const shown = Math.min(t.shown ?? 3, tests.length);
  const ex = tests.slice(0, shown);
  const spec: CodeSpec = { kind: 'code', ...shape, tests, starter: starter(t, !noPy), ...(t.recursion ? { recursion: true } : {}), label: 'Tu función' };
  // Listado de la solución: las funciones y un main que la prueba con los ejemplos.
  const main = ex.flatMap((tc, i) => harness(shape, tc, shown > 1 ? String(i + 1) : ''));
  const listing: CodeListing = { c: '', cpp: '', java: '' };
  for (const lang of ['c', 'cpp', 'java'] as Lang[]) listing[lang] = emitProgram({ funcs, main }, lang);
  if (noPy) listing.noPy = NO_PY;
  else Object.assign(listing, pyVersion({ funcs, main }, true, { maxSteps: 200000, maxDepth: 300, py: true }));
  Object.assign(listing, rsVersion({ funcs, main }, true, { maxSteps: 200000, maxDepth: 300 }));
  const steps: Step[] = [
    { text: t.idea },
    { text: `Una solución, con un ${c('main')} que la prueba con ${shown === 1 ? 'el ejemplo' : 'los ejemplos'}:`, code: listing },
    {
      text: `Las ${tests.length} pruebas con que se verifica (la tuya debe dar lo mismo en todas):`,
      table: { head: ['Llamada', 'Resultado'], rows: tests.map(tc => [c(callText(t, tc)), resultText(t, tc.expected)]) },
    },
  ];
  return {
    ...base,
    prompt: `Escribe la función ${c(t.fn)}, que ${t.what}${t.recursion ? ' Debe ser **recursiva**, sin ciclos.' : ''}`,
    given: [...extraGiven, 'La firma de la función ya está escrita en el editor, en el lenguaje que elijas.', ...ex.map(tc => `Ejemplo: ${c(callText(t, tc))} ${resultText(t, tc.expected)}.`), `Además de los ejemplos, se prueba con otros casos (${tests.length} en total), incluidos los extremos.`],
    answer: spec,
    // Una salida de varias líneas va en su propia columna, una línea debajo de otra.
    answerTex: `\\begin{array}{l}${tests.map(tc => `${tt(callText(t, tc))}\\;\\to\\;${t.mode === 'out' && tc.expected.replace(/\n+$/, '').includes('\n') ? outputTex(tc.expected) : tt(oneLine(tc.expected))}`).join(' \\\\[2pt] ')}\\end{array}`,
    hints: t.hints,
    steps,
  };
}

/** Parámetros enteros. */
export const ints = (...names: string[]): CodeParam[] => names.map(name => ({ t: 'int', name }));
/** Los dos primeros casos «normales» como ejemplos; después, los demás y los extremos en desorden. */
export const examplesFirst = (r: Rng, normal: Args[], edge: Args[]): Args[] => [...normal.slice(0, 2), ...r.shuffle([...normal.slice(2), ...edge])];
/** Arreglo de `n` enteros en [lo, hi]. */
export const randArr = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi));
