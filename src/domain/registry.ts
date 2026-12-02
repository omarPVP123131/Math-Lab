// Registro central de generadores. Único punto que conoce todos los tipos de ejercicio.
import { complexGenerators } from './complex';
import { setGenerators } from './sets';
import { functionGenerators } from './functions';
import { relationGenerators } from './relations';
import { sequenceGenerators } from './sequences';
import { binomialGenerators } from './binomial';
import { Rng } from './rng';
import { TOPIC_ORDER, type AnswerSpec, type Difficulty, type Exercise, type Generator, type Topic } from './types';

const ALL: readonly Generator[] = [...complexGenerators, ...setGenerators, ...relationGenerators, ...functionGenerators, ...sequenceGenerators, ...binomialGenerators];
/** Todos los generadores, en el orden de presentación de los temas. */
export const GENERATORS: readonly Generator[] = TOPIC_ORDER.flatMap(t => ALL.filter(g => g.topic === t));

export const byId = (id: string): Generator | undefined => GENERATORS.find(g => g.id === id);
export const byTopic = (t: Topic): Generator[] => GENERATORS.filter(g => g.topic === t);

/** Crea un ejercicio de forma determinista a partir de (tipo, dificultad, semilla). */
export function makeExercise(id: string, d: Difficulty, seed: number): Exercise {
  const g = byId(id);
  if (!g) throw new Error('Tipo desconocido: ' + id);
  return g.generate(new Rng(seed), d, seed);
}

/**
 * Tipos de respuesta de un tipo de ejercicio en todos sus niveles (por ejemplo, conjunto por extensión
 * en los niveles finitos e intervalo en el avanzado), en orden de aparición. Se muestrean varias semillas por nivel.
 */
const kindsCache = new Map<string, AnswerSpec['kind'][]>();
/** Tipos de respuesta que puede pedir un generador (en orden de aparición), según una muestra fija de semillas. */
export function answerKindsOf(id: string): AnswerSpec['kind'][] {
  const hit = kindsCache.get(id);
  if (hit) return hit;
  const kinds: AnswerSpec['kind'][] = [];
  for (const d of [1, 2, 3] as Difficulty[])
    for (let seed = 1; seed <= 20; seed++) {
      const k = makeExercise(id, d, seed).answer.kind;
      if (!kinds.includes(k)) kinds.push(k);
    }
  kindsCache.set(id, kinds);
  return kinds;
}
