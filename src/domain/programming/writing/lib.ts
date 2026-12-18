// Piezas comunes de «Escritura de programas»: una tarea es la función que hay que escribir (nombre, firma,
// enunciado), su solución oficial escrita en C (se lee con el mismo analizador que el código del alumno y
// se escribe en los tres lenguajes con el emisor de lang.ts) y los casos de prueba. La salida esperada de
// cada caso se calcula ejecutando la solución con el intérprete en modo estricto, que también garantiza
// que el listado de la solución sea válido y se comporte igual en C, C++ y Java.
import type { CodeListing, CodeParam, CodeShow, CodeSpec, CodeStruct, CodeTest, Exercise, Step } from '../../types';
import type { Rng } from '../../rng';
import { emitProgram, pyVersion, rsVersion, sswap, type Func, type Lang, type Stmt } from '../lang';
import { parseProgram } from '../parse';
import { callText, caseText, fileLine, harness, harnessFuncs, isTreeSt, listText, runTest, rustSignature, showHead } from '../harness';
import { c, outputTex, type Base } from '../shared';

export type Args = (number | number[] | string | number[][])[];

export interface Task {
  fn: string;
  /** 'P': regresa la nueva cabeza de una lista */
  ret: 'int' | 'void' | 'P';
  params: CodeParam[];
  mode: CodeSpec['mode'];
  arg?: number;
  /** qué hace la función (texto con `código`), después de «Escribe la función …» */
  what: string;
  /** solución oficial en C (solo funciones; la primera es la pedida) */
  sol: string;
  /** casos de prueba; los primeros `shown` se muestran como ejemplos */
  tests?: (r: Rng) => Args[];
  shown?: number;
  /** idea de la solución (primer paso) */
  idea: string;
  hints: string[];
  recursion?: boolean;
  /** estructuras de los parámetros (la solución en C las define) */
  structs?: CodeStruct[];
  /** la función crea nodos: el código inicial en C trae crearNodo (con malloc); por omisión, si regresa una lista */
  alloc?: boolean;
  /** sin versión del alumno en Rust: por qué (se muestra en el enunciado) */
  noRs?: string;
  /**
   * (0.67.0) la función abre archivos: los casos traen sus argumentos y los archivos que existen al empezar (en lugar de
   * `tests`), y `shows` dice qué archivos escribe (el programa de prueba los imprime después de llamarla)
   */
  io?: boolean;
  cases?: (r: Rng) => { args: Args; files: Record<string, string> }[];
  shows?: CodeShow[];
}

const parsed = new Map<string, Func[]>();
/** Funciones de la solución oficial (se leen una sola vez). */
export function solFuncs(src: string): Func[] {
  let f = parsed.get(src);
  if (!f) { f = nodeMakers(parseProgram(src, 'c').funcs).map(g => ({ ...g, body: swaps(g.body) })); parsed.set(src, f); }
  return f;
}

/**
 * crearNodo(x, cab) de la solución en C es crear un nodo: se quita la función y cada llamada queda como un nodo
 * nuevo, para que cada lenguaje lo escriba a su manera (crearNodo con malloc en C, new en C++ y Java, Nodo(…) en
 * Python y Some(Box::new(…)) en Rust).
 */
export function nodeMakers(funcs: Func[]): Func[] {
  const makers = new Map(funcs.filter(g => g.ret === 'P' && g.rst && g.name === `crear${g.rst}`).map(g => [g.name, g.rst!]));
  if (!makers.size) return funcs;
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(walk);
    // Solo se copian los nodos del árbol (objetos simples): los números (Q), Set y Map pasan tal cual.
    if (!x || typeof x !== 'object' || Object.getPrototypeOf(x) !== Object.prototype) return x;
    const o = x as Record<string, unknown>;
    if (o.k === 'pcall' && makers.has(o.f as string)) return { k: 'pnew', st: makers.get(o.f as string), args: walk(o.args) };
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(o)) out[k] = v instanceof Set || v instanceof Map ? v : walk(v);
    return out;
  };
  return funcs.filter(g => !makers.has(g.name)).map(g => walk(g) as Func);
}

