import type { Generator } from '../../types';
import { plCount } from './count';
import { plTrace } from './trace';
import { plNested } from './nested';
import { plComplete } from './complete';

/** Generadores de «Ciclos», en el orden en que aparecen en la interfaz. */
export const loopGenerators: Generator[] = [plCount, plTrace, plNested, plComplete];
