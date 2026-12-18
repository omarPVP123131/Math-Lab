// Programación 2, Unidad 5 (0.65.0): archivos de texto con números.
//
// fa-trace: qué imprime un programa que lee datos.txt (se muestra en el enunciado): un primer renglón con cuántos
// números siguen (básico); leer hasta el final del archivo, sin saber cuántos renglones tiene (normal); registros
// de varios números por renglón (intermedio); escribir un archivo, cerrarlo y volver a leerlo (difícil).
// fa-file: qué contiene salida.txt al terminar: un ciclo que escribe un renglón por vuelta (básico); abrir con "w"
// (lo vacía) o con "a" (agrega al final) un archivo que ya tenía algo (normal); copiar solo algunos registros de
// otro archivo (intermedio); varias aperturas seguidas con "w" y "a" (difícil).
// fa-errors: qué error tiene un programa que debería hacer algo dicho en el enunciado: abrir para leer un archivo
// que no existe, leer más renglones de los que tiene, leer lo que se escribió antes de cerrarlo (sigue en el búfer)
// o abrir con "w" un archivo que debía conservar; o ninguno.
//
// Lo escrito queda en el búfer y llega al disco al cerrar el archivo, como en los cinco lenguajes con archivos
// pequeños; el rastreo muestra cada archivo con sus renglones, el búfer y quién lo tiene abierto. Los programas se
// arman directamente con el árbol de sintaxis (fopen, fprint, fread, feach, fclose).
import { faWrite } from './fwrite';
import type { ChoiceOption, CodeListing, Exercise, FileView, Generator, Step, TableSpec, Tier } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, call, decl, fclose, feach, fopen, fprint, fread, int, listingOf, print, ret, run, sbuf, scmp, set, sset, step, sv, v, InvalidProgram, type Expr, type Program, type Stmt } from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { filesView } from '../programming/stepper';
import { emitPython, NoPython } from '../programming/python';
import { emitRust, NoRust } from '../programming/rust';
import { forUp, iff } from './lib';

type Files = Record<string, string>;
const prog = (main: Stmt[], funcs: Program['funcs'] = []): Program => ({ funcs, main });
const fileOf = (rows: number[][]) => rows.map(x => x.join(' ')).join('\n') + '\n';
const lineList = (t: string) => t.replace(/\n$/, '').split('\n');
const ints = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi));
/** Las vistas de los archivos de un enunciado. */
const viewOf = (fs: Files): FileView[] => filesView(Object.entries(fs).map(([name, text]) => ({ name, text, pending: '', open: [] })));
/** Lo que imprime un programa (null si se detiene). */
function outOf(p: Program, files: Files): string | null {
  try { return run(p, { files, maxSteps: 20000 }).out.replace(/\n+$/, ''); } catch { return null; }
}
/** Lo que queda en un archivo (null si el programa se detiene). */
function fileAfter(p: Program, files: Files, name: string): string | null {
  try { return (run(p, { files, maxSteps: 20000 }).files.get(name) ?? '').replace(/\n+$/, ''); } catch { return null; }
}
const trapOut = (p: Program, files: Files, message: string) => { const o = outOf(p, files); return o === null ? [] : [{ expected: o, message }]; };
const trapFile = (p: Program, files: Files, name: string, message: string) => { const o = fileAfter(p, files, name); return o === null || !o.trim() ? [] : [{ expected: o, message }]; };
/** Tabla con los renglones de un archivo: número, contenido y lo que hace el programa con cada uno. */
const linesTable = (t: string, what: (cells: number[], i: number) => string, head = 'Qué hace el programa'): TableSpec => ({
  head: ['Renglón', 'Contenido', head],
  rows: lineList(t).map((l, i) => [`${i + 1}`, c(l), what(l.split(' ').map(Number), i)]),
});
const BUFFER = 'Lo que se escribe con el archivo abierto se guarda primero en un búfer (en la memoria) y llega al disco al cerrarlo.';
const W_A = `${c('"w"')} vacía el archivo en cuanto lo abre (si no existe, lo crea); ${c('"a"')} lo conserva y escribe al final.`;

// ── fa-trace: qué imprime ───────────────────────────────────────────────────────────────────────────

interface Built { p: Program; files: Files; explain: Step[]; hint: string; traps: { expected: string; message: string }[] }

/** Básico: el primer renglón dice cuántos números siguen. */
function countBuilt(r: Rng): Built {
  const n = r.int(3, 5), xs = ints(r, n, 1, 9);
  const files = { 'datos.txt': fileOf([[n], ...xs.map(x => [x])]) };
  const max = r.bool();
  const acc = (name: string): Stmt => (max ? iff(bin('>', v(name), v('mayor')), [set('mayor', v(name))]) : set('suma', v(name), '+='));
  const mk = (sumHeader: boolean) => prog([
    decl('int', ['n'], ['x'], [max ? 'mayor' : 'suma', int(0)]),
    fopen('ent', 'datos.txt', 'r'),
    fread('ent', 'n'),
    ...(sumHeader ? [acc('n')] : []),
    { k: 'for', init: decl('int', ['i', int(1)]), c: bin('<=', v('i'), v('n')), upd: step('i'), body: [fread('ent', 'x'), acc('x')] },
    fclose('ent'),
    print(true, max ? 'mayor = ' : 'suma = ', v(max ? 'mayor' : 'suma')),
  ]);
  return {
    p: mk(false), files,
    explain: [{ text: `El primer renglón de ${c('datos.txt')} no es un dato: dice cuántos números siguen (${c(`n = ${n}`)}). Después el ciclo lee un renglón por vuelta, exactamente ${n} veces.`, table: linesTable(files['datos.txt'], (_, i) => (i === 0 ? `se lee en ${c('n')}` : `se lee en ${c('x')} (vuelta ${i})`)) },
      { text: max ? `El mayor de ${xs.join(', ')} es ${Math.max(...xs)}.` : `${xs.join(' + ')} = ${xs.reduce((a, b) => a + b, 0)}.` }],
    hint: 'El primer renglón se lee aparte, antes del ciclo: no es uno de los números.',
    traps: trapOut(mk(true), files, `Ese resultado cuenta también el primer renglón (${n}), que solo dice cuántos números siguen.`),
  };
}

