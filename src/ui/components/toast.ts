import { h } from '../dom';

let host: HTMLElement | null = null;

export interface ToastOptions {
  /** Duración en milisegundos; 0 lo mantiene hasta que se cierre o se pulse la acción. */
  ms?: number;
  /** Botón de acción (por ejemplo, «Actualizar»). */
  action?: { label: string; run: () => void };
  /** Aviso importante: se anuncia de forma inmediata a los lectores de pantalla. */
  urgent?: boolean;
}

/** Muestra un aviso breve. Devuelve una función que lo cierra. */
export function toast(message: string, opts: number | ToastOptions = {}): () => void {
  const o: ToastOptions = typeof opts === 'number' ? { ms: opts } : opts;
  const ms = o.ms ?? (o.action ? 0 : 1800);
  host ??= document.body.appendChild(h('div', { class: 'toasts', 'aria-live': 'polite' }));
  // El mismo aviso no se apila dos veces (p. ej. al pulsar varias veces un botón que falla).
  const same = [...host.children].find(c => c.firstElementChild?.textContent === message && c.classList.contains('in'));
  if (same && !o.action) return () => {};
  const close = () => { t.classList.remove('in'); setTimeout(() => t.remove(), 250); };
  const t = h('div', { class: `toast${o.action || ms === 0 ? ' interactive' : ''}`, role: o.urgent ? 'alert' : undefined },
    h('span', {}, message),
    o.action ? h('button', { class: 'toast-action', type: 'button', onclick: () => { close(); o.action!.run(); } }, o.action.label) : null,
    ms === 0 ? h('button', { class: 'toast-close', type: 'button', 'aria-label': 'Cerrar aviso', onclick: close }, '×') : null);
  // Un toque lo cierra (en el teléfono queda sobre el contenido; no hay que esperar a que se vaya).
  if (!o.action && ms > 0) t.addEventListener('click', close);
  host.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  if (ms > 0) setTimeout(close, ms);
  return close;
}
