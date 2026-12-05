// Piezas comunes de «Estructuras y clases»: las estructuras de los ejercicios, la tabla de objetos (el valor
// de cada objeto después de cada instrucción de main, o a cuál se refiere si es un apuntador o referencia) y
// las trampas calculadas con el intérprete.
import type { Step, TableSpec } from '../../types';
import { emit, run, type MemSnap, type Program, type RunOptions, type Stmt, type StructDef } from '../lang';
import { c } from '../shared';

export { iff, k, loop } from '../pointers/lib';

export const PUNTO: StructDef = { name: 'Punto', fields: ['x', 'y'] };
export const RECT: StructDef = { name: 'Rect', fields: ['ancho', 'alto'] };
export const HORA: StructDef = { name: 'Hora', fields: ['h', 'm'] };
export const ALUMNO: StructDef = { name: 'Alumno', fields: ['id', 'nota'] };
export const PRODUCTO: StructDef = { name: 'Producto', fields: ['codigo', 'precio', 'cantidad'] };

/** Código en C de una instrucción, en su primera línea. */
const lineC = (s: Stmt) => emit([s], 'c', false).split('\n')[0].replace(/ \{$/, '');

/**
 * Tabla de objetos: una fila por instrucción de main (salvo las impresiones), con cada objeto como {campo1,
 * campo2} o «→ p» si es un apuntador (C) o una referencia (C++, Java) a otro.
 */
export function objTable(main: Stmt[], mem: MemSnap[]): TableSpec {
  const names: string[] = [];
  for (const m of mem) for (const n of Object.keys(m.objs)) if (!names.includes(n)) names.push(n);
  const rows: string[][] = [];
  main.forEach((s, i) => {
    // Las declaraciones de enteros solo cuentan si llaman a una función o método (int ok = retira(&c, 50);).
    if (s.k === 'print' || (s.k === 'decl' && !lineC(s).includes('('))) return;
    const m = mem[i];
    rows.push([c(lineC(s)), ...names.map(n => m.objs[n] ?? '—')]);
  });
  return { head: ['Instrucción (en C)', ...names.map(c)], rows };
}
export const objStep = (text: string, main: Stmt[], mem: MemSnap[]): Step => ({ text, table: objTable(main, mem) });

/** Salida (sin saltos finales) o null si el programa no es válido. */
export const outOf = (p: Program, o: RunOptions = {}) => { try { return run(p, o).out.replace(/\n+$/, ''); } catch { return null; } };

/** «{x, y}»: el orden de los campos con que se muestran los objetos. */
export const fieldsText = (d: StructDef) => `{${d.fields.join(', ')}}`;

export const copyTrap = (st: string) => `Esa sería la salida si la asignación (o el paso por valor) compartiera el objeto. En C y C++, asignar una estructura copia todos sus campos y la copia es independiente. (En Java sí se compartiría; por eso el listado de Java hace la copia con new ${st}(…).)`;
export const aliasTrap = (st: string, target = 'a', name = 'r') => `Esa sería la salida si el apuntador o la referencia fuera una copia. struct ${st} *${name} = &${target} en C, ${st} &${name} = ${target} en C++ y ${st} ${name} = ${target} en Java dan otro nombre para el mismo objeto: lo que se cambia por ${name} se ve en ${target}.`;
export const NOTE = 'En C y C++ una estructura es un valor: asignarla o pasarla por valor copia sus campos. En Java un objeto se maneja por referencia: «q = p» no lo copia, así que el listado de Java crea la copia con new.';
