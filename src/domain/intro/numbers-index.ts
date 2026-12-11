// Tema «Datos y sistemas numéricos» (Introducción a la programación, Unidad 1).
import type { Generator } from '../types';
import { inBaseGen, inBits, inTypes } from './numbers';

export const numbersGenerators: readonly Generator[] = [inBaseGen, inBits, inTypes];
