// Carga diferida de los temas de Programación 3: cada import() es un archivo aparte en la compilación.
import type { Generator, Prog3Topic } from '../types';

export const prog3Loaders: Record<Prog3Topic, () => Promise<readonly Generator[]>> = {
  abstract: () => import('./abstract').then(m => m.abstractGenerators),
  exceptions: () => import('./exceptions').then(m => m.exceptionGenerators),
  generics: () => import('./generics').then(m => m.genericGenerators),
  lists: () => import('./lists').then(m => m.listGenerators),
  maps: () => import('./maps').then(m => m.mapGenerators),
  patterns: () => import('./patterns').then(m => m.patternGenerators),
  complexity: () => import('./complexity').then(m => m.complexityGenerators),
  hashing: () => import('./hash').then(m => m.hashGenerators),
  heaps: () => import('./heap').then(m => m.heapGenerators),
  graphs: () => import('./graph').then(m => m.graphGenerators),
  advsort: () => import('./advsort').then(m => m.advsortGenerators),
  observer: () => import('./observer').then(m => m.observerGenerators),
};
