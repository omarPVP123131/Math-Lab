// Vista de los archivos de texto (Programación 2, Unidad 5, 0.65.0): cada archivo como una hoja con sus renglones
// numerados, quién lo tiene abierto y para qué (leer, escribir o agregar), una flecha en el renglón que sigue al leer
// (lo ya leído, atenuado) y, después de lo que hay en el disco, lo escrito que todavía está en el búfer (llega al
// disco al cerrar el archivo). Lo que cambió desde el paso anterior se marca en verde. HTML (sin SVG): los renglones
// se leen tal cual con un lector de pantalla.
import type { FileView } from '../../domain/types';
import { binPos, MODE_TEXT, recBytes } from '../../domain/programming/files-view';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TAG: Record<FileView['open'][number]['mode'], string> = { r: 'lee', w: 'escribe', a: 'agrega', u: 'modifica' };

/** HTML de los archivos; `prev`, los del paso anterior (para marcar lo que cambió). */
export function filesHtml(fs: FileView[], prev?: FileView[]): string {
  if (!fs.length) return '<p class="fv-empty">Todavía no hay archivos.</p>';
  return `<div class="fv">${fs.map(f => fileHtml(f, prev?.find(p => p.name === f.name), !!prev)).join('')}</div>`;
}

const tagsOf = (f: FileView) => f.open.map(o => `<span class="fv-tag fv-${o.mode}" title="Abierto en ${esc(o.h)} para ${MODE_TEXT[o.mode]}"><code>${esc(o.h)}</code>${o.fn ? ` <span class="fv-fn">(${esc(o.fn)})</span>` : ''} ${TAG[o.mode]}</span>`).join('');

/**
 * Un archivo binario (0.66.0): una tabla con un renglón por registro (su número, sus bytes y el valor de cada campo),
 * la posición de quien lee o modifica (a la mitad de un registro si un fseek no fue múltiplo del tamaño) y los
 * registros que esperan en el búfer.
 */
function binHtml(f: FileView, old: FileView | undefined, compare: boolean): string {
  const b = f.bin!, reader = f.open.find(o => o.at !== undefined);
  const pos = reader ? binPos(f, reader.at!) : null;
  const head = `<tr><th scope="col">Reg.</th><th scope="col">Bytes</th>${(b.fields ?? []).map(x => `<th scope="col"><code>${esc(x)}</code></th>`).join('')}</tr>`;
  const row = (r: number[], k: number, pend: boolean, prevRow?: number[]) => {
    const here = !pend && pos?.rec === k;
    const cls = [pend ? 'pend' : '', here ? (pos!.mid ? 'mid' : 'next') : '', reader && !pend && pos && (pos.rec < 0 || k < pos.rec) ? 'done' : ''].filter(Boolean).join(' ');
    const cells = r.map((x, i) => `<td${compare && (!prevRow || prevRow[i] !== x) ? ' class="ch"' : ''}>${x}</td>`).join('');
    return `<tr${cls ? ` class="${cls}"` : ''}><th scope="row">${pend ? '·' : k}</th><td class="fv-by">${pend ? 'búfer' : recBytes(b.size, k)}</td>${cells}</tr>`;
  };
  const rows = b.recs.map((r, k) => row(r, k, false, compare ? old?.bin?.recs[k] : r));
  const pend = b.pend.map((r, k) => row(r, k, true, compare ? old?.bin?.pend[k] : r));
  const empty = !b.recs.length && !b.extra ? `<p class="fv-none">${b.pend.length ? '(vacío en el disco)' : '(vacío)'}</p>` : '';
  const note = [b.extra ? `y ${b.extra} bytes más` : '', pos ? pos.text : ''].filter(Boolean).join(' · ');
  return `<section class="fv-file fv-binf${f.open.length ? ' open' : ''}" aria-label="Archivo binario ${esc(f.name)}">`
    + `<p class="fv-head"><code class="fv-name">${esc(f.name)}</code><span class="fv-kind">binario · ${b.bytes} bytes</span>${tagsOf(f) || '<span class="fv-tag fv-closed">cerrado</span>'}</p>`
    + (rows.length ? `<div class="fv-tw"><table class="fv-recs"><thead>${head}</thead><tbody>${rows.join('')}</tbody></table></div>` : '') + empty
    + (note ? `<p class="fv-pos${pos?.mid ? ' mid' : ''}">${esc(note)}</p>` : '')
    + (pend.length ? `<p class="fv-buf">En el búfer (llega al disco al cerrar):</p><div class="fv-tw"><table class="fv-recs fv-pend"><tbody>${pend.join('')}</tbody></table></div>` : '')
    + '</section>';
}

function fileHtml(f: FileView, old: FileView | undefined, compare: boolean): string {
  if (f.bin) return binHtml(f, old, compare);
  const reader = f.open.find(o => o.at !== undefined);
  const at = reader?.at;
  const tags = tagsOf(f);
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
