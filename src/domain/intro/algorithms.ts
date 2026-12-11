// Tema «Algoritmos» (Introducción a la programación, Unidad 1).
import type { Generator } from '../types';
import { iaOrder } from './order';
import { iaIpo } from './ipo';
import { iaFollow } from './follow';

export const algorithmsGenerators: readonly Generator[] = [iaIpo, iaOrder, iaFollow];
