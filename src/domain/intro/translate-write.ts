// Traducir a código (Introducción a la programación, Unidad 5, desde 0.59.0): una función escrita en pseudocódigo
// se traduce al lenguaje que elija el alumno y se califica con casos de prueba, como en «Escritura de programas»
// de Programación 1. La plantilla guiada del editor ya trae la firma y, como comentarios, las líneas del
// pseudocódigo que faltan por traducir. Básico: una fórmula; falta una sola línea. Normal: una decisión; falta
// el Si completo. Intermedio: un ciclo con acumulador; falta el ciclo. Difícil: ciclo y decisión; falta todo el
// cuerpo (el pseudocódigo entero va como comentarios).
import type { CodeLang, CodeListing, Exercise, Generator } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, emitProgram, int, print, ret, set, v, type Expr, type Func, type Stmt } from '../programming/lang';
import { emitPython } from '../programming/python';
import { emitRust } from '../programming/rust';
import { emitPseudo } from '../programming/pseudo';
import { parseProgram } from '../programming/parse';
import { callText, runTest } from '../programming/harness';
import { writingExercise, type Args, type Task } from '../programming/writing/lib';
import { c, numberedLines, type Base } from './shared';

type Lvl = 1 | 2 | 3 | 4;
type View = CodeLang | 'ps';
const add = (a: Expr, b: Expr) => bin('+', a, b), sub = (a: Expr, b: Expr) => bin('-', a, b), mul = (a: Expr, b: Expr) => bin('*', a, b);
const dv = (a: Expr, b: Expr) => bin('/', a, b), md = (a: Expr, b: Expr) => bin('%', a, b);
const forUp = (i: string, from: Expr, to: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [i, from]), c: bin('<=', v(i), to), upd: { k: 'step', name: i, op: '++' }, body });
const iff = (cond: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cond, then, ...(els ? { els } : {}) });
const whl = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });

/** Una función del banco: el árbol, qué hace (para la idea de la solución) y sus casos de prueba. */
interface WFunc {
  f: Func;
  /** índices de las instrucciones del cuerpo que el alumno escribe (las demás ya están traducidas) */
  todo: number[];
  idea: string;
  tests: (r: Rng) => Args[];
}
const P = (...names: string[]) => names.map(name => ({ t: 'int' as const, name }));
const fn = (name: string, params: string[], body: Stmt[]): Func => ({ name, ret: 'int', params: P(...params), body });
const two = (r: Rng, lo: number, hi: number, edge: Args[]): Args[] => [[r.int(lo, hi), r.int(lo, hi)], [r.int(lo, hi), r.int(lo, hi)], ...edge];
const one = (r: Rng, lo: number, hi: number, edge: number[]): Args[] => [[r.int(lo, hi)], [r.int(lo, hi)], ...edge.map(x => [x])];

