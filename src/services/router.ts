// Enrutado por hash: #tipo/dificultad/semilla  → ejercicios reproducibles y compartibles.
import type { Difficulty } from '../domain/types';

export interface Route { type: string; difficulty: Difficulty; seed: number }

export const randomSeed = () => Math.floor(Math.random() * 1e9);

export function parseHash(hash: string): Partial<Route> {
  const [type, d, s] = hash.replace(/^#\/?/, '').split('/');
  const out: Partial<Route> = {};
  if (type) out.type = type;
  if (['1', '2', '3'].includes(d)) out.difficulty = Number(d) as Difficulty;
  if (s && /^\d{1,10}$/.test(s)) out.seed = Number(s);
  return out;
}

export const formatHash = (r: Route) => `#${r.type}/${r.difficulty}/${r.seed}`;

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
