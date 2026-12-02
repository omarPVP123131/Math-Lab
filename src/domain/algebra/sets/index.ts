import type { Generator } from '../../types';
import { setOps } from './operations';
import { setSimplify } from './simplify';
import { setIdentity } from './identity';
import { cardinality } from './cardinality';
import { cartesianPower } from './cartesian';
import { extensionGenerators } from './extension';
import { vennGenerators } from './venn';

/** Generadores de álgebra de conjuntos, en el orden en que aparecen en la interfaz. */
export const setGenerators: Generator[] = [...extensionGenerators, setOps, setSimplify, setIdentity, ...vennGenerators, cardinality, cartesianPower];
