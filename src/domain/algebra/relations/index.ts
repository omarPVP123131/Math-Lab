import type { Generator } from '../../types';
import { relProps } from './props';
import { relClose } from './close';
import { relClasses } from './classes';

/** Generadores de relaciones, en el orden en que aparecen en la interfaz. */
export const relationGenerators: Generator[] = [relProps, relClose, relClasses];
