// Tema «Del pseudocódigo al lenguaje» (Introducción a la programación, Unidad 5).
import type { Generator } from '../types';
import { itLine, itErrors, itWrite } from './translate';

export const translateGenerators: readonly Generator[] = [itLine, itErrors, itWrite];
