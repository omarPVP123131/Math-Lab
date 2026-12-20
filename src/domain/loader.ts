// Carga bajo demanda de los generadores, por tema. Produce exactamente los mismos ejercicios que el
// registro síncrono (registry.ts): misma semilla, mismo generador.
import { algebraLoaders } from './algebra/loaders';
import { calculusLoaders } from './calculus/loaders';
import { introLoaders } from './intro/loaders';
import { programmingLoaders } from './programming/loaders';
import { prog2Loaders } from './prog2/loaders';
import { prog3Loaders } from './prog3/loaders';
import { musicLoaders } from './music/loaders';
import { geometryLoaders } from './geometry/loaders';
import { infoById } from './catalog';
import { type Difficulty, type Exercise, type Generator, type Topic } from './types';
import { generateAt } from './levels';

const LOADERS = { ...algebraLoaders, ...calculusLoaders, ...geometryLoaders, ...introLoaders, ...programmingLoaders, ...prog2Loaders, ...prog3Loaders, ...musicLoaders } as Record<Topic, () => Promise<readonly Generator[]>>;
const loaded = new Map<Topic, Promise<readonly Generator[]>>();

/** Descarga (una sola vez) los generadores de un tema. Si falla, se puede reintentar. */
export function loadTopic(t: Topic): Promise<readonly Generator[]> {
  let p = loaded.get(t);
  if (!p) {
    p = LOADERS[t]();
    p.catch(() => loaded.delete(t));
    loaded.set(t, p);
  }
  return p;
}

export async function loadGenerator(id: string): Promise<Generator> {
  const info = infoById(id);
  if (!info) throw new Error('Tipo desconocido: ' + id);
  const g = (await loadTopic(info.topic)).find(x => x.id === id);
  if (!g) throw new Error('Tipo desconocido: ' + id);
  return g;
}

/** Crea un ejercicio de forma determinista a partir de (tipo, dificultad, semilla). */
export async function createExercise(id: string, d: Difficulty, seed: number): Promise<Exercise> {
  const g = await loadGenerator(id);
  return generateAt(g, d, seed);
}
