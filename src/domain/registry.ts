// Registro central de generadores. Único punto que conoce todos los tipos de ejercicio.
import { complexGenerators } from './complex';
import { setGenerators } from './sets';
import { Rng } from './rng';
import type { Difficulty, Exercise, Generator, Topic } from './types';

export const GENERATORS: readonly Generator[] = [...complexGenerators, ...setGenerators];

export const byId = (id: string): Generator | undefined => GENERATORS.find(g => g.id === id);
export const byTopic = (t: Topic): Generator[] => GENERATORS.filter(g => g.topic === t);

/** Crea un ejercicio de forma determinista a partir de (tipo, dificultad, semilla). */
export function makeExercise(id: string, d: Difficulty, seed: number): Exercise {
  const g = byId(id);
  if (!g) throw new Error('Tipo desconocido: ' + id);
  return g.generate(new Rng(seed), d, seed);
}
