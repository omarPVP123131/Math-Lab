// Carga diferida de los temas de Programación 1: cada import() es un archivo aparte en la compilación.
import type { Generator, ProgrammingTopic } from '../types';

export const programmingLoaders: Record<ProgrammingTopic, () => Promise<readonly Generator[]>> = {
  expressions: () => import('./expressions').then(m => m.expressionGenerators),
  conditionals: () => import('./conditionals').then(m => m.conditionalGenerators),
  loops: () => import('./loops').then(m => m.loopGenerators),
  routines: () => import('./routines').then(m => m.routineGenerators),
  arrays: () => import('./arrays').then(m => m.arrayGenerators),
  matrices: () => import('./matrices').then(m => m.matrixGenerators),
  pointers: () => import('./pointers').then(m => m.pointerGenerators),
  structs: () => import('./structs').then(m => m.structGenerators),
  sorting: () => import('./sorting').then(m => m.sortingGenerators),
  writing: () => import('./writing').then(m => m.writingGenerators),
};
