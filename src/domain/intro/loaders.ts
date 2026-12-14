// Carga diferida de los temas de Introducción a la programación: cada import() es un archivo aparte en la compilación.
import type { Generator, IntroTopic } from '../types';

export const introLoaders: Record<IntroTopic, () => Promise<readonly Generator[]>> = {
  algorithms: () => import('./algorithms').then(m => m.algorithmsGenerators),
  numbers: () => import('./numbers-index').then(m => m.numbersGenerators),
  variables: () => import('./variables-index').then(m => m.variablesGenerators),
  operators: () => import('./operators-index').then(m => m.operatorsGenerators),
  flowcharts: () => import('./flowcharts-index').then(m => m.flowchartsGenerators),
  decisions: () => import('./decisions-index').then(m => m.decisionsGenerators),
  repetition: () => import('./repetition-index').then(m => m.repetitionGenerators),
  subprocesses: () => import('./subprocesses-index').then(m => m.subprocessesGenerators),
  translate: () => import('./translate-index').then(m => m.translateGenerators),
  firstprogs: () => import('./firstprogs-index').then(m => m.firstprogsGenerators),
};
