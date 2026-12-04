import type { Generator } from '../../types';
import { pmFill } from './fill';
import { pmTrace } from './trace';
import { pmCond } from './cond';
import { pmParams } from './params';

/** Generadores de «Matrices», en el orden en que aparecen en la interfaz. */
export const matrixGenerators: Generator[] = [pmFill, pmTrace, pmCond, pmParams];