const BANK: Record<Lvl, ((r: Rng) => WFunc)[]> = {
  1: [
    () => ({ f: fn('perimetro', ['a', 'b'], [decl('int', ['p']), set('p', mul(int(2), add(v('a'), v('b')))), ret(v('p'))]), todo: [1], idea: 'La asignación se copia casi igual: la flecha es un igual y los paréntesis se quedan.', tests: r => two(r, 1, 30, [[1, 1], [0, 5], [12, 7], [100, 3]]) }),
    () => ({ f: fn('promedio', ['a', 'b', 'c'], [decl('int', ['s']), set('s', add(add(v('a'), v('b')), v('c'))), ret(dv(v('s'), int(3)))]), todo: [2], idea: `${c('resultado <- trunc(s / 3)')} se traduce como regresar el cociente entero: en C, C++, Java y Rust, ${c('/')} entre enteros ya trunca; en Python es ${c('//')}.`, tests: r => [[r.int(5, 10), r.int(5, 10), r.int(5, 10)], [r.int(0, 10), r.int(0, 10), r.int(0, 10)], [0, 0, 0], [10, 10, 10], [1, 1, 2], [9, 8, 9]] }),
    () => ({ f: fn('segundos', ['h', 'm'], [decl('int', ['t']), set('t', add(mul(v('h'), int(3600)), mul(v('m'), int(60)))), ret(v('t'))]), todo: [1], idea: 'Cada multiplicación se escribe con *, y la suma de las dos partes se guarda en la variable.', tests: r => two(r, 0, 23, [[0, 0], [1, 0], [0, 59], [23, 59]]) }),
    () => ({ f: fn('areaTriangulo', ['b', 'h'], [decl('int', ['a']), set('a', dv(mul(v('b'), v('h')), int(2))), ret(v('a'))]), todo: [1], idea: `${c('trunc(b * h / 2)')} es la división entera: ${c('/')} en C, C++, Java y Rust, ${c('//')} en Python.`, tests: r => two(r, 1, 20, [[1, 1], [3, 5], [10, 10], [0, 7]]) }),
    () => ({ f: fn('fahrenheit', ['g'], [decl('int', ['f']), set('f', add(dv(mul(v('g'), int(9)), int(5)), int(32))), ret(v('f'))]), todo: [1], idea: `Los operadores son los mismos; ${c('trunc(g * 9 / 5)')} se escribe con la división entera de cada lenguaje.`, tests: r => one(r, 1, 40, [0, 100, 37, 5]) }),
  ],
  2: [
    () => ({ f: fn('mayor', ['a', 'b'], [decl('int', ['m']), iff(bin('>', v('a'), v('b')), [set('m', v('a'))], [set('m', v('b'))]), ret(v('m'))]), todo: [1], idea: `${c('Si … Entonces … SiNo … FinSi')} es un ${c('if')} con su ${c('else')}: la condición, entre paréntesis en C, C++ y Java; con dos puntos en Python; con llaves en Rust.`, tests: r => two(r, -20, 20, [[3, 3], [0, -1], [-5, 2], [10, 9]]) }),
    () => ({ f: fn('absoluto', ['x'], [decl('int', ['r']), set('r', v('x')), iff(bin('<', v('r'), int(0)), [set('r', { k: 'neg', a: v('r') })]), ret(v('r'))]), todo: [2], idea: `Un ${c('Si')} sin ${c('SiNo')} es un ${c('if')} solo; ${c('r <- -r')} cambia el signo.`, tests: r => one(r, -50, 50, [0, -1, 1, -100, 7]) }),
    () => ({ f: fn('esPar', ['n'], [decl('int', ['r']), iff(bin('==', md(v('n'), int(2)), int(0)), [set('r', int(1))], [set('r', int(0))]), ret(v('r'))]), todo: [1], idea: `${c('n MOD 2 = 0')} se escribe ${c('n % 2 == 0')}: ${c('MOD')} es ${c('%')} y la comparación lleva dos iguales.`, tests: r => one(r, 0, 99, [0, 1, 2, 51, 100]) }),
    () => ({ f: fn('conDescuento', ['total'], [decl('int', ['p']), iff(bin('>=', v('total'), int(1000)), [set('p', sub(v('total'), dv(v('total'), int(10))))], [set('p', v('total'))]), ret(v('p'))]), todo: [1], idea: `El ${c('Si')} con su ${c('SiNo')}; ${c('trunc(total / 10)')} es la división entera.`, tests: r => [[r.int(1000, 3000)], [r.int(100, 999)], [999], [1000], [0], [2500]] }),
    () => ({ f: fn('tarifa', ['edad'], [decl('int', ['t']), iff(bin('<', v('edad'), int(12)), [set('t', int(50))], [iff(bin('>=', v('edad'), int(60)), [set('t', int(40))], [set('t', int(80))])]), ret(v('t'))]), todo: [1], idea: `Un ${c('Si')} dentro del ${c('SiNo')} de otro: en C, C++, Java y Rust es un ${c('if')} dentro del ${c('else')}; en Python se puede escribir con ${c('elif')}.`, tests: r => [[r.int(12, 59)], [r.int(0, 11)], [11], [12], [59], [60], [90]] }),
  ],
  3: [
    () => ({ f: fn('sumaHasta', ['n'], [decl('int', ['s', int(0)]), forUp('i', int(1), v('n'), [set('s', v('i'), '+=')]), ret(v('s'))]), todo: [1], idea: `${c('Para i <- 1 Hasta n')} es un ${c('for')} que incluye a ${c('n')}: ${c('i <= n')} en C, C++ y Java, ${c('range(1, n + 1)')} en Python y ${c('1..=n')} en Rust.`, tests: r => one(r, 3, 20, [0, 1, 2, 100]) }),
    () => ({ f: fn('factorial', ['n'], [decl('int', ['f', int(1)]), forUp('i', int(2), v('n'), [set('f', v('i'), '*=')]), ret(v('f'))]), todo: [1], idea: `El acumulador de un producto empieza en 1; ${c('Para i <- 2 Hasta n')} es un ${c('for')} que incluye a ${c('n')}.`, tests: r => one(r, 3, 8, [0, 1, 2, 10]) }),
    () => ({ f: fn('potencia', ['b', 'e'], [decl('int', ['p', int(1)]), forUp('i', int(1), v('e'), [set('p', v('b'), '*=')]), ret(v('p'))]), todo: [1], idea: `El ciclo multiplica ${c('e')} veces por ${c('b')}; se traduce con un ${c('for')} de 1 a ${c('e')}, incluido.`, tests: r => two(r, 2, 5, [[2, 0], [1, 9], [3, 4], [10, 3]]) }),
    () => ({ f: fn('cuentaCifras', ['n'], [decl('int', ['k', int(0)]), whl(bin('>', v('n'), int(0)), [set('k', int(1), '+='), set('n', dv(v('n'), int(10)))]), ret(v('k'))]), todo: [1], idea: `${c('Mientras … Hacer')} es un ${c('while')}; ${c('n <- trunc(n / 10)')} quita la última cifra (${c('//')} en Python).`, tests: r => one(r, 10, 99999, [1, 9, 10, 100, 7654]) }),
    () => ({ f: fn('sumaPares', ['n'], [decl('int', ['s', int(0)]), decl('int', ['i', int(2)]), whl(bin('<=', v('i'), v('n')), [set('s', v('i'), '+='), set('i', int(2), '+=')]), ret(v('s'))]), todo: [2], idea: `El ${c('Mientras')} con su condición y las dos asignaciones de adentro, con sangría (y llaves, salvo en Python).`, tests: r => one(r, 4, 30, [0, 1, 2, 3, 50]) }),
  ],
  4: [
    () => ({ f: fn('cuentaMultiplos', ['n', 'k'], [decl('int', ['c', int(0)]), forUp('i', int(1), v('n'), [iff(bin('==', md(v('i'), v('k')), int(0)), [set('c', int(1), '+=')])]), ret(v('c'))]), todo: [0, 1, 2], idea: `Un ${c('for')} de 1 a ${c('n')} con un ${c('if')} adentro; ${c('MOD')} es ${c('%')} y ${c('=')} es ${c('==')}.`, tests: r => two(r, 5, 40, [[1, 1], [10, 3], [12, 12], [7, 10], [30, 5]]).map(a => [a[0], Math.max(1, Math.min(9, a[1] as number))]) }),
    () => ({ f: fn('sumaCifras', ['n'], [decl('int', ['s', int(0)]), whl(bin('>', v('n'), int(0)), [set('s', md(v('n'), int(10)), '+='), set('n', dv(v('n'), int(10)))]), ret(v('s'))]), todo: [0, 1, 2], idea: `El acumulador empieza en 0; el ${c('Mientras')} suma la última cifra (${c('n % 10')}) y la quita (${c('n / 10')}, o ${c('n // 10')} en Python).`, tests: r => one(r, 10, 99999, [0, 7, 10, 999, 1001]) }),
    () => ({ f: fn('mcd', ['a', 'b'], [decl('int', ['t']), whl(bin('!=', v('b'), int(0)), [set('t', v('b')), set('b', md(v('a'), v('b'))), set('a', v('t'))]), ret(v('a'))]), todo: [0, 1, 2], idea: `${c('Mientras b <> 0')} es ${c('while (b != 0)')} (sin paréntesis en Python y Rust); ${c('<>')} se escribe ${c('!=')}.`, tests: r => two(r, 2, 60, [[12, 18], [7, 13], [10, 0], [9, 9], [48, 36]]) }),
    () => ({ f: fn('pasosCollatz', ['n'], [decl('int', ['k', int(0)]), whl(bin('!=', v('n'), int(1)), [iff(bin('==', md(v('n'), int(2)), int(0)), [set('n', dv(v('n'), int(2)))], [set('n', add(mul(int(3), v('n')), int(1)))]), set('k', int(1), '+=')]), ret(v('k'))]), todo: [0, 1, 2], idea: `Un ${c('while')} con un ${c('if … else')} adentro; ${c('<>')} es ${c('!=')}, ${c('MOD')} es ${c('%')} y ${c('trunc(n / 2)')} es ${c('n / 2')} (${c('n // 2')} en Python).`, tests: r => one(r, 2, 30, [1, 2, 3, 6, 7, 27]) }),
    () => ({ f: fn('esPrimo', ['n'], [decl('int', ['p', int(1)]), iff(bin('<', v('n'), int(2)), [set('p', int(0))]), forUp('d', int(2), sub(v('n'), int(1)), [iff(bin('==', md(v('n'), v('d')), int(0)), [set('p', int(0))])]), ret(v('p'))]), todo: [0, 1, 2, 3], idea: `Un ${c('if')} para los menores que 2 y un ${c('for')} de 2 a ${c('n - 1')} con otro ${c('if')} adentro.`, tests: r => one(r, 2, 50, [0, 1, 2, 4, 9, 13, 49, 97]) }),
  ],
};

