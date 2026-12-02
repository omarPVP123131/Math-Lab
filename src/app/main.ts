// Punto de entrada (composition root): carga librerías, crea estado y monta la interfaz.
import '../ui/styles/tokens.css';
import '../ui/styles/base.css';
import '../ui/styles/layout.css';
import '../ui/styles/components.css';
import '../ui/styles/keyboard.css';
import { loadKatex, preloadMathLive } from '../services/cdn';
import { loadEditor } from '../ui/adapters/mathfield';
import { storage } from '../services/storage';
import { onRoute } from '../services/router';
import { createStore, freshAttempt } from './store';
import { createController } from './controller';
import { installShortcuts } from './shortcuts';
import { h } from '../ui/dom';
import { Header } from '../ui/components/header';
import { Sidebar } from '../ui/components/sidebar';
import { ExercisePanel } from '../ui/components/exercise';
import { Keyboard } from '../ui/components/keyboard';
import { HelpDialog } from '../ui/components/help';
import { ProgressDialog } from '../ui/components/progress';
import { NotationDialog } from '../ui/components/notation';
import { registerServiceWorker } from '../services/offline';
import { toast } from '../ui/components/toast';
import { nextTask, whenIdle } from '../services/schedule';
import { currentSession, signOut } from '../services/auth';
import { LoginScreen } from '../ui/components/login';

const root = document.getElementById('app')!;

function showError(err: unknown) {
  console.error(err);
  const offline = !navigator.onLine;
  root.innerHTML = '';
  root.append(h('div', { class: 'boot boot-error', role: 'alert' },
    h('h1', {}, offline ? 'Sin conexión' : 'No se pudieron cargar las bibliotecas'),
    h('p', {}, offline
      ? 'Este navegador todavía no tiene guardada una copia de Math Lab. Ábralo una vez con conexión; a partir de entonces funcionará también sin ella.'
      : 'Math Lab utiliza KaTeX y MathLive desde la CDN de jsDelivr. Compruebe la conexión o permita el dominio cdn.jsdelivr.net en los bloqueadores de contenido.'),
    h('p', { class: 'muted' }, String((err as Error)?.message ?? err)),
    h('button', { class: 'btn primary', type: 'button', onclick: () => location.reload() }, 'Reintentar')));
}

/** Avisos globales que no dependen de un componente concreto. */
function installNotices() {
  storage.onFailure(kind => toast(kind === 'quota'
    ? 'El almacenamiento del navegador está lleno: el progreso de esta sesión no se guardará.'
    : 'Este navegador no permite guardar datos (modo privado o almacenamiento bloqueado): el progreso no se conservará al cerrar.', { ms: 0 }));
  window.addEventListener('offline', () => toast('Sin conexión. Puede seguir practicando: todo funciona en su navegador.', 3500));
  let reported = false;
  window.addEventListener('unhandledrejection', e => {
    console.error(e.reason);
    if (!reported) { reported = true; toast('Se produjo un error inesperado. Si la página no responde, recárguela.', { ms: 6000, urgent: true }); }
  });
}

type Dialog = { el: HTMLDialogElement; open(): void };

/**
 * Diálogo que se construye la primera vez que hace falta: al abrirlo o, antes, cuando el navegador
 * queda inactivo tras la carga. Construir los tres al arrancar alargaba la primera tarea.
 */
function lazyDialog(make: () => Dialog): { open(): void; ensure(): void } {
  let d: Dialog | null = null;
  const ensure = () => { if (!d) { d = make(); root.appendChild(d.el); } return d; };
  return { open: () => ensure().open(), ensure };
}

async function boot() {
  const prefs = storage.loadPrefs();
  document.documentElement.dataset.theme = prefs.theme;
  const katex = loadKatex();
  if (!currentSession()) {
    // Inicio de sesión simulado (services/auth). KaTeX se sigue descargando mientras tanto, y la
    // ruta pedida (#tipo/nivel/semilla) se conserva: tras entrar se abre ese mismo ejercicio.
    const login = LoginScreen();
    root.innerHTML = '';
    root.append(login.el);
    await login.done;
  }
  await katex;
  preloadMathLive();
  await nextTask(); // la evaluación de KaTeX ocupó la tarea actual

  const store = createStore({ exercise: null, attempt: freshAttempt(), stats: storage.loadStats(), prefs, drawerOpen: false });
  const ctl = createController(store, msg => toast(msg, 5000));
  const help = lazyDialog(HelpDialog);
  const progress = lazyDialog(() => ProgressDialog(store, ctl));
  const notation = lazyDialog(() => NotationDialog(store));
  const panel = ExercisePanel(store, ctl, notation.open);
  // Primero se genera y compone el ejercicio (aún fuera del documento) y, en otra tarea, se monta
  // el resto de la interfaz y se sustituye el contenido estático de una vez, sin estados intermedios.
  onRoute(r => ctl.open(r));
  await nextTask();

  root.innerHTML = '';
  root.append(
    h('a', { class: 'skip-link', href: '#main', onclick: (ev: Event) => { ev.preventDefault(); const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView(); } }, 'Saltar al ejercicio'),
    Header(store, ctl, help.open, progress.open, () => { signOut(); location.reload(); }),
    h('div', { class: 'layout' },
      ...Sidebar(store, ctl),
      h('main', { class: 'main', id: 'main', tabindex: -1 }, panel.el,
        h('footer', { class: 'foot' }, 'Ejercicios generados y verificados con aritmética exacta, directamente en su navegador.'))),
    Keyboard(store, ctl, panel.submit),
  );
  installNotices();
  installShortcuts(ctl, { help: help.open, progress: progress.open, notation: notation.open }, () => store.get().prefs.mix);
  // El editor de respuestas se descarga después de pintar el primer ejercicio: el callback de
  // requestAnimationFrame corre justo antes del pintado y el setTimeout, justo después.
  requestAnimationFrame(() => setTimeout(() => void loadEditor().then(ok => {
    document.documentElement.dataset.editor = ok ? 'ready' : 'failed';
    if (!ok) toast('No se pudo cargar el editor matemático. Puede responder escribiendo en texto.', { ms: 8000 });
    // Con el editor listo, los diálogos se preparan uno por tarea en los ratos libres.
    for (const d of [help, notation, progress]) whenIdle(d.ensure);
  }), 0));
}

boot().catch(showError);
registerServiceWorker({
  onOfflineReady: () => toast('Math Lab ya está disponible sin conexión.', 3500),
  onUpdate: apply => toast('Hay una versión nueva de Math Lab.', { action: { label: 'Actualizar', run: apply } }),
});
