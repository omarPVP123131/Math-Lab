// Piezas comunes de Introducción a la programación (desde 0.55.0). Todo programa se arma con el mismo árbol de
// sintaxis de Programación 1 (lang.ts): de él salen el pseudocódigo (forma principal en esta materia), las
// versiones en C, C++, Java, Python y Rust, la salida oficial (el intérprete) y el rastreo paso a paso.
import type { CodeListing, Exercise, ProofPart, Step, TableSpec } from '../types';
import { listing, listingOf, run, valStr, type Program, type RunResult, type Stmt } from '../programming/lang';
import { emitPseudo, ps } from '../programming/pseudo';
import { c, execStep, outputTex, type Base } from '../programming/shared';

export { c, type Base };

/** Listado del programa en pseudocódigo y en los cinco lenguajes; `input`: lo que se escribe en el teclado. */
export function introListing(body: Stmt[] | Program, name: string, input?: number[]): CodeListing {
  const o = { ps: name, ...(input ? { input } : {}) };
  const l = Array.isArray(body) ? listing(body, true, o) : listingOf(body, o);
  if (l.ps === undefined) throw new Error(`el programa ${name} no tiene pseudocódigo`);
  return l;
}

/** Pseudocódigo de una instrucción suelta (una o varias líneas, sin sangría de algoritmo). */
export const psOf = (s: Stmt): string => emitPseudo({ funcs: [], main: [s] }, false);
/** Pseudocódigo de una instrucción en una sola línea (las de varias líneas se unen con « · »). */
export const psLine = (s: Stmt): string => psOf(s).split('\n').map(l => l.trim()).join(' · ');

/** «el usuario escribe 7», «el usuario escribe 7 y luego 3», «… 7, 3 y luego 9». */
export function typed(input: number[]): string {
  if (!input.length) return 'el usuario no escribe nada';
  const xs = input.map(x => c(String(x)));
  return `el usuario escribe ${xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y luego ${xs[xs.length - 1]}`}`;
}

/** Variables declaradas (Definir) en el orden en que aparecen. */
export function declared(body: Stmt[]): string[] {
  const out: string[] = [];
  for (const s of body) if (s.k === 'decl') for (const x of s.vars) if (!out.includes(x.name)) out.push(x.name);
  return out;
}

/**
 * Tabla de valores de un algoritmo sin funciones: una fila por instrucción del algoritmo principal (las de
 * varias líneas, como un Si o un ciclo, cuentan como una), con el valor de cada variable después de ejecutarla
 * y lo que lleva escrito la pantalla. Se obtiene ejecutando el algoritmo hasta esa instrucción.
 */
export function valueTable(body: Stmt[], input: number[], vars = declared(body), screen = true): TableSpec {
  const rows: string[][] = [];
  for (let k = 0; k < body.length; k++) {
    const s = body[k];
    const r = run(body.slice(0, k + 1), { input });
    const prev = k ? run(body.slice(0, k), { input }).out : '';
    const shown = r.out.slice(prev.length);
    const head = s.k === 'if' ? `Si ${ps(s.c)} Entonces … FinSi` : psLine(s);
    rows.push([c(head), ...vars.map(n => (r.env.has(n) ? valStr(r.env.get(n)) : '—')), ...(screen ? [shown ? c(shown.replace(/\n/g, '↵')) : '—'] : [])]);
  }
  return { head: ['Instrucción', ...vars.map(c), ...(screen ? ['Pantalla'] : [])], rows };
}

/** Ejercicio «¿qué escribe el algoritmo?» con datos que el usuario escribe en el teclado. */
export function followExercise(base: Base, o: {
  prompt: string; body: Stmt[] | Program; name: string; input: number[]; given?: string[]; hints: string[];
  steps: (r: RunResult) => Step[]; traps?: { expected: string; message: string }[];
}): Exercise {
  const r = run(o.body, { input: o.input });
  if (!r.out.trim()) throw new Error('algoritmo sin salida');
  const expected = r.out.replace(/\n+$/, '');
  const norm = (x: string) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
  const seen = new Set([norm(expected)]);
  const traps = (o.traps ?? []).filter(t => { const k = norm(t.expected); if (!k.trim() || seen.has(k)) return false; seen.add(k); return true; });
  const code = introListing(o.body, o.name, o.input);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    answer: { kind: 'output', expected, label: 'Lo que escribe en pantalla', ...(traps.length ? { traps } : {}) },
    answerTex: outputTex(expected),
    hints: o.hints,
    steps: [...o.steps(r), ...execStep(code)],
  };
}

/** Salida (lo que queda en pantalla) de un programa con esos datos, o null si el programa falla. */
export function outOf(body: Stmt[] | Program, input: number[]): string | null {
  try { return run(body, { input }).out.replace(/\n+$/, ''); } catch { return null; }
}

/** Ejercicio «¿qué valor tiene cada variable al terminar?» con el listado en pseudocódigo (desde 0.56.0). */
export function introValues(base: Base, o: { prompt: string; body: Stmt[]; name: string; input?: number[]; parts: ProofPart[]; given?: string[]; hints: string[]; steps: Step[] }): Exercise {
  const code = introListing(o.body, o.name, o.input);
  return {
    ...base,
    prompt: o.prompt,
    ...(o.given ? { given: o.given } : {}),
    code,
    answer: { kind: 'proof', parts: o.parts, multi: true },
    answerTex: `\\begin{aligned}${o.parts.map(p => `&\\texttt{${p.key}} = ${p.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints,
    steps: [...o.steps, ...execStep(code)],
  };
}

/** Líneas de un fragmento de pseudocódigo como datos del enunciado: «**1.** `Leer a`». */
export const numberedLines = (lines: string[]): string[] => lines.map((l, i) => `**${i + 1}.** ${c(l)}`);
