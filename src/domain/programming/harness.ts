// Programa de prueba de «Escritura de programas»: el main que llama a la función pedida con los argumentos
// de un caso de prueba e imprime lo que se compara (el valor devuelto, o el arreglo como queda). Lo usan el
// generador (con la solución oficial, para calcular la salida esperada y escribir el listado de la
// solución) y el verificador (con el código del alumno).
import type { ClassOp, CodeLang, CodeParam, CodeShow, CodeSpec, CodeTest } from '../types';
import { mcall, mexec, obj, onew, oset, rref, type RunOptions, type StructDef } from './lang';
import { arr, at, bin, call, decl, exec, fld, int, mat, print, run, sarr, sdecl, step, str, v, type Expr, type Func, type Stmt, type RunResult } from './lang';
import { free, nf, NUL, pcmp, pdecl, pl, pnew, pset, pv, type PExpr } from './lang';
import { fclose, feach, fopen, fprint, sbuf } from './lang';
import { parseProgram } from './parse';

/**
 * Nombre de la variable de prueba del argumento `i`: `datos` (arreglo), `matriz`, `texto`, `punto`
 * (estructura) o `alumnos` (arreglo de estructuras); la segunda del mismo tipo lleva una b, la tercera una c…
 */
const argName = (i: number, spec: Pick<CodeSpec, 'params'>, tag: string) => {
  const p = spec.params[i];
  const same = (q: CodeParam) => (p.t === 'S' || p.t === 'S&' ? (q.t === 'S' || q.t === 'S&') && q.st === p.st : q.t === p.t && q.st === p.st);
  const k = spec.params.slice(0, i).filter(same).length;
  const base = p.t === 'P' ? (isTreeSt(spec as Pick<CodeSpec, 'structs'>, p.st!) ? 'arbol' : 'lista') : p.t === 'int[][]' ? 'matriz' : p.t === 'string' ? 'texto' : p.t === 'S' || p.t === 'S&' ? p.st!.toLowerCase() : p.t === 'S[]' ? `${p.st!.toLowerCase()}s` : 'datos';
  return `${base}${tag}${k === 0 ? '' : String.fromCharCode(98 + k - 1)}`;
};

type Shape = Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode' | 'arg' | 'structs' | 'io' | 'shows'>;

// ── Archivos (0.67.0) ─────────────────────────────────────────────────────────────────────────────
// Antes de llamar a la función, el programa de prueba crea los archivos del caso (abre cada uno con "w", escribe sus
// renglones y lo cierra). Después de llamarla, lee cada archivo de `shows` renglón por renglón y lo imprime debajo de
// «--- salida.txt ---»: así el programa completo se puede compilar y ejecutar en los cinco lenguajes. Al calificar,
// el código del alumno se ejecuta sin esa lectura y lo que dejó en cada archivo se compara tal cual (con sus saltos
// de línea).

/** El encabezado con que el programa de prueba imprime un archivo. */
export const showHead = (file: string) => `--- ${file} ---`;
/** Crea los archivos del caso: un renglón por línea de su contenido. */
const makeFiles = (t: CodeTest, tag: string): Stmt[] => Object.entries(t.files ?? {}).flatMap(([name, text], k) => {
  const h = `prueba${tag}${k ? String.fromCharCode(97 + k) : ''}`;
  const lines = text.replace(/\n$/, '').split('\n').filter((l, i, a) => l !== '' || i < a.length - 1);
  return [fopen(h, name, 'w'), ...(text === '' ? [] : lines.map(l => fprint(h, true, l))), fclose(h)];
});
/** Lee un archivo que escribió la función y lo imprime renglón por renglón (los números separados por un espacio). */
const showFile = (s: CodeShow, tag: string, k: number): Stmt[] => {
  const sfx = `${tag}${k ? String.fromCharCode(97 + k) : ''}`;
  const h = `lee${sfx}`;
  const ints = s.cols.map((c, i) => (c === 'int' ? `${'abcdef'[i]}${sfx}` : '')).filter(Boolean);
  const names = s.cols.map((c, i) => (c === 'int' ? `${'abcdef'[i]}${sfx}` : `nom${sfx}`));
  const parts: (string | Expr)[] = names.flatMap((n, i) => [...(i ? [' '] : []), s.cols[i] === 'int' ? v(n) : { k: 'svar', name: n } as Expr]);
  return [
    print(true, showHead(s.file)),
    ...(ints.length ? [decl('int', ...ints.map(n => [n] as [string]))] : []),
    ...(s.cols.includes('str') ? [sbuf(`nom${sfx}`, '', 20)] : []),
    fopen(h, s.file, 'r'), feach(h, names, [print(true, ...parts)]), fclose(h),
  ];
};
/**
 * Lo que dejó la función en los archivos de `shows`, como lo imprime el programa de prueba (para comparar la salida
 * del alumno, que se ejecuta sin la lectura final); null en el primer archivo que no existe.
 */
