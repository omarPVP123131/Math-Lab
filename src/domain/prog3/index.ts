// Programación 3 (desde 0.74.0): todos los generadores, en el orden de los temas.
import type { Generator } from '../types';
import { abstractGenerators } from './abstract';
import { exceptionGenerators } from './exceptions';

export const prog3Generators: readonly Generator[] = [...abstractGenerators, ...exceptionGenerators];
