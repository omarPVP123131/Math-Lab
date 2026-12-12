// Tema «Variables, asignación, entrada y salida» (Introducción a la programación, Unidad 2).
import type { Generator } from '../types';
import { ivErrors, ivIo, ivTrace } from './variables';

export const variablesGenerators: readonly Generator[] = [ivTrace, ivIo, ivErrors];
