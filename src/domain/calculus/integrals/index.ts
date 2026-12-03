import type { Generator } from '../../types';
import { intRiemann } from './riemann';
import { intDefinite } from './definite';
import { intFtc } from './ftc';
import { intArea } from './area';

/** Generadores de «Integral definida», en el orden en que aparecen en la interfaz. */
export const integralGenerators: Generator[] = [intRiemann, intDefinite, intFtc, intArea];
