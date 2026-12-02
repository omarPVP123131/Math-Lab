import type { Generator } from '../../types';
import { arithTerm } from './term';
import { arithSum } from './sum';
import { arithMeans } from './means';
import { geoTerm } from './gterm';
import { geoSum } from './gsum';
import { geoInfinite } from './ginfinite';
import { geoMeans } from './gmeans';
import { harmTerm } from './hterm';
import { harmMeans } from './hmeans';
import { harmSum } from './hsum';

/** Generadores de progresiones, en el orden en que aparecen en la interfaz. */
export const sequenceGenerators: Generator[] = [arithTerm, arithSum, arithMeans, geoTerm, geoSum, geoMeans, geoInfinite, harmTerm, harmMeans, harmSum];
