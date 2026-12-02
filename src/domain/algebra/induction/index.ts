import type { Generator } from '../../types';
import { inductionSum } from './isum';
import { inductionDiv } from './idiv';
import { inductionIneq } from './iineq';
import { inductionRec } from './irec';

/** Generadores de inducción matemática, en el orden en que aparecen en la interfaz. */
export const inductionGenerators: Generator[] = [inductionSum, inductionDiv, inductionIneq, inductionRec];
