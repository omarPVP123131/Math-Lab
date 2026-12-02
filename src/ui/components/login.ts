// Pantalla de acceso (inicio de sesión simulado; véase services/auth).
import { h } from '../dom';
import { signIn } from '../../services/auth';
import { LOGO } from '../icons';

/** Devuelve la pantalla y una promesa que se cumple al iniciar sesión. */
export function LoginScreen(): { el: HTMLElement; done: Promise<void> } {
  let resolve!: () => void;
  const done = new Promise<void>(r => (resolve = r));
  const user = h('input', { id: 'login-user', name: 'username', type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true }) as HTMLInputElement;
  const pass = h('input', { id: 'login-pass', name: 'password', type: 'password', autocomplete: 'current-password', required: true }) as HTMLInputElement;
  const error = h('p', { class: 'login-error', id: 'login-error', role: 'alert' });
  const submit = (ev: Event) => {
    ev.preventDefault();
    if (signIn(user.value, pass.value)) { resolve(); return; }
    error.textContent = 'Usuario o contraseña incorrectos.';
    for (const f of [user, pass]) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'login-error'); }
    pass.value = '';
    pass.focus();
  };
  const el = h('main', { class: 'login', id: 'main' },
    h('form', { class: 'login-card', 'aria-labelledby': 'login-title', novalidate: true, onsubmit: submit },
      h('span', { class: 'logo login-logo', 'aria-hidden': 'true', html: LOGO }),
      h('h1', { id: 'login-title' }, 'Math Lab'),
      h('p', { class: 'login-sub' }, 'Inicia sesión para practicar.'),
      h('label', { class: 'login-field', for: 'login-user' }, h('span', {}, 'Usuario'), user),
      h('label', { class: 'login-field', for: 'login-pass' }, h('span', {}, 'Contraseña'), pass),
      error,
      h('button', { class: 'btn primary login-btn', type: 'submit' }, 'Entrar'),
      h('p', { class: 'login-note' }, 'Acceso de demostración: los datos se comprueban en este navegador y el progreso se guarda solo en este equipo.')));
  queueMicrotask(() => user.focus());
  return { el, done };
}
