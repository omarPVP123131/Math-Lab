// Programación 3 (desde 0.74.0): todos los generadores, en el orden de los temas.
import type { Generator } from '../types';
import { abstractGenerators } from './abstract';
import { exceptionGenerators } from './exceptions';
import { genericGenerators } from './generics';
import { listGenerators } from './lists';
import { mapGenerators } from './maps';
import { patternGenerators } from './patterns';
import { complexityGenerators } from './complexity';
import { hashGenerators } from './hash';
import { heapGenerators } from './heap';
import { graphGenerators } from './graph';
import { advsortGenerators } from './advsort';
import { observerGenerators } from './observer';

export const prog3Generators: readonly Generator[] = [...abstractGenerators, ...exceptionGenerators, ...genericGenerators, ...listGenerators, ...mapGenerators, ...patternGenerators, ...observerGenerators, ...complexityGenerators, ...hashGenerators, ...heapGenerators, ...graphGenerators, ...advsortGenerators];
