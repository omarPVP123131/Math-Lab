// Carga diferida de los temas de Teoría musical: cada import() es un archivo aparte en la compilación.
import type { Generator, MusicTopic } from '../types';

export const musicLoaders: Record<MusicTopic, () => Promise<readonly Generator[]>> = {
  reading: () => import('./reading').then(m => m.readingGenerators),
  rhythm: () => import('./rhythm').then(m => m.rhythmGenerators),
  intervals: () => import('./intervals').then(m => m.intervalGenerators),
  scales: () => import('./scales').then(m => m.scaleGenerators),
  keys: () => import('./keys').then(m => m.keyGenerators),
  chords: () => import('./chords').then(m => m.chordGenerators),
  harmony: () => import('./harmony').then(m => m.harmonyGenerators),
  chromatic: () => import('./chromatic').then(m => m.chromaticGenerators),
  counterpoint: () => import('./counterpoint').then(m => m.counterpointGenerators),
  figured: () => import('./figured').then(m => m.figuredGenerators),
  form: () => import('./form').then(m => m.formGenerators),
  ear: () => import('./ear').then(m => m.earGenerators),
};