/** Normal: leer hasta el final, sin saber cuántos renglones hay. */
function eofBuilt(r: Rng): Built {
  const xs = ints(r, r.int(5, 7), 1, 12), k = r.int(4, 8);
  const files = { 'datos.txt': fileOf(xs.map(x => [x])) };
  const op = r.pick(['>', '>=', '<'] as const);
  const mk = (o: '>' | '>=' | '<') => prog([
    decl('int', ['x'], ['cuantos', int(0)], ['suma', int(0)]),
    fopen('ent', 'datos.txt', 'r'),
    feach('ent', ['x'], [iff(bin(o, v('x'), int(k)), [step('cuantos'), set('suma', v('x'), '+=')])]),
    fclose('ent'),
    print(true, 'cuantos = ', v('cuantos')),
    print(true, 'suma = ', v('suma')),
  ]);
  const ok = (x: number) => (op === '>' ? x > k : op === '>=' ? x >= k : x < k);
  const other = op === '>' ? '>=' : op === '>=' ? '>' : '>=';
  return {
    p: mk(op), files,
    explain: [{ text: `El ciclo lee un renglón por vuelta mientras quede algo en el archivo; al llegar al final, termina. Se cuentan y suman los números con ${c(`x ${op} ${k}`)}:`, table: linesTable(files['datos.txt'], ([x]) => (ok(x) ? `cumple: se cuenta y se suma` : 'no cumple')) }],
    hint: 'El ciclo da una vuelta por renglón: cada vuelta lee un número nuevo, hasta el final del archivo.',
    traps: op === '<' ? [] : trapOut(mk(other as '>' | '>='), files, `Ese resultado usa ${c(`x ${other} ${k}`)} en lugar de ${c(`x ${op} ${k}`)}.`),
  };
}

/** Intermedio: registros de dos o tres números por renglón. */
function recordsBuilt(r: Rng): Built {
  const n = r.int(4, 6), ids = r.shuffle([101, 102, 103, 104, 105, 106, 107, 108]).slice(0, n).sort((a, b) => a - b);
  const three = r.bool();
  const rows = ids.map(id => (three ? [id, r.int(3, 10), r.int(3, 10)] : [id, r.int(3, 10)]));
  const files = { 'datos.txt': fileOf(rows) };
  const min = three ? 12 : 6;
  const score = (row: number[]) => (three ? row[1] + row[2] : row[1]);
  if (!rows.some(x => score(x) >= min) || rows.every(x => score(x) >= min)) throw new Error('reintentar');
  const names = three ? ['id', 'a', 'b'] : ['id', 'cal'];
  const total: Expr = three ? bin('+', v('a'), v('b')) : v('cal');
  const mk = (strict: boolean) => prog([
    decl('int', ...names.map(x => [x] as [string]), ['pasan', int(0)]),
    fopen('ent', 'datos.txt', 'r'),
    feach('ent', names, [iff(bin(strict ? '>' : '>=', total, int(min)), [print(true, v('id')), step('pasan')])]),
    fclose('ent'),
    print(true, 'pasan: ', v('pasan')),
  ]);
  return {
    p: mk(false), files,
    explain: [{ text: `Cada renglón es un registro: ${three ? `una clave y dos calificaciones (${c('id a b')})` : `una clave y una calificación (${c('id cal')})`}. La lectura llena las ${names.length} variables con los números del renglón, en orden. Se imprime la clave de los que tienen ${three ? c('a + b') : c('cal')} de al menos ${min}:`, table: linesTable(files['datos.txt'], x => (score(x) >= min ? `${three ? `${x[1]} + ${x[2]} = ${score(x)}` : score(x)} ≥ ${min}: imprime ${x[0]}` : `${three ? `${x[1]} + ${x[2]} = ${score(x)}` : score(x)} < ${min}`)) }],
    hint: 'Una lectura toma un renglón completo: cada número va a una variable, en el orden en que se escriben.',
    traps: trapOut(mk(true), files, `Esa salida deja fuera a quien tiene exactamente ${min}: la condición es ${c('>=')}.`),
  };
}

/** Difícil: escribir salida.txt, cerrarlo y volver a leerlo. */
function roundTripBuilt(r: Rng): Built {
  const rows = Array.from({ length: r.int(3, 4) }, () => [r.int(1, 9), r.int(1, 9)]);
  const old = ints(r, 2, 10, 30);
  const files = { 'datos.txt': fileOf(rows), 'salida.txt': fileOf(old.map(x => [x])) };
  const mul = r.bool();
  const mk = (mode: 'w' | 'a', late: boolean): Program => prog([
    decl('int', ['a'], ['b'], ['x'], ['renglones', int(0)], ['total', int(0)]),
    fopen('ent', 'datos.txt', 'r'),
    fopen('sal', 'salida.txt', mode),
    feach('ent', ['a', 'b'], [fprint('sal', true, bin(mul ? '*' : '+', v('a'), v('b')))]),
    fclose('ent'),
    ...(late ? [] : [fclose('sal')]),
    fopen('lee', 'salida.txt', 'r'),
    feach('lee', ['x'], [step('renglones'), set('total', v('x'), '+=')]),
    fclose('lee'),
    ...(late ? [fclose('sal')] : []),
    print(true, 'renglones = ', v('renglones')),
    print(true, 'total = ', v('total')),
  ]);
  const vals = rows.map(([a, b]) => (mul ? a * b : a + b));
  return {
    p: mk('w', false), files,
    explain: [
      { text: `${c('salida.txt')} ya tenía ${old.length} renglones, pero se abre con ${c('"w"')}: queda vacío en cuanto se abre. Por cada renglón de ${c('datos.txt')} se escribe ${c(mul ? 'a * b' : 'a + b')}: ${vals.join(', ')}.` },
      { text: `${BUFFER} Por eso se cierra ${c('salida.txt')} antes de volver a abrirlo para leer: así la lectura ve los ${vals.length} renglones, que suman ${vals.reduce((x, y) => x + y, 0)}.` },
    ],
    hint: `${c('"w"')} vacía el archivo en cuanto lo abre; lo escrito llega al disco al cerrarlo.`,
    traps: [
      ...trapOut(mk('a', false), files, `Con ${c('"a"')} se conservarían los ${old.length} renglones que ya tenía; con ${c('"w"')} se borran al abrir.`),
      ...trapOut(mk('w', true), files, `Así sería si se leyera antes de cerrar ${c('salida.txt')}: lo escrito seguiría en el búfer y la lectura no vería nada. Aquí se cierra antes.`),
    ],
  };
}

