import type { Generator } from '../../types';
import { ppPointers } from './ptr';
import { ppReference } from './ref';
import { ppAlias } from './alias';
import { ppFunctions } from './fn';

/** Generadores de «Apuntadores y referencias», en el orden en que aparecen en la interfaz. */
export const pointerGenerators: Generator[] = [ppPointers, ppReference, ppAlias, ppFunctions];
