// Campo de una respuesta graficada: un texto con las coordenadas de los puntos («A = (1, 2); B = (3, -1)») y,
// encima, el lienzo donde se arrastran (se descarga aparte la primera vez). Los dos van sincronizados: mover
// un punto reescribe el texto y escribir coordenadas mueve los puntos.
import type { GraphAnswerSpec } from '../../domain/types';
import { h } from '../dom';
import type { GraphCanvasApi } from './graph-canvas';

export interface GraphFieldOpts { id: string; describedBy: string; label: string; onSubmit(): void; onInput(v: string): void }

export function graphField(spec: GraphAnswerSpec, o: GraphFieldOpts) {
  // Ejemplo de escritura (sin dar la respuesta): las abscisas fijas se respetan.
  let k = 0;
  const sample = spec.targets.flatMap(t => t.names.map((n, i) => (spec.polar ? `${n} = (${(k % 3) + 1}; ${(k++ * 45) % 360}°)` : `${n} = (${t.t === 'values' ? t.xs[i] : i ? 3 : 1}, ${i ? -1 : 2})`)));
  const input = h('input', {
    class: 'notes-field gi-field', id: o.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    'aria-describedby': o.describedBy, 'aria-label': `${o.label}: coordenadas de los puntos`,
    placeholder: `${sample.slice(0, 2).join('; ')}${sample.length > 2 ? '; …' : ''}`,
  }) as HTMLInputElement;
  let canvas: GraphCanvasApi | null = null;
  let pending = '';
  const slot = h('div', { class: 'gi-slot', role: 'status' }, 'Cargando la gráfica…');
  const resetBtn = h('button', { type: 'button', class: 'btn ghost sm gi-reset', onclick: () => { input.value = ''; canvas?.reset(); o.onInput(''); } }, 'Reiniciar los puntos');
  const el = h('div', { class: 'graph-input' }, slot,
    h('div', { class: 'gi-row' }, h('label', { class: 'gi-lbl', for: o.id }, 'Coordenadas:'), input, resetBtn));
  input.addEventListener('input', () => { canvas?.setText(input.value); o.onInput(input.value.trim()); });
  input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); o.onSubmit(); } });
  void import('./graph-canvas').then(m => {
    canvas = m.GraphCanvas(spec, `Gráfica para responder. ${o.label}`, text => { input.value = text; o.onInput(text); });
    slot.replaceWith(canvas.el);
    if (pending || input.value) canvas.setText(pending || input.value);
  }).catch(() => { slot.textContent = 'No se pudo cargar la gráfica: escribe las coordenadas de los puntos.'; });
  return {
    el, input,
    clear: () => { input.value = ''; pending = ''; canvas?.reset(); },
    write: (v: string) => { input.value = v; pending = v; canvas?.setText(v); },
  };
}
