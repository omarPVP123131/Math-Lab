// Niveles (desde 0.35.0): Básico, Normal, Intermedio y Difícil. Cada generador conoce tres grados; Normal,
// Intermedio y Difícil son sus grados 1, 2 y 3 (los antiguos Básico, Intermedio y Avanzado, con los mismos
// ejercicios para la misma semilla). El nivel Básico se arma aquí, a partir del grado 1: si el generador dice
// qué ejercicios son básicos (`basic`), se toma el primero que lo cumple; si no, se deja fuera la parte más
// laboriosa del grado 1 (las clases de ejercicio, según su enunciado, de mayor complejidad media) y, de lo que
// queda, se toma el más sencillo de varios (menos pasos, números más chicos, respuestas y programas más cortos).
// Los ejercicios básicos se generan con `SimpleRng`, que inclina las elecciones del generador hacia números chicos
// y hacia las primeras opciones (los subtipos más directos).
import { Rng, SimpleRng } from './rng';
import type { Difficulty, Exercise, Generator, Tier } from './types';

/** Ejercicios de clases sencillas que se comparan para elegir el más sencillo. */
const SAMPLES = 4;
/** Intentos como máximo (para encontrar ejercicios de una clase sencilla o que cumplan `basic`). */
const TRIES = 80;

/** Semilla derivada número k de `seed` (k = 0 es la misma semilla). */
const derived = (seed: number, k: number) => (k === 0 ? seed : (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(k, 0xc2b2ae35)) >>> 0 || k);

/** Cantidad de cifras de los números de un texto (cada número cuenta sus cifras, hasta 6). */
function digits(s: string): number {
  let n = 0;
  for (const m of s.matchAll(/\d+(?:\.\d+)?/g)) n += Math.min(m[0].replace('.', '').length, 6);
  return n;
}

/**
 * Qué tan laborioso es un ejercicio: los pasos de la solución, las cifras del enunciado y de la respuesta, la
 * longitud de la respuesta y la del programa (el del enunciado o el de la solución, en C).
 */
export function complexity(ex: Exercise): number {
  const statement = [ex.display ?? '', ...(ex.given ?? []), ex.prompt].join(' ');
  const program = ex.code?.c ?? ex.steps.find(s => s.code)?.code?.c ?? '';
  const lines = program ? program.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length : 0;
  return ex.steps.length * 2 + digits(statement) + digits(ex.answerTex) * 1.5 + ex.answerTex.length / 25 + lines * 1.5;
}

/**
 * Clase de un ejercicio: su enunciado sin números (y, si `math`, sin fórmulas). Los ejercicios de una misma
 * clase son la misma tarea con otros datos (en Escritura de programas, la misma función).
 */
const template = (ex: Exercise, math: boolean) => {
  let t = ex.prompt.replace(/\d+(?:\.\d+)?/g, '#');
  if (math) t = t.replace(/\$[^$]*\$/g, '$').replace(/`[^`]*`/g, '`');
  return `${ex.answer.kind}|${t}`;
};

/** Ejercicios del grado 1 que se miran (con semillas fijas) para conocer las clases de un generador. */
const SURVEY = 48;
/** Con más clases que esto, el enunciado varía demasiado para agrupar y se usa solo la sencillez. */
const MAX_CLASSES = 12;
interface Survey { math: boolean; easy: Set<string> | null }
const surveys = new Map<string, Survey>();

/**
 * Clases sencillas de un generador: se agrupan ejercicios del grado 1 por clase y se quedan las de menor
 * complejidad media, hasta cubrir al menos el 40 % de la muestra (si hay una sola clase, no se filtra).
 */
function survey(g: Generator): Survey {
  const hit = surveys.get(g.id);
  if (hit) return hit;
  const sample = Array.from({ length: SURVEY }, (_, k) => g.generate(new Rng(0x5eed + k * 7919), 1, 1));
  let out: Survey = { math: false, easy: null };
  for (const math of [false, true]) {
    const groups = new Map<string, number[]>();
    for (const ex of sample) { const t = template(ex, math); groups.set(t, [...(groups.get(t) ?? []), complexity(ex)]); }
    if (groups.size > MAX_CLASSES) continue;
    if (groups.size > 1) {
      const avg = [...groups].map(([t, cs]) => ({ t, n: cs.length, c: cs.reduce((a, b) => a + b, 0) / cs.length })).sort((a, b) => a.c - b.c);
      const easy = new Set<string>();
      let covered = 0;
      for (const x of avg) { if (covered >= 0.4 * SURVEY && easy.size) break; easy.add(x.t); covered += x.n; }
      if (easy.size < groups.size) out = { math, easy };
    }
    break;
  }
  surveys.set(g.id, out);
  return out;
}

/**
 * Ejercicio del nivel Básico, del grado 1: si el generador dice qué es básico, el primero que lo cumple; si tiene
 * clases sencillas, el primero que es de una de ellas; si no, el más sencillo de varios.
 */
function basicExercise(g: Generator, seed: number): Exercise {
  if (g.generateBasic) return g.generateBasic(new SimpleRng(seed), seed);
  let best: Exercise | null = null, bestScore = Infinity, found = 0;
  const sv = g.basic ? null : survey(g);
  for (let k = 0; k < TRIES && found < SAMPLES; k++) {
    const ex = g.generate(new SimpleRng(derived(seed, k)), 1, seed);
    if (g.basic) { if (g.basic(ex)) return ex; continue; }
    if (sv!.easy) {
      // Con clases sencillas, el primero que es de una de ellas: así se ven todas (con números chicos).
      if (sv!.easy.has(template(ex, sv!.math))) return ex;
      continue;
    }
    found++;
    const c = complexity(ex);
    if (c < bestScore) { best = ex; bestScore = c; }
  }
  // Sin ninguno que cumpla (no debería pasar): el ejercicio del grado 1 de la misma semilla.
  return best ?? g.generate(new Rng(seed), 1, seed);
}

/** Clases sencillas de un generador (para las pruebas y la documentación); null si no se filtra por clase. */
export function easyClasses(g: Generator): string[] | null {
  const sv = survey(g);
  return sv.easy ? [...sv.easy] : null;
}

/** Ejercicio de un generador en un nivel (1 = Básico, 2 = Normal, 3 = Intermedio, 4 = Difícil). */
export function generateAt(g: Generator, d: Difficulty, seed: number): Exercise {
  const ex = d === 1 ? basicExercise(g, seed) : g.generate(new Rng(seed), (d - 1) as Tier, seed);
  return { ...ex, seed, difficulty: d };
}
