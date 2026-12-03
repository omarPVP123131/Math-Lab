// Carga diferida de los temas de Cálculo: cada import() es un archivo aparte en la compilación.
import type { CalculusTopic, Generator } from '../types';

export const calculusLoaders: Record<CalculusTopic, () => Promise<readonly Generator[]>> = {
  limits: () => import('./limits').then(m => m.limitGenerators),
  derivatives: () => import('./derivatives').then(m => m.derivativeGenerators),
  applications: () => import('./applications').then(m => m.applicationGenerators),
  integrals: () => import('./integrals').then(m => m.integralGenerators),
  techniques: () => import('./techniques').then(m => m.techniqueGenerators),
};