export function fileSections(spec: Pick<CodeSpec, 'shows'>, files: Map<string, string>): { text: string; missing?: string } {
  let text = '';
  for (const s of spec.shows ?? []) {
    const c = files.get(s.file);
    if (c === undefined) return { text, missing: s.file };
    text += `${showHead(s.file)}\n${c}${c && !c.endsWith('\n') ? '\n' : ''}`;
  }
  return { text };
}
/** Un archivo en una línea, para los mensajes y las tablas: «3 ↵ 5 ↵ 8» («vacío» si no tiene nada). */
export const fileLine = (text: string) => { const t = text.replace(/\n+$/, ''); return t === '' ? '(vacío)' : t.replace(/\n/g, ' ↵ '); };
/** El caso de prueba en palabras: la llamada y, si los hay, los archivos que existen al empezar. */
export function caseText(spec: Pick<CodeSpec, 'fn'> & Partial<Pick<CodeSpec, 'params' | 'structs'>>, t: CodeTest): string {
  const fs = Object.entries(t.files ?? {});
  return fs.length ? `${callText(spec, t)} con ${fs.map(([n, c]) => `${n} = «${fileLine(c)}»`).join(' y ')}` : callText(spec, t);
}

// ── Árboles (0.64.0) ──────────────────────────────────────────────────────────────────────────────
// Un parámetro 'P' cuyo nodo tiene dos enlaces es un árbol binario. En las pruebas se da por el orden en que se
// insertaron sus datos en un árbol de búsqueda (los menores a la izquierda, los demás a la derecha); el programa de
// prueba lo arma de una vez con crearNodo anidados, lo imprime con imprimirArbol («5(3, 8(7, -))») y lo libera
// con liberarArbol.

/** ¿El nodo `st` tiene dos enlaces (es un árbol)? */
export const isTreeSt = (spec: Partial<Pick<CodeSpec, 'structs'>>, st: string | undefined) => (spec.structs?.find(s => s.name === st)?.links?.length ?? 0) === 2;
/** Un árbol de búsqueda: los datos insertados en ese orden (un repetido va a la derecha). */
export interface BstNode { v: number; l: BstNode | null; r: BstNode | null }
export function bstOf(xs: number[]): BstNode | null {
  let root: BstNode | null = null;
  const ins = (t: BstNode | null, x: number): BstNode => { if (!t) return { v: x, l: null, r: null }; if (x < t.v) t.l = ins(t.l, x); else t.r = ins(t.r, x); return t; };
  for (const x of xs) root = ins(root, x);
  return root;
}
/** El árbol en una línea, como lo imprime imprimirArbol: «5(3, 8(7, -))»; el árbol vacío es «-». */
export const bstText = (t: BstNode | null): string => (!t ? '-' : !t.l && !t.r ? `${t.v}` : `${t.v}(${bstText(t.l)}, ${bstText(t.r)})`);
/** El árbol de un caso de prueba como se escribe en los ejemplos: su forma, o NULL si está vacío. */
export const treeArgText = (xs: number[]) => (xs.length ? bstText(bstOf(xs)) : 'NULL');
const nodeExpr = (st: string, t: BstNode | null): PExpr => (t ? pnew(st, int(t.v), nodeExpr(st, t.l), nodeExpr(st, t.r)) : NUL);

