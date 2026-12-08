// Punto de entrada (composition root). Pinta lo imprescindible (tema de color y, sin sesión, la
// pantalla de acceso) y descarga aparte la interfaz completa (shell.ts), KaTeX y el primer tema.
import '../ui/styles/tokens.css';
import '../ui/styles/base.css';
import '../ui/styles/layout.css';
import '../ui/styles/components.css';
import '../ui/styles/keyboard.css';
import '../ui/styles/exam.css';
import '../ui/styles/grapher.css';
import { storage } from '../services/storage';
import { registerServiceWorker } from '../services/offline';
import { toast } from '../ui/components/toast';
import { whenIdle } from '../services/schedule';
import { currentSession } from '../services/auth';
import { LoginScreen } from '../ui/components/login';
import { h } from '../ui/dom';
import { loadKatex } from '../services/vendor';
import { parseHash } from '../services/router';
import { infoById } from '../domain/catalog';
import { loadTopic } from '../domain/loader';
import { startAnalytics } from '../services/analytics';

const root = document.getElementById('app')!;

function showError(err: unknown) {
  console.error(err);
  const offline = !navigator.onLine;
  root.innerHTML = '';
  root.append(h('div', { class: 'boot boot-error', role: 'alert' },
    h('h1', {}, offline ? 'Sin conexión' : 'No se pudieron cargar las bibliotecas'),
    h('p', {}, offline
      ? 'Este navegador todavía no tiene guardada una copia de Math Lab. Ábralo una vez con conexión; a partir de entonces funcionará también sin ella.'
      : 'No se pudieron descargar KaTeX o MathLive, las bibliotecas que muestran y editan las fórmulas. Compruebe la conexión e inténtelo de nuevo.'),
    h('p', { class: 'muted' }, String((err as Error)?.message ?? err)),
    h('button', { class: 'btn primary', type: 'button', onclick: () => location.reload() }, 'Reintentar')));
}

/** Pide a la vez lo que necesita el primer ejercicio: la interfaz, KaTeX y el código del tema de la ruta. */
function prefetch(shell: () => Promise<unknown>) {
  void shell().catch(() => {});
  void loadKatex().catch(() => {});
  const type = parseHash(location.hash).type;
  const topic = type ? infoById(type)?.topic : undefined;
  if (topic) void loadTopic(topic).catch(() => {});
}

/**
 * Se resuelve cuando el navegador ya pintó contenido (la portada de index.html), o a los 400 ms si no
 * hay forma de saberlo. Un requestAnimationFrame no basta: Chrome retiene el primer pintado mientras
 * carga la página y el fotograma puede correr sin pintar nada.
 */
function firstPaint(): Promise<void> {
  return new Promise(resolve => {
    let observer: PerformanceObserver | undefined;
    const done = () => { clearTimeout(timer); observer?.disconnect(); resolve(); };
    const timer = setTimeout(done, 400);
    try {
      observer = new PerformanceObserver(list => { if (list.getEntriesByName('first-contentful-paint').length) done(); });
      observer.observe({ type: 'paint', buffered: true });
    } catch { done(); }
  });
}

async function boot() {
  const prefs = storage.loadPrefs();
  document.documentElement.dataset.theme = prefs.theme;
  const shell = () => import('./shell');
  if (!currentSession()) {
    // Inicio de sesión simulado (services/auth). Mientras se escribe, se descarga la interfaz; la ruta
    // pedida (#tipo/nivel/semilla) se conserva: tras entrar se abre ese mismo ejercicio.
    const login = LoginScreen();
    root.innerHTML = '';
    root.append(login.el);
    whenIdle(() => prefetch(shell));
    await login.done;
  }
  else prefetch(shell);
  // Con conexión rápida la interfaz llega antes del primer pintado y sustituía a la portada
  // (index.html) sin que se llegara a ver. Se espera a que la portada se haya pintado.
  const [{ startApp }] = await Promise.all([shell(), firstPaint()]);
  await startApp(root, prefs);
}

boot().catch(showError);
whenIdle(startAnalytics);
registerServiceWorker({
  onOfflineReady: () => toast('Math Lab ya está disponible sin conexión.', 3500),
  onUpdate: apply => toast('Hay una versión nueva de Math Lab.', { action: { label: 'Actualizar', run: apply } }),
});
