// Tema «Diagramas de flujo» (Introducción a la programación, Unidad 3).
import type { Generator } from '../types';
import { fcConvert, fcRead, fcSymbols } from './flowcharts';

export const flowchartsGenerators: readonly Generator[] = [fcSymbols, fcRead, fcConvert];
