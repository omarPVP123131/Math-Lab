// Área de Cálculo: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas, catálogo).
// La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { limitGenerators } from './limits';
import { derivativeGenerators } from './derivatives';
import { applicationGenerators } from './applications';
import { integralGenerators } from './integrals';
import { techniqueGenerators } from './techniques';
import type { Generator } from '../types';

export const calculusGenerators: readonly Generator[] = [...limitGenerators, ...derivativeGenerators, ...applicationGenerators, ...integralGenerators, ...techniqueGenerators];