const TREE_FNS = (st: string) => `#include <stdio.h>
#include <stdlib.h>
struct ${st} { int dato; struct ${st} *izq; struct ${st} *der; };
void imprimirArbol(struct ${st} *r) {
  if (r == NULL) {
    printf("-");
    return;
  }
  printf("%d", r->dato);
  if (r->izq != NULL || r->der != NULL) {
    printf("(");
    imprimirArbol(r->izq);
    printf(", ");
    imprimirArbol(r->der);
    printf(")");
  }
}
void liberarArbol(struct ${st} *r) {
  if (r == NULL) return;
  liberarArbol(r->izq);
  liberarArbol(r->der);
  free(r);
}`;
const helperCache = new Map<string, Func[]>();
/** Funciones auxiliares del programa de prueba con árboles: imprimirArbol (si se imprime un árbol) y liberarArbol. */
export function harnessFuncs(spec: Pick<CodeSpec, 'ret' | 'params' | 'mode' | 'arg' | 'structs'>): Func[] {
  const tp = spec.params.find(p => p.t === 'P' && isTreeSt(spec, p.st));
  if (!tp) return [];
  const st = tp.st!;
  let fs = helperCache.get(st);
  if (!fs) { fs = parseProgram(TREE_FNS(st), 'c').funcs; helperCache.set(st, fs); }
  const shows = spec.ret === 'P' || (spec.mode === 'arr' && spec.params[spec.arg ?? 0]?.t === 'P');
  return shows ? fs : fs.filter(f => f.name !== 'imprimirArbol');
}
const showTree = (name: string): Stmt[] => [exec('imprimirArbol', { k: 'pa', p: pv(name) }), print(true)];

const fieldsOf = (spec: Pick<CodeSpec, 'structs'>, st: string) => spec.structs?.find(s => s.name === st)?.fields ?? [];
const linkOf = (spec: Pick<CodeSpec, 'structs'>, st: string) => spec.structs?.find(s => s.name === st)?.links?.[0] ?? 'sig';
/** Imprime los valores de una lista en una línea (cada uno seguido de un espacio), con el apuntador `p`. */
const listLines = (spec: Shape, st: string, head: string, p: string): Stmt[] => {
  const f = fieldsOf(spec, st)[0], l = linkOf(spec, st);
  return [pdecl(st, p, head), { k: 'while', c: pcmp(p, '!=', NUL), body: [print(false, nf(p, f), ' '), pset(p, pl(p, l))] }, print(true)];
};
/** Libera la lista nodo por nodo (en C free y en C++ delete; en Java y Python no hace falta). */
const freeLines = (st: string, head: string, aux: string, l: string): Stmt[] =>
  [{ k: 'while', c: pcmp(head, '!=', NUL), body: [pdecl(st, aux, head), pset(head, pl(head, l)), free(aux)] }];
/** Los campos de un objeto separados por espacios, en una línea. */
const fieldLine = (spec: Shape, st: string, o: { obj: string; i?: Expr; via?: 'ptr' }): Stmt =>
  print(true, ...fieldsOf(spec, st).flatMap((f, k) => (k === 0 ? [fld(o, f)] : [' ', fld(o, f)])));

/**
 * main del caso de prueba. Con `tag`, los arreglos se llaman datos1, datos2… (para probar varios casos en
 * el mismo main).
 */
