// Pantalla de acceso (inicio de sesión simulado; véase services/auth).
import { h } from '../dom';
import { signIn } from '../../services/auth';
import { LOGO, icon } from '../icons';
import { AREA_LABEL, AREA_ORDER, AREA_TOPICS } from '../../domain/types';

/** Devuelve la pantalla y una promesa que se cumple al iniciar sesión. */
export function LoginScreen(): { el: HTMLElement; done: Promise<void> } {
  let resolve!: () => void;
  const done = new Promise<void>(r => (resolve = r));
  const user = h('input', { id: 'login-user', name: 'username', type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true }) as HTMLInputElement;
  const pass = h('input', { id: 'login-pass', name: 'password', type: 'password', autocomplete: 'current-password', required: true }) as HTMLInputElement;
  // Mostrar u ocultar la contraseña (útil en el móvil, donde es fácil equivocarse al escribir).
  const eye = h('button', { class: 'login-eye', type: 'button', 'aria-label': 'Mostrar lo escrito', title: 'Mostrar lo escrito', 'aria-pressed': 'false', html: icon('eye', 18),
    onclick: () => {
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show));
      pass.focus();
    } });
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
      // El botón del ojo queda fuera de la etiqueta: una etiqueta solo puede contener un control.
      h('div', { class: 'login-field' }, h('label', { for: 'login-pass' }, 'Contraseña'), h('span', { class: 'login-pass' }, pass, eye)),
      error,
      h('button', { class: 'btn primary login-btn', type: 'submit' }, 'Entrar'),
      h('p', { class: 'login-note' }, 'Acceso de demostración: los datos se comprueban en este navegador y el progreso se guarda solo en este equipo.')),
    // Las ocho materias con su número de temas: la lista de los 82 temas ocupaba varias pantallas en el teléfono.
    h('ul', { class: 'login-topics', 'aria-label': 'Materias disponibles' },
      ...AREA_ORDER.map(a => h('li', {}, h('b', {}, AREA_LABEL[a]), ` · ${AREA_TOPICS[a].length} temas`))));
  queueMicrotask(() => user.focus());
  return { el, done };
}
