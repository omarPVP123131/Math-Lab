// Tema «Subprocesos» (Introducción a la programación, Unidad 4).
import type { Generator } from '../types';
import { isCall, isParams, isWrite } from './subprocesses';

export const subprocessesGenerators: readonly Generator[] = [isCall, isParams, isWrite];
