// Diálogo de progreso: resumen, tipos para repasar, desglose por tipo, historial reciente y
// exportación o importación del progreso a un archivo.
import type { Store } from '../../app/store';
import type { Controller } from '../../app/controller';
import { infoById, infoByTopic } from '../../domain/catalog';
import { DIFFICULTY_LABEL, TOPIC_LABEL, TOPIC_ORDER } from '../../domain/types';
import { accuracy, type HistoryEntry } from '../../domain/practice';
import { exportProgress, parseProgress, progressFileName, reviewCandidates } from '../../domain/progress';
import { clear, h } from '../dom';
import { icon, iconLabel } from '../icons';
import { toast } from './toast';

const RESULT: Record<HistoryEntry['result'], { label: string; cls: string }> = {
  solved: { label: 'Resuelto', cls: 'ok' },
  revealed: { label: 'Solución consultada', cls: 'warn' },
  attempted: { label: 'Intentado', cls: 'bad' },
};

function relTime(t: number): string {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'hace un momento';
  const m = Math.round(s / 60); if (m < 60) return `hace ${m} min`;
  const hh = Math.round(m / 60); if (hh < 24) return `hace ${hh} h`;
  return new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

export function ProgressDialog(store: Store, ctl: Controller): { el: HTMLDialogElement; open(): void } {
  const summary = h('div', { class: 'pg-summary' });
  const table = h('tbody', {});
  const history = h('ol', { class: 'pg-history' });
  const reset = h('button', { class: 'btn danger sm', type: 'button' }, 'Reiniciar estadísticas');
  reset.addEventListener('click', () => {
    if (confirm('Se borrarán las estadísticas y el historial de este navegador. ¿Desea continuar?')) { ctl.resetStats(); toast('Estadísticas reiniciadas'); }
  });

  const review = h('section', { class: 'pg-review', 'aria-labelledby': 'pg-review-title' });

  // ---- exportar e importar ----
  const exportBtn = h('button', { class: 'btn ghost sm', type: 'button', html: iconLabel('download', 'Exportar') });
  exportBtn.addEventListener('click', () => {
    const data = exportProgress(store.get().stats, __APP_VERSION__);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
    const a = h('a', { href: url, download: progressFileName() }) as HTMLAnchorElement;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    toast('Progreso exportado');
  });
  const fileInput = h('input', { type: 'file', accept: '.json,application/json', hidden: true, tabindex: -1, 'aria-hidden': 'true' }) as HTMLInputElement;
  const importBtn = h('button', { class: 'btn ghost sm', type: 'button', html: iconLabel('upload', 'Importar…') });
  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > 2_000_000) { toast('El archivo es demasiado grande para ser un progreso de Math Lab.', { ms: 6000 }); return; }
    const r = parseProgress(await file.text());
    if (!r.ok) { toast(`No se pudo importar: ${r.error}`, { ms: 7000 }); return; }
    const when = r.exportedAt ? ` exportado el ${new Date(r.exportedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
    const msg = `El archivo${when} contiene ${r.stats.solved} ejercicios resueltos de ${r.stats.attempted} intentados y ${r.stats.history.length} entradas de historial.`
      + (r.ignored ? ` Se descartarán ${r.ignored} entradas no válidas.` : '')
      + '\n\nSe reemplazará el progreso guardado en este navegador. ¿Desea continuar?';
    if (!confirm(msg)) return;
    ctl.importStats(r.stats);
    render();
    toast('Progreso importado');
  });

  const el = h('dialog', { class: 'help progress', 'aria-labelledby': 'pg-title' },
    h('div', { class: 'help-head' }, h('h2', { id: 'pg-title' }, 'Progreso'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => el.close(), html: icon('close') })),
    summary,
    review,
    h('div', { class: 'help-grid pg-grid' },
      h('section', {}, h('h3', {}, 'Por tipo de ejercicio'),
        h('table', { class: 'pg-table' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Tipo'), h('th', {}, 'Resueltos'), h('th', { class: 'pg-bar-h' }, 'Precisión'), h('th', { class: 'num pg-hints' }, 'Pistas'))),
          table)),
      h('section', {}, h('h3', {}, 'Historial reciente'), history)),
    h('div', { class: 'help-foot' },
      h('p', { class: 'muted' }, 'Los datos se guardan únicamente en este navegador. Para llevarlos a otro equipo o a la terminal, expórtelos e impórtelos allí.'),
      h('div', { class: 'pg-actions' }, exportBtn, importBtn, reset), fileInput));
  el.addEventListener('click', ev => { if (ev.target === el) el.close(); });
  history.addEventListener('click', ev => { if ((ev.target as HTMLElement).closest('a')) el.close(); });

  const render = () => {
    const { stats } = store.get();
    summary.innerHTML = `
      <div><b>${stats.solved}</b><span>resueltos</span></div>
      <div><b>${stats.attempted}</b><span>intentados</span></div>
      <div><b>${accuracy(stats)}&nbsp;%</b><span>precisión</span></div>
      <div><b>${stats.streak}</b><span>racha actual</span></div>
      <div><b>${stats.best}</b><span>mejor racha</span></div>`;
    clear(table);
    let topic = '';
    for (const g of TOPIC_ORDER.flatMap(t => infoByTopic(t))) {
      if (g.topic !== topic) { topic = g.topic; table.appendChild(h('tr', { class: 'pg-topic' }, h('td', { colspan: 4 }, TOPIC_LABEL[g.topic]))); }
      const t = stats.perType[g.id] ?? { a: 0, s: 0 };
      const pct = accuracy(t);
      table.appendChild(h('tr', {},
        h('td', {}, h('button', { class: 'linkish', type: 'button', onclick: () => { el.close(); ctl.selectType(g.id); } }, g.title)),
        h('td', { class: 'num' }, t.a ? `${t.s} / ${t.a}` : '—'),
        h('td', { class: 'pg-bar-c' }, t.a ? h('div', { class: 'pg-bar-w', title: `${pct} %` }, h('div', { class: 'pg-bar', html: `<i style="width:${pct}%"></i>` }), h('span', {}, `${pct}%`)) : ''),
        h('td', { class: 'num pg-hints' }, t.h ? String(t.h) : '—')));
    }
    clear(review);
    const items = reviewCandidates(stats);
    review.hidden = !items.length;
    if (items.length) {
      review.append(
        h('div', { class: 'pg-review-head' },
          h('h3', { id: 'pg-review-title' }, 'Para repasar'),
          h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { el.close(); ctl.setMix('review'); } }, 'Repaso mixto')),
        h('ul', {}, ...items.map(r => h('li', {},
          h('span', { class: 'pg-h-main' },
            h('b', {}, infoById(r.type)!.title),
            h('small', {}, `${r.accuracy} % de precisión (${r.solved} de ${r.attempted})${r.hints ? ` · ${r.hints} ${r.hints === 1 ? 'pista' : 'pistas'}` : ''}`)),
          h('button', { class: 'btn sm', type: 'button', 'aria-label': `Practicar ${infoById(r.type)!.title}`, onclick: () => { el.close(); ctl.selectType(r.type); } }, 'Practicar')))));
    }
    clear(history);
    if (!stats.history.length) history.appendChild(h('li', { class: 'muted pg-empty' }, 'Aún no hay ejercicios registrados.'));
    for (const e of stats.history.slice(0, 25)) {
      const g = infoById(e.type); const r = RESULT[e.result];
      history.appendChild(h('li', {},
        h('a', { href: `#${e.id}`, title: `Abrir ${e.id}` },
          h('span', { class: `pg-dot ${r.cls}`, 'aria-hidden': 'true' }),
          h('span', { class: 'pg-h-main' }, h('b', {}, g?.title ?? e.type), h('small', {}, `${DIFFICULTY_LABEL[e.difficulty]} · ${r.label} · ${e.tries} resp. · ${e.hints} pistas`)),
          h('small', { class: 'pg-when' }, relTime(e.at)))));
    }
  };
  store.on(['stats'], () => { if (el.open) render(); });
  return { el, open: () => { render(); el.showModal(); } };
}
