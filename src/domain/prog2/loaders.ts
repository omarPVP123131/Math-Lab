// Carga diferida de los temas de Programación 2: cada import() es un archivo aparte en la compilación.
import type { Generator, Prog2Topic } from '../types';

export const prog2Loaders: Record<Prog2Topic, () => Promise<readonly Generator[]>> = {
  dynmem: () => import('./dynmem').then(m => m.dynmemGenerators),
  linked: () => import('./linked').then(m => m.linkedGenerators),
  stacks: () => import('./stacks').then(m => m.stacksGenerators),
  stackapps: () => import('./stackapps').then(m => m.stackappsGenerators),
  reclists: () => import('./reclists').then(m => m.reclistsGenerators),
  divide: () => import('./divide').then(m => m.divideGenerators),
  trees: () => import('./trees').then(m => m.treesGenerators),
  bst: () => import('./bst').then(m => m.bstGenerators),
  files: () => import('./files').then(m => m.filesGenerators),
  binfiles: () => import('./binfiles').then(m => m.binfilesGenerators),
  classes: () => import('./classes').then(m => m.classesGenerators),
  encapsulation: () => import('./encapsulation').then(m => m.encapsulationGenerators),
  inheritance: () => import('./inheritance').then(m => m.inheritanceGenerators),
  polymorphism: () => import('./polymorphism').then(m => m.polymorphismGenerators),
};
