// Verificación independiente de Programación 1 y 2: compila y ejecuta con gcc, g++ y javac/java los programas
// de los ejercicios (C, C++ y Java), con python3 su versión en Python y con rustc su versión en Rust cuando
// las tienen, y compara lo que imprimen con la respuesta oficial, que calcula el intérprete propio
// (src/domain/programming/lang.ts).
//
//   - Salida del programa: la salida real debe ser exactamente la esperada (salvo el salto de línea final).
//   - Valores finales (fragmentos): se envuelve el fragmento en un programa que imprime cada variable
//     preguntada, y cada condición de las partes «verdadera o falsa»; los números se comparan con 10⁻⁹.
//   - Completar el hueco: con la opción correcta en el espacio en blanco (en Python y Rust, escrita en ese
//     lenguaje), la salida es la del enunciado.
//   - Escritura de programas: las funciones de la solución con un main que ejecuta todos los casos de prueba
//     (separados por una línea ---); la salida de cada caso debe ser la esperada.
//
// Uso: npx tsx scripts/verify-programs.ts [semillas por tipo y nivel, 25 por defecto]
//      (con SOLO=pa- en el entorno, solo los tipos cuyo id empieza con ese prefijo)
// Programación 2 (nodos): en C y C++ se compila con AddressSanitizer, que detiene el programa si usa un nodo
// liberado, lo libera dos veces o (salvo en dm-state, que muestra fugas a propósito) deja memoria sin liberar.
// dm-errors no se ejecuta: sus programas tienen esos errores a propósito.
// Archivos (Programación 2, Unidad 5): cada ejecución tiene su propia carpeta con los archivos del enunciado y,
// al terminar, los archivos de la carpeta deben ser los que deja el intérprete (en Java, cada programa con archivos
// se ejecuta en su propia máquina virtual, en su carpeta). En fa-errors, los programas que se detienen a propósito
// solo se compilan; los demás deben imprimir lo que dice el intérprete.
// En en-errors (0.69.0), un programa que usa un atributo privado fuera de la clase no debe compilar en C++, Java y
// Rust, y en Python debe detenerse (AttributeError); el programa corregido debe imprimir lo que dice el intérprete.
// Necesita gcc, g++, un JDK, python3 y rustc en el PATH (los tienen las máquinas de la integración continua).
// Avisos que se desactivan: variables sin usar (los fragmentos declaran todas) y paréntesis alrededor de && dentro
// de || (la precedencia es justamente lo que se pregunta).
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { cpus } from 'node:os';
import { GENERATORS, makeExercise } from '../src/domain/registry';
import { AREA_TOPICS, type CodeLang, type Difficulty, type Exercise } from '../src/domain/types';
import { outputTex } from '../src/domain/programming/shared';
import { parseProgram } from '../src/domain/programming/parse';
import { classMain, harness } from '../src/domain/programming/harness';
import { nodeMakers } from '../src/domain/programming/writing/lib';
import { emitProgram, fld, intBytes, InvalidProgram, ObjError, dfor, lfor, listingOf, optr, print, programOf, pyVersion, rsVersion, run as interp, Uncaught, usesFiles, type Stmt } from '../src/domain/programming/lang';

const run = promisify(execFile);
const N = Number(process.argv[2] ?? 25);
const DIR = '/tmp/math-lab-programs';
rmSync(DIR, { recursive: true, force: true });
mkdirSync(join(DIR, 'java'), { recursive: true });

/** `uncaught` (0.75.0): imprime `expected` y después se detiene por una excepción que nadie atrapa. */
type Check = { kind: 'compile' } | { kind: 'fails' } | { kind: 'exact'; expected: string } | { kind: 'uncaught'; expected: string } | { kind: 'tests'; expected: string[] } | { kind: 'display'; display: string } | { kind: 'values'; values: number[] };
/** `code.py`, `code.rs`: versiones en Python y en Rust, si el ejercicio las tiene; `code.java`, sin archivos binarios (0.66.0). */
type Code = { c?: string; cpp: string; java?: string; py?: string; rs?: string; /** Java que no debe compilar (se compila aparte) */ javaFails?: string };
/** Trabajos de más que agrega jobOf (el programa corregido de en-errors). */
const EXTRA: Job[] = [];
/** Los listados de un ejercicio que se compilan: sin C si no tiene versión en C (clases, 0.68.0). */
const codeOf = (code: Exercise['code'] & object, n: number): Code => ({ ...(code.noC === undefined ? { c: code.c } : {}), cpp: code.cpp, ...javaOf(code, n), ...(code.py !== undefined ? { py: code.py } : {}), ...(code.rs !== undefined ? { rs: rsFull(code.rs) } : {}) });
/** `files`: archivos de la carpeta al empezar; `after`: los que deben quedar al terminar. */
/** `warns` (0.75.0): g++ puede dar avisos (un catch que nunca se usa, en ex-errors). */
interface Job { id: string; code: Code; check: Check; asan?: 'full' | 'noleak'; files?: Record<string, string>; after?: Record<string, string>; warns?: boolean }
/** Un listado de Rust como programa completo (un fragmento va dentro de main). */
/** El listado de Java con su clase renombrada (no hay versión en Java con archivos binarios). */
const javaOf = (code: { java?: string }, n: number) => (code.java !== undefined ? { java: javaRen(code.java, n) } : {});
/**
 * Main pasa a ser P<n>; las clases fuera de Main (con atributos privados, 0.69.0) también se renombran, porque todos
 * los programas se compilan juntos y no puede haber dos clases Cuenta.
 */
