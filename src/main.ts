import 'katex/dist/katex.min.css';
import './styles.css';
import { MathfieldElement } from 'mathlive';
import { GENERATORS, byId, makeExercise } from './gen/registry';
import { Difficulty, Exercise, AnswerSpec } from './gen/types';
import { check, CheckResult } from './check';
import { rich, tex } from './ui/render';

MathfieldElement.fontsDirectory = '/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

// ---------------- estado ----------------
interface Stats { attempted: number; solved: number; streak: number; best: number; perType: Record<string, { a: number; s: number }> }
const STATS_KEY = 'algebra-lab-stats-v1';
const stats: Stats = Object.assign({ attempted: 0, solved: 0, streak: 0, best: 0, perType: {} }, JSON.parse(localStorage.getItem(STATS_KEY) || '{}'));
const saveStats = () => localStorage.setItem(STATS_KEY, JSON.stringify(stats));

let current: Exercise;
let hintsShown = 0;
let counted = false;   // ya se contó el intento
let solvedThis = false;
let revealed = false;

const randSeed = () => Math.floor(Math.random() * 1e9);

// ---------------- layout ----------------
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<header class="top">
  <div class="brand"><span class="logo">${tex('i')}</span><div><h1>Álgebra Lab</h1><p>Álgebra superior · ejercicios infinitos con solución paso a paso</p></div></div>
  <div class="stats" id="stats"></div>
</header>
<div class="layout">
  <aside class="side">
    <div class="group"><h3>${tex('\\mathbb{C}')} Números complejos</h3><div id="list-complex"></div></div>
    <div class="group"><h3>${tex('\\cup')} Álgebra de conjuntos</h3><div id="list-sets"></div></div>
  </aside>
  <main class="main">
    <div class="toolbar">
      <div class="seg" id="diff">
        <button data-d="1">Básico</button><button data-d="2">Intermedio</button><button data-d="3">Avanzado</button>
      </div>
      <div class="seed"><span id="seedlbl"></span><button class="ghost" id="copy" title="Copiar enlace a este ejercicio">🔗 Compartir</button></div>
    </div>
    <section class="card" id="card">
      <div class="kicker" id="kicker"></div>
      <div class="prompt" id="prompt"></div>
      <div class="display" id="display"></div>
      <div class="answer" id="answer"></div>
      <div class="feedback" id="feedback" hidden></div>
      <div class="actions">
        <button class="primary" id="btn-check">Verificar</button>
        <button id="btn-hint">💡 Pista</button>
        <button id="btn-sol">Ver solución</button>
        <button class="next" id="btn-next">Nuevo ejercicio →</button>
      </div>
      <div class="hints" id="hints"></div>
    </section>
    <section class="card solution" id="solution" hidden></section>
    <footer class="foot">Generación y soluciones con aritmética exacta (racionales BigInt, radicales y ángulos notables). Todo corre en tu navegador: sin servidor.</footer>
  </main>
