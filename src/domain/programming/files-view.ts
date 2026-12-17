// Archivos de texto como texto (0.65.0): la versión para lectores de pantalla y para el modo sin interfaz de la
// vista de archivos (components/files-diagram.ts). Cada archivo con sus renglones numerados, quién lo tiene abierto
// (para leer, escribir o agregar), el renglón que sigue al leer y lo que todavía está en el búfer.
import type { FileView } from '../types';

/** Lo que hace cada modo, para los textos. */
export const MODE_TEXT: Record<FileView['open'][number]['mode'], string> = { r: 'leer', w: 'escribir', a: 'agregar' };

/** Quién tiene abierto el archivo: «abierto en `ent` para leer». */
export function openText(f: FileView): string {
  if (!f.open.length) return 'cerrado';
  return f.open.map(o => `abierto en ${o.h}${o.fn ? ` (de ${o.fn})` : ''} para ${MODE_TEXT[o.mode]}`).join('; ');
}

/** Un archivo en renglones de texto: el encabezado, cada renglón con su número y lo que sigue en el búfer. */
export function fileText(f: FileView): string[] {
  const reader = f.open.find(o => o.at !== undefined);
  const out = [`${f.name} (${openText(f)}${reader ? `; ${reader.at! >= f.lines.length ? 'ya no queda nada por leer' : `sigue el renglón ${reader.at! + 1}`}` : ''}):`];
  if (!f.lines.length) out.push(f.pending.length ? '  (vacío en el disco)' : '  (vacío)');
  f.lines.forEach((l, i) => out.push(`  ${String(i + 1).padStart(2)} | ${l}${reader?.at === i ? '   <- sigue' : ''}`));
  if (f.pending.length) out.push(`  en el búfer (todavía no está en el disco): ${f.pending.join(' / ')}`);
  return out;
}

/** Todos los archivos. */
export const filesText = (fs: FileView[]): string[] => (fs.length ? fs.flatMap(fileText) : ['(todavía no hay archivos)']);
