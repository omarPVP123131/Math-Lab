// Direcciones de las páginas de inicio y de materia. Módulo puro (sin DOM): lo usan el enrutador y
// las pruebas.
import { AREA_SLUG, areaBySlug, type Area } from '../domain/types';

/** Página que no es un ejercicio. */
export type View = { kind: 'home' } | { kind: 'area'; area: Area };

/**
 * Interpreta el hash como página: inicio (vacío o #inicio) o materia (#materia/<segmento>).
 * Devuelve null si el hash es de un ejercicio. Una materia desconocida lleva al inicio.
 */
export function parseView(hash: string): View | null {
  const raw = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!raw || raw === 'inicio') return { kind: 'home' };
  const m = /^materia(?:\/(.*))?$/.exec(raw);
  if (!m) return null;
  const area = areaBySlug(m[1] ?? '');
  return area ? { kind: 'area', area } : { kind: 'home' };
}

export const viewHash = (v: View) => v.kind === 'home' ? '#inicio' : `#materia/${AREA_SLUG[v.area]}`;