function traceEx(base: Base, b: Built): Exercise {
  const names = Object.keys(b.files).map(c).join(' y ');
  return outputExercise(base, {
    prompt: `¿Qué imprime el programa? Al empezar, ${Object.keys(b.files).length > 1 ? 'los archivos' : 'el archivo'} ${names} ${Object.keys(b.files).length > 1 ? 'tienen' : 'tiene'} lo que se muestra.`,
    body: b.p, files: b.files,
    hints: [b.hint, 'Usa el rastreo: muestra cada archivo, el renglón que sigue al leer y lo que está en el búfer.'],
    steps: () => b.explain,
    traps: b.traps,
  });
}

const retry = <T>(f: () => T): T => { for (let i = 0; ; i++) { try { return f(); } catch (e) { if (i > 50) throw e; } } };

export const faTrace: Generator = {
  id: 'fa-trace',
  topic: 'files',
  title: 'Leer archivos de texto',
  description: 'Qué imprime un programa que lee un archivo de texto con números: con un primer renglón que dice cuántos siguen (básico), leyendo hasta el final del archivo (normal), con registros de varios números por renglón (intermedio) y escribiendo un archivo, cerrándolo y volviéndolo a leer (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => traceEx(base, d === 1 ? eofBuilt(r) : d === 2 ? recordsBuilt(r) : roundTripBuilt(r)));
  },
  generateBasic(r, seed) { return retry(() => traceEx(meta(this, seed, 1), countBuilt(r))); },
};

// ── fa-file: qué queda en salida.txt ─────────────────────────────────────────────────────────────────

/** Básico: un renglón por vuelta. */
function loopFile(r: Rng): Built {
  const n = r.int(3, 5), k = r.int(2, 9);
  const table = r.bool();
  const mk = (nl: boolean, to: number) => prog([
    fopen('sal', 'salida.txt', 'w'),
    forUp('i', 1, to, [table ? fprint('sal', nl, v('i'), ' x ', int(k), ' = ', bin('*', v('i'), int(k))) : fprint('sal', nl, v('i'), ' ', bin('*', v('i'), v('i')))]),
    fclose('sal'),
  ]);
  return {
    p: mk(true, n), files: {},
    explain: [{ text: `${c('"w"')} crea ${c('salida.txt')} vacío. Cada vuelta escribe un renglón (con su salto de línea al final), en el orden de las vueltas: ${n} renglones. ${BUFFER}` }],
    hint: 'Cada vuelta del ciclo escribe un renglón nuevo, debajo del anterior.',
    traps: [...trapFile(mk(false, n), {}, 'salida.txt', 'Sin salto de línea todo quedaría en un solo renglón; aquí cada escritura termina con salto de línea.'), ...trapFile(mk(true, n - 1), {}, 'salida.txt', `El ciclo va de 1 a ${n}, incluido el ${n}.`)],
  };
}

/** Normal: "w" o "a" sobre un archivo que ya tenía algo. */
function modeFile(r: Rng): Built {
  const old = ints(r, r.int(2, 3), 10, 40), add = ints(r, r.int(2, 3), 1, 9);
  const mode = r.pick(['w', 'a'] as const);
  const files = { 'salida.txt': fileOf(old.map(x => [x])) };
  const mk = (m: 'w' | 'a') => prog([fopen('sal', 'salida.txt', m), ...add.map(x => fprint('sal', true, int(x))), fclose('sal')]);
  const other = mode === 'w' ? 'a' : 'w';
  return {
    p: mk(mode), files,
    explain: [{ text: `${W_A} Aquí se abre con ${c(`"${mode}"`)}: ${mode === 'w' ? `los ${old.length} renglones que tenía se borran y quedan solo los ${add.length} nuevos` : `los ${old.length} renglones que tenía se quedan y los ${add.length} nuevos van debajo`}.` }],
    hint: W_A,
    traps: trapFile(mk(other), files, 'salida.txt', `Eso pasaría con ${c(`"${other}"`)}. ${W_A}`),
  };
}

