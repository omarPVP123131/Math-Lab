import type { Generator } from '../../types';
import { limDomain } from './domain';
import { limFactor } from './factor';
import { limRadical } from './radical';
import { limDefDeriv } from './defderiv';

/** Generadores de «Dominio y límites», en el orden en que aparecen en la interfaz. */
export const limitGenerators: Generator[] = [limDomain, limFactor, limRadical, limDefDeriv];