export function harness(spec: Shape, t: CodeTest, tag = '', show = true): Stmt[] {
  if (spec.io) {
    // Con archivos (0.67.0): crearlos, llamar a la función (imprimiendo lo que devuelve) y leer lo que escribió.
    const args = t.args.map(a => int(a as number));
    const c = call(spec.fn, ...args);
    return [...makeFiles(t, tag), spec.ret === 'void' ? exec(spec.fn, ...args) : print(true, c), ...(show ? (spec.shows ?? []).flatMap((s, k) => showFile(s, tag, k)) : [])];
  }
  const pre: Stmt[] = [];
  const lists: { st: string; name: string; tree?: boolean }[] = [];
  const args = t.args.map((a, i): Expr => {
    const p = spec.params[i];
    if (p.t === 'int') return int(a as number);
    const name = argName(i, spec, tag);
    switch (p.t) {
      case 'P': {
        const vals = a as number[];
        if (isTreeSt(spec, p.st)) {
          pre.push(pdecl(p.st!, name, nodeExpr(p.st!, bstOf(vals))));
          lists.push({ st: p.st!, name, tree: true });
          return { k: 'pa', p: pv(name) };
        }
        // La lista se arma de atrás hacia adelante, insertando cada valor al inicio.
        pre.push(pdecl(p.st!, name, NUL));
        for (let j = vals.length - 1; j >= 0; j--) pre.push(pset(name, pnew(p.st!, int(vals[j]), pv(name))));
        lists.push({ st: p.st!, name });
        return { k: 'pa', p: pv(name) };
      }
      case 'string': pre.push(str(name, a as string)); return v(name);
      case 'int[][]': pre.push(mat(name, a as number[][])); return v(name);
      case 'S': pre.push(sdecl(p.st!, name, (a as number[]).map(x => int(x)))); return { k: 'sval', o: { obj: name }, st: p.st!, jcopy: false };
      case 'S&': pre.push(sdecl(p.st!, name, (a as number[]).map(x => int(x)))); return { k: 'sref', o: { obj: name } };
      case 'S[]': pre.push(sarr(p.st!, name, a as number[][])); return v(name);
      default: pre.push(arr(name, a as number[])); return v(name);
    }
  });
  const c = call(spec.fn, ...args);
  if (lists.some(x => x.tree)) {
    // Con árboles: lo que se compara (el valor, o el árbol que regresa o deja la función) y después se liberan.
    const frees = lists.map((x): Stmt => exec('liberarArbol', { k: 'pa', p: pv(x.name) }));
    const head = lists[0].name, k = spec.arg ?? 0;
    if (spec.ret === 'P') return [...pre, pset(head, { k: 'pcall', f: spec.fn, args }), ...showTree(head), ...frees];
    const first = spec.mode === 'out' || (spec.mode === 'arr' && spec.ret === 'void') ? exec(spec.fn, ...args) : print(true, c);
    const shown = spec.mode === 'arr' && spec.params[k].t === 'P' ? showTree(argName(k, spec, tag)) : [];
    return [...pre, first, ...shown, ...frees];
  }
  if (lists.length) {
    // Con listas: se imprime lo que se compara y después se liberan los nodos.
    const st = lists[0].st, l = linkOf(spec, st), p = `p${tag}`, aux = `aux${tag}`;
    const k = spec.arg ?? 0;
    if (spec.ret === 'P') {
      // lista = f(lista, …): la lista que regresa la función reemplaza a la original (un nodo que la función
      // quita y no libera queda sin ningún apuntador: una fuga).
      const head = lists[0].name;
      return [...pre, pset(head, { k: 'pcall', f: spec.fn, args }), ...listLines(spec, st, head, p), ...lists.flatMap(x => freeLines(x.st, x.name, aux, l))];
    }
    const first = spec.mode === 'out' || (spec.mode === 'arr' && spec.ret === 'void') ? exec(spec.fn, ...args) : print(true, c);
    const shown = spec.mode === 'arr' && spec.params[k].t === 'P' ? listLines(spec, st, argName(k, spec, tag), p) : [];
    return [...pre, first, ...shown, ...lists.flatMap(x => freeLines(x.st, x.name, aux, l))];
  }
  if (spec.mode === 'ret') return [...pre, print(true, c)];
  if (spec.mode === 'out') return [...pre, exec(spec.fn, ...args)];
  // Lo modificado se imprime (después del valor devuelto, si lo hay): un arreglo en una línea, una matriz
  // renglón por renglón, una estructura con sus campos en una línea y un arreglo de estructuras, una por línea.
  const k = spec.arg ?? 0;
  const p = spec.params[k], name = argName(k, spec, tag), x = t.args[k];
  const first = spec.ret === 'void' ? exec(spec.fn, ...args) : print(true, c);
  const loop = (iv: string, n: number, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [iv, int(0)]), c: bin('<', v(iv), int(n)), upd: step(iv), body });
  if (p.t === 'S&') return [...pre, first, fieldLine(spec, p.st!, { obj: name })];
  if (p.t === 'S[]') return [...pre, first, loop('i', (x as number[][]).length, [fieldLine(spec, p.st!, { obj: name, i: v('i') })])];
  if (p.t === 'int[][]') {
    const m = x as number[][];
    return [...pre, first, loop('i', m.length, [loop('j', m[0].length, [print(false, { k: 'idx2', name, i: v('i'), j: v('j') }, ' ')]), print(true)])];
  }
  return [...pre, first, loop('i', (x as number[]).length, [print(false, at(name, v('i')), ' ')]), print(true)];
}

