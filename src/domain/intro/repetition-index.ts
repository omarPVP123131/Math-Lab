// Tema «Estructuras de repetición» (Introducción a la programación, Unidad 4).
import type { Generator } from '../types';
import { irAcc, irCount, irTrace } from './repetition';

export const repetitionGenerators: readonly Generator[] = [irCount, irTrace, irAcc];
