import type { Generator } from '../../types';
import { poLinear } from './linear';
import { poBinary } from './binary';
import { poSort } from './sort';
import { poComplete } from './complete';

/** Generadores de «Búsqueda y ordenamiento», en el orden en que aparecen en la interfaz. */
export const sortingGenerators: Generator[] = [poLinear, poBinary, poSort, poComplete];
