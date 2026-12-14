// Tema «Primeros programas» (Introducción a la programación, Unidad 5).
import type { Generator } from '../types';
import { ipSeq, ipDec, ipLoop } from './firstprogs';

export const firstprogsGenerators: readonly Generator[] = [ipSeq, ipDec, ipLoop];