/** Una lista enlazada como se dibuja: 3 → 5 → NULL (la lista vacía es NULL). */
export const listText = (a: number[]) => [...a.map(String), 'NULL'].join(' → ');

/** Una cadena como se escribe en el código: entre comillas, con \\ y \" escapados. */
export const quoted = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

const braces = (a: number[]) => `{${a.join(', ')}}`;
/**
 * La llamada del caso de prueba tal como se escribe: `suma({3, 1, 2}, 3)`, `vocales("hola")`,
 * `traza({{1, 2}, {3, 4}}, 2)`, `area({3, 4})` (una estructura, con sus campos entre llaves).
 */
export function callText(spec: Pick<CodeSpec, 'fn'> & Partial<Pick<CodeSpec, 'params' | 'structs'>>, t: CodeTest): string {
  return `${spec.fn}(${t.args.map((a, i) => spec.params?.[i]?.t === 'P' ? (isTreeSt(spec, spec.params[i].st) ? treeArgText(a as number[]) : listText(a as number[])) : (typeof a === 'number' ? String(a) : typeof a === 'string' ? quoted(a) : Array.isArray(a[0]) ? `{${(a as number[][]).map(braces).join(', ')}}` : braces(a as number[]))).join(', ')})`;
}

/**
 * Ejecuta el caso de prueba con las funciones dadas (de la solución o del alumno; `py`: código en Python;
 * `share`: las estructuras son referencias a objetos, como en Java y Python).
 */
export function runTest(funcs: Func[], spec: Shape, t: CodeTest, student: boolean, py = false, share = false): RunResult {
  // El código del alumno con archivos se ejecuta sin la lectura final: lo que dejó se compara aparte (fileSections).
  const prog = { funcs: [...funcs, ...harnessFuncs(spec)], main: harness(spec, t, '', !(student && spec.io)), ...(spec.structs ? { structs: spec.structs.map(s => ({ name: s.name, fields: s.fields, ...(s.links ? { links: s.links } : {}) })) } : {}) };
  const sh = share ? { shareStructs: true } : {};
  return run(prog, student ? { lenient: true, maxSteps: 1000000, maxDepth: 300, py, ...sh } : { maxSteps: 200000, maxDepth: 300, py, ...sh });
}

/**
 * Firma en Rust: un arreglo es &[i32], o &mut [i32] si la función lo modifica (modo 'arr'); una matriz,
 * &[[i32; C]]; una cadena, &str; una estructura, por valor (Punto, que es Copy) o &mut Punto; un arreglo de
 * estructuras, &[Alumno] o &mut [Alumno].
 */
export function rustSignature(spec: Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode'>): string {
  const ty = (x: CodeParam) => x.t === 'P' ? (spec.ret === 'P' ? `Option<Box<${x.st}>>` : `&${spec.mode === 'arr' ? 'mut ' : ''}Option<Box<${x.st}>>`) : x.t === 'int[]' ? (spec.mode === 'arr' ? '&mut [i32]' : '&[i32]')
    : x.t === 'int[][]' ? `&${spec.mode === 'arr' ? 'mut ' : ''}[[i32; ${x.cols}]]` : x.t === 'string' ? '&str'
    : x.t === 'S' ? x.st! : x.t === 'S&' ? `&mut ${x.st}` : x.t === 'S[]' ? `&${spec.mode === 'arr' ? 'mut ' : ''}[${x.st}]` : 'i32';
  const p = spec.params.map(x => `${x.name}: ${ty(x)}`).join(', ');
  const rst = spec.params.find(x => x.t === 'P')?.st ?? 'Nodo';
  return `fn ${spec.fn}(${p})${spec.ret === 'int' ? ' -> i32' : spec.ret === 'P' ? ` -> Option<Box<${rst}>>` : ''}`;
}

// ── Escritura de clases (0.70.0) ──────────────────────────────────────────────────────────────────
// Cada prueba es una serie de pasos: crear un objeto con el constructor y llamar a sus métodos; el programa de prueba
// imprime lo que regresa cada llamada que se muestra (una por renglón). En Rust los métodos van en snake_case.

