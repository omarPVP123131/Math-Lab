import type { Generator } from '../../types';
import { opsBinomial } from './operations';
import { division } from './division';
import { powersOfI } from './powers-of-i';
import { polarForm } from './polar';
import { deMoivre } from './de-moivre';
import { nthRoots } from './roots';
import { equations } from './equations';
import { complexPlane, complexPolarPlot, complexRootsPlot } from './plane';

/** Generadores de números complejos, en el orden en que aparecen en la interfaz. */
export const complexGenerators: Generator[] = [opsBinomial, complexPlane, division, powersOfI, polarForm, complexPolarPlot, deMoivre, nthRoots, complexRootsPlot, equations];
