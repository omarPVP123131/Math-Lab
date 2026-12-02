// Área de Álgebra superior: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas,
// catálogo). La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { complexGenerators } from './complex';
import { setGenerators } from './sets';
import { functionGenerators } from './functions';
import { relationGenerators } from './relations';
import { sequenceGenerators } from './sequences';
import { binomialGenerators } from './binomial';
import { inductionGenerators } from './induction';
import { polynomialGenerators } from './polynomials';
import type { Generator } from '../types';

export const algebraGenerators: readonly Generator[] = [...complexGenerators, ...setGenerators, ...relationGenerators, ...functionGenerators, ...sequenceGenerators, ...binomialGenerators, ...inductionGenerators, ...polynomialGenerators];
