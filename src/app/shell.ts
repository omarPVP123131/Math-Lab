// Interfaz completa de la práctica. Se descarga aparte del punto de entrada (main.ts) para que la
// pantalla de acceso se pinte sin esperar a este código ni a KaTeX.
import { loadKatex, preloadMathLive } from '../services/vendor';
import { loadEditor } from '../ui/adapters/mathfield';
import { setNoteStyle } from '../ui/adapters/katex';
import { storage, type Prefs } from '../services/storage';
import { onRoute } from '../services/router';
import { createStore, freshAttempt } from './store';
import { createController } from './controller';
import { installShortcuts } from './shortcuts';
import { h } from '../ui/dom';
import { Header } from '../ui/components/header';
import { Sidebar } from '../ui/components/sidebar';
import { ExercisePanel } from '../ui/components/exercise';
import { HomeView } from '../ui/components/home';
import { Keyboard } from '../ui/components/keyboard';
import { toast } from '../ui/components/toast';
import { nextTask, whenIdle } from '../services/schedule';
import { signOut } from '../services/auth';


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
function lazyDialog(root: HTMLElement, load: () => Promise<() => Dialog>): { open(): void; ensure(): void } {
  // Su código (el glosario completo, en el caso de la notación) se descarga aparte, también al prepararlo.
  let d: Promise<Dialog> | null = null;
  const ensure = () => (d ??= load().then(make => { const x = make(); root.appendChild(x.el); return x; })
    .catch((err: unknown) => { d = null; throw err; }));
  return {
    open: () => void ensure().then(x => x.open(), () => toast('No se pudo abrir el diálogo. Compruebe la conexión e inténtelo de nuevo.', 5000)),
    ensure: () => void ensure().catch(() => {}),
  };
}

