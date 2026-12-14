// Introducción a la programación (desde 0.55.0): todos sus generadores, cargados a la vez (modo sin interfaz,
// pruebas, catálogo). La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { algorithmsGenerators } from './algorithms';
import { numbersGenerators } from './numbers-index';
import { variablesGenerators } from './variables-index';
import { operatorsGenerators } from './operators-index';
import { flowchartsGenerators } from './flowcharts-index';
import { decisionsGenerators } from './decisions-index';
import { repetitionGenerators } from './repetition-index';
import { subprocessesGenerators } from './subprocesses-index';
import { translateGenerators } from './translate-index';
import { firstprogsGenerators } from './firstprogs-index';
import type { Generator } from '../types';

export const introGenerators: readonly Generator[] = [...algorithmsGenerators, ...numbersGenerators, ...variablesGenerators, ...operatorsGenerators, ...flowchartsGenerators, ...decisionsGenerators, ...repetitionGenerators, ...subprocessesGenerators, ...translateGenerators, ...firstprogsGenerators];