/** Intermedio: copiar solo algunos registros. */
function filterFile(r: Rng): Built {
  const rows = Array.from({ length: r.int(5, 6) }, (_, i) => [i + 1, r.int(1, 20)]);
  const k = r.int(8, 13);
  if (!rows.some(x => x[1] >= k) || rows.filter(x => x[1] >= k).length === rows.length) throw new Error('reintentar');
  const files = { 'datos.txt': fileOf(rows) };
  const sw = r.bool();
  const mk = (o: '>=' | '<', swap: boolean) => prog([
    decl('int', ['num'], ['x']),
    fopen('ent', 'datos.txt', 'r'),
    fopen('sal', 'salida.txt', 'w'),
    feach('ent', ['num', 'x'], [iff(bin(o, v('x'), int(k)), [swap ? fprint('sal', true, v('x'), ' ', v('num')) : fprint('sal', true, v('num'), ': ', v('x'))])]),
    fclose('ent'),
    fclose('sal'),
  ]);
  return {
    p: mk('>=', sw), files,
    explain: [{ text: `Se lee ${c('datos.txt')} renglón por renglón (${c('num x')}) y solo se escriben en ${c('salida.txt')} los registros con ${c(`x >= ${k}`)}, ${sw ? 'con los dos números en orden inverso' : `como ${c('num: x')}`}:`, table: linesTable(files['datos.txt'], ([n, x]) => (x >= k ? `se escribe ${c(sw ? `${x} ${n}` : `${n}: ${x}`)}` : 'no se copia'), 'En salida.txt') }],
    hint: 'Solo pasan a salida.txt los renglones que cumplen la condición, en el mismo orden.',
    traps: trapFile(mk('<', sw), files, 'salida.txt', `Esos son los renglones que no cumplen ${c(`x >= ${k}`)}.`),
  };
}

/** Difícil: varias aperturas seguidas. */
function phasesFile(r: Rng): Built {
  const old = ints(r, 2, 10, 40);
  const modes: ('w' | 'a')[] = r.pick([['a', 'w', 'a'], ['w', 'a', 'a'], ['a', 'a', 'w'], ['w', 'a', 'w'], ['a', 'w', 'w']]);
  const writes = modes.map(() => ints(r, r.int(1, 2), 1, 9));
  const files = { 'salida.txt': fileOf(old.map(x => [x])) };
  const H = ['sal1', 'sal2', 'sal3'];
  const mk = (ms: ('w' | 'a')[]) => prog(ms.flatMap((m, i) => [fopen(H[i], 'salida.txt', m), ...writes[i].map(x => fprint(H[i], true, int(x))), fclose(H[i])]));
  const fmt = (m: string) => c(`"${m}"`);
  return {
    p: mk(modes), files,
    explain: [
      { text: W_A },
      { text: 'Cada apertura, en orden:', table: { head: ['Apertura', 'Modo', 'Queda en salida.txt'], rows: modes.map((m, i) => [`${i + 1}`, fmt(m), c((fileAfter(mk(modes.slice(0, i + 1)), files, 'salida.txt') ?? '').replace(/\n/g, ' / '))]) } },
    ],
    hint: `Sigue las aperturas en orden: cada ${fmt('w')} borra todo lo anterior.`,
    traps: [
      ...trapFile(mk(modes.map(() => 'a')), files, 'salida.txt', `Así quedaría si todas las aperturas usaran ${fmt('a')}: ${fmt('w')} borra lo que había.`),
      ...trapFile(mk(modes.map(m => (m === 'a' ? 'w' : m))), files, 'salida.txt', `Así quedaría si ${fmt('a')} también vaciara el archivo; ${fmt('a')} lo conserva y escribe al final.`),
    ],
  };
}

function fileEx(base: Base, b: Built, out = 'salida.txt'): Exercise {
  const pre = Object.keys(b.files);
  return outputExercise(base, {
    prompt: `¿Qué contiene ${c(out)} cuando termina el programa?${pre.length ? ` Al empezar, ${pre.map(c).join(' y ')} ${pre.length > 1 ? 'tienen' : 'tiene'} lo que se muestra.` : ` Al empezar, ${c(out)} no existe.`}`,
    body: b.p, files: b.files, file: out,
    hints: [b.hint, 'Escribe un renglón de respuesta por cada renglón del archivo.'],
    steps: () => b.explain,
    traps: b.traps,
  });
}

export const faFile: Generator = {
  id: 'fa-file',
  topic: 'files',
  title: 'Escribir archivos de texto',
  description: 'Qué contiene un archivo de texto cuando termina el programa: un ciclo que escribe un renglón por vuelta (básico), abrirlo con "w" (lo vacía) o con "a" (escribe al final) cuando ya tenía algo (normal), copiar solo algunos registros de otro archivo (intermedio) y varias aperturas seguidas con "w" y "a" (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => fileEx(base, d === 1 ? modeFile(r) : d === 2 ? filterFile(r) : phasesFile(r)));
  },
  generateBasic(r, seed) { return retry(() => fileEx(meta(this, seed, 1), loopFile(r))); },
};

// ── fa-errors: errores con archivos ──────────────────────────────────────────────────────────────────

type Kind = 'ok' | 'missing' | 'eof' | 'buffer' | 'wipe';
const KIND_LABEL: Record<Kind, string> = {
  ok: 'Ninguno: hace lo que se pide',
  missing: 'Abre para leer un archivo que no existe',
  eof: 'Lee más renglones de los que tiene el archivo',
  buffer: 'Lee un archivo antes de cerrarlo: lo escrito sigue en el búfer',
  wipe: `Abre con "w" un archivo que debía conservar: borra lo que tenía`,
};
const KIND_TEX: Record<Kind, string> = { ok: 'Ninguno', missing: 'Archivo inexistente', eof: 'Lee de más', buffer: 'Lee antes de cerrar', wipe: 'Borra con w' };

interface Scen { purpose: string; files: Files; kinds: Kind[]; build(k: Kind): Program; why: Record<Kind, string> }

