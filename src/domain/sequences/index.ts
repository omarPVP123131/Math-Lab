import type { Generator } from '../types';
import { arithTerm } from './term';
import { arithSum } from './sum';
import { arithMeans } from './means';

/** Generadores de progresiones, en el orden en que aparecen en la interfaz. */
export const sequenceGenerators: Generator[] = [arithTerm, arithSum, arithMeans];
