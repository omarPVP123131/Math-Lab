import type { Generator } from '../../types';
import { peEval } from './eval';
import { peCast } from './casts';
import { peAssign } from './assign';

/** Generadores de «Tipos, operadores y expresiones», en el orden en que aparecen en la interfaz. */
export const expressionGenerators: Generator[] = [peEval, peCast, peAssign];
