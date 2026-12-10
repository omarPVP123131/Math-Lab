// Atajos globales de teclado.
import type { Controller } from './controller';
import { isTyping } from '../ui/dom';

export interface Dialogs { help(): void; progress(): void; notation(): void; calculator(): void; formulario(): void }

/** `inExam`: en las páginas del simulacro solo quedan los atajos que no abren ni muestran ejercicios (teclado, progreso, notación, calculadora y formulario). */
export function installShortcuts(ctl: Controller, dialogs: Dialogs, getMix: () => string, inExam: () => boolean = () => false) {
  const openHelp = dialogs.help;
  window.addEventListener('keydown', ev => {
    if (ev.altKey && !ev.ctrlKey && !ev.metaKey) {
      const k = ev.code;
      const map: Record<string, () => void> = {
        KeyN: () => ctl.next(), KeyH: () => ctl.hint(), KeyS: () => ctl.reveal(), KeyK: () => ctl.toggleKeyboard(),
        KeyM: () => ctl.setMix(getMix() === 'off' ? 'all' : 'off'), KeyP: () => dialogs.progress(), KeyG: () => dialogs.notation(), KeyC: () => dialogs.calculator(), KeyF: () => dialogs.formulario(),
        Digit1: () => ctl.selectDifficulty(1), Digit2: () => ctl.selectDifficulty(2), Digit3: () => ctl.selectDifficulty(3), Digit4: () => ctl.selectDifficulty(4),
      };
      if (map[k] && inExam() && !['KeyK', 'KeyP', 'KeyG', 'KeyC', 'KeyF'].includes(k)) { ev.preventDefault(); ev.stopPropagation(); return; }
      if (map[k]) { ev.preventDefault(); ev.stopPropagation(); map[k](); }
      return;
    }
    if (ev.key === '?' && !isTyping() && !document.querySelector('dialog[open]')) { ev.preventDefault(); openHelp(); }
    if (ev.key === 'Escape') ctl.toggleDrawer(false);
  }, { capture: true });
}
