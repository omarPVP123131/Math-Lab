import type { Generator } from '../../types';
import { paTrace } from './trace';
import { paParams } from './params';
import { paStrings } from './strings';
import { paBounds } from './bounds';

/** Generadores de «Arreglos y cadenas», en el orden en que aparecen en la interfaz. */
export const arrayGenerators: Generator[] = [paTrace, paBounds, paParams, paStrings];
