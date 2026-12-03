// Área de Cálculo: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas, catálogo).
// La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { limitGenerators } from './limits';
import { derivativeGenerators } from './derivatives';
import type { Generator } from '../types';

export const calculusGenerators: readonly Generator[] = [...limitGenerators, ...derivativeGenerators];
