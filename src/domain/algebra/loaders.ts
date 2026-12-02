// Carga diferida de los temas de Álgebra superior: cada import() es un archivo aparte en la
// compilación, que se descarga la primera vez que se abre un ejercicio del tema.
import type { AlgebraTopic, Generator } from '../types';

export const algebraLoaders: Record<AlgebraTopic, () => Promise<readonly Generator[]>> = {
  sets: () => import('./sets').then(m => m.setGenerators),
  relations: () => import('./relations').then(m => m.relationGenerators),
  functions: () => import('./functions').then(m => m.functionGenerators),
  sequences: () => import('./sequences').then(m => m.sequenceGenerators),
  binomial: () => import('./binomial').then(m => m.binomialGenerators),
  induction: () => import('./induction').then(m => m.inductionGenerators),
  complex: () => import('./complex').then(m => m.complexGenerators),
  polynomials: () => import('./polynomials').then(m => m.polynomialGenerators),
};
