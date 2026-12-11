// Teoría musical: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas, catálogo).
// La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { readingGenerators } from './reading';
import { rhythmGenerators } from './rhythm';
import { intervalGenerators } from './intervals';
import { scaleGenerators } from './scales';
import { keyGenerators } from './keys';
import { chordGenerators } from './chords';
import { harmonyGenerators } from './harmony';
import { chromaticGenerators } from './chromatic';
import { counterpointGenerators } from './counterpoint';
import { figuredGenerators } from './figured';
import { formGenerators } from './form';
import { earGenerators } from './ear';
import type { Generator } from '../types';

export const musicGenerators: readonly Generator[] = [...readingGenerators, ...rhythmGenerators, ...intervalGenerators, ...scaleGenerators, ...keyGenerators, ...chordGenerators, ...harmonyGenerators, ...chromaticGenerators, ...counterpointGenerators, ...figuredGenerators, ...formGenerators, ...earGenerators];
