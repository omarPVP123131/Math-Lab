import type { Generator } from '../../types';
import { polyDivision } from './pdiv';
import { polyRemainder } from './prem';
import { polyRoots } from './proots';
import { polyVieta } from './pvieta';
import { polyFta } from './pfta';

/** Generadores de polinomios, en el orden en que aparecen en la interfaz. */
export const polynomialGenerators: Generator[] = [polyDivision, polyRemainder, polyRoots, polyVieta, polyFta];
