import type { Difficulty, Generator } from './types';

/** Metadatos comunes de un ejercicio. */
export function meta(g: Generator, seed: number, difficulty: Difficulty) {
  return { type: g.id, seed, difficulty };
}