/**
 * t = g[a]; g[a] = g[b]; g[b] = t; con estructuras se lista como intercambio (sswap): en Java y Python así se
 * intercambian las referencias, sin crear objetos con new.
 */
function swaps(body: Stmt[]): Stmt[] {
  const out: Stmt[] = [];
  const key = (x: unknown) => JSON.stringify(x, (_, v) => (typeof v === 'bigint' ? `${v}n` : v));
  const same = (x: unknown, y: unknown) => key(x) === key(y);
  for (let k = 0; k < body.length; k++) {
    const [a, b, c] = body.slice(k, k + 3);
    if (a?.k === 'scopy' && b?.k === 'scopy' && c?.k === 'scopy' && a.decl && !b.decl && !c.decl && a.from.i && !a.from.via && b.to.i && b.from.i
      && same(b.to, a.from) && b.from.obj === a.from.obj && same(c.to, b.from) && c.from.obj === a.to.obj && !c.from.i
      && k + 3 === body.length) {
      out.push(sswap(a.st, a.from.obj, a.from.i, b.from.i!, a.to.obj)); k += 2; continue;
    }
    const s = body[k];
    if (s.k === 'if') out.push({ ...s, then: swaps(s.then), ...(s.els ? { els: swaps(s.els) } : {}) });
    else if (s.k === 'while' || s.k === 'do' || s.k === 'for') out.push({ ...s, body: swaps(s.body) });
    else out.push(s);
  }
  return out;
}

/** Un parámetro en C, C++ o Java: `int a[]`, `int[] a`, `int m[][3]`, `int[][] m`, `char s[]`, `string s`, `String s`. */
export function paramText(x: CodeParam, lang: Lang): string {
  if (x.t === 'P') return lang === 'c' ? `struct ${x.st} *${x.name}` : lang === 'cpp' ? `${x.st} *${x.name}` : `${x.st} ${x.name}`;
  if (x.t === 'int[]') return lang === 'java' ? `int[] ${x.name}` : `int ${x.name}[]`;
  if (x.t === 'int[][]') return lang === 'java' ? `int[][] ${x.name}` : `int ${x.name}[][${x.cols}]`;
  const st = lang === 'c' ? `struct ${x.st}` : x.st;
  if (x.t === 'S') return `${st} ${x.name}`;
  if (x.t === 'S&') return lang === 'c' ? `${st} *${x.name}` : lang === 'cpp' ? `${st} &${x.name}` : `${st} ${x.name}`;
  if (x.t === 'S[]') return lang === 'java' ? `${st}[] ${x.name}` : `${st} ${x.name}[]`;
  if (x.t === 'string') return lang === 'c' ? `char ${x.name}[]` : lang === 'cpp' ? `string ${x.name}` : `String ${x.name}`;
  return `int ${x.name}`;
}

/** Firma de la función en un lenguaje. */
export function signature(t: Pick<Task, 'fn' | 'ret' | 'params'> & { io?: boolean }, lang: Lang): string {
  const p = t.params.map(x => paramText(x, lang));
  const rst = t.params.find(x => x.t === 'P')?.st ?? 'Nodo';
  const ret = t.ret !== 'P' ? `${t.ret} ` : lang === 'c' ? `struct ${rst} *` : lang === 'cpp' ? `${rst} *` : `${rst} `;
  // En Java, una función que abre archivos declara la excepción que puede lanzar (0.67.0).
  return `${lang === 'java' ? 'static ' : ''}${ret}${t.fn}(${p.length ? p.join(', ') : lang === 'c' ? 'void' : ''})${lang === 'java' && t.io ? ' throws IOException' : ''}`;
}

/** Código inicial del editor: la firma y el cuerpo vacío. */
const NO_PY = 'Este ejercicio no se ofrece en Python: con números negativos, // y % redondean hacia abajo en Python, y la misma solución daría otros resultados en algunas pruebas.';