/** El primer renglón dice cuántos números siguen; se suman. */
function countScen(r: Rng): Scen {
  const n = r.int(3, 4), xs = ints(r, n, 1, 9);
  const files = { 'datos.txt': fileOf([[n], ...xs.map(x => [x])]) };
  const wrong = r.pick(['dato.txt', 'datos2.txt', 'numeros.txt']);
  const build = (k: Kind) => prog([
    decl('int', ['n'], ['x'], ['suma', int(0)]),
    fopen('ent', k === 'missing' ? wrong : 'datos.txt', 'r'),
    fread('ent', 'n'),
    { k: 'for', init: decl('int', ['i', int(k === 'eof' ? 0 : 1)]), c: bin('<=', v('i'), v('n')), upd: step('i'), body: [fread('ent', 'x'), set('suma', v('x'), '+=')] },
    fclose('ent'),
    print(true, 'suma = ', v('suma')),
  ]);
  return {
    purpose: `sumar los números de ${c('datos.txt')}, cuyo primer renglón dice cuántos siguen`, files, kinds: ['ok', 'missing', 'eof'], build,
    why: {
      ok: `Lee ${c('n')}, luego exactamente ${n} renglones, y cierra el archivo: imprime ${c(`suma = ${xs.reduce((a, b) => a + b, 0)}`)}.`,
      missing: `Abre ${c(wrong)}, pero el archivo que existe es ${c('datos.txt')}. Abrir para leer un archivo que no existe falla.`,
      eof: `El ciclo va de 0 a ${c('n')}: da ${n + 1} vueltas, pero después del primer renglón solo quedan ${n}. La última lectura ya no encuentra nada.`,
      buffer: '', wipe: '',
    },
  };
}

/** Agregar números al final de registro.txt y luego leerlo completo. */
function appendScen(r: Rng): Scen {
  const old = ints(r, r.int(2, 3), 1, 9), k = r.int(2, 3);
  const files = { 'registro.txt': fileOf(old.map(x => [x])) };
  const wrong = r.pick(['registros.txt', 'registro2.txt']);
  const build = (kd: Kind) => prog([
    decl('int', ['x'], ['renglones', int(0)], ['suma', int(0)]),
    fopen('sal', 'registro.txt', kd === 'wipe' ? 'w' : 'a'),
    forUp('i', 1, k, [fprint('sal', true, bin('*', v('i'), int(10)))]),
    ...(kd === 'buffer' ? [] : [fclose('sal')]),
    fopen('ent', kd === 'missing' ? wrong : 'registro.txt', 'r'),
    feach('ent', ['x'], [step('renglones'), set('suma', v('x'), '+=')]),
    fclose('ent'),
    ...(kd === 'buffer' ? [fclose('sal')] : []),
    print(true, 'renglones = ', v('renglones'), ', suma = ', v('suma')),
  ]);
  const all = [...old, ...Array.from({ length: k }, (_, i) => 10 * (i + 1))];
  return {
    purpose: `agregar al final de ${c('registro.txt')} los números ${all.slice(old.length).join(', ')} y después imprimir cuántos renglones tiene y su suma`, files, kinds: ['ok', 'wipe', 'buffer', 'missing'], build,
    why: {
      ok: `Abre con ${c('"a"')} (conserva lo que había), cierra antes de volver a leer y lee el archivo completo: ${all.length} renglones que suman ${all.reduce((a, b) => a + b, 0)}.`,
      wipe: `Abre ${c('registro.txt')} con ${c('"w"')}: los ${old.length} renglones que tenía se borran en cuanto se abre. Para agregar al final se usa ${c('"a"')}.`,
      buffer: `Vuelve a abrir ${c('registro.txt')} para leer antes de cerrarlo: ${BUFFER} La lectura solo ve los renglones que ya estaban.`,
      missing: `Escribe en ${c('registro.txt')} pero después abre ${c(wrong)} para leer, y ese archivo no existe.`,
      eof: '',
    },
  };
}

/** Una función que suma un archivo, llamada después de escribirlo y después de agregarle más. */
function funcScen(r: Rng): Scen {
  const first = ints(r, r.int(2, 3), 1, 9), more = ints(r, 2, 1, 9);
  const name = r.pick(['numeros.txt', 'lista.txt', 'valores.txt']);
  const wrong = name.replace('.txt', 's.txt');
  const sumFn = (path: string): Program['funcs'][number] => ({
    name: 'sumaArchivo', ret: 'int', params: [], body: [
      decl('int', ['x'], ['s', int(0)]),
      fopen('ent', path, 'r'),
      feach('ent', ['x'], [set('s', v('x'), '+=')]),
      fclose('ent'),
      ret(v('s')),
    ],
  });
  const build = (kd: Kind) => prog([
    decl('int', ['t']),
    fopen('sal', name, 'w'),
    ...first.map(x => fprint('sal', true, int(x))),
    ...(kd === 'buffer' ? [set('t', call('sumaArchivo')), fclose('sal')] : [fclose('sal'), set('t', call('sumaArchivo'))]),
    print(true, 'primero: ', v('t')),
    fopen('mas', name, kd === 'wipe' ? 'w' : 'a'),
    ...more.map(x => fprint('mas', true, int(x))),
    fclose('mas'),
    print(true, 'despues: ', call('sumaArchivo')),
  ], [sumFn(kd === 'missing' ? wrong : name)]);
  const s1 = first.reduce((a, b) => a + b, 0), s2 = s1 + more.reduce((a, b) => a + b, 0);
  return {
    purpose: `escribir ${first.join(', ')} en ${c(name)}, imprimir su suma, agregar ${more.join(', ')} al final e imprimir la suma de todo (${s1} y luego ${s2})`, files: {}, kinds: ['ok', 'wipe', 'buffer', 'missing'], build,
    why: {
      ok: `Cierra ${c(name)} antes de cada llamada, así ${c('sumaArchivo')} lee todo lo escrito; la segunda vez lo abre con ${c('"a"')}: imprime ${s1} y ${s2}.`,
      wipe: `La segunda vez abre ${c(name)} con ${c('"w"')}: borra ${first.join(', ')} y la suma final solo cuenta ${more.join(', ')}.`,
      buffer: `Llama a ${c('sumaArchivo')} antes de cerrar ${c(name)}: ${BUFFER} La función lee el archivo vacío y la primera suma sale 0.`,
      missing: `La función abre ${c(wrong)}, que no existe: el programa escribe en ${c(name)}.`,
      eof: '',
    },
  };
}

