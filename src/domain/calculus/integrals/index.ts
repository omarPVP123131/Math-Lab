import type { Generator } from '../../types';
import { intRiemann } from './riemann';
import { intDefinite } from './definite';
import { intFtc } from './ftc';
import { intArea } from './area';

/** Generadores de «Integral definida», en el orden en que aparecen en la interfaz. */
import { calcAntiSketch, calcRiemannGraph } from '../graphing';
import { calcIntegralRead } from '../graph-read';
export const integralGenerators: Generator[] = [intRiemann, intDefinite, intFtc, intArea, calcAntiSketch, calcRiemannGraph, calcIntegralRead];