/** Definición de una estructura en cada lenguaje (va en el código inicial y el alumno no la cambia). */
export function structText(s: CodeStruct, lang: Lang | 'py' | 'rs'): string {
  const f = s.fields;
  const l = s.links ?? [];
  if (l.length) {
    // Un nodo: sus campos int y sus enlaces a otro nodo.
    const all = [...f, ...l];
    if (lang === 'c') return `struct ${s.name} {\n${f.map(x => `    int ${x};\n`).join('')}${l.map(x => `    struct ${s.name} *${x};\n`).join('')}};\n\n`;
    if (lang === 'cpp') return `struct ${s.name} {\n${f.map(x => `    int ${x};\n`).join('')}${l.map(x => `    ${s.name} *${x};\n`).join('')}};\n\n`;
    if (lang === 'java') return `static class ${s.name} {\n${f.map(x => `    int ${x};\n`).join('')}${l.map(x => `    ${s.name} ${x};\n`).join('')}\n    ${s.name}(${[...f.map(x => `int ${x}`), ...l.map(x => `${s.name} ${x}`)].join(', ')}) {\n${all.map(x => `        this.${x} = ${x};\n`).join('')}    }\n}\n\n`;
    if (lang === 'py') return `class ${s.name}:\n    def __init__(self, ${all.join(', ')}):\n${all.map(x => `        self.${x} = ${x}\n`).join('')}\n\n`;
    return `struct ${s.name} {\n${f.map(x => `    ${x}: i32,\n`).join('')}${l.map(x => `    ${x}: Option<Box<${s.name}>>,\n`).join('')}}\n\n`;
  }
  if (lang === 'c' || lang === 'cpp') return `struct ${s.name} {\n${f.map(x => `    int ${x};\n`).join('')}};\n\n`;
  if (lang === 'java') return `static class ${s.name} {\n${f.map(x => `    int ${x};\n`).join('')}\n    ${s.name}(${f.map(x => `int ${x}`).join(', ')}) {\n${f.map(x => `        this.${x} = ${x};\n`).join('')}    }\n}\n\n`;
  if (lang === 'py') return `class ${s.name}:\n    def __init__(self, ${f.join(', ')}):\n${f.map(x => `        self.${x} = ${x}\n`).join('')}\n\n`;
  return `#[derive(Clone, Copy)]\nstruct ${s.name} {\n${f.map(x => `    ${x}: i32,\n`).join('')}}\n\n`;
}

/**
 * Por qué no hay editor en Rust: lo que diga la tarea o, con listas, que en Rust la lista es Option<Box<Nodo>>
 * (cada nodo con un solo dueño) y el editor aún no lee ese código.
 */
export function rsNote(t: Pick<Task, 'noRs' | 'params' | 'ret'> & Partial<Pick<Task, 'structs' | 'io'>>): string | undefined {
  if (t.noRs) return t.noRs;
  if ((t as { io?: boolean }).io) return 'En Rust un archivo se lee con `BufReader` y sus líneas (cada lectura devuelve un `Result` que hay que desenvolver); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.';
  const tree = t.params.find(x => x.t === 'P' && isTreeSt(t as Pick<Task, 'structs'>, x.st));
  if (tree) return 'En Rust un árbol es `Option<Box<Nodo>>` en cada enlace (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.';
  if (t.ret === 'P' || t.params.some(x => x.t === 'P')) return 'En Rust una lista es `Option<Box<Nodo>>` (cada nodo tiene un solo dueño y la memoria se libera sola); este editor todavía no revisa ese código, así que la función se escribe en C, C++, Java o Python. La solución sí se muestra también en Rust.';
  return undefined;
}