</div>`;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// lista de tipos
for (const topic of ['complex', 'sets'] as const) {
  const box = $(`list-${topic}`);
  for (const g of GENERATORS.filter(g => g.topic === topic)) {
    const b = document.createElement('button');
    b.className = 'type'; b.dataset.id = g.id;
    b.innerHTML = `<span class="t">${g.title}</span><span class="d">${g.description}</span><span class="badge" data-badge="${g.id}"></span>`;
    b.onclick = () => go(g.id, getDiff(), randSeed());
    box.appendChild(b);
  }
}
$('diff').querySelectorAll('button').forEach(b => (b.onclick = () => go(current.type, Number(b.dataset.d) as Difficulty, randSeed())));

function getDiff(): Difficulty { return (current?.difficulty ?? 1) as Difficulty; }

// ---------------- teclado de símbolos ----------------
const KEYS_COMPLEX: [string, string, string][] = [
  ['i', 'i', 'i'], ['\\frac{a}{b}', '\\frac{#@}{#?}', 'Fracción'], ['\\sqrt{x}', '\\sqrt{#0}', 'Raíz'], ['x^n', '#@^{#?}', 'Potencia'],
  ['\\pi', '\\pi', 'Pi'], ['\\pm', '\\pm', 'Más-menos'], ['\\cos', '\\cos\\left(#0\\right)', 'Coseno'], ['\\sin', '\\sin\\left(#0\\right)', 'Seno'],
  ['e^{x}', 'e^{#0}', 'Exponencial'], ['|z|', '\\left|#0\\right|', 'Módulo'], ['\\bar z', '\\overline{#0}', 'Conjugado'], [',', ',', 'Separar'],
];
const KEYS_SETS: [string, string, string][] = [
  ['\\cup', '\\cup', 'Unión'], ['\\cap', '\\cap', 'Intersección'], ['\\setminus', '\\setminus', 'Diferencia'], ['\\triangle', '\\triangle', 'Diferencia simétrica'],
  ['X^c', '#@^{c}', 'Complemento'], ['\\varnothing', '\\varnothing', 'Vacío'], ['\\{\\,\\}', '\\left\\lbrace #0\\right\\rbrace', 'Llaves'], ['(\\,)', '\\left(#0\\right)', 'Paréntesis'],
  ['A', 'A', 'A'], ['B', 'B', 'B'], ['C', 'C', 'C'], ['U', 'U', 'Universo'],
];

let activeField: MathfieldElement | null = null;

function makeField(id: string, label: string, placeholder: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  wrap.innerHTML = `<label>${rich(label)}</label>`;
  const mf = new MathfieldElement();
  mf.id = `mf-${id}`;
  mf.dataset.key = id;
  mf.setAttribute('placeholder', placeholder);
  mf.smartFence = true;
  mf.addEventListener('focus', () => (activeField = mf));
  mf.addEventListener('keydown', (ev: KeyboardEvent) => { if (ev.key === 'Enter') { ev.preventDefault(); doCheck(); } });
  mf.addEventListener('mount', () => {
    mf.inlineShortcuts = {
      ...mf.inlineShortcuts,
      cup: '\\cup', union: '\\cup', cap: '\\cap', inter: '\\cap', vacio: '\\varnothing', empty: '\\varnothing',
      menos: '\\setminus', setminus: '\\setminus', delta: '\\triangle', comp: '^{c}', cis: '\\operatorname{cis}', pm: '\\pm',
    };
    mf.menuItems = [];
  });
  wrap.appendChild(mf);
  if (!activeField) activeField = mf;
  return wrap;
}

function fieldsFor(a: AnswerSpec): HTMLElement {
  const box = document.createElement('div');
  box.className = 'fields';
  activeField = null;
  const add = (id: string, label: string, ph: string) => box.appendChild(makeField(id, label, ph));
  switch (a.kind) {
    case 'complex': add('main', 'Tu respuesta', 'a + bi'); break;
    case 'complexList': add('main', 'Soluciones (separadas por coma, o con $\\pm$)', 'z_1, z_2'); break;
    case 'polar': add('r', 'Módulo $r$', 'r'); add('t', 'Argumento $\\theta$ (radianes)', '\\theta'); break;
    case 'roots': add('r', 'Módulo común $r$', 'r'); add('t', 'Argumentos $\\theta_k$ separados por coma', '\\theta_0, \\theta_1'); break;
    case 'setLiteral': add('main', 'Conjunto (entre llaves)', '\\{\\,\\}'); break;
    case 'setExpr': add('main', 'Expresión simplificada', 'A \\cup B'); break;
    case 'integer': add('main', 'Número', 'n'); break;
    case 'choice': {
      const c = document.createElement('div'); c.className = 'choices';
      for (const o of a.options) {
        const b = document.createElement('button'); b.className = 'choice'; b.textContent = o.label; b.dataset.choice = o.id;
        b.onclick = () => { c.querySelectorAll('.choice').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); doCheck(); };
        c.appendChild(b);
      }
      box.appendChild(c);
      return box;
    }
  }
  const keys = (current.type.startsWith('s-') ? KEYS_SETS : KEYS_COMPLEX);
  if (a.kind !== 'integer') {
    const kb = document.createElement('div'); kb.className = 'keys';
    for (const [label, ins, title] of keys) {
      const b = document.createElement('button'); b.className = 'key'; b.title = title; b.innerHTML = tex(label);
      b.onmousedown = ev => ev.preventDefault();
      b.onclick = () => { const f = activeField ?? box.querySelector('math-field') as MathfieldElement; f.insert(ins, { focus: true, selectionMode: 'placeholder', format: 'latex' }); f.focus(); };
      kb.appendChild(b);
    }
    box.appendChild(kb);
  }
  return box;
}

function readInputs(): Record<string, string> {
  const out: Record<string, string> = {};
  $('answer').querySelectorAll('math-field').forEach(mf => { const m = mf as MathfieldElement; out[m.dataset.key!] = m.value; });
  const sel = $('answer').querySelector('.choice.sel') as HTMLElement | null;
  if (sel) out.choice = sel.dataset.choice!;
  return out;
}

// ---------------- render ----------------
function go(type: string, d: Difficulty, seed: number) {
  location.hash = `${type}/${d}/${seed}`;
}

function load(type: string, d: Difficulty, seed: number) {
  if (!byId(type)) type = GENERATORS[0].id;
  current = makeExercise(type, d, seed);
  hintsShown = 0; counted = false; solvedThis = false; revealed = false;
  const g = byId(type)!;
  document.querySelectorAll('.type').forEach(b => b.classList.toggle('active', (b as HTMLElement).dataset.id === type));
  $('diff').querySelectorAll('button').forEach(b => b.classList.toggle('active', Number(b.dataset.d) === d));
  $('kicker').innerHTML = `${g.topic === 'complex' ? 'Números complejos' : 'Álgebra de conjuntos'} · ${g.title}`;
  $('prompt').innerHTML = rich(current.prompt);
  $('display').innerHTML = current.display ? tex(current.display, true) : '';
  $('display').hidden = !current.display;
  const ans = $('answer'); ans.innerHTML = ''; ans.appendChild(fieldsFor(current.answer));
  $('feedback').hidden = true;
  $('hints').innerHTML = '';
  $('btn-hint').toggleAttribute('disabled', current.hints.length === 0);
  $('solution').hidden = true; $('solution').innerHTML = '';
  $('seedlbl').textContent = `Semilla ${seed}`;
  renderStats();
  setTimeout(() => (ans.querySelector('math-field') as MathfieldElement | null)?.focus(), 50);
}

function showFeedback(r: CheckResult) {
  const fb = $('feedback');
  fb.hidden = false;
  fb.className = `feedback ${r.status}`;
  const icon = { correct: '✓', partial: '◐', wrong: '✗', error: '!' }[r.status];
  const badge = r.exact === undefined ? '' : `<span class="exact" title="${r.exact ? 'Comparación simbólica exacta' : 'Comparación numérica con tolerancia 10⁻⁹'}">${r.exact ? 'verificación exacta' : 'verificación numérica'}</span>`;
  fb.innerHTML = `<span class="ic">${icon}</span><span>${rich(r.message)}</span>${badge}`;
}

function doCheck() {
  const inputs = readInputs();
  const empty = Object.values(inputs).every(v => !v.trim());
  if (empty) { showFeedback({ status: 'error', message: 'Escribe tu respuesta primero.' }); return; }
  const r = check(current.answer, inputs);
  showFeedback(r);
  if (r.status === 'error') return;
  const pt = (stats.perType[current.type] ??= { a: 0, s: 0 });
  if (!counted) { counted = true; stats.attempted++; pt.a++; }
  if (r.status === 'correct' && !solvedThis && !revealed) {
    solvedThis = true; stats.solved++; pt.s++; stats.streak++; stats.best = Math.max(stats.best, stats.streak);
    $('card').classList.add('pulse'); setTimeout(() => $('card').classList.remove('pulse'), 700);
  } else if (r.status === 'wrong') stats.streak = 0;
  saveStats(); renderStats();
}

function showHint() {
  if (hintsShown >= current.hints.length) return;
  const h = document.createElement('div'); h.className = 'hint';
  h.innerHTML = `<b>Pista ${hintsShown + 1}:</b> ${rich(current.hints[hintsShown])}`;
  $('hints').appendChild(h);
  hintsShown++;
  if (hintsShown >= current.hints.length) $('btn-hint').setAttribute('disabled', '');
}

function showSolution() {
  revealed = true;
  if (!solvedThis) { stats.streak = 0; if (!counted) { counted = true; stats.attempted++; (stats.perType[current.type] ??= { a: 0, s: 0 }).a++; } saveStats(); renderStats(); }
  const sol = $('solution');
  sol.hidden = false;
  sol.innerHTML = `<h2>Solución paso a paso</h2><ol class="steps">${current.steps.map(s => `
    <li><div class="st">${rich(s.text)}</div>${s.math ? `<div class="sm">${tex(s.math, true)}</div>` : ''}${s.html ? `<div class="sh">${s.html}</div>` : ''}</li>`).join('')}
  </ol><div class="final"><span>Respuesta</span>${tex(current.answerTex, true)}</div>`;
  sol.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderStats() {
  const pct = stats.attempted ? Math.round((100 * stats.solved) / stats.attempted) : 0;
  $('stats').innerHTML = `
    <div><b>${stats.solved}</b><span>resueltos</span></div>
    <div><b>${pct}%</b><span>precisión</span></div>
    <div><b>${stats.streak}</b><span>racha 🔥</span></div>
    <div><b>${stats.best}</b><span>mejor racha</span></div>`;
  document.querySelectorAll<HTMLElement>('[data-badge]').forEach(el => {
    const p = stats.perType[el.dataset.badge!];
    el.textContent = p && p.s ? `${p.s}` : '';
  });
}

$('btn-check').onclick = doCheck;
$('btn-hint').onclick = showHint;
$('btn-sol').onclick = showSolution;
$('btn-next').onclick = () => go(current.type, getDiff(), randSeed());
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(location.href); $('copy').textContent = '✓ Copiado'; }
  catch { $('copy').textContent = location.hash; }
  setTimeout(() => ($('copy').textContent = '🔗 Compartir'), 1500);
};

function fromHash() {
  const [t, d, s] = location.hash.replace(/^#/, '').split('/');
  const diff = [1, 2, 3].includes(Number(d)) ? (Number(d) as Difficulty) : 1;
  const seed = Number.isFinite(Number(s)) && s ? Number(s) : randSeed();
  if (!t || !byId(t) || !s) { go(byId(t) ? t : GENERATORS[0].id, diff, seed); return; }
  load(t, diff, seed);
}
window.addEventListener('hashchange', fromHash);
fromHash();
