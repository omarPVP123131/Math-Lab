// Área de Geometría analítica: todos sus generadores, cargados a la vez (modo sin interfaz, pruebas, catálogo).
// La web usa en su lugar ./loaders, que descarga cada tema cuando hace falta.
import { lineGenerators } from './line';
import { circleGenerators } from './circle';
import { parabolaGenerators } from './parabola';
import { conicGenerators } from './conics';
import { vectorGenerators } from './vectors';
import { parametricGenerators } from './parametric';
import { line3dGenerators } from './line3d';
import { planeGenerators } from './plane';
import { quadricGenerators } from './quadrics';
import { polarGenerators } from './polar';
import { coords3dGenerators } from './coords3d';
import type { Generator } from '../types';

export const geometryGenerators: readonly Generator[] = [...lineGenerators, ...circleGenerators, ...parabolaGenerators, ...conicGenerators, ...vectorGenerators, ...parametricGenerators, ...line3dGenerators, ...planeGenerators, ...quadricGenerators, ...polarGenerators, ...coords3dGenerators];
