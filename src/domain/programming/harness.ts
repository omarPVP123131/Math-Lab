// Programa de prueba de «Escritura de programas»: el main que llama a la función pedida con los argumentos
// de un caso de prueba e imprime lo que se compara (el valor devuelto, o el arreglo como queda). Lo usan el
// generador (con la solución oficial, para calcular la salida esperada y escribir el listado de la
// solución) y el verificador (con el código del alumno).
import type { CodeParam, CodeSpec, CodeTest } from '../types';
import { arr, at, bin, call, decl, exec, fld, int, mat, print, run, sarr, sdecl, step, str, v, type Expr, type Func, type Stmt, type RunResult } from './lang';

/**
 * Nombre de la variable de prueba del argumento `i`: `datos` (arreglo), `matriz`, `texto`, `punto`
 * (estructura) o `alumnos` (arreglo de estructuras); la segunda del mismo tipo lleva una b, la tercera una c…
 */
const argName = (i: number, spec: Pick<CodeSpec, 'params'>, tag: string) => {
  const p = spec.params[i];
  const same = (q: CodeParam) => (p.t === 'S' || p.t === 'S&' ? (q.t === 'S' || q.t === 'S&') && q.st === p.st : q.t === p.t && q.st === p.st);
  const k = spec.params.slice(0, i).filter(same).length;
  const base = p.t === 'int[][]' ? 'matriz' : p.t === 'string' ? 'texto' : p.t === 'S' || p.t === 'S&' ? p.st!.toLowerCase() : p.t === 'S[]' ? `${p.st!.toLowerCase()}s` : 'datos';
  return `${base}${tag}${k === 0 ? '' : String.fromCharCode(98 + k - 1)}`;
};

type Shape = Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode' | 'arg' | 'structs'>;

const fieldsOf = (spec: Pick<CodeSpec, 'structs'>, st: string) => spec.structs?.find(s => s.name === st)?.fields ?? [];
/** Los campos de un objeto separados por espacios, en una línea. */
const fieldLine = (spec: Shape, st: string, o: { obj: string; i?: Expr; via?: 'ptr' }): Stmt =>
  print(true, ...fieldsOf(spec, st).flatMap((f, k) => (k === 0 ? [fld(o, f)] : [' ', fld(o, f)])));

/**
 * main del caso de prueba. Con `tag`, los arreglos se llaman datos1, datos2… (para probar varios casos en
 * el mismo main).
 */
export function harness(spec: Shape, t: CodeTest, tag = ''): Stmt[] {
  const pre: Stmt[] = [];
  const args = t.args.map((a, i): Expr => {
    const p = spec.params[i];
    if (p.t === 'int') return int(a as number);
    const name = argName(i, spec, tag);
    switch (p.t) {
      case 'string': pre.push(str(name, a as string)); return v(name);
      case 'int[][]': pre.push(mat(name, a as number[][])); return v(name);
      case 'S': pre.push(sdecl(p.st!, name, (a as number[]).map(x => int(x)))); return { k: 'sval', o: { obj: name }, st: p.st!, jcopy: false };
      case 'S&': pre.push(sdecl(p.st!, name, (a as number[]).map(x => int(x)))); return { k: 'sref', o: { obj: name } };
      case 'S[]': pre.push(sarr(p.st!, name, a as number[][])); return v(name);
      default: pre.push(arr(name, a as number[])); return v(name);
    }
  });
  const c = call(spec.fn, ...args);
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

/** Una cadena como se escribe en el código: entre comillas, con \\ y \" escapados. */
export const quoted = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

const braces = (a: number[]) => `{${a.join(', ')}}`;
/**
 * La llamada del caso de prueba tal como se escribe: `suma({3, 1, 2}, 3)`, `vocales("hola")`,
 * `traza({{1, 2}, {3, 4}}, 2)`, `area({3, 4})` (una estructura, con sus campos entre llaves).
 */
export function callText(spec: Pick<CodeSpec, 'fn'> & Partial<Pick<CodeSpec, 'params'>>, t: CodeTest): string {
  return `${spec.fn}(${t.args.map(a => (typeof a === 'number' ? String(a) : typeof a === 'string' ? quoted(a) : Array.isArray(a[0]) ? `{${(a as number[][]).map(braces).join(', ')}}` : braces(a as number[]))).join(', ')})`;
}

/**
 * Ejecuta el caso de prueba con las funciones dadas (de la solución o del alumno; `py`: código en Python;
 * `share`: las estructuras son referencias a objetos, como en Java y Python).
 */
export function runTest(funcs: Func[], spec: Shape, t: CodeTest, student: boolean, py = false, share = false): RunResult {
  const prog = { funcs, main: harness(spec, t), ...(spec.structs ? { structs: spec.structs.map(s => ({ name: s.name, fields: s.fields })) } : {}) };
  const sh = share ? { shareStructs: true } : {};
  return run(prog, student ? { lenient: true, maxSteps: 1000000, maxDepth: 300, py, ...sh } : { maxSteps: 200000, maxDepth: 300, py, ...sh });
}

/**
 * Firma en Rust: un arreglo es &[i32], o &mut [i32] si la función lo modifica (modo 'arr'); una matriz,
 * &[[i32; C]]; una cadena, &str; una estructura, por valor (Punto, que es Copy) o &mut Punto; un arreglo de
 * estructuras, &[Alumno] o &mut [Alumno].
 */
export function rustSignature(spec: Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode'>): string {
  const ty = (x: CodeParam) => x.t === 'int[]' ? (spec.mode === 'arr' ? '&mut [i32]' : '&[i32]')
    : x.t === 'int[][]' ? `&${spec.mode === 'arr' ? 'mut ' : ''}[[i32; ${x.cols}]]` : x.t === 'string' ? '&str'
    : x.t === 'S' ? x.st! : x.t === 'S&' ? `&mut ${x.st}` : x.t === 'S[]' ? `&${spec.mode === 'arr' ? 'mut ' : ''}[${x.st}]` : 'i32';
  const p = spec.params.map(x => `${x.name}: ${ty(x)}`).join(', ');
  return `fn ${spec.fn}(${p})${spec.ret === 'int' ? ' -> i32' : ''}`;
}
