import type { Generator } from '../../types';
import { pcIf } from './ifelse';
import { pcLogic } from './logic';
import { pcSwitch } from './switch';

/** Generadores de «Estructuras de decisión», en el orden en que aparecen en la interfaz. */
export const conditionalGenerators: Generator[] = [pcIf, pcLogic, pcSwitch];
