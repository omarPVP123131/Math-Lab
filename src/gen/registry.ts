import { complexGenerators } from './complex/generators';
import { setGenerators } from './sets/generators';
import { Difficulty, Exercise, Generator, Rng } from './types';

export const GENERATORS: Generator[] = [...complexGenerators, ...setGenerators];
export const byId = (id: string) => GENERATORS.find(g => g.id === id);

export function makeExercise(id: string, d: Difficulty, seed: number): Exercise {
  const g = byId(id);
  if (!g) throw new Error('Tipo desconocido: ' + id);
  return g.generate(new Rng(seed), d, seed);
}
