// Área de Programación 1: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas, catálogo).
// La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { expressionGenerators } from './expressions';
import { conditionalGenerators } from './conditionals';
import { loopGenerators } from './loops';
import { routineGenerators } from './routines';
import { arrayGenerators } from './arrays';
import { matrixGenerators } from './matrices';
import { pointerGenerators } from './pointers';
import { structGenerators } from './structs';
import { sortingGenerators } from './sorting';
import { writingGenerators } from './writing';
import type { Generator } from '../types';

export const programmingGenerators: readonly Generator[] = [...expressionGenerators, ...conditionalGenerators, ...loopGenerators, ...routineGenerators, ...arrayGenerators, ...matrixGenerators, ...pointerGenerators, ...structGenerators, ...sortingGenerators, ...writingGenerators];
