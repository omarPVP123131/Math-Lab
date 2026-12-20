// Registro central de generadores (carga síncrona de todas las áreas): modo sin interfaz, pruebas y
// documentación. La web usa catalog.ts (metadatos) y loader.ts (código de cada tema bajo demanda).
import { ANSWER_KINDS_DATA } from './answer-kinds.gen';
import { algebraGenerators } from './algebra';
import { calculusGenerators } from './calculus';
import { introGenerators } from './intro';
import { programmingGenerators } from './programming';
import { prog2Generators } from './prog2';
import { prog3Generators } from './prog3';
import { musicGenerators } from './music';
import { geometryGenerators } from './geometry';
import { TOPIC_ORDER, type AnswerSpec, type Difficulty, type Exercise, type Tier, type Generator, type Topic } from './types';
import { generateAt } from './levels';

/** Generadores de todas las áreas. */
const ALL: readonly Generator[] = [...algebraGenerators, ...calculusGenerators, ...geometryGenerators, ...introGenerators, ...programmingGenerators, ...prog2Generators, ...prog3Generators, ...musicGenerators];
/** Todos los generadores, en el orden de presentación de los temas. */
export const GENERATORS: readonly Generator[] = TOPIC_ORDER.flatMap(t => ALL.filter(g => g.topic === t));

export const byId = (id: string): Generator | undefined => GENERATORS.find(g => g.id === id);
export const byTopic = (t: Topic): Generator[] => GENERATORS.filter(g => g.topic === t);

/** Crea un ejercicio de forma determinista a partir de (tipo, dificultad, semilla). */
export function makeExercise(id: string, d: Difficulty, seed: number): Exercise {
  const g = byId(id);
  if (!g) throw new Error('Tipo desconocido: ' + id);
  return generateAt(g, d, seed);
}

/** Ejercicio del grado `t` del generador (1 = Normal, 2 = Intermedio, 3 = Difícil): el nivel t + 1. Para las pruebas. */
export function makeTier(id: string, t: Tier, seed: number): Exercise {
  return makeExercise(id, (t + 1) as Difficulty, seed);
}

/**
 * Tipos de respuesta de un tipo de ejercicio en todos sus niveles (por ejemplo, conjunto por extensión
 * en los niveles finitos e intervalo en el difícil), en orden de aparición. Se muestrean varias semillas por nivel.
 */
const kindsCache = new Map<string, AnswerSpec['kind'][]>();
/** Tipos de respuesta de un generador calculados con la muestra fija de semillas (lento: 80 ejercicios). */
export function sampleAnswerKinds(id: string): AnswerSpec['kind'][] {
  const kinds: AnswerSpec['kind'][] = [];
  for (const d of [1, 2, 3, 4] as Difficulty[])
    for (let seed = 1; seed <= 20; seed++) {
      const k = makeExercise(id, d, seed).answer.kind;
      if (!kinds.includes(k)) kinds.push(k);
    }
  return kinds;
}
/**
 * Tipos de respuesta que puede pedir un generador (en orden de aparición). Se leen de la tabla precalculada
 * (answer-kinds.gen.ts, que `npm run docs:catalog` regenera y las pruebas comparan con la muestra); un tipo
 * que no esté en la tabla se muestrea al vuelo.
 */
export function answerKindsOf(id: string): AnswerSpec['kind'][] {
  const hit = kindsCache.get(id);
  if (hit) return hit;
  const kinds = ANSWER_KINDS_DATA[id] ? [...ANSWER_KINDS_DATA[id]] : sampleAnswerKinds(id);
  kindsCache.set(id, kinds);
  return kinds;
}