/** getSaldo → get_saldo (el nombre de un método en Rust). */
export const snake = (m: string) => m.replace(/[A-Z]/g, x => `_${x.toLowerCase()}`);
/** El nombre de un método en cada lenguaje. */
export const methodIn = (m: string, lang: CodeLang) => (lang === 'rs' ? snake(m) : m);
/** main de una prueba con objetos. */
export function classMain(spec: Pick<CodeSpec, 'cls'>, t: Pick<CodeTest, 'ops'>, lang: CodeLang = 'cpp'): Stmt[] {
  const cls = spec.cls!;
  // Las variables del tipo de la base (0.73.0) se refieren a un objeto: sus métodos se llaman con -> en C++.
  const refs = new Set<string>();
  return (t.ops ?? []).map((op): Stmt => {
    const as = op.args.map(x => int(x));
    if (op.ref !== undefined) { const decl = !refs.has(op.o); refs.add(op.o); return oset(op.c ?? cls.base?.name ?? cls.name, op.o, op.ref, decl); }
    if (op.m === undefined) return onew(op.c ?? cls.name, op.o, ...as);
    const m = methodIn(op.m, lang);
    const o = refs.has(op.o) ? rref(op.o) : obj(op.o);
    return op.show ? print(true, mcall(o, m, ...as)) : mexec(o, m, ...as);
  });
}
/**
 * Ejecuta una prueba con objetos con la clase dada (la de la solución o la del alumno, leída en `lang`); con herencia
 * (0.73.0), `def` es la lista de clases, de la base a la hija. `opts`: opciones de más del intérprete (las trampas).
 */
export function runClassTest(def: StructDef | StructDef[], spec: Pick<CodeSpec, 'cls'>, t: Pick<CodeTest, 'ops'>, student: boolean, lang: CodeLang = 'cpp', funcs: Func[] = [], opts: RunOptions = {}): RunResult {
  const lim = student ? { lenient: true, maxSteps: 1000000, maxDepth: 300 } : { maxSteps: 200000, maxDepth: 300 };
  return run({ funcs, main: classMain(spec, t, lang), structs: Array.isArray(def) ? def : [def] }, { ...lim, py: lang === 'py', zeroFields: lang === 'java', ...opts });
}
/**
 * Cada paso de una prueba como se escribe en cada lenguaje: «Cuenta a(50)», «a = Cuenta(50)», «a.retira(80)»; con
 * herencia (0.73.0), «Cuenta *p = &b» y «p->retira(30)» en C++, «Cuenta p = b» en Java (y en la forma general), «p = b»
 * en Python.
 */
export function opTexts(spec: Pick<CodeSpec, 'cls'>, ops: ClassOp[], lang: CodeLang | 'any' = 'any'): string[] {
  const refs = new Set<string>();
  return ops.map(op => {
    const n = op.c ?? spec.cls!.name, as = op.args.join(', ');
    if (op.ref !== undefined) {
      const decl = !refs.has(op.o); refs.add(op.o);
      const bn = op.c ?? spec.cls!.base?.name ?? n;
      if (lang === 'cpp') return `${decl ? `${bn} *` : ''}${op.o} = &${op.ref}`;
      if (lang === 'py') return `${op.o} = ${op.ref}`;
      return `${decl ? `${bn} ` : ''}${op.o} = ${op.ref}`;
    }
    if (op.m === undefined) {
      if (lang === 'cpp') return `${n} ${op.o}(${as})`;
      if (lang === 'java') return `${n} ${op.o} = new ${n}(${as})`;
      if (lang === 'rs') return `let mut ${op.o} = ${n}::new(${as})`;
      return `${op.o} = ${n}(${as})`;
    }
    return `${op.o}${lang === 'cpp' && refs.has(op.o) ? '->' : '.'}${lang === 'rs' ? snake(op.m) : op.m}(${as})`;
  });
}
/** Un paso de una prueba (sin variables del tipo de la base: para ellas, opTexts con todos los pasos). */
export const opText = (spec: Pick<CodeSpec, 'cls'>, op: ClassOp, lang: CodeLang | 'any' = 'any'): string => opTexts(spec, [op], lang)[0];
/** Los pasos de una prueba en una línea, separados por «;». */
export const opsText = (spec: Pick<CodeSpec, 'cls'>, ops: ClassOp[], lang: CodeLang | 'any' = 'any') => opTexts(spec, ops, lang).join('; ');
