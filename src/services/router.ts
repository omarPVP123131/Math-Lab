// Enrutado por hash. Ejercicios: #tipo/dificultad/semilla (reproducibles y compartibles).
// Páginas: la de inicio (sin hash o #inicio) y la de cada materia (#materia/calculo, …).
import type { Difficulty } from '../domain/types';
import { parseView, viewHash, type View } from './routes';
export { parseView, viewHash, type View };
import { exerciseId, type ExerciseRef } from '../domain/practice';

export type Route = ExerciseRef;
/** Ruta interpretada; `invalid` enumera las partes del enlace que se han descartado. */
export type ParsedRoute = Partial<Route> & { invalid?: ('tipo' | 'dificultad' | 'semilla')[]; kind?: undefined };

export const randomSeed = () => Math.floor(Math.random() * 1e9);

/** Interpreta el hash de forma tolerante: devuelve las partes válidas que encuentre. */
export function parseHash(hash: string): ParsedRoute {
  let raw = hash.replace(/^#\/?/, '');
  try { raw = decodeURIComponent(raw); } catch { /* se conserva tal cual */ }
  const [type, d, s] = raw.split('/');
  const out: ParsedRoute = {};
  const invalid: NonNullable<ParsedRoute['invalid']> = [];
  if (type) out.type = type;
  if (['1', '2', '3', '4'].includes(d)) out.difficulty = Number(d) as Difficulty;
  else if (d) invalid.push('dificultad');
  if (s && /^\d{1,15}$/.test(s)) out.seed = Number(s);
  else if (s) invalid.push('semilla');
  if (invalid.length) out.invalid = invalid;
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

/**
 * Sustituye la ruta actual sin añadir una entrada al historial ni disparar `hashchange`: sirve
 * para completar un enlace incompleto (sin semilla, por ejemplo) y abrirlo en la misma tarea.
 */
export function replaceRoute(r: Route) {
  history.replaceState(history.state, '', formatHash(r));
}

/** Llama a `cb` con la página o el ejercicio de la dirección actual, ahora y en cada cambio. */
export function onRoute(cb: (r: ParsedRoute | View) => void) {
  const fire = () => cb(parseView(location.hash) ?? parseHash(location.hash));
  window.addEventListener('hashchange', fire);
  fire();
}
