// Tema «Operadores y expresiones» (Introducción a la programación, Unidad 2).
import type { Generator } from '../types';
import { ioEval, ioFormula, ioLogic } from './operators';

export const operatorsGenerators: readonly Generator[] = [ioEval, ioLogic, ioFormula];
