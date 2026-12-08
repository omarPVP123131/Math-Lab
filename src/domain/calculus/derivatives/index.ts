import type { Generator } from '../../types';
import { derProduct } from './product';
import { derQuotient } from './quotient';
import { derChain } from './chain';
import { derExponential } from './exponential';
import { derLogarithm } from './logarithm';
import { calcDerivSketch } from '../graphing';

/** Generadores de «Reglas de derivación», en el orden en que aparecen en la interfaz. */
export const derivativeGenerators: Generator[] = [derProduct, derQuotient, derChain, derExponential, derLogarithm, calcDerivSketch];
