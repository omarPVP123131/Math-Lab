import type { Generator } from '../../types';
import { tecSubstitution } from './substitution';
import { tecParts } from './parts';
import { tecTrig } from './trig';

export const techniqueGenerators: readonly Generator[] = [tecSubstitution, tecParts, tecTrig];
