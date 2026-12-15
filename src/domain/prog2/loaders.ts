// Carga diferida de los temas de Programación 2: cada import() es un archivo aparte en la compilación.
import type { Generator, Prog2Topic } from '../types';

export const prog2Loaders: Record<Prog2Topic, () => Promise<readonly Generator[]>> = {
  dynmem: () => import('./dynmem').then(m => m.dynmemGenerators),
  linked: () => import('./linked').then(m => m.linkedGenerators),
};