/** Los cinco listados escritos directamente (un programa que se detiene a propósito no tiene rastreo). */
function rawListing(p: Program, files: Files): CodeListing {
  const l = { ...listingOf(p, { files }) } as CodeListing & Record<string, unknown>;
  for (const [k, f, E] of [['py', () => emitPython(p, true), NoPython], ['rs', () => emitRust(p, true), NoRust]] as const) {
    try { l[k] = f(); delete l[k === 'py' ? 'noPy' : 'noRs']; } catch (e) { if (!(e instanceof E)) throw e; }
  }
  return l;
}

function errorsEx(r: Rng, d: Tier | 0, base: Base): Exercise {
  const sc = d === 0 ? countScen(r) : d === 1 ? (r.int(0, 2) === 0 ? countScen(r) : appendScen(r)) : d === 2 ? appendScen(r) : funcScen(r);
  const kind: Kind = r.int(0, 5) === 0 ? 'ok' : r.pick(sc.kinds.filter(x => x !== 'ok'));
  const p = sc.build(kind);
  // El programa hace lo que dice su clase: los errores que detienen el programa lo detienen, y los demás no
  // imprimen lo mismo que el correcto.
  const good = outOf(sc.build('ok'), sc.files);
  const got = outOf(p, sc.files);
  let stops = '';
  try { run(p, { files: sc.files, maxSteps: 20000 }); } catch (e) { if (e instanceof InvalidProgram) stops = e.message; else throw e; }
  if (good === null) throw new Error('fa-errors: el programa correcto se detiene');
  if ((kind === 'missing' || kind === 'eof') !== (got === null)) throw new Error(`fa-errors: ${kind} ${stops}`);
  if (kind === 'missing' && !/no existe/.test(stops)) throw new Error(`fa-errors: ${stops}`);
  if (kind === 'eof' && !/después del fin/.test(stops)) throw new Error(`fa-errors: ${stops}`);
  if ((kind === 'buffer' || kind === 'wipe') && got === good) throw new Error(`fa-errors: ${kind} imprime lo mismo`);
  const others = r.shuffle((Object.keys(KIND_LABEL) as Kind[]).filter(x => x !== kind)).slice(0, 3);
  const all = r.shuffle([kind, ...others]);
  const options: ChoiceOption[] = all.map((x, i) => ({ id: 'abcd'[i], label: KIND_LABEL[x] }));
  const runs = got !== null;
  const code = runs ? listingOf(p, Object.keys(sc.files).length ? { files: sc.files } : {}) : rawListing(p, sc.files);
  const steps: Step[] = [{ text: sc.why[kind] }];
  if (kind !== 'ok' && runs) steps.push({ text: `Por eso imprime ${c(got!.replace(/\n/g, ' ⏎ '))} en lugar de ${c(good.replace(/\n/g, ' ⏎ '))}.` });
  if (runs) steps.push(...execStep(code));
  // Un programa que se detiene no tiene rastreo: se dice dónde se detiene.
  else steps.push({ text: `Al ejecutarlo, el programa se detiene ahí con el error «${stops.replace(/\.$/, '')}».` });
  const pre = Object.keys(sc.files);
  return {
    ...base,
    prompt: `El programa debería ${sc.purpose}. ¿Qué error tiene?`,
    ...(pre.length ? { given: [`Al empezar, en la carpeta del programa ${pre.length > 1 ? 'están' : 'está'} ${pre.map(c).join(' y ')}, con lo que se muestra.`], files: viewOf(sc.files) } : { given: ['Al empezar, la carpeta del programa no tiene archivos.'] }),
    code,
    answer: { kind: 'choice', options, correct: options[all.indexOf(kind)].id },
    answerTex: `\\text{${KIND_TEX[kind]}}`,
    hints: ['Compara el nombre y el modo de cada apertura con lo que debería hacer el programa.', `${BUFFER} ${W_A}`],
    steps,
  };
}

export const faErrors: Generator = {
  id: 'fa-errors',
  topic: 'files',
  title: 'Errores con archivos',
  description: 'Identificar el error de un programa con archivos de texto (abrir para leer un archivo que no existe, leer más renglones de los que tiene, leer lo escrito antes de cerrar el archivo o abrir con "w" uno que debía conservar) o ver que no tiene: al sumar un archivo con su cantidad en el primer renglón (básico), también al agregar a un registro y volver a leerlo (normal e intermedio) y con una función que suma el archivo después de escribirlo y de agregarle más (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    return retry(() => errorsEx(r, d, base));
  },
  generateBasic(r, seed) { return retry(() => errorsEx(r, 0, meta(this, seed, 1))); },
};

// ── fa-names: registros con nombres (0.66.0) ───────────────────────────────────────────────────────

const NAMES = ['Olga', 'Beto', 'Carla', 'Diego', 'Eva', 'Fer', 'Gabo', 'Hugo', 'Ines', 'Lalo', 'Mario', 'Nora', 'Pablo', 'Raul', 'Sofia', 'Tere', 'Vale', 'Ximena'];
/** Un nombre y otro que empieza igual (el corto se busca; el largo no debe contar). */
const PREFIX: [string, string][] = [['Ana', 'Anabel'], ['Juan', 'Juana'], ['Luis', 'Luisa'], ['Dani', 'Daniela']];
type Rec = [string, ...number[]];
const recFile = (rows: Rec[]) => rows.map(x => x.join(' ')).join('\n') + '\n';
/** Tabla con los registros: renglón, contenido y lo que hace el programa con cada uno. */
const recTable = (rows: Rec[], what: (row: Rec, i: number) => string, head = 'Qué hace el programa'): TableSpec => ({
  head: ['Renglón', 'Contenido', head],
  rows: rows.map((row, i) => [`${i + 1}`, c(row.join(' ')), what(row, i)]),
});
const STRCMP = `${c('strcmp(a, b)')} regresa 0 cuando las cadenas son iguales (por eso se compara con ${c('== 0')}); en C++, Python y Rust se escribe ${c('a == b')} y en Java ${c('a.equals(b)')}`;
const WORD = 'La lectura toma el renglón completo: la primera palabra va a la cadena y cada número a su variable, en orden.';

