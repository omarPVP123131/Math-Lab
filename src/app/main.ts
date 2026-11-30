// Punto de entrada (composition root): carga librerías, crea estado y monta la interfaz.
import '../ui/styles/tokens.css';
import '../ui/styles/base.css';
import '../ui/styles/layout.css';
import '../ui/styles/components.css';
import '../ui/styles/keyboard.css';
import { loadVendors } from '../services/cdn';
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

const root = document.getElementById('app')!;

function showError(err: unknown) {
  console.error(err);
  root.innerHTML = '';
  root.append(h('div', { class: 'boot boot-error', role: 'alert' },
    h('h1', {}, 'No se pudieron cargar las librerías'),
    h('p', {}, 'Álgebra Lab usa KaTeX y MathLive desde la CDN de jsDelivr. Revisa tu conexión o desactiva bloqueadores para cdn.jsdelivr.net.'),
    h('p', { class: 'muted' }, String((err as Error)?.message ?? err)),
    h('button', { class: 'btn primary', type: 'button', onclick: () => location.reload() }, 'Reintentar')));
}

async function boot() {
  const prefs = storage.loadPrefs();
  document.documentElement.dataset.theme = prefs.theme;
  await loadVendors();

  const store = createStore({ exercise: null, attempt: freshAttempt(), stats: storage.loadStats(), prefs, drawerOpen: false });
  const ctl = createController(store);
  const help = HelpDialog(ctl);
  const panel = ExercisePanel(store, ctl);

  root.innerHTML = '';
  root.append(
    Header(store, ctl, help.open),
    h('div', { class: 'layout' },
      ...Sidebar(store, ctl),
      h('main', { class: 'main', id: 'main' }, panel.el,
        h('footer', { class: 'foot' }, 'Generación y verificación con aritmética exacta (racionales BigInt, radicales y ángulos notables). Todo corre en tu navegador.'))),
    Keyboard(store, ctl, panel.submit),
    help.el,
  );
  installShortcuts(ctl, help.open);
  onRoute(r => ctl.open(r));
}

boot().catch(showError);
