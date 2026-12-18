// Marcas de línea para el rastreo paso a paso (0.49.0). Mientras `MARKS` está activo, los escritores de C,
// C++, Java, Python y Rust ponen al principio de la línea de cada instrucción (y de la cabecera de cada
// función) una marca invisible con su número; `stripMarks` las quita y dice en qué línea quedó cada una.
// Fuera del rastreo `MARKS` es null y los listados salen exactamente igual que siempre.

/** Instrucciones y funciones numeradas mientras se escribe un listado con marcas (null: sin marcas). */
let MARKS: Map<object, number> | null = null;

const RUN_A = '\u0001', RUN_B = '\u0002', COND_A = '\u0003', COND_B = '\u0004';

/** Copias que se escriben en lugar de otro nodo (el constructor en Rust, 0.68.0): llevan la marca del original. */
const ALIAS = new WeakMap<object, object>();
/** Hace que `copy` (y, con `deep`, cada objeto dentro de él) lleve la marca del nodo que le corresponde en `orig`. */
export function markAs(copy: unknown, orig: unknown, deep = true): void {
  if (!copy || !orig || typeof copy !== 'object' || typeof orig !== 'object' || copy === orig) return;
  if (Array.isArray(copy) && Array.isArray(orig)) { copy.forEach((x, i) => markAs(x, orig[i])); return; }
  ALIAS.set(copy, ALIAS.get(orig) ?? orig);
  if (deep) for (const [k, v] of Object.entries(copy)) markAs(v, (orig as Record<string, unknown>)[k]);
}

/** Marca de la línea donde empieza una instrucción o la cabecera de una función. */
export function mk(node: object): string {
  if (!MARKS) return '';
  node = ALIAS.get(node) ?? node;
  let id = MARKS.get(node);
  if (id === undefined) { id = MARKS.size; MARKS.set(node, id); }
  return `${RUN_A}${id}${RUN_B}`;
}
/** Marca de la línea donde se evalúa la condición de un if, while, do o for (o la expresión de un switch). */
export function mkc(node: object): string {
  if (!MARKS) return '';
  node = ALIAS.get(node) ?? node;
  let id = MARKS.get(node);
  if (id === undefined) { id = MARKS.size; MARKS.set(node, id); }
  return `${COND_A}${id}${COND_B}`;
}
/** Pone la marca de `node` al principio de la primera línea (si hay líneas). */
export function markFirst(node: object, lines: string[]): string[] {
  if (MARKS && lines.length) lines[0] = mk(node) + lines[0];
  return lines;
}

export interface LineMap { run: Map<object, number>; cond: Map<object, number> }

/** Escribe un listado con marcas y devuelve el texto limpio y la línea (desde 0) de cada instrucción. */
export function withMarks(write: () => string): { text: string; lines: LineMap } {
  const saved = MARKS;
  MARKS = new Map();
  try {
    const raw = write();
    const byId = new Map<number, object>([...MARKS].map(([n, i]) => [i, n]));
    const run = new Map<object, number>(), cond = new Map<object, number>();
    const text = raw.split('\n').map((l, k) => l.replace(/([\u0001\u0003])(\d+)[\u0002\u0004]/g, (_, a: string, d: string) => {
      const node = byId.get(Number(d));
      const m = a === RUN_A ? run : cond;
      if (node && !m.has(node)) m.set(node, k);
      return '';
    })).join('\n');
    return { text, lines: { run, cond } };
  } finally {
    MARKS = saved;
  }
}