/** Básico: imprimir los nombres que cumplen una condición y contarlos. */
function filterNames(r: Rng): Built {
  const n = r.int(5, 6), names = r.shuffle(NAMES).slice(0, n), k = r.pick([60, 70, 80]);
  const notes = names.map(() => r.int(k - 25, k + 20));
  notes[r.int(0, n - 1)] = k;
  const rows: Rec[] = names.map((x, i) => [x, notes[i]]);
  const pass = r.bool();
  if (notes.filter(x => x >= k).length < 2 || notes.filter(x => x < k).length < 2) throw new Error('reintentar');
  const op = pass ? '>=' : '<', other = pass ? '>' : '<=';
  const mk = (o: '>=' | '<' | '>' | '<=') => prog([
    decl('int', ['nota'], ['cuantos', int(0)]),
    sbuf('nombre'),
    fopen('ent', 'datos.txt', 'r'),
    feach('ent', ['nombre', 'nota'], [iff(bin(o, v('nota'), int(k)), [print(true, sv('nombre')), step('cuantos')])]),
    fclose('ent'),
    print(true, 'total: ', v('cuantos')),
  ]);
  const ok = (x: number) => (pass ? x >= k : x < k);
  return {
    p: mk(op), files: { 'datos.txt': recFile(rows) },
    explain: [{ text: `${WORD} Se imprime el nombre de quien tiene ${c(`nota ${op} ${k}`)} y se cuenta:`, table: recTable(rows, ([x, nt]) => (ok(nt as number) ? `cumple: imprime ${c(x)}` : 'no cumple')) }],
    hint: 'Cada vuelta lee un renglón: un nombre y su calificación.',
    traps: trapOut(mk(other), { 'datos.txt': recFile(rows) }, `Esa salida usa ${c(`nota ${other} ${k}`)}: revisa a quien tiene exactamente ${k}.`),
  };
}

/** Normal: buscar un nombre (que puede repetirse) y no confundirlo con otro que empieza igual. */
function searchName(r: Rng): Built {
  const [short, long] = r.pick(PREFIX);
  const times = r.int(0, 3) === 0 ? 0 : r.int(1, 2);
  const others = r.shuffle(NAMES).slice(0, r.int(3, 4));
  const list = r.shuffle([...Array(times).fill(short), ...Array(r.int(1, 2)).fill(long), ...others]) as string[];
  const rows: Rec[] = list.map(x => [x, r.int(50, 100)]);
  const files = { 'datos.txt': recFile(rows) };
  const mk = (op: '==' | '!=') => prog([
    decl('int', ['nota'], ['veces', int(0)], ['suma', int(0)]),
    sbuf('nombre'),
    fopen('ent', 'datos.txt', 'r'),
    feach('ent', ['nombre', 'nota'], [iff(scmp('nombre', op, short, true), [step('veces'), set('suma', v('nota'), '+=')])]),
    fclose('ent'),
    iff(bin('==', v('veces'), int(0)), [print(true, short, ' no aparece')], [print(true, short, ': veces = ', v('veces'), ', suma = ', v('suma'))]),
  ]);
  const asShort = { 'datos.txt': recFile(rows.map(([x, nt]) => [x === long ? short : x, nt] as Rec)) };
  return {
    p: mk('=='), files,
    explain: [
      { text: `${WORD} Se cuentan y suman las calificaciones de los renglones cuyo nombre es exactamente ${c(short)}:`, table: recTable(rows, ([x, nt]) => (x === short ? `es ${c(short)}: cuenta ${nt}` : x === long ? `${c(long)} empieza igual, pero es otra cadena` : 'otro nombre')) },
      { text: `Dos cadenas son iguales solo si tienen las mismas letras y la misma longitud. ${STRCMP}.` },
    ],
    hint: `La comparación es de la cadena completa: ${c(long)} no es igual a ${c(short)}.`,
    traps: [
      ...trapOut(mk('=='), asShort, `Ese resultado cuenta también a ${c(long)}: empieza igual que ${c(short)}, pero las cadenas son distintas.`),
      ...trapOut(mk('!='), files, `Ese resultado cuenta los renglones con otro nombre. ${STRCMP}.`),
    ],
  };
}

