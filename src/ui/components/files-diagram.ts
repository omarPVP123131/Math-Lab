// Vista de los archivos de texto (Programación 2, Unidad 5, 0.65.0): cada archivo como una hoja con sus renglones
// numerados, quién lo tiene abierto y para qué (leer, escribir o agregar), una flecha en el renglón que sigue al leer
// (lo ya leído, atenuado) y, después de lo que hay en el disco, lo escrito que todavía está en el búfer (llega al
// disco al cerrar el archivo). Lo que cambió desde el paso anterior se marca en verde. HTML (sin SVG): los renglones
// se leen tal cual con un lector de pantalla.
import type { FileView } from '../../domain/types';
import { MODE_TEXT } from '../../domain/programming/files-view';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TAG: Record<FileView['open'][number]['mode'], string> = { r: 'lee', w: 'escribe', a: 'agrega' };

/** HTML de los archivos; `prev`, los del paso anterior (para marcar lo que cambió). */
export function filesHtml(fs: FileView[], prev?: FileView[]): string {
  if (!fs.length) return '<p class="fv-empty">Todavía no hay archivos.</p>';
  return `<div class="fv">${fs.map(f => fileHtml(f, prev?.find(p => p.name === f.name), !!prev)).join('')}</div>`;
}

function fileHtml(f: FileView, old: FileView | undefined, compare: boolean): string {
  const reader = f.open.find(o => o.at !== undefined);
  const at = reader?.at;
  const tags = f.open.map(o => `<span class="fv-tag fv-${o.mode}" title="Abierto en ${esc(o.h)} para ${MODE_TEXT[o.mode]}"><code>${esc(o.h)}</code>${o.fn ? ` <span class="fv-fn">(${esc(o.fn)})</span>` : ''} ${TAG[o.mode]}</span>`).join('');
  const isNew = compare && !old;
  const rows = f.lines.map((l, i) => {
    const ch = compare && (isNew || old!.lines[i] !== l);
    const cls = ['fv-ln', at !== undefined && i < at ? 'done' : '', at === i ? 'next' : '', ch ? 'ch' : ''].filter(Boolean).join(' ');
    return `<li class="${cls}"><span class="fv-n" aria-hidden="true">${i + 1}</span><code>${esc(l) || ' '}</code>${at === i ? '<span class="sr-only"> (sigue este renglón)</span>' : ''}</li>`;
  });
  const pend = f.pending.map((l, i) => {
    const ch = compare && (!old || old.pending[i] !== l);
    return `<li class="fv-ln pend${ch ? ' ch' : ''}"><span class="fv-n" aria-hidden="true">·</span><code>${esc(l) || ' '}</code><span class="sr-only"> (en el búfer)</span></li>`;
  });
  const eof = reader ? `<li class="fv-eof${at! >= f.lines.length ? ' next' : ''}"><span class="fv-n" aria-hidden="true"></span>fin del archivo${at! >= f.lines.length ? '<span class="sr-only"> (ya no queda nada por leer)</span>' : ''}</li>` : '';
  // Sin renglones en el disco: «(vacío)», o «(vacío en el disco)» si lo escrito todavía está en el búfer.
  const empty = !f.lines.length && !reader ? `<li class="fv-ln fv-none"><span class="fv-n" aria-hidden="true"></span>${f.pending.length ? '(vacío en el disco)' : '(vacío)'}</li>` : '';
  return `<section class="fv-file${f.open.length ? ' open' : ''}" aria-label="Archivo ${esc(f.name)}">`
    + `<p class="fv-head"><code class="fv-name">${esc(f.name)}</code>${tags || '<span class="fv-tag fv-closed">cerrado</span>'}</p>`
    + `<ol class="fv-lines">${rows.join('')}${empty}${eof}</ol>`
    + (pend.length ? `<p class="fv-buf">En el búfer (llega al disco al cerrar):</p><ol class="fv-lines fv-pend">${pend.join('')}</ol>` : '')
    + '</section>';
}
