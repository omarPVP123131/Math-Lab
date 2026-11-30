// Enrutado por hash: #tipo/dificultad/semilla. Cada ejercicio es reproducible y compartible.
import type { Difficulty } from '../domain/types';
import { exerciseId, type ExerciseRef } from '../domain/practice';

export type Route = ExerciseRef;

export const randomSeed = () => Math.floor(Math.random() * 1e9);

/** Interpreta el hash de forma tolerante: devuelve las partes válidas que encuentre. */
export function parseHash(hash: string): Partial<Route> {
  const [type, d, s] = hash.replace(/^#\/?/, '').split('/');
  const out: Partial<Route> = {};
  if (type) out.type = type;
  if (['1', '2', '3'].includes(d)) out.difficulty = Number(d) as Difficulty;
  if (s && /^\d{1,15}$/.test(s)) out.seed = Number(s);
  return out;
}

export const formatHash = (r: Route) => `#${exerciseId(r)}`;

/** URL absoluta y compartible del ejercicio. */
export const shareUrl = (r: Route) => `${location.origin}${location.pathname}${formatHash(r)}`;

export function navigate(r: Route) {
  const h = formatHash(r);
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = h;
}

export function onRoute(cb: (r: Partial<Route>) => void) {
  const fire = () => cb(parseHash(location.hash));
  window.addEventListener('hashchange', fire);
  fire();
}
