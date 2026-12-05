import type { Generator } from '../../types';
import { psCopy } from './copy';
import { psArray } from './array';
import { psFunc } from './func';
import { psClass } from './klass';

/** Generadores de «Estructuras y clases», en el orden en que aparecen en la interfaz. */
export const structGenerators: Generator[] = [psCopy, psArray, psFunc, psClass];
