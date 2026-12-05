// Programa de prueba de «Escritura de programas»: el main que llama a la función pedida con los argumentos
// de un caso de prueba e imprime lo que se compara (el valor devuelto, o el arreglo como queda). Lo usan el
// generador (con la solución oficial, para calcular la salida esperada y escribir el listado de la
// solución) y el verificador (con el código del alumno).
import type { CodeSpec, CodeTest } from '../types';
import { arr, at, bin, call, decl, exec, int, mat, print, run, step, str, v, type Func, type Stmt, type RunResult } from './lang';

/** Nombre del arreglo (o matriz) de prueba del argumento `i` (el primero se llama `datos`, o `matriz`). */
const arrName = (i: number, spec: Pick<CodeSpec, 'params'>, tag: string) => {
  const t = spec.params[i].t;
  const k = spec.params.slice(0, i).filter(p => p.t === t).length;
  return `${t === 'int[][]' ? 'matriz' : 'datos'}${tag}${k === 0 ? '' : String.fromCharCode(98 + k - 1)}`;
};
const isMat = (a: unknown): a is number[][] => Array.isArray(a) && Array.isArray(a[0]);

type Shape = Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode' | 'arg'>;

/**
 * main del caso de prueba. Con `tag`, los arreglos se llaman datos1, datos2… (para probar varios casos en
 * el mismo main).
 */
export function harness(spec: Shape, t: CodeTest, tag = ''): Stmt[] {
  const pre: Stmt[] = [];
  const args = t.args.map((a, i) => {
    if (typeof a === 'number') return int(a);
    if (typeof a === 'string') {
      const k = spec.params.slice(0, i).filter(p => p.t === 'string').length;
      const name = `texto${tag}${k === 0 ? '' : String.fromCharCode(98 + k - 1)}`;
      pre.push(str(name, a));
      return v(name);
    }
    const name = arrName(i, spec, tag);
    pre.push(isMat(a) ? mat(name, a) : arr(name, a as number[]));
    return v(name);
  });
  const c = call(spec.fn, ...args);
  if (spec.mode === 'ret') return [...pre, print(true, c)];
  if (spec.mode === 'out') return [...pre, exec(spec.fn, ...args)];
  // Arreglo modificado: se imprime con un ciclo (y antes, el valor devuelto, si lo hay); una matriz, renglón por renglón.
  const k = spec.arg ?? 0;
  const name = arrName(k, spec, tag), x = t.args[k];
  const first = spec.ret === 'void' ? exec(spec.fn, ...args) : print(true, c);
  if (isMat(x)) {
    const inner: Stmt = { k: 'for', init: decl('int', ['j', int(0)]), c: bin('<', v('j'), int(x[0].length)), upd: step('j'), body: [print(false, { k: 'idx2', name, i: v('i'), j: v('j') }, ' ')] };
    return [...pre, first, { k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), int(x.length)), upd: step('i'), body: [inner, print(true)] }];
  }
  return [
    ...pre,
    first,
    { k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', v('i'), int((x as number[]).length)), upd: step('i'), body: [print(false, at(name, v('i')), ' ')] },
    print(true),
  ];
}

/** Una cadena como se escribe en el código: entre comillas, con \\ y \" escapados. */
export const quoted = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** La llamada del caso de prueba tal como se escribe: `suma({3, 1, 2}, 3)`, `vocales("hola")`, `traza({{1, 2}, {3, 4}}, 2)`. */
export function callText(spec: Pick<CodeSpec, 'fn'>, t: CodeTest): string {
  return `${spec.fn}(${t.args.map(a => (typeof a === 'number' ? String(a) : typeof a === 'string' ? quoted(a) : isMat(a) ? `{${a.map(r => `{${r.join(', ')}}`).join(', ')}}` : `{${a.join(', ')}}`)).join(', ')})`;
}

/** Ejecuta el caso de prueba con las funciones dadas (de la solución o del alumno; `py`: código en Python). */
export function runTest(funcs: Func[], spec: Shape, t: CodeTest, student: boolean, py = false): RunResult {
  return run({ funcs, main: harness(spec, t) }, student ? { lenient: true, maxSteps: 1000000, maxDepth: 300, py } : { maxSteps: 200000, maxDepth: 300, py });
}

/** Firma en Rust: un arreglo es &[i32], o &mut [i32] si la función lo modifica (modo 'arr'); una matriz, &[[i32; C]]; una cadena, &str. */
export function rustSignature(spec: Pick<CodeSpec, 'fn' | 'ret' | 'params' | 'mode'>): string {
  const ty = (x: CodeSpec['params'][number]) => x.t === 'int[]' ? (spec.mode === 'arr' ? '&mut [i32]' : '&[i32]')
    : x.t === 'int[][]' ? `&${spec.mode === 'arr' ? 'mut ' : ''}[[i32; ${x.cols}]]` : x.t === 'string' ? '&str' : 'i32';
  const p = spec.params.map(x => `${x.name}: ${ty(x)}`).join(', ');
  return `fn ${spec.fn}(${p})${spec.ret === 'int' ? ' -> i32' : ''}`;
}
