// Archivos de texto como texto (0.65.0): la versión para lectores de pantalla y para el modo sin interfaz de la
// vista de archivos (components/files-diagram.ts). Cada archivo con sus renglones numerados, quién lo tiene abierto
// (para leer, escribir o agregar), el renglón que sigue al leer y lo que todavía está en el búfer.
import type { FileView } from '../types';

/** Lo que hace cada modo, para los textos. */
export const MODE_TEXT: Record<FileView['open'][number]['mode'], string> = { r: 'leer', w: 'escribir', a: 'agregar', u: 'leer y modificar' };

/** Quién tiene abierto el archivo: «abierto en `ent` para leer». */
export function openText(f: FileView): string {
  if (!f.open.length) return 'cerrado';
  return f.open.map(o => `abierto en ${o.h}${o.fn ? ` (de ${o.fn})` : ''} para ${MODE_TEXT[o.mode]}`).join('; ');
}

/** Bytes de un registro: «0-11». */
export const recBytes = (size: number, k: number) => `${k * size}-${(k + 1) * size - 1}`;
/** Valores de un registro con sus campos: «clave = 1, cantidad = 5». */
export const recText = (fields: string[] | undefined, vals: number[]) => vals.map((x, i) => (fields ? `${fields[i]} = ${x}` : `${x}`)).join(', ');
/**
 * Dónde está la posición de un archivo binario (0.66.0): al principio de un registro, a la mitad de uno (un fseek que
 * no es múltiplo del tamaño) o al final.
 */
export function binPos(f: FileView, at: number): { rec: number; mid: number; text: string } {
  const b = f.bin!;
  if (at >= b.bytes) return { rec: -1, mid: 0, text: `posición ${at}: el final (ya no queda nada por leer)` };
  if (!b.size) return { rec: -1, mid: 0, text: `posición ${at}` };
  const rec = Math.floor(at / b.size), mid = at % b.size;
  return { rec, mid, text: mid ? `posición ${at}: a la mitad del registro ${rec} (su byte ${mid} de ${b.size})` : `posición ${at}: el registro ${rec}` };
}

/** Un archivo binario (0.66.0) en renglones de texto: un renglón por registro, con sus bytes y sus valores. */
function binText(f: FileView): string[] {
  const b = f.bin!, reader = f.open.find(o => o.at !== undefined);
  const pos = reader ? binPos(f, reader.at!) : null;
  const out = [`${f.name} (binario, ${b.bytes} bytes; ${openText(f)}${pos ? `; ${pos.text}` : ''}):`];
  if (!b.recs.length && !b.extra) out.push(b.pend.length ? '  (vacío en el disco)' : '  (vacío)');
  const w = String(Math.max(0, b.bytes - 1)).length * 2 + 1;
  b.recs.forEach((r, k) => out.push(`  registro ${k} | bytes ${recBytes(b.size, k).padEnd(w)} | ${recText(b.fields, r)}${pos?.rec === k ? (pos.mid ? `   <- posición ${reader!.at}` : '   <- sigue') : ''}`));
  if (b.extra) out.push(`  y ${b.extra} bytes más (no completan un registro)`);
  if (b.pend.length) out.push(`  en el búfer (todavía no está en el disco): ${b.pend.map(r => `{${recText(b.fields, r)}}`).join(' / ')}`);
  return out;
}

/** Un archivo en renglones de texto: el encabezado, cada renglón con su número y lo que sigue en el búfer. */
export function fileText(f: FileView): string[] {
  if (f.bin) return binText(f);
  const reader = f.open.find(o => o.at !== undefined);
  const out = [`${f.name} (${openText(f)}${reader ? `; ${reader.at! >= f.lines.length ? 'ya no queda nada por leer' : `sigue el renglón ${reader.at! + 1}`}` : ''}):`];
  if (!f.lines.length) out.push(f.pending.length ? '  (vacío en el disco)' : '  (vacío)');
  f.lines.forEach((l, i) => out.push(`  ${String(i + 1).padStart(2)} | ${l}${reader?.at === i ? '   <- sigue' : ''}`));
  if (f.pending.length) out.push(`  en el búfer (todavía no está en el disco): ${f.pending.join(' / ')}`);
  return out;
}

/** Todos los archivos. */
export const filesText = (fs: FileView[]): string[] => (fs.length ? fs.flatMap(fileText) : ['(todavía no hay archivos)']);
