// Carga diferida de los temas de Geometría analítica: cada import() es un archivo aparte en la compilación.
import type { GeometryTopic, Generator } from '../types';

export const geometryLoaders: Partial<Record<GeometryTopic, () => Promise<readonly Generator[]>>> = {
  line: () => import('./line').then(m => m.lineGenerators),
  circle: () => import('./circle').then(m => m.circleGenerators),
  parabola: () => import('./parabola').then(m => m.parabolaGenerators),
  conics: () => import('./conics').then(m => m.conicGenerators),
  vectors: () => import('./vectors').then(m => m.vectorGenerators),
  parametric: () => import('./parametric').then(m => m.parametricGenerators),
  line3d: () => import('./line3d').then(m => m.line3dGenerators),
  plane: () => import('./plane').then(m => m.planeGenerators),
  quadrics: () => import('./quadrics').then(m => m.quadricGenerators),
  polar: () => import('./polar').then(m => m.polarGenerators),
  coords3d: () => import('./coords3d').then(m => m.coords3dGenerators),
};
