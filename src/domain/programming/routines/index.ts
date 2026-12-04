import type { Generator } from '../../types';
import { pfCalls } from './calls';
import { pfByValue } from './byvalue';
import { pfRecursion } from './recursion';
import { pfComplete } from './complete';

/** Generadores de «Funciones y recursión», en el orden en que aparecen en la interfaz. */
export const routineGenerators: Generator[] = [pfCalls, pfByValue, pfRecursion, pfComplete];
