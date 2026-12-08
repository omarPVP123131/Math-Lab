import type { Generator } from '../../types';
import { appTangent } from './tangent';
import { appCritical } from './critical';
import { appOptimize } from './optimize';
import { calcTangentGraph, calcExtremaGraph } from '../graphing';

/** Generadores de «Aplicaciones de la derivada», en el orden en que aparecen en la interfaz. */
export const applicationGenerators: Generator[] = [appTangent, appCritical, appOptimize, calcTangentGraph, calcExtremaGraph];
