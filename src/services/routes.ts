// Direcciones de las páginas que no son un ejercicio: inicio, materia y simulacro de examen.
// Módulo puro (sin DOM): lo usan el enrutador y las pruebas.
import { AREA_SLUG, areaBySlug, type Area } from '../domain/types';
import { encodeExam, parseExam, type ExamConfig } from '../domain/exam';

/** Página que no es un ejercicio. */
export type View =
  | { kind: 'home' }
  | { kind: 'area'; area: Area }
  /** configuración de un simulacro (con la materia elegida, si viene en la dirección) */
  | { kind: 'exam-setup'; area?: Area }
  /** simulacro en curso o sus resultados; `fixed` si la dirección tenía valores no válidos */
  | { kind: 'exam'; config: ExamConfig; fixed?: boolean }
  /** versión para imprimir (o guardar en PDF), con la clave de respuestas */
  | { kind: 'exam-print'; config: ExamConfig; fixed?: boolean };

/**
 * Interpreta el hash como página: inicio (vacío o #inicio), materia (#materia/<segmento>) o
 * simulacro (#simulacro, #simulacro/<materia>?…, #simulacro/imprimir/<materia>?…).
 * Devuelve null si el hash es de un ejercicio. Una materia desconocida lleva al inicio.
 */
export function parseView(hash: string): View | null {
  let raw = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  try { raw = decodeURIComponent(raw); } catch { /* se conserva tal cual */ }
  if (!raw || raw === 'inicio') return { kind: 'home' };
  const m = /^materia(?:\/(.*))?$/.exec(raw);
  if (m) {
    const area = areaBySlug(m[1] ?? '');
    return area ? { kind: 'area', area } : { kind: 'home' };
  }
  const e = /^simulacro(?:\/(imprimir)(?:\/|$))?\/?(.*)$/.exec(raw);
  if (e) {
    // Sin parámetros («#simulacro/calculo») es la configuración con esa materia elegida.
    const parsed = e[2].includes('?') ? parseExam(e[2]) : null;
    if (!parsed) return { kind: 'exam-setup', area: areaBySlug(e[2].split('?')[0]) };
    return { kind: e[1] ? 'exam-print' : 'exam', config: parsed.config, ...(parsed.fixed ? { fixed: true } : {}) };
  }
  return null;
}

export function viewHash(v: View): string {
  switch (v.kind) {
    case 'home': return '#inicio';
    case 'area': return `#materia/${AREA_SLUG[v.area]}`;
    case 'exam-setup': return v.area ? `#simulacro/${AREA_SLUG[v.area]}` : '#simulacro';
    case 'exam': return `#simulacro/${encodeExam(v.config)}`;
    case 'exam-print': return `#simulacro/imprimir/${encodeExam(v.config)}`;
  }
}
