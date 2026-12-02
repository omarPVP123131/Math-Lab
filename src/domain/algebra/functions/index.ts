import type { Generator } from '../../types';
import { fnRange } from './range';
import { fnImage } from './image';
import { fnClass } from './classify';

/** Generadores de funciones, en el orden en que aparecen en la interfaz. */
export const functionGenerators: Generator[] = [fnRange, fnImage, fnClass];
