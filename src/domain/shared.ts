import type { Generator, Tier } from './types';

/** Metadatos comunes de un ejercicio. */
export function meta(g: Generator, seed: number, difficulty: Tier) {
  return { type: g.id, seed, difficulty };
}