// ── Piezas de la función en cada lenguaje ──────────────────────────────────────

const MARK = (k: number) => print(true, `@@${k}@@`);
const isMark = (l: string) => /"@@\d+@@/.test(l);
const CM: Record<CodeLang, string> = { c: '//', cpp: '//', java: '//', py: '#', rs: '//' };
const PRE: Record<CodeLang, string> = { c: '#include <stdio.h>\n\n', cpp: '#include <iostream>\nusing namespace std;\n\n', java: '', py: '', rs: '' };

/** La función escrita en esa vista: la firma (y, en pseudocódigo, sus comentarios), las líneas de cada instrucción y el cierre. */
function pieces(f: Func, w: View): { head: string[]; parts: string[][]; tail: string[] } {
  const body = f.body.flatMap((s, k) => [MARK(k), s]);
  const p = { funcs: [{ ...f, body }], main: [] as Stmt[] };
  const text = w === 'ps' ? emitPseudo(p, true, 'Programa') : w === 'py' ? emitPython(p, true) : w === 'rs' ? emitRust(p, true) : emitProgram(p, w);
  const lines = text.split('\n');
  const sig = lines.findIndex(l => w === 'ps' ? l.startsWith('Funcion') : l.includes(`${f.name}(`));
  const ind = /^\s*/.exec(lines[sig])![0].length;
  const marks = lines.flatMap((l, i) => (isMark(l) ? [i] : []));
  const last = marks[marks.length - 1];
  let end = last + 1;
  while (end < lines.length && !(w === 'ps' ? lines[end].startsWith('FinFuncion') : w === 'py' ? !/^\s/.test(lines[end]) : lines[end].length - lines[end].trimStart().length === ind && lines[end].trim() === '}')) end++;
  const ded = (l: string) => l.slice(ind);
  const parts = marks.map((m, k) => lines.slice(m + 1, k + 1 < marks.length ? marks[k + 1] : end).map(ded));
  return { head: lines.slice(sig, marks[0]).map(ded), parts, tail: w === 'py' ? [] : lines.slice(end, end + 1).map(ded) };
}

