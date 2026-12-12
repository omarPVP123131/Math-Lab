// Tema «Decisiones» (Introducción a la programación, Unidad 3).
import type { Generator } from '../types';
import { idBranch, idCond, idOutput } from './decisions';

export const decisionsGenerators: readonly Generator[] = [idOutput, idBranch, idCond];