/** Intermedio: quién tiene la mayor (o menor) calificación, con un empate. */
function bestName(r: Rng): Built {
  const n = r.int(5, 6), names = r.shuffle(NAMES).slice(0, n), hi = r.bool();
  const notes = names.map(() => r.int(55, 95));
  const best = hi ? r.int(96, 100) : r.int(40, 54);
  const [i, j] = r.shuffle(Array.from({ length: n - 1 }, (_, x) => x)).slice(0, 2).sort((a, b) => a - b);
  notes[i] = best; notes[j] = best;
  const rows: Rec[] = names.map((x, q) => [x, notes[q]]);
  const files = { 'datos.txt': recFile(rows) };
  const rel = hi ? '>' : '<', key = hi ? 'mayor' : 'menor';
  const mk = (o: '>' | '<' | '>=' | '<=', always: boolean) => prog([
    decl('int', ['nota'], [key, int(hi ? -1 : 101)]),
    sbuf('nombre'), sbuf('mejor', 'nadie'),
    fopen('ent', 'datos.txt', 'r'),
    feach('ent', ['nombre', 'nota'], [iff(bin(o, v('nota'), v(key)), [set(key, v('nota')), ...(always ? [] : [sset('mejor', 'nombre')])]), ...(always ? [sset('mejor', 'nombre')] : [])]),
    fclose('ent'),
    print(true, `${hi ? 'la mayor' : 'la menor'}: `, v(key), ' (', sv('mejor'), ')'),
  ]);
  let cur = hi ? -1 : 101;
  return {
    p: mk(rel, false), files,
    explain: [
      { text: `${WORD} Cuando una calificación es ${hi ? 'mayor' : 'menor'} que ${c(key)}, se guarda y se copia el nombre en ${c('mejor')}. ${c(`${rel}`)} es estricto: en un empate se queda el primero.`, table: recTable(rows, ([x, nt]) => { const t = nt as number; if (hi ? t > cur : t < cur) { cur = t; return `${t} ${rel} anterior: ${c(key)} = ${t}, ${c('mejor')} = ${c(`"${x}"`)}`; } return t === cur ? `empata: ${c(rel)} no se cumple, se queda el anterior` : 'no cambia'; }) },
      { text: `Una cadena se copia con ${c('strcpy(mejor, nombre)')} en C; en C++, Java y Python, con ${c('mejor = nombre')}, y en Rust con ${c('mejor = nombre.clone()')}.` },
    ],
    hint: `${names[i]} y ${names[j]} tienen la misma calificación: ¿cuál de los dos se queda con ${c(rel)}?`,
    traps: [
      ...trapOut(mk(hi ? '>=' : '<=', false), files, `Así sería con ${c(hi ? '>=' : '<=')}: en el empate ganaría el segundo. Con ${c(rel)} se queda el primero.`),
      ...trapOut(mk(rel, true), files, `Así sería si el nombre se copiara en cada vuelta: ${c('mejor')} terminaría con el último nombre leído. Aquí se copia solo dentro del if.`),
    ],
  };
}

/** Difícil: el promedio entero de tres calificaciones de cada alumno, escrito en otro archivo. */
function avgFile(r: Rng): Built {
  const n = r.int(4, 5), names = r.shuffle(NAMES).slice(0, n);
  const trio = (target: number): number[] => { for (;;) { const a = r.int(55, 95), b = r.int(55, 95), x = target - a - b; if (x >= 50 && x <= 100) return [a, b, x]; } };
  const marks = names.map(() => [r.int(50, 100), r.int(50, 100), r.int(50, 100)]);
  marks[r.int(0, n - 1)] = trio(r.pick([210, 211, 212]));
  const rows: Rec[] = names.map((x, i) => [x, ...marks[i]]);
  const sums = marks.map(m => m[0] + m[1] + m[2]);
  if (!sums.some(x => x % 3 === 2) || sums.filter(x => Math.floor(x / 3) >= 70).length < 2 || sums.every(x => Math.floor(x / 3) >= 70)) throw new Error('reintentar');
  const files = { 'datos.txt': recFile(rows) };
  const mk = (round: boolean, o: '>=' | '>') => prog([
    decl('int', ['a'], ['b'], ['c'], ['prom'], ['n', int(0)]),
    sbuf('nombre'),
    fopen('ent', 'datos.txt', 'r'),
    fopen('sal', 'promedios.txt', 'w'),
    feach('ent', ['nombre', 'a', 'b', 'c'], [
      set('prom', bin('/', round ? bin('+', bin('+', bin('+', v('a'), v('b')), v('c')), int(1)) : bin('+', bin('+', v('a'), v('b')), v('c')), int(3))),
      iff(bin(o, v('prom'), int(70)), [fprint('sal', true, sv('nombre'), ' ', v('prom')), step('n')]),
    ]),
    fclose('ent'),
    fclose('sal'),
    print(true, 'aprobados: ', v('n')),
  ]);
  return {
    p: mk(false, '>='), files,
    explain: [{ text: `${WORD} ${c('(a + b + c) / 3')} es una división entre enteros: se queda la parte entera (no redondea). Se escribe en ${c('promedios.txt')} el nombre y el promedio de quien tiene al menos 70:`, table: recTable(rows, ([, a, b, x]) => { const t = (a as number) + (b as number) + (x as number), q = Math.floor(t / 3); return `${t} / 3 = ${q}${t % 3 ? ` (sobra ${t % 3})` : ''}: ${q >= 70 ? 'se escribe' : 'no'}`; }, 'Promedio') }],
    hint: 'La división entre enteros descarta la parte decimal: 209 / 3 es 69, no 69.67.',
    traps: [
      ...trapFile(mk(true, '>='), files, 'promedios.txt', 'Así sería si el promedio se redondeara; la división entre enteros descarta la parte decimal.'),
      ...trapFile(mk(false, '>'), files, 'promedios.txt', `Así sería con ${c('prom > 70')}: quien tiene exactamente 70 también se escribe.`),
    ],
  };
}

export const faNames: Generator = {
  id: 'fa-names',
  topic: 'files',
  title: 'Registros con nombres',
  description: 'Qué hace un programa que lee renglones con un nombre y calificaciones: imprimir los nombres que cumplen una condición (básico), buscar un nombre que se repite sin confundirlo con otro que empieza igual (normal), quién tiene la mayor o la menor calificación, con un empate (intermedio) y escribir en otro archivo el promedio entero de cada alumno (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 3) return retry(() => fileEx(base, avgFile(r), 'promedios.txt'));
    return retry(() => traceEx(base, d === 1 ? searchName(r) : bestName(r)));
  },
  generateBasic(r, seed) { return retry(() => traceEx(meta(this, seed, 1), filterNames(r))); },
};

export const filesGenerators: readonly Generator[] = [faTrace, faFile, faErrors, faNames, faWrite];
