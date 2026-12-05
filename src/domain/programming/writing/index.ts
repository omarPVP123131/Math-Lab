import type { Generator } from '../../types';
import { pwNum } from './num';
import { pwPrint } from './print';
import { pwArr } from './arrays';
import { pwRec } from './rec';
import { pwStr } from './strings';
import { pwMat } from './matrices';
import { pwSt } from './structs';

/** Generadores de «Escritura de programas», en el orden en que aparecen en la interfaz. */
export const writingGenerators: Generator[] = [pwNum, pwPrint, pwArr, pwStr, pwMat, pwSt, pwRec];