export async function startApp(root: HTMLElement, prefs: Prefs): Promise<void> {
  await loadKatex();
  preloadMathLive();
  await nextTask(); // la evaluación de KaTeX ocupó la tarea actual

  setNoteStyle(prefs.notes === 'letter' ? 'letter' : 'latin');
  const store = createStore({ exercise: null, attempt: freshAttempt(), stats: storage.loadStats(), prefs, drawerOpen: false, view: null });
  const ctl = createController(store, msg => toast(msg, 5000));
  const help = lazyDialog(root, () => import('../ui/components/help').then(m => m.HelpDialog));
  const progress = lazyDialog(root, () => import('../ui/components/progress').then(m => () => m.ProgressDialog(store, ctl)));
  const notation = lazyDialog(root, () => import('../ui/components/notation').then(m => () => m.NotationDialog(store)));
  const calculator = lazyDialog(root, () => import('../ui/components/calculator-dialog').then(m => () => m.CalculatorDialog(store)));
  const formulario = lazyDialog(root, () => import('../ui/components/formulario-dialog').then(m => () => m.FormularioDialog(store)));
  const panel = ExercisePanel(store, ctl, notation.open, calculator.open, formulario.open);
  // Primero se genera y compone el ejercicio (aún fuera del documento); en otras tareas se compone el
  // resto de la interfaz y se sustituye el contenido estático de una vez, sin estados intermedios.
  // La primera apertura descarga el tema del ejercicio pedido; las siguientes se encadenan solas.
  // Las páginas de inicio y de materia no descargan ningún tema.
  await new Promise<void>(resolve => {
    let first = true;
    onRoute(r => {
      const p = r.kind ? (ctl.show(r), Promise.resolve()) : ctl.open(r);
      if (first) { first = false; void p.finally(resolve); }
    });
  });
  await nextTask();
  // La cabecera y el panel lateral (unos 350 nodos) se componen en otra tarea: ninguna pasa de unos
  // pocos milisegundos y el montaje final solo inserta lo ya construido.
  const header = Header(store, ctl, help.open, progress.open, () => { signOut(); location.reload(); });
  const side = Sidebar(store, ctl);
  const home = HomeView(store, ctl);
  // El simulacro de examen (su página y sus casos de uso) se descarga la primera vez que se abre.
  const examSlot = h('div', { class: 'exam-slot', hidden: true });
  let examLoading = false;
  const ensureExam = () => {
    if (examLoading || !store.get().view?.kind.startsWith('exam')) return;
    examLoading = true;
    void Promise.all([import('../ui/components/exam'), import('./exam-runner')])
      .then(([page, run]) => examSlot.replaceWith(page.ExamPage(store, ctl, run.createExamRunner(store))))
      .catch(() => { examLoading = false; toast('No se pudo abrir el simulacro. Compruebe la conexión e inténtelo de nuevo.', 5000); });
  };
  store.on(['view'], ensureExam);
  ensureExam();
  // La graficadora también se descarga la primera vez que se abre.
  const grapherSlot = h('div', { class: 'grapher-slot', hidden: true });
  let grapherLoading = false;
  const ensureGrapher = () => {
    if (grapherLoading || store.get().view?.kind !== 'grapher') return;
    grapherLoading = true;
    void import('../ui/components/grapher-page')
      .then(m => grapherSlot.replaceWith(m.GrapherPage(store)))
      .catch(() => { grapherLoading = false; toast('No se pudo abrir la graficadora. Compruebe la conexión e inténtelo de nuevo.', 5000); });
  };
  store.on(['view'], ensureGrapher);
  ensureGrapher();
  // La página de piano y metrónomo, igual.
  const insSlot = h('div', { class: 'instruments-slot', hidden: true });
  let insLoading = false;
  const ensureIns = () => {
    if (insLoading || store.get().view?.kind !== 'instruments') return;
    insLoading = true;
    void import('../ui/components/instruments-page')
      .then(m => insSlot.replaceWith(m.InstrumentsPage(store)))
      .catch(() => { insLoading = false; toast('No se pudo abrir el piano. Compruebe la conexión e inténtelo de nuevo.', 5000); });
  };
  store.on(['view'], ensureIns);
  ensureIns();
  // Y la calculadora.
  const calcSlot = h('div', { class: 'calc-slot', hidden: true });
  let calcLoading = false;
  const ensureCalc = () => {
    if (calcLoading || store.get().view?.kind !== 'calculator') return;
    calcLoading = true;
    void import('../ui/components/calculator-page')
      .then(m => calcSlot.replaceWith(m.CalculatorPage(store)))
      .catch(() => { calcLoading = false; toast('No se pudo abrir la calculadora. Compruebe la conexión e inténtelo de nuevo.', 5000); });
  };
  store.on(['view'], ensureCalc);
  ensureCalc();
  const skip = h('a', { class: 'skip-link', href: '#main', onclick: (ev: Event) => { ev.preventDefault(); const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView(); } });
  const syncView = () => {
    const v = store.get().view;
    panel.el.hidden = !!v;
    document.body.dataset.view = v ? v.kind : 'exercise';
    skip.textContent = v ? 'Saltar al contenido' : 'Saltar al ejercicio';
  };
  store.on(['view'], syncView);
  syncView();
  await nextTask();

  root.innerHTML = '';
  root.append(
    skip,
    header,
    h('div', { class: 'layout' },
      ...side,
      h('main', { class: 'main', id: 'main', tabindex: -1 }, home, examSlot, grapherSlot, insSlot, calcSlot, panel.el,
        h('footer', { class: 'foot' }, 'Ejercicios generados al momento y comprobados automáticamente, directamente en su navegador.'))),
  );
  // El teclado en pantalla (unos 400 nodos y una fórmula KaTeX por tecla) solo se construye ya si
  // estaba abierto; si no, en cuanto se pide.
  let keyboard: HTMLElement | null = null;
  const ensureKeyboard = () => { if (!keyboard) root.append(keyboard = Keyboard(store, ctl, panel.submit)); };
  if (store.get().prefs.keyboard) ensureKeyboard();
  else store.on(['prefs'], () => { if (store.get().prefs.keyboard) ensureKeyboard(); });
  installNotices();
  installShortcuts(ctl, { help: help.open, progress: progress.open, notation: notation.open, calculator: calculator.open, formulario: formulario.open }, () => store.get().prefs.mix, () => !!store.get().view?.kind.startsWith('exam'));
  // El editor de respuestas se descarga después de pintar el primer ejercicio: el callback de
  // requestAnimationFrame corre justo antes del pintado y el setTimeout, justo después.
  requestAnimationFrame(() => setTimeout(() => void loadEditor().then(ok => {
    document.documentElement.dataset.editor = ok ? 'ready' : 'failed';
    if (!ok) toast('No se pudo cargar el editor matemático. Puede responder escribiendo en texto.', { ms: 8000 });
    // Con el editor listo, los diálogos se preparan uno por tarea en los ratos libres.
    for (const d of [help, notation, progress]) whenIdle(d.ensure);
  }), 0));
}