export function starter(t: Task, py = true): CodeListing {
  const body = (lang: Lang) => `${signature(t, lang)} {\n    \n}\n`;
  const defs = (lang: Lang | 'py' | 'rs') => (t.structs ?? []).map(s => structText(s, lang)).join('');
  const node = t.structs?.find(s => s.links?.length);
  // Con nodos, en C: stdlib.h (malloc y free) y, si la función crea nodos, crearNodo ya escrita.
  const nf = node ? [...node.fields.map(x => `int ${x}`), ...node.links!.map(x => `struct ${node.name} *${x}`)] : [];
  const mk = node && (t.alloc ?? t.ret === 'P')
    ? `struct ${node.name} *crear${node.name}(${nf.join(', ')}) {\n    struct ${node.name} *nuevo = malloc(sizeof(struct ${node.name}));\n${[...node.fields, ...node.links!].map(x => `    nuevo->${x} = ${x};\n`).join('')}    return nuevo;\n}\n\n` : '';
  return {
    c: `#include <stdio.h>\n${node ? '#include <stdlib.h>\n' : ''}${t.params.some(x => x.t === 'string') ? '#include <string.h>\n' : ''}\n${defs('c')}${mk}${body('c')}`,
    cpp: `#include <iostream>\n${t.io ? '#include <fstream>\n' : ''}${t.params.some(x => x.t === 'string') || (t.io && /\bchar \w+\[/.test(t.sol)) ? '#include <string>\n' : ''}using namespace std;\n\n${defs('cpp')}${body('cpp')}`,
    java: `${defs('java')}${body('java')}`,
    ...(py ? { py: `${defs('py')}def ${t.fn}(${t.params.map(x => x.name).join(', ')}):\n    \n` } : {}),
    ...(rsNote(t) ? {} : { rs: `${defs('rs')}${rustSignature(t)} {\n    \n}\n` }),
  };
}

/** Salida de un caso para leerla en una línea: «7», «* ↵ ** ↵ ***». */
const oneLine = (s: string) => s.replace(/\n+$/, '').replace(/[ \t]+$/gm, '').replace(/\n/g, ' ↵ ');

/** Texto de \texttt con llaves, espacios y símbolos escapados. */
const tt = (s: string) => `\\texttt{${s.replace(/\\/g, '').replace(/([{}#%&_$])/g, '\\$1').replace(/\^/g, '\\textasciicircum{}').replace(/~/g, '\\textasciitilde{}').replace(/ /g, '~').replace(/→/g, '}\\to\\texttt{')}}`;

/** ¿Lo que se compara es un árbol (el que regresa la función o el parámetro que modifica)? */
const treeOut = (t: Task) => { const p = t.ret === 'P' ? t.params.find(x => x.t === 'P') : t.mode === 'arr' ? t.params[t.arg ?? 0] : undefined; return !!p && p.t === 'P' && isTreeSt(t, p.st); };

/**
 * Con archivos (0.67.0): lo que imprime el programa de prueba separado en el valor devuelto (si lo hay) y el contenido
 * de cada archivo de `shows`.
 */
export function ioParts(t: Pick<Task, 'ret' | 'shows'>, out: string): { ret: string | null; files: [string, string][] } {
  const lines = out.replace(/\n+$/, '').split('\n');
  let k = 0;
  const ret = t.ret === 'void' ? null : lines[k++] ?? '';
  const heads = new Set((t.shows ?? []).map(x => showHead(x.file)));
  const files: [string, string][] = [];
  for (const sh of t.shows ?? []) {
    if (lines[k] === showHead(sh.file)) k++;
    const start = k;
    while (k < lines.length && !heads.has(lines[k])) k++;
    files.push([sh.file, lines.slice(start, k).join('\n')]);
  }
  return { ret, files };
}
/** Qué tienen los archivos al empezar, en palabras: «datos.txt tiene 3 ↵ 5» o «datos.txt está vacío». */
export const filesSay = (fs: Record<string, string>) => Object.entries(fs).map(([n, x]) => (x.replace(/\n+$/, '') === '' ? `${c(n)} está vacío` : `${c(n)} tiene ${c(fileLine(x))}`)).join(' y ');