function javaRen(java: string, n: number): string {
  let out = java.replace('public class Main', `public class P${n}`);
  // (también las interfaces y las clases abstractas, 0.74.0; las excepciones, que heredan de RuntimeException, 0.75.0)
  for (const m of java.matchAll(/^(?:abstract )?(?:class|interface) (\w+)(?: (?:extends|implements) \w+)? \{/gm)) out = out.replace(new RegExp(`\\b${m[1]}\\b`, 'g'), `${m[1]}${n}`);
  return out;
}
const rsFull = (rs: string) => (/^fn main\(\) \{$/m.test(rs) ? rs : `fn main() {\n${ind(rs, 4)}\n}`);
/** Para imprimir cualquier valor como número: i32, f64, char (su código) o bool. */
const RS_V = `
trait V { fn v(&self) -> f64; }
impl V for i32 { fn v(&self) -> f64 { *self as f64 } }
impl V for f64 { fn v(&self) -> f64 { *self } }
impl V for char { fn v(&self) -> f64 { *self as u32 as f64 } }
impl V for bool { fn v(&self) -> f64 { if *self { 1.0 } else { 0.0 } } }
impl<T: V> V for &T { fn v(&self) -> f64 { (**self).v() } }
impl<T: V> V for &mut T { fn v(&self) -> f64 { (**self).v() } }
`;

const ind = (s: string, n: number) => s.split('\n').map(l => (l ? ' '.repeat(n) + l : l)).join('\n');
const ticks = (s: string) => s.match(/`([^`]+)`/)?.[1];

/** Programa completo a partir de un fragmento: imprime cada número y cada condición (1 o 0). */
function wrap(prog: Code, nums: string[], conds: string[], n: number): Job['code'] {
  const c = [...nums.map(x => `printf("%.15g\\n", (double)(${x}));`), ...conds.map(x => `printf("%d\\n", (${x}) ? 1 : 0);`)].join('\n');
  const cpp = [...nums.map(x => `cout << setprecision(15) << (double)(${x}) << endl;`), ...conds.map(x => `cout << ((${x}) ? 1 : 0) << endl;`)].join('\n');
  const java = [...nums.map(x => `System.out.println((double)(${x}));`), ...conds.map(x => `System.out.println((${x}) ? 1 : 0);`)].join('\n');
  // El listado ya es un programa completo: las impresiones van justo antes del final de main.
  const before = (src: string, end: string, add: string) => {
    const k = src.lastIndexOf(end);
    if (k < 0) throw new Error(`no se encontró el final de main: ${JSON.stringify(end)}`);
    return src.slice(0, k) + add + '\n' + src.slice(k);
  };
  // Python (solo con números: las condiciones del enunciado están escritas con la sintaxis de C): un char
  // se imprime con su código y una variable pasada por referencia es una lista de un elemento.
  const py = prog.py !== undefined && !conds.length && nums.every(x => /^[A-Za-z_]\w*(\[\d+\])*$/.test(x))
    ? `${prog.py}\n\n\ndef __v(x):\n    if isinstance(x, list):\n        x = x[0]\n    if isinstance(x, str):\n        x = ord(x)\n    print(float(x))\n\n\n${nums.map(x => `__v(${x})`).join('\n')}\n`
    : undefined;
  // Rust (también solo con números): las impresiones van al final de main.
  const simple = !conds.length && nums.every(x => /^[A-Za-z_]\w*(\[\d+\])*$/.test(x));
  const rs = prog.rs !== undefined && simple
    ? before(rsFull(prog.rs), '\n}', '\n' + ind(nums.map(x => `println!("{:.15e}", (${x}).v());`).join('\n'), 4)).replace(/\n*$/, '\n') + RS_V
    : undefined;
  return {
    ...(py !== undefined ? { py } : {}),
    ...(rs !== undefined ? { rs } : {}),
    c: before(prog.c!, '    return 0;\n}', ind(c, 4)) + '\n',
    cpp: before(prog.cpp, '    return 0;\n}', ind(cpp, 4)).replace('#include <iostream>', '#include <iostream>\n#include <iomanip>') + '\n',
    java: before(prog.java!, '    }\n}', ind(java, 8)).replace('public class Main', `public class P${n}`) + '\n',
  };
}

/** Archivos de un programa con archivos: los del enunciado y los que deja el intérprete. */
function fileJob(ex: Exercise): Pick<Job, 'files' | 'after'> {
  const info = ex.code && programOf(ex.code);
  if (!info || !(info.files || info.bfiles || usesFiles(info.prog))) return {};
  // Archivos binarios (0.66.0): sus bytes, un carácter por byte (como en el intérprete).
  const files = { ...(info.files ?? {}), ...Object.fromEntries(Object.entries(info.bfiles ?? {}).map(([k, b]) => [k, intBytes(b.recs.flat())])) };
  return { files, after: Object.fromEntries(interp(info.prog, { files: info.files ?? {}, ...(info.bfiles ? { bfiles: info.bfiles } : {}) }).files) };
}
const viewText = (ex: Exercise) => Object.fromEntries((ex.files ?? []).map(f => [f.name, f.lines.length ? `${f.lines.join('\n')}\n` : '']));

function jobOf(ex: Exercise, id: string, n: number): Job | null {
  const a = ex.answer;
  // Excepciones (0.75.0): el programa imprime lo que dice el intérprete o, si nadie atrapa la excepción, eso y se
  // detiene. En ex-errors, un catch que nunca se usa no compila en Java (C++ da un aviso y Python lo acepta), y el
  // programa corregido de la solución también se ejecuta.
  if (ex.type.startsWith('ex-') && ex.code) {
    const prog = programOf(ex.code)!.prog;
    const late = ex.type === 'ex-errors';
    const check = (p: typeof prog): Check => { try { return { kind: 'exact', expected: interp(p, { lateCatch: late }).out }; } catch (e) { if (e instanceof Uncaught) return { kind: 'uncaught', expected: e.out }; throw e; } };
    let code = codeOf(ex.code, n), warns = false;
    if (late) {
      try { interp(prog); } catch (e) {
        // (el Java que no compila va en su propio trabajo, con su número: el de la clase y el del archivo coinciden)
        if (e instanceof InvalidProgram) { const { java: _, ...rest } = code; code = rest; warns = true; if (ex.code.java !== undefined) EXTRA.push({ id: `${id}/java`, code: { javaFails: javaRen(ex.code.java, n + 1 + EXTRA.length) } as Code, check: { kind: 'fails' } }); }
      }
      const fixed = ex.steps.find(st => st.code)?.code;
      if (fixed) EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1 + EXTRA.length), check: check(programOf(fixed)!.prog) });
    }
    return { id, code, check: check(prog), ...(warns ? { warns } : {}) };
  }
  // Errores con archivos: si el programa se puede ejecutar, imprime lo que dice el intérprete; si se detiene a
  // propósito (abre un archivo que no existe, lee de más), solo se compila.
  if ((ex.type === 'fa-errors' || ex.type === 'fb-errors') && ex.code) {
    const code = codeOf(ex.code, n);
    const info = programOf(ex.code);
    if (!info) return { id, code, check: { kind: 'compile' }, files: viewText(ex) };
    return { id, code, check: { kind: 'exact', expected: interp(info.prog, { files: info.files ?? {}, ...(info.bfiles ? { bfiles: info.bfiles } : {}) }).out }, ...fileJob(ex) };
  }
  // Errores con objetos (0.68.0): los programas que se detienen a propósito (null, un atributo sin valor) solo se
  // compilan; los demás deben imprimir lo que dice el intérprete.
  if (ex.type === 'cl-errors' && ex.code) {
    const prog = programOf(ex.code)!.prog;
    let out: string | null = null;
    try { out = interp(prog).out; } catch { out = null; }
    return { id, code: codeOf(ex.code, n), check: out === null ? { kind: 'compile' } : { kind: 'exact', expected: out } };
  }
  // Encapsulamiento (0.69.0): un programa que usa el atributo privado fuera de la clase no debe compilar (en Python,
  // debe detenerse); el corregido, que va en la solución, se ejecuta. Los demás deben imprimir lo que dice el intérprete.
  if (ex.type === 'en-errors' && ex.code) {
    const prog = programOf(ex.code)!.prog;
    let out: string | null = null;
    try { out = interp(prog).out; } catch { out = null; }
    if (out !== null) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: out } };
    const fixed = ex.steps.find(st => st.code)!.code!;
    // Va justo después de este trabajo: su número es n + 1.
    EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1), check: { kind: 'exact', expected: interp(programOf(fixed)!.prog).out } });
    const { java, ...rest } = codeOf(ex.code, n);
    return { id, code: { ...rest, ...(java !== undefined ? { javaFails: java } : {}) }, check: { kind: 'fails' } };
  }
  // Herencia (0.71.0): un programa que se detiene a propósito no debe compilar en C++ y Java (la hija usa un atributo
  // privado de la base, o su constructor no llama al de la base) y en Python debe detenerse; si no termina (el método
  // redefinido se llama a sí mismo), solo se compila. El corregido, que va en la solución, se ejecuta.
  if ((ex.type === 'he-errors' || ex.type === 'ab-errors') && ex.code) {
    const prog = programOf(ex.code)!.prog;
    let out: string | null = null, loops = false;
    try { out = interp(prog).out; } catch (e) { loops = /recursión demasiado profunda/.test(String(e)); }
    if (out !== null) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: out } };
    const fixed = ex.steps.find(st => st.code)!.code!;
    EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1), check: { kind: 'exact', expected: interp(programOf(fixed)!.prog).out } });
    if (loops) return { id, code: codeOf(ex.code, n), check: { kind: 'compile' } };
    const { java, ...rest } = codeOf(ex.code, n);
    return { id, code: { ...rest, ...(java !== undefined ? { javaFails: java } : {}) }, check: { kind: 'fails' } };
  }
  // Polimorfismo (0.72.0): en pv-version, el programa debe imprimir lo que dice el intérprete (la versión de cada
  // llamada decide la salida).
  // Clases abstractas (0.74.0): en ab-can, el programa (que crea un objeto de cada clase concreta) imprime lo que dice
  // el intérprete; una clase a la que le falta un método compila en C++, Java (declarada abstract) y Python.
  if (ex.type === 'ab-can' && ex.code) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  // Genéricos (0.76.0): en gn-type y gn-inst el programa imprime lo que dice el intérprete; en gn-type, también el programa
  // con la llamada que se agrega (la solución lo muestra): si sus argumentos son de dos tipos no debe compilar en C++,
  // Java ni Rust (Python sí lo ejecuta, y no se compara).
  if ((ex.type === 'gn-type' || ex.type === 'gn-inst') && ex.code) {
    const added = ex.steps.find(st => st.code)?.code;
    if (added) {
      const m = n + 1 + EXTRA.length;
      let out: string | null = null;
      try { out = interp(programOf(added)!.prog).out; } catch (e) { if (!(e instanceof InvalidProgram)) throw e; }
      if (out !== null) EXTRA.push({ id: `${id}/con-llamada`, code: codeOf(added, m), check: { kind: 'exact', expected: out } });
      else { const { java, py: _, ...rest } = codeOf(added, m); EXTRA.push({ id: `${id}/con-llamada`, code: { ...rest, ...(java !== undefined ? { javaFails: java } : {}) }, check: { kind: 'fails' } }); }
    }
    return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  }
  // Listas (0.77.0): en li-final, el programa con la lista impresa al final debe dar la opción correcta (y lo que dice el
  // intérprete); en li-errors, el programa imprime lo que dice el intérprete o, si se sale de la lista, eso y se detiene
  // (C++: out_of_range de at, Java: IndexOutOfBoundsException, Python: IndexError, Rust: pánico); el corregido de la
  // solución también se ejecuta.
  if (ex.type === 'li-final' && ex.code && a.kind === 'choice') {
    const p = programOf(ex.code)!.prog;
    const full = { ...p, main: [...p.main, lfor('x', 'v', [print(false, { k: 'var', name: 'x' }, ' ')]), print(true, '')] };
    const out = interp(full).out;
    const want = a.options.find(o => o.id === a.correct)!.label.replace(/[`[\]]/g, '').split(', ').join(' ') + ' \n';
    if (out !== want) throw new Error(`${id}: la opción correcta no es la lista que queda: ${JSON.stringify(out)} / ${JSON.stringify(want)}`);
    return { id, code: codeOf({ ...listingOf(full), noC: ex.code.noC }, n), check: { kind: 'exact', expected: out } };
  }
  if (ex.type === 'li-errors' && ex.code) {
    const check = (x: Exercise['code'] & object): Check => { try { return { kind: 'exact', expected: interp(programOf(x)!.prog).out }; } catch (e) { if (e instanceof Uncaught) return { kind: 'uncaught', expected: e.out }; throw e; } };
    const fixed = ex.steps.find(st => st.code)?.code;
    if (fixed) EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1), check: check(fixed) });
    return { id, code: codeOf(ex.code, n), check: check(ex.code) };
  }
  // Mapas y conjuntos (0.78.0): en co-final, el programa con el mapa impreso al final (clave: valor, de la menor a la
  // mayor) debe dar la opción correcta; en co-errors, como en li-errors (la clave que no está detiene el programa: C++
  // out_of_range de at, Java NullPointerException, Python KeyError, Rust pánico), y también el corregido.
  if (ex.type === 'co-final' && ex.code && a.kind === 'choice') {
    const p = programOf(ex.code)!.prog;
    const full = { ...p, main: [...p.main, dfor('kf', 'vf', 'm', [print(false, { k: 'var', name: 'kf' }, ': ', { k: 'var', name: 'vf' }, ', ')]), print(true, '')] };
    const out = interp(full).out;
    const want = a.options.find(o => o.id === a.correct)!.label.replace(/[`{}]/g, '') + ', \n';
    if (out !== want) throw new Error(`${id}: la opción correcta no es el mapa que queda: ${JSON.stringify(out)} / ${JSON.stringify(want)}`);
    return { id, code: codeOf({ ...listingOf(full), noC: ex.code.noC }, n), check: { kind: 'exact', expected: out } };
  }
  if (ex.type === 'co-errors' && ex.code) {
    const check = (x: Exercise['code'] & object): Check => { try { return { kind: 'exact', expected: interp(programOf(x)!.prog).out }; } catch (e) { if (e instanceof Uncaught) return { kind: 'uncaught', expected: e.out }; throw e; } };
    const fixed = ex.steps.find(st => st.code)?.code;
    if (fixed) EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1 + EXTRA.length), check: check(fixed) });
    return { id, code: codeOf(ex.code, n), check: check(ex.code) };
  }
  // Patrones de diseño (0.79.0): en pt-which, el programa imprime lo que dice el intérprete; en pt-errors, el que no tiene
  // error también, y el corregido de la solución. Un error de tipos (una clase que no implementa la interfaz, el atributo
  // de una clase concreta, lo que regresa la fábrica en una variable de una clase concreta) o crear un objeto de la
  // interfaz no compila en C++, Java ni Rust (Python, sin tipos, no tiene esa versión; un objeto de la interfaz lo
  // detiene). La estrategia que no se guardó solo se compila (en C++ el comportamiento no está definido).
  // Observador (0.85.0): ob-count como pt-which (el programa imprime lo que dice el intérprete) y ob-errors como pt-errors
  // (una lista de una clase concreta o una clase que no implementa la interfaz no compila; avisar antes de guardar o
  // suscribir tarde corre e imprime otra cosa).
  if (ex.type === 'ob-count' && ex.code) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  if (ex.type === 'pt-which' && ex.code) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  if ((ex.type === 'pt-errors' || ex.type === 'ob-errors') && ex.code) {
    const prog = programOf(ex.code)!.prog;
    let out: string | null = null, err: unknown = null;
    try { out = interp(prog).out; } catch (e) { err = e; }
    if (out !== null) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: out } };
    const fixed = ex.steps.find(st => st.code)!.code!;
    EXTRA.push({ id: `${id}/corregido`, code: codeOf(fixed, n + 1 + EXTRA.length), check: { kind: 'exact', expected: interp(programOf(fixed)!.prog).out } });
    if (err instanceof ObjError && err.kind === 'unset') return { id, code: codeOf(ex.code, n), check: { kind: 'compile' } };
    const { java, ...rest } = codeOf(ex.code, n);
    return { id, code: { ...rest, ...(java !== undefined ? { javaFails: java } : {}) }, check: { kind: 'fails' } };
  }
  // Complejidad (0.80.0): en cx-count y cx-order, el programa imprime lo que regresa la función de conteo, y debe ser lo
  // que dice el intérprete (y la respuesta). cx-time no tiene programa.
  if (ex.type.startsWith('cx-') && ex.code) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  if (ex.type === 'pv-version' && ex.code) return { id, code: codeOf(ex.code, n), check: { kind: 'exact', expected: interp(programOf(ex.code)!.prog).out } };
  // Estado de los objetos (0.68.0): el mismo programa, con impresiones al final de todos los atributos de cada
  // variable (las referencias, por su nombre), debe imprimir lo que dice el intérprete.
  if (ex.type === 'cl-state' && ex.code) {
    const p = programOf(ex.code)!.prog, d = p.structs![0];
    const shows = p.main.flatMap(s => (s.k === 'onew' ? [print(true, `${s.name}:`, ...d.fields.flatMap(f => [' ', fld(s.name, f)]))] : s.k === 'salias' ? [print(true, `${s.name}:`, ...d.fields.flatMap(f => [' ', fld(optr(s.name), f)]))] : []));
    const full = { ...p, main: [...p.main, ...shows] };
    const l = listingOf(full);
    l.noC = ex.code.noC;
    return { id, code: codeOf(l, n), check: { kind: 'exact', expected: interp(full).out } };
  }
  // Escribir una clase (0.70.0): la clase de la solución con un main que hace todas las pruebas (los objetos de cada una
  // con su número: a1, b1, a2…), separadas como las de las funciones.
  if (a.kind === 'code' && a.cls) {
    const sol = ex.steps.find(st => st.code)!.code!;
    // (con herencia, 0.73.0, la base y la hija; los objetos y las variables de la base, y a qué objeto se refieren, con su número)
    const structs = programOf(sol)!.prog.structs!;
    const main: Stmt[] = a.tests.flatMap((t, i) => [...classMain(a, { ops: t.ops!.map(op => ({ ...op, o: `${op.o}${i + 1}`, ...(op.ref !== undefined ? { ref: `${op.ref}${i + 1}` } : {}) })) }), print(true), print(true, '---')]);
    const l = listingOf({ funcs: [], main, structs });
    l.noC = sol.noC;
    return { id, code: codeOf(l, n), check: { kind: 'tests', expected: a.tests.map(t => t.expected) } };
  }
  if (a.kind === 'code') {
    // Las funciones se leen del listado de la solución (en C) y se prueban con todos los casos.
    const sol = ex.steps.find(st => st.code)!.code!;
    // crearNodo (Programación 2) vuelve a ser un nodo nuevo, que cada lenguaje escribe a su manera.
    const parsed = parseProgram(sol.c, 'c'), funcs = nodeMakers(parsed.funcs);
    const structs = parsed.structs?.size ? { structs: [...parsed.structs].map(([name, fields]) => ({ name, fields, ...(parsed.links?.get(name)?.length ? { links: parsed.links.get(name) } : {}) })) } : {};
    const main: Stmt[] = a.tests.flatMap((t, i) => [...harness(a, t, String(i + 1)), print(true), print(true, '---')]);
    const pv = sol.py !== undefined ? pyVersion({ funcs, main, ...structs }, true, { maxSteps: 2000000, maxDepth: 300, py: true }) : null;
    if (pv && 'noPy' in pv) fail(id, 'py', 'la solución tiene versión en Python, pero el programa de prueba no:', pv.noPy);
    const rv = sol.rs !== undefined ? rsVersion({ funcs, main, ...structs }, true, { maxSteps: 2000000, maxDepth: 300 }) : null;
    if (rv && 'noRs' in rv) fail(id, 'rs', 'la solución tiene versión en Rust, pero el programa de prueba no:', rv.noRs);
    const prog = { funcs, main, ...structs };
    const code = { c: emitProgram(prog, 'c'), cpp: emitProgram(prog, 'cpp'), java: emitProgram(prog, 'java').replace('public class Main', `public class P${n}`), ...(pv && 'py' in pv ? { py: pv.py } : {}), ...(rv && 'rs' in rv ? { rs: rv.rs } : {}) };
    // Con archivos (fa-write, 0.67.0) el programa de prueba crea los suyos: cada lenguaje corre en su propia carpeta.
    return { id, code, check: { kind: 'tests', expected: a.tests.map(t => t.expected) }, ...(a.io ? { files: {} } : {}) };
  }
  // Sin programa (Programación 2, aplicaciones de pilas y colas: se sigue el algoritmo a mano): nada que compilar.
  if (!ex.code) return null;
  const code = ex.code!;
  if (a.kind === 'output') {
    const fj = fileJob(ex);
    // Si la respuesta es el contenido de un archivo, lo que se compara es ese archivo (con `after`) y la salida es
    // la que da el intérprete.
    const expected = fj.after && /^Contenido de /.test(a.label ?? '') ? interp(programOf(code)!.prog, { files: programOf(code)!.files ?? {}, ...(programOf(code)!.bfiles ? { bfiles: programOf(code)!.bfiles } : {}) }).out : a.expected;
    return { id, code: codeOf(code, n), check: { kind: 'exact', expected }, ...fj };
  }
  // Estado de la memoria (Programación 2): el programa no imprime nada y debe terminar sin errores.
  if (a.kind === 'choice' && ex.type === 'dm-state') return { id, code: { c: code.c, cpp: code.cpp, ...javaOf(code, n), ...(code.py !== undefined ? { py: code.py } : {}), ...(code.rs !== undefined ? { rs: rsFull(code.rs) } : {}) }, check: { kind: 'exact', expected: '' } };
  if (a.kind === 'choice' && !ex.display) return null;
  if (a.kind === 'choice') {
    // Completar el ciclo: el encabezado correcto en el espacio en blanco.
    const right = a.options.find(o => o.id === a.correct)!;
    const head = ticks(right.label)!;
    // C++ y Java: la opción escrita en ese lenguaje si difiere de C (p. ej. nullptr, new Nodo{…}, p.sig).
    const headIn = (l: 'cpp' | 'java') => ticks(right.langLabel?.[l] ?? right.label)!;
    const fill = (s: string, h = head) => s.replace('__________', h);
    const javaHead = headIn('java'); // int i = …; el mismo encabezado sirve en los tres lenguajes
    // Python y Rust: la opción escrita en ese lenguaje; con varios huecos, sus partes (separadas por «; ») en orden.
    const fillIn = (src: string, label: string) => {
      const parts = src.split('__________').length - 1 > 1 ? label.split('; ') : [label];
      let k = 0;
      return src.replace(/__________/g, () => parts[k++] ?? '__________');
    };
    const other = (l: 'py' | 'rs') => (code[l] !== undefined ? { [l]: (l === 'rs' ? rsFull : (x: string) => x)(fillIn(code[l]!, ticks(right.langLabel?.[l] ?? right.label)!)) } : {});
    return { id, code: { ...(code.noC === undefined ? { c: fill(code.c) } : {}), cpp: fill(code.cpp, headIn('cpp')), java: javaRen(code.java!.replace('__________', javaHead), n), ...other('py'), ...other('rs') }, check: { kind: 'display', display: ex.display! } };
  }
  const nums: string[] = [], values: number[] = [], conds: string[] = [], condVals: number[] = [];
  if (a.kind === 'number') {
    const name = ticks(a.label ?? '');
    if (!name) return null;
    nums.push(name); values.push(a.value.toNumber());
  } else if (a.kind === 'proof') {
    for (const p of a.parts) {
      if (p.spec.kind === 'number' && /^[a-z]\w*$/.test(p.key)) { nums.push(p.key); values.push(p.spec.value.toNumber()); }
      else if (p.spec.kind === 'choice' && (p.spec.correct === 'v' || p.spec.correct === 'f')) {
        const cond = ticks(p.prompt);
        if (!cond) return null;
        conds.push(cond); condVals.push(p.spec.correct === 'v' ? 1 : 0);
      } else return null;
    }
  } else return null;
  return { id, code: wrap(code as Code, nums, conds, n), check: { kind: 'values', values: [...values, ...condVals] } };
}

const jobs: Job[] = [];
let skipped = 0;
let fails = 0;
const fail = (...m: unknown[]) => { fails++; console.log('FALLO', ...m); };
// SOLO=pa- verifica solo los tipos cuyo id empieza así (para revisar un tema nuevo rápido).
const SOLO = process.env.SOLO ?? '';
// Programación 2 y 3 (desde 0.74.0): con AddressSanitizer.
const P2 = [...AREA_TOPICS.prog2, ...AREA_TOPICS.prog3] as readonly string[];
for (const g of GENERATORS.filter(g => (AREA_TOPICS.programming.includes(g.topic) || P2.includes(g.topic)) && g.id.startsWith(SOLO))) {
  for (const d of [1, 2, 3, 4] as Difficulty[]) for (let s = 1; s <= N; s++) {
    const id = `${g.id}/${d}/${s}`;
    const ex = makeExercise(g.id, d, s);
    // Solo ASCII en los programas: los acentos en las cadenas se ven mal en muchas consolas (Windows).
    const listings = ex.code ? [ex.code] : [...ex.steps.flatMap(st => (st.code ? [st.code] : [])), ...(ex.answer.kind === 'code' ? [ex.answer.starter] : [])];
    for (const code of listings) for (const l of ['c', 'cpp', 'java', 'py', 'rs'] as const) if (/[^\x00-\x7f]/.test(code[l] ?? '')) fail(id, l, 'el programa tiene caracteres no ASCII');
    const j = jobOf(ex, id, jobs.length);
    if (j && P2.includes(g.topic)) j.asan = g.id === 'dm-state' ? 'noleak' : 'full';
    if (j) jobs.push(j); else skipped++;
    for (const x of EXTRA.splice(0)) { if (P2.includes(g.topic)) x.asan = 'full'; jobs.push(x); }
  }
}

const strip = (s: string) => s.replace(/\r\n/g, '\n').replace(/\n+$/, '');

/** Carpeta de una ejecución con archivos, con los archivos del enunciado (undefined: el programa no usa archivos). */
function workDir(j: Job, n: number, lang: CodeLang): string | undefined {
  if (!j.files) return undefined;
  const dir = join(DIR, `w${n}-${lang}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  // latin1: un carácter por byte (los archivos binarios); los de texto son ASCII.
  for (const [name, text] of Object.entries(j.files)) writeFileSync(join(dir, name), Buffer.from(text, 'latin1'));
  return dir;
}
/** Los archivos que quedan en la carpeta deben ser los que deja el intérprete. */
function verifyFiles(j: Job, lang: CodeLang, dir: string | undefined) {
  if (!dir || !j.after) return;
  const got = Object.fromEntries(readdirSync(dir).sort().map(f => [f, readFileSync(join(dir, f), 'latin1').replace(/\r\n/g, '\n')]));
  const want = Object.fromEntries(Object.entries(j.after).sort());
  if (JSON.stringify(got) !== JSON.stringify(want)) fail(j.id, lang, 'archivos distintos', JSON.stringify(got), 'esperados', JSON.stringify(want));
}

function verify(j: Job, lang: CodeLang, out: string) {
  if (j.check.kind === 'compile' || j.check.kind === 'fails') return;
  const got = strip(out);
  if (j.check.kind === 'uncaught') { if (got !== strip(j.check.expected)) fail(j.id, lang, 'salida distinta antes de la excepción', JSON.stringify(got), 'esperada', JSON.stringify(j.check.expected)); return; }
  if (j.check.kind === 'exact') { if (got !== strip(j.check.expected)) fail(j.id, lang, 'salida distinta', JSON.stringify(got), 'esperada', JSON.stringify(j.check.expected)); return; }
  if (j.check.kind === 'tests') {
    // Cada caso termina con un salto de línea extra y una línea ---.
    const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
    const segs = (out.replace(/\r\n/g, '\n') + '\n').split('\n---\n').slice(0, -1);
    if (segs.length !== j.check.expected.length) { fail(j.id, lang, `se esperaban ${j.check.expected.length} casos y hay ${segs.length}`, JSON.stringify(out.slice(0, 300))); return; }
    segs.forEach((sg, i) => { if (norm(sg) !== norm((j.check as { expected: string[] }).expected[i])) fail(j.id, lang, `caso ${i + 1}: salida distinta`, JSON.stringify(sg), 'esperada', JSON.stringify((j.check as { expected: string[] }).expected[i])); });
    return;
  }
  if (j.check.kind === 'display') { if (outputTex(got) !== j.check.display) fail(j.id, lang, 'el encabezado correcto no da la salida del enunciado', JSON.stringify(got)); return; }
  // Las impresiones del verificador van al final de main: si el programa ya imprime algo, cuentan las últimas líneas.
  const want = j.check.values;
  const nums = got.split('\n').slice(-want.length).map(Number);
  if (nums.length !== want.length || nums.some((x, i) => !(Math.abs(x - want[i]) <= 1e-9 * Math.max(1, Math.abs(want[i]))))) fail(j.id, lang, 'valores distintos', got.replace(/\n/g, ' '), 'esperados', want.join(' '));
}

/** (0.75.0) Un programa que debe detenerse por una excepción que nadie atrapa: con error, `why` en stderr y la salida de antes. */
async function stops(j: Job, lang: CodeLang, p: Promise<{ stdout: string }>, why: RegExp) {
  try { await p; fail(j.id, lang, 'termina sin error, y debería detenerse por la excepción'); } catch (e) {
    const x = e as { stdout?: string; stderr?: string; killed?: boolean };
    if (x.killed || !why.test(x.stderr ?? '')) { fail(j.id, lang, 'se detiene, pero no por la excepción:', String(x.stderr ?? e).split('\n').slice(-3).join(' | ')); return; }
    verify(j, lang, x.stdout ?? '');
  }
}

/** Ejecuta tareas con un número limitado a la vez. */
async function pool<T>(items: T[], f: (x: T) => Promise<void>, k = Math.max(2, cpus().length)) {
  let i = 0;
  await Promise.all(Array.from({ length: k }, async () => { while (i < items.length) await f(items[i++]); }));
}

const t0 = Date.now();
for (const [lang, cc, ext, flags] of [['c', 'gcc', 'c', ['-std=c99', '-Wall', '-Werror=uninitialized', '-Wno-unused-variable', '-Wno-unused-but-set-variable', '-Wno-parentheses']], ['cpp', 'g++', 'cpp', ['-std=c++17', '-Wall', '-Wno-unused-variable', '-Wno-unused-but-set-variable', '-Wno-parentheses']]] as const) {
  await pool(jobs.map((j, n) => ({ j, n })).filter(({ j }) => j.code[lang] !== undefined), async ({ j, n }) => {
    const src = join(DIR, `p${n}.${ext}`), bin = join(DIR, `p${n}-${lang}`);
    writeFileSync(src, j.code[lang]!);
    if (j.check.kind === 'fails') {
      try { await run(cc, [...flags, '-fsyntax-only', src]); fail(j.id, lang, 'compila, y no debería'); } catch { /* no compila: bien */ }
      return;
    }
    try {
      const { stderr } = await run(cc, [...flags, ...(j.asan ? ['-fsanitize=address', '-fno-omit-frame-pointer', '-g'] : []), '-o', bin, src]);
      if (stderr.trim() && !j.warns) fail(j.id, lang, 'avisos del compilador:', stderr.trim().split('\n').slice(0, 4).join(' | '));
    } catch (e) { fail(j.id, lang, 'no compila:', String((e as { stderr?: string }).stderr ?? e).split('\n').slice(0, 6).join(' | ')); return; }
    const env = j.asan ? { ...process.env, ASAN_OPTIONS: `detect_leaks=${j.asan === 'full' ? 1 : 0}:exitcode=23` } : process.env;
    if (j.check.kind === 'compile') return;
    const cwd = workDir(j, n, lang);
    if (j.check.kind === 'uncaught') { await stops(j, lang, run(bin, [], { timeout: j.asan ? 10000 : 3000, env }), /terminate called after throwing/); return; }
    try { verify(j, lang, (await run(bin, [], { timeout: j.asan ? 10000 : 3000, env, ...(cwd ? { cwd } : {}) })).stdout); verifyFiles(j, lang, cwd); } catch (e) { fail(j.id, lang, 'error al ejecutar', String((e as { stderr?: string }).stderr || e).split('\n').filter(l => /ERROR|SUMMARY|#0|#1/.test(l)).slice(0, 4).join(' | ') || String(e).slice(0, 200)); }
  });
}

// Python: cada versión en Python se ejecuta con python3.
const pyJobs = jobs.map((j, n) => ({ j, n })).filter(({ j }) => j.code.py !== undefined);
await pool(pyJobs, async ({ j, n }) => {
  const src = join(DIR, `p${n}.py`);
  writeFileSync(src, j.code.py!);
  if (j.check.kind === 'fails') { try { await run('python3', [src], { timeout: 10000 }); fail(j.id, 'py', 'termina sin error, y debería detenerse'); } catch { /* se detiene: bien */ } return; }
  if (j.check.kind === 'compile') { try { await run('python3', ['-m', 'py_compile', src]); } catch (e) { fail(j.id, 'py', 'no compila:', String((e as { stderr?: string }).stderr ?? e).split('\n').slice(-4).join(' | ')); } return; }
  const cwd = workDir(j, n, 'py');
  if (j.check.kind === 'uncaught') { await stops(j, 'py', run('python3', [src], { timeout: 10000 }), /Traceback/); return; }
  try { verify(j, 'py', (await run('python3', [src], { timeout: 10000, ...(cwd ? { cwd } : {}) })).stdout); verifyFiles(j, 'py', cwd); } catch (e) { fail(j.id, 'py', 'error al ejecutar', String((e as { stderr?: string }).stderr ?? e).split('\n').slice(-4).join(' | ')); }
});

// Rust: cada versión en Rust se compila con rustc (sin optimizar: el desbordamiento de i32 detiene el programa,
// como el intérprete) y se ejecuta; el ejecutable se borra enseguida (pesa varios megabytes).
// NO_RS=1: sin Rust (en una máquina sin rustc).
const rsJobs = process.env.NO_RS ? [] : jobs.map((j, n) => ({ j, n })).filter(({ j }) => j.code.rs !== undefined);
await pool(rsJobs, async ({ j, n }) => {
  const src = join(DIR, `p${n}.rs`), bin = join(DIR, `p${n}-rs`);
  writeFileSync(src, j.code.rs!);
  try {
    if (j.check.kind === 'fails') {
      try { await run('rustc', ['--edition', '2021', '-A', 'warnings', '-o', bin, src]); fail(j.id, 'rs', 'compila, y no debería'); } catch { /* no compila: bien */ }
      return;
    }
    try { await run('rustc', ['--edition', '2021', '-A', 'warnings', '-C', 'opt-level=0', '-C', 'debuginfo=0', '-o', bin, src]); } catch (e) { fail(j.id, 'rs', 'no compila:', String((e as { stderr?: string }).stderr ?? e).split('\n').filter(l => l.trim()).slice(0, 8).join(' | ')); return; }
    if (j.check.kind === 'compile') return;
    if (j.check.kind === 'uncaught') { await stops(j, 'rs', run(bin, [], { timeout: 5000 }), /panicked/); return; }
    const cwd = workDir(j, n, 'rs');
    try { verify(j, 'rs', (await run(bin, [], { timeout: 5000, ...(cwd ? { cwd } : {}) })).stdout); verifyFiles(j, 'rs', cwd); } catch (e) { fail(j.id, 'rs', 'error al ejecutar', String((e as { stderr?: string }).stderr ?? e).split('\n').slice(-4).join(' | ')); }
  } finally { rmSync(bin, { force: true }); }
});

// Java que no debe compilar: cada uno aparte, en su carpeta.
await pool(jobs.map((j, n) => ({ j, n })).filter(({ j }) => j.code.javaFails !== undefined), async ({ j, n }) => {
  const dir = join(DIR, `jf${n}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `P${n}.java`), j.code.javaFails!);
  try { await run('javac', ['-nowarn', '-d', dir, join(dir, `P${n}.java`)]); fail(j.id, 'java', 'compila, y no debería'); } catch { /* no compila: bien */ }
});

// Java: una sola compilación y una sola máquina virtual, que ejecuta cada clase con su salida capturada.
// Sin versión en Java (archivos binarios): esos programas no se compilan con javac.
const javaJobs = jobs.map((j, n) => ({ j, n })).filter(({ j }) => j.code.java !== undefined);
javaJobs.forEach(({ j, n }) => writeFileSync(join(DIR, 'java', `P${n}.java`), j.code.java!));
writeFileSync(join(DIR, 'java', 'Runner.java'), `import java.io.*;
public class Runner {
  public static void main(String[] args) throws Exception {
    PrintStream real = new PrintStream(new FileOutputStream(FileDescriptor.out), true, "UTF-8");
    for (String name : args) {
      ByteArrayOutputStream buf = new ByteArrayOutputStream();
      System.setOut(new PrintStream(buf, true, "UTF-8"));
      try { Class.forName(name).getMethod("main", String[].class).invoke(null, (Object) new String[0]); }
      catch (Throwable t) { System.out.print("EXCEPCION " + t.getCause()); }
      System.out.flush();
      System.setOut(real);
      real.print(buf.toString("UTF-8") + "\\u0000");
    }
  }
}
`);
let javaOk = true;
try {
  execFileSync('javac', ['-nowarn', '-encoding', 'UTF-8', '-d', join(DIR, 'java'), ...javaJobs.map(({ n }) => join(DIR, 'java', `P${n}.java`)), join(DIR, 'java', 'Runner.java')], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
} catch (e) {
  javaOk = false;
  const msg = String((e as { stderr?: Buffer }).stderr ?? e);
  for (const m of msg.matchAll(/P(\d+)\.java:(\d+): error: ([^\n]*)/g)) fail(jobs[Number(m[1])].id, 'java', 'no compila:', `línea ${m[2]}: ${m[3]}`);
  if (!/P\d+\.java/.test(msg)) fail('javac:', msg.slice(0, 500));
}
if (javaOk) {
  // Los programas con archivos, cada uno en su máquina virtual y su carpeta; los demás, todos en una.
  const shared = javaJobs.filter(({ j }) => !j.files);
  const out = execFileSync('java', ['-cp', join(DIR, 'java'), 'Runner', ...shared.map(({ n }) => `P${n}`)], { maxBuffer: 256 << 20 }).toString('utf8').split('\u0000');
  shared.forEach(({ j }, i) => {
    const o = out[i] ?? '';
    // (0.75.0) Runner escribe «EXCEPCION» y la excepción al final de lo que imprimió el programa.
    if (j.check.kind === 'uncaught') { const k = o.lastIndexOf('EXCEPCION '); if (k < 0) fail(j.id, 'java', 'termina sin error, y debería detenerse por la excepción'); else verify(j, 'java', o.slice(0, k)); return; }
    verify(j, 'java', o);
  });
  await pool(javaJobs.filter(({ j }) => j.files && j.check.kind !== 'compile'), async ({ j, n }) => {
    const cwd = workDir(j, n, 'java')!;
    try { verify(j, 'java', (await run('java', ['-Xshare:auto', '-XX:TieredStopAtLevel=1', '-cp', join(DIR, 'java'), `P${n}`], { timeout: 20000, cwd })).stdout); verifyFiles(j, 'java', cwd); } catch (e) { fail(j.id, 'java', 'error al ejecutar', String((e as { stderr?: string }).stderr ?? e).split('\n').slice(0, 4).join(' | ')); }
  }, 2);
}

const kinds = jobs.reduce<Record<string, number>>((m, j) => ({ ...m, [j.check.kind]: (m[j.check.kind] ?? 0) + 1 }), {});
console.log(`programas: ${jobs.length} ejercicios × 3 lenguajes, ${pyJobs.length} también en Python, ${rsJobs.length} en Rust (${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(', ')}; ${skipped} sin comprobar), ${fails} fallos, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
// Los programas compilados ocupan cientos de megabytes (en muchas máquinas /tmp está en memoria): se borran si todo salió bien.
if (fails) process.exit(1);
rmSync(DIR, { recursive: true, force: true });
