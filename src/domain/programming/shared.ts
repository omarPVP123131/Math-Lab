// Piezas comunes de los ejercicios de Programación: listado en los tres lenguajes, respuesta de salida,
// partes con el valor final de una variable y tablas de rastreo.
import type { AnswerSpec, Exercise, ProofPart, Step, TableSpec, Trap } from '../types';
import { Q } from '../../core/numbers/rational';
import { bfilesView, filesView, traceOf } from './stepper';
import type { CodeListing } from '../types';
import { emit, listing, listingOf, reduceSteps, run, substitute, valStr, type BFiles, type Expr, type Program, type RunResult, type Stmt, type Val, type TraceRow } from './lang';

export type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

/** `código` en línea para los textos (la interfaz lo muestra con letra monoespaciada). */
export const c = (s: string) => `\`${s}\``;

/** Escapa un texto para \texttt de KaTeX; los espacios se conservan con ~. */
const ttEscape = (s: string) => s.replace(/[\\{}]/g, '').replace(/([#%&_$^])/g, '\\$1').replace(/ /g, '~');
/** LaTeX de una salida de varias líneas, en letra monoespaciada. */
export function outputTex(out: string): string {
  const lines = out.replace(/\n+$/, '').split('\n');
  return `\\begin{array}{l}${lines.map(l => `\\texttt{${ttEscape(l)}}`).join(' \\\\ ')}\\end{array}`;
}

/**
 * Último paso de la solución: el rastreo paso a paso del programa (línea actual, pila de llamadas, arreglos,
 * apuntadores y salida). `bars`: arreglo que se dibuja además como barras (ordenamientos).
 */
export function execStep(code: CodeListing, bars = false): Step[] {
  const t = traceOf(code);
  if (!t) return [];
  return [{
    text: t.frames.some(f => f.files?.some(x => x.bin))
      ? 'Rastreo paso a paso: usa **Avanzar** (o **Reproducir**) para ver qué línea se ejecuta, cómo cambian las variables y cada archivo binario: sus registros con sus bytes, la posición de quien lee o modifica y lo que espera en el búfer.'
      : t.frames.some(f => f.files)
      ? 'Rastreo paso a paso: usa **Avanzar** (o **Reproducir**) para ver qué línea se ejecuta, cómo cambian las variables y cada archivo: sus renglones, el que sigue al leer, lo que espera en el búfer y quién lo tiene abierto.'
      : 'Rastreo paso a paso: usa **Avanzar** (o **Reproducir**) para ver qué línea se ejecuta, cómo cambian las variables de cada función en la pila y el contenido de los arreglos en memoria.',
    exec: bars ? { ...t, bars } : t,
  }];
}

/** Ejercicio cuya respuesta es la salida del programa. */
export function outputExercise(base: Base, o: { prompt: string; body: Stmt[] | Program; full?: boolean; given?: string[]; hints: string[]; steps: (r: RunResult) => Step[]; traps?: { expected: string; message: string }[]; bars?: boolean;
  /** archivos que existen al empezar (0.65.0): se muestran en el enunciado */ files?: Record<string, string>;
  /** la respuesta es el contenido final de este archivo, no lo que se imprime */ file?: string;
  /** archivos binarios que existen al empezar (0.66.0) */ bfiles?: BFiles }): Exercise {
  const lo = { ...(o.files ? { files: o.files } : {}), ...(o.bfiles ? { bfiles: o.bfiles } : {}) };
  const r = run(o.body, lo);
  const shown = o.file !== undefined ? r.files.get(o.file) ?? '' : r.out;
  if (!shown.trim()) throw new Error(o.file !== undefined ? `${o.file} queda vacío` : 'programa sin salida');
  const expected = shown.replace(/\n+$/, '');
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  const seen = new Set([norm(expected)]);
  const traps = (o.traps ?? []).filter(t => { const k = norm(t.expected); if (!k.trim() || seen.has(k)) return false; seen.add(k); return true; });
  const code = Array.isArray(o.body) ? listing(o.body, o.full ?? true, lo) : listingOf(o.body, lo);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    ...(o.files || o.bfiles ? { files: [...filesView(Object.entries(o.files ?? {}).map(([name, text]) => ({ name, text, pending: '', open: [] }))), ...bfilesView(Array.isArray(o.body) ? { funcs: [], main: o.body } : o.body, o.bfiles ?? {})] } : {}),
    answer: { kind: 'output', expected, label: o.file !== undefined ? `Contenido de ${o.file}` : 'Salida del programa', ...(traps.length ? { traps } : {}) },
    answerTex: outputTex(expected),
    hints: o.hints,
    steps: [...o.steps(r), ...execStep(code, o.bars)],
  };
}

/** Racional de un valor numérico. */
export const qOf = (x: Val | undefined): Q => {
  if (!x || !('v' in x)) throw new Error('valor no numérico');
  return x.v;
};

/** Parte «valor final de `x`»: número exacto (entero o decimal), con trampas opcionales. */
export function valuePart(name: string, x: Val | undefined, traps: Trap<Q>[] = [], title = `Valor de ${name}`): ProofPart {
  const value = qOf(x);
  return {
    key: name, title, prompt: `El valor final de ${c(name)}.`,
    spec: numberSpec(value, `${c(name)}`, traps),
    answerTex: valStr(x),
  };
}

/** Respuesta numérica sin trampas repetidas ni iguales a la respuesta. */
export function numberSpec(value: Q, label: string, traps: Trap<Q>[] = [], wrong?: string): Extract<AnswerSpec, { kind: 'number' }> {
  const seen: Q[] = [value];
  const ok = traps.filter(t => { if (seen.some(s => s.eq(t.value))) return false; seen.push(t.value); return true; });
  return { kind: 'number', value, label, ...(ok.length ? { traps: ok } : {}), ...(wrong ? { wrong } : {}) };
}

/** Ejercicio con varias respuestas numéricas (valores finales de variables). */
export function valuesExercise(base: Base, o: { prompt: string; body: Stmt[]; full?: boolean; parts: ProofPart[]; given?: string[]; hints: string[]; steps: Step[] }): Exercise {
  const lines = o.parts.map(p => `\\texttt{${p.key}} = ${p.answerTex}`);
  const code = listing(o.body, o.full ?? true);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    answer: { kind: 'proof', parts: o.parts, multi: true },
    answerTex: `\\begin{aligned}${lines.map(l => `&${l}`).join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints,
    steps: [...o.steps, ...execStep(code)],
  };
}

/**
 * Tabla de rastreo de un ciclo while o for: una fila por evaluación de la condición, con los valores
 * en ese momento y, si `out`, lo que se imprime en la vuelta que empieza (↵ es un salto de línea).
 */
export function traceTable(rows: TraceRow[], vars: string[], o: { cond: string; out?: boolean; max?: number; arrs?: string[] }): TableSpec {
  const max = o.max ?? 16;
  const printed = (k: number) => {
    const next = rows[k + 1];
    if (!next) return '—';
    const d = next.out.slice(rows[k].out.length);
    return d ? c(d.replace(/\n/g, '↵')) : '—';
  };
  const idx = rows.map((_, k) => k);
  const shown: (number | null)[] = rows.length > max ? [...idx.slice(0, max - 2), null, rows.length - 1] : idx;
  const arrs = o.arrs ?? [];
  const head = ['#', ...vars.map(c), ...arrs.map(c), c(o.cond), ...(o.out ? ['Imprime'] : [])];
  return {
    head,
    rows: shown.map(k => k === null ? head.map(() => '…')
      : [`${k + 1}`, ...rows[k].vals.map(x => valStr(x)), ...arrs.map((_, j) => c(rows[k].arrs?.[j] ?? '—')), rows[k].cond ? 'verdadera' : 'falsa', ...(o.out ? [rows[k].cond ? printed(k) : '—'] : [])]),
  };
}

/** Texto «la salida es:» seguido de la salida en una tabla de una columna, para los pasos. */
export function outputStep(text: string, out: string): Step {
  return { text, math: outputTex(out.replace(/\n+$/, '')) };
}

/** «1 vuelta», «3 vueltas». */
export const times = (n: number) => `${n} ${n === 1 ? 'vez' : 'veces'}`;

/** Respuesta de opción múltiple con opciones barajadas por el generador. */
export function choiceSpec(options: { id: string; label: string }[], correct: string): Extract<AnswerSpec, { kind: 'choice' }> {
  return { kind: 'choice', options, correct };
}

/** Código de una instrucción simple (igual en los tres lenguajes). */
export const stmtCode = (s: Stmt) => emit([s], 'c', false);

/** Filas «operación → resultado» de la evaluación de una expresión (con las variables ya sustituidas). */
export function reduceRows(e: Expr, env: Map<string, Val>): string[][] {
  const start = substitute(e, env);
  const red = reduceSteps(start);
  return red.slice(1).map(s => [`${c(s.op!.from)} → ${c(s.op!.to)}${s.op!.note ? ` (${s.op!.note})` : ''}`, c(s.expr)]);
}