/** Resultado de un caso de prueba en palabras, según lo que se compara. */
function resultText(t: Task, out: string): string {
  if (t.io) {
    const { ret, files } = ioParts(t, out);
    return [...(ret !== null ? [`devuelve ${c(ret)}`] : []), ...files.map(([f, x]) => (x === '' ? `deja ${c(f)} vacío` : `deja ${c(f)} con ${c(fileLine(x))}`))].join(' y ');
  }
  const o = out.replace(/\n+$/, '');
  // Listas: el programa de prueba imprime sus valores en una línea.
  const asList = (l: string) => c(listText(l.trim() ? l.trim().split(/\s+/).map(Number) : []));
  // Árboles: el programa de prueba los imprime en una línea («5(3, 8)»; «-» es el árbol vacío).
  const asTree = (l: string) => (l.trim() === '-' ? `vacío (${c('NULL')})` : c(l.trim()));
  const lp = t.params[t.arg ?? 0];
  if (treeOut(t)) {
    const ls = o.split('\n');
    if (t.ret === 'P') return `regresa el árbol ${asTree(o)}`;
    return t.ret === 'void' ? `deja el árbol ${asTree(ls[ls.length - 1] ?? '')}` : `devuelve ${c(ls[0])} y deja el árbol ${asTree(ls[ls.length - 1] ?? '')}`;
  }
  if (t.ret === 'P') return `regresa la lista ${asList(o)}`;
  if (t.mode === 'arr' && lp?.t === 'P') {
    const ls = out.replace(/\n$/, '').split('\n');
    return t.ret === 'void' ? `deja la lista en ${asList(ls[ls.length - 1] ?? '')}` : `devuelve ${c(ls[0])} y deja la lista en ${asList(ls[ls.length - 1] ?? '')}`;
  }
  if (t.mode === 'ret') return `devuelve ${c(o)}`;
  if (t.mode === 'out') return o.includes('\n') || /^ /.test(o) ? `imprime $${outputTex(o)}$` : `imprime ${c(o)}`;
  const lines = o.split('\n');
  const m = t.params[t.arg ?? 0];
  if (m?.t === 'S&' || m?.t === 'S[]') {
    const fields = t.structs?.find(s => s.name === m.st)?.fields ?? [];
    const objText = (l: string) => `{${l.trim().split(/\s+/).map((x, k) => `${fields[k]} = ${x}`).join(', ')}}`;
    const rest = lines.slice(t.ret === 'void' ? 0 : 1);
    const what = m.t === 'S&' ? `deja ${c(m.name)} en ${c(objText(rest[0] ?? ''))}` : `deja el arreglo en ${c(`{${rest.map(objText).join(', ')}}`)}`;
    return t.ret === 'void' ? what : `devuelve ${c(lines[0])} y ${what}`;
  }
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
  const shape = { fn: t.fn, ret: t.ret, params: t.params, mode: t.mode, ...(t.arg !== undefined ? { arg: t.arg } : {}), ...(t.structs ? { structs: t.structs } : {}), ...(t.io ? { io: true, shows: t.shows ?? [] } : {}) };
  const tests: CodeTest[] = [];
  let noPy = false;
  const seen = new Set<string>();
  const cases: { args: Args; files?: Record<string, string> }[] = t.cases ? t.cases(r) : t.tests!(r).map(args => ({ args }));
  for (const cs of cases) {
    const args = cs.args;
    const key = JSON.stringify([args, cs.files ?? null]);
    if (seen.has(key)) continue;
    seen.add(key);
    const tc: CodeTest = { args, expected: '', ...(cs.files ? { files: cs.files } : {}) };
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
  // Una lista que se compara se escribe con flechas (y, si la función también devuelve un número, antes ese número).
  const isList = !treeOut(t) && (t.ret === 'P' || (t.mode === 'arr' && t.params[t.arg ?? 0]?.t === 'P'));
  const listOut = (o: string) => {
    const ls = o.replace(/\n+$/, '').split('\n');
    const vals = (ls[ls.length - 1] ?? '').trim();
    const lt = listText(vals ? vals.split(/\s+/).map(Number) : []);
    return t.ret === 'int' && ls.length > 1 ? `${ls[0]}; ${lt}` : lt;
  };
  const prog = { funcs: [...funcs, ...harnessFuncs(shape)], main, ...(t.structs ? { structs: t.structs.map(s => ({ name: s.name, fields: s.fields, ...(s.links ? { links: s.links } : {}) })) } : {}) };
  const listing: CodeListing = { c: '', cpp: '', java: '' };
  for (const lang of ['c', 'cpp', 'java'] as Lang[]) listing[lang] = emitProgram(prog, lang);
  if (noPy) listing.noPy = NO_PY;
  else Object.assign(listing, pyVersion(prog, true, { maxSteps: 200000, maxDepth: 300, py: true }));
  Object.assign(listing, rsVersion(prog, true, { maxSteps: 200000, maxDepth: 300 }));
  // Con archivos, una columna por cada archivo que existe al empezar.
  const inFiles = [...new Set(tests.flatMap(tc => Object.keys(tc.files ?? {})))];
  const steps: Step[] = [
    { text: t.idea },
    { text: `Una solución, con un ${c('main')} que la prueba con ${shown === 1 ? 'el ejemplo' : 'los ejemplos'}${t.io ? ` (antes de cada llamada crea ${inFiles.length > 1 ? 'los archivos' : 'el archivo'} del ejemplo y después imprime lo que quedó en ${(t.shows ?? []).map(x => c(x.file)).join(' y ') || 'ellos'})` : ''}:`, code: listing },
    {
      text: `Las ${tests.length} pruebas con que se verifica (la tuya debe dar lo mismo en todas):`,
      table: { head: ['Llamada', ...inFiles.map(f => `${f} al empezar`), 'Resultado'], rows: tests.map(tc => [c(callText(t, tc)), ...inFiles.map(f => (tc.files?.[f] === undefined ? '(no existe)' : c(fileLine(tc.files[f])))), resultText(t, tc.expected)]) },
    },
  ];
  const exampleText = (tc: CodeTest) => (tc.files && Object.keys(tc.files).length ? `Ejemplo: si ${filesSay(tc.files)}, ${c(callText(t, tc))} ${resultText(t, tc.expected)}.` : `Ejemplo: ${c(callText(t, tc))} ${resultText(t, tc.expected)}.`);
  /** El resultado compacto de un caso con archivos: «2; salida.txt: 5 ↵ 7». */
  const ioLine = (tc: CodeTest) => { const { ret, files } = ioParts(t, tc.expected); return [...(ret !== null ? [ret] : []), ...files.map(([f, x]) => `${f}: ${fileLine(x).replace(/ ↵ /g, ' / ')}`)].join('; '); };
  return {
    ...base,
    prompt: `Escribe la función ${c(t.fn)}, que ${t.what}${t.recursion ? ' Debe ser **recursiva**, sin ciclos.' : ''}`,
    given: [...extraGiven, 'La firma de la función ya está escrita en el editor, en el lenguaje que elijas.', ...(rsNote(t) ? [listing.rs !== undefined ? rsNote(t)! : rsNote(t)!.replace(' La solución sí se muestra también en Rust.', ' La solución tampoco tiene versión en Rust (la razón está en su pestaña).')] : []), ...ex.map(exampleText), `Además de los ejemplos, se prueba con otros casos (${tests.length} en total), incluidos los extremos${t.io ? ' (como un archivo vacío)' : ''}.`],
    answer: spec,
    // Una salida de varias líneas va en su propia columna, una línea debajo de otra.
    answerTex: t.io
      ? `\\begin{array}{l}${tests.map(tc => `${tt(caseText(t, tc).replace(/[«»]/g, '').replace(/ ↵ /g, ' / '))}\\;\\to\\;${tt(ioLine(tc))}`).join(' \\\\[2pt] ')}\\end{array}`
      : `\\begin{array}{l}${tests.map(tc => `${tt(callText(t, tc))}\\;\\to\\;${t.mode === 'out' && tc.expected.replace(/\n+$/, '').includes('\n') ? outputTex(tc.expected) : isList ? tt(listOut(tc.expected)) : tt(oneLine(tc.expected))}`).join(' \\\\[2pt] ')}\\end{array}`,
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

/**
 * Nivel Básico de un generador de escritura: solo estas funciones del grado 1 (las de una sola fórmula o un solo
 * ciclo directo); las demás quedan para Normal en adelante.
 */
export const basicFns = (...fns: string[]) => (ex: Exercise) => ex.answer.kind === 'code' && fns.includes(ex.answer.fn);