/** Plantilla guiada: la firma, lo que ya está traducido y, como comentarios, el pseudocódigo de lo que falta. */
function guidedStarter(f: Func, todo: number[], langs: CodeLang[]): CodeListing {
  const ps = pieces(f, 'ps');
  const out: Partial<CodeListing> = {};
  for (const l of langs) {
    const pc = pieces(f, l);
    const body = pc.parts.flatMap((part, k) => {
      if (!todo.includes(k)) return part;
      if (!part.length) return []; // p. ej. «Definir m Como Entero» no tiene línea en Python
      return ps.parts[k].map(x => `    ${CM[l]} ${x.slice(4)}`);
    });
    out[l] = `${PRE[l]}${[...pc.head, ...body, ...pc.tail].join('\n')}\n`;
  }
  return out as CodeListing;
}

/** ¿El código pasa todas las pruebas? (para descartar una plantilla que ya resuelve el ejercicio) */
function passes(src: string, ex: Exercise): boolean {
  const a = ex.answer;
  if (a.kind !== 'code') return false;
  try {
    const funcs = parseProgram(src, 'c').funcs;
    return a.tests.every(tc => runTest(funcs, a, tc, true).out.replace(/\n+$/, '') === tc.expected);
  } catch { return false; }
}

function writeEx(r: Rng, base: Base, lvl: Lvl): Exercise | null {
  const W = r.pick(BANK[lvl])(r);
  const f = W.f;
  const t: Task = {
    fn: f.name, ret: 'int', params: f.params.map(p => ({ t: 'int', name: p.name })), mode: 'ret',
    what: 'traduce el pseudocódigo.', sol: emitProgram({ funcs: [f], main: [] }, 'c'),
    tests: W.tests, shown: 2, idea: W.idea,
    hints: ['Traduce una línea del pseudocódigo a la vez, de arriba abajo.', `Recuerda: ${c('<-')} es ${c('=')}, ${c('=')} es ${c('==')}, ${c('<>')} es ${c('!=')}, ${c('MOD')} es ${c('%')} y ${c('resultado <- …')} es ${c('return …')}.`],
  };
  const ex = writingExercise(base, r, t);
  if (!ex || ex.answer.kind !== 'code') return null;
  const a = ex.answer;
  const langs = (['c', 'cpp', 'java', 'py', 'rs'] as CodeLang[]).filter(l => a.starter[l] !== undefined);
  let starter: CodeListing;
  try { starter = guidedStarter(f, W.todo, langs); } catch { return null; }
  if (passes(starter.c, ex)) return null;
  const all = W.todo.length === f.body.length;
  const psLines = emitPseudo({ funcs: [f], main: [] }, true, 'Programa').split('\n');
  const fin = psLines.findIndex(l => l.startsWith('FinFuncion'));
  const shown = a.tests.slice(0, 2).map(tc => `${c(callText(a, tc))} regresa ${c(tc.expected)}`).join(' y ');
  return {
    ...ex,
    prompt: `Traduce la función ${c(f.name)} del pseudocódigo al lenguaje que elijas. En el editor está la plantilla: ${all ? 'la firma, con todo el pseudocódigo como comentarios' : 'la firma y lo ya traducido; lo que falta está como comentarios'}. Por ejemplo, ${shown}. Se prueba con ${a.tests.length} casos.`,
    given: numberedLines(psLines.slice(0, fin + 1).filter(l => l.trim())),
    answer: { ...a, starter, label: 'Tu traducción' },
  };
}

export const itWrite: Generator = {
  id: 'it-write',
  topic: 'translate',
  title: 'Traducir a código',
  description: 'Traducir una función del pseudocódigo al lenguaje que se elija (C, C++, Java, Python o Rust), con plantilla guiada: la firma ya escrita y el pseudocódigo que falta como comentarios. Se califica ejecutándola con casos de prueba. Básico: una fórmula (falta una línea); normal: una decisión; intermedio: un ciclo con acumulador; difícil: ciclo y decisión, sin nada traducido.',
  generate(r, d, seed) {
    for (let k = 0; k < 300; k++) { const ex = writeEx(r, meta(this, seed, d), (d + 1) as Lvl); if (ex) return ex; }
    throw new Error('it-write: no se pudo generar');
  },
  generateBasic(r, seed) {
    for (let k = 0; k < 300; k++) { const ex = writeEx(r, meta(this, seed, 1), 1); if (ex) return ex; }
    throw new Error('it-write: no se pudo generar');
  },
};
