// Registro central de generadores. Único punto que conoce todos los tipos de ejercicio.
import { complexGenerators } from './complex';
import { setGenerators } from './sets';
import { Rng } from './rng';
import { TOPIC_ORDER, type Difficulty, type Exercise, type Generator, type Topic } from './types';

const ALL: readonly Generator[] = [...complexGenerators, ...setGenerators];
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
