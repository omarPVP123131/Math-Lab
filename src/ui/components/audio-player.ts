// Botón para escuchar un fragmento (entrenamiento auditivo): reproducir y detener, con su descripción.
import type { AudioSpec } from '../../domain/types';
import { h } from '../dom';
import { icon } from '../icons';
import { audioSupported, play, stopAudio } from '../audio';

export function AudioPlayer(spec: AudioSpec, compact = false): HTMLElement {
  const label = spec.label ?? 'Fragmento';
  if (!audioSupported()) return h('p', { class: 'audio-none' }, 'Este navegador no puede reproducir sonido. Prueba con otro navegador para los ejercicios de oído.');
  let playing = false;
  const btn = h('button', { type: 'button', class: `btn audio-btn${compact ? ' sm' : ' primary'}`, 'aria-pressed': 'false' }) as HTMLButtonElement;
  const paint = () => {
    btn.innerHTML = playing ? `${icon('stop', 16)}<span>Detener</span>` : `${icon('play', 16)}<span>Escuchar</span>`;
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', playing ? 'Detener el sonido' : `Escuchar: ${label}`);
  };
  btn.addEventListener('click', () => {
    if (playing) { stopAudio(); return; }
    playing = true; paint();
    play(spec, () => { playing = false; paint(); });
  });
  paint();
  return h('div', { class: `audio-player${compact ? ' compact' : ''}` }, btn, compact ? null : h('span', { class: 'audio-lbl' }, `${label}. Puedes escucharlo las veces que quieras.`));
}
