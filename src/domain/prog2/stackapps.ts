// Programación 2, Unidad 2: aplicaciones de pilas y colas (desde 0.61.0). Ejercicios sin programa: se sigue a mano
// el algoritmo con la pila o la cola, y la solución muestra su contenido en cada paso.
// - sa-balance: ¿están balanceados los paréntesis, corchetes y llaves? La pila guarda las aperturas; un cierre debe
//   corresponder con la apertura de la cima. Errores: un cierre con la pila vacía, un cierre que no corresponde, o
//   aperturas que quedan al final.
// - sa-postfix: evaluar una expresión en notación posfija (los operandos entran a la pila; cada operador saca dos)
//   y pasar de infija a posfija (la pila guarda los operadores, por precedencia y con paréntesis).
// - sa-queue: simular una fila: un cajero que atiende en orden de llegada y la planificación por turnos (round
//   robin) con un quantum, con la cola de espera en cada momento.
import type { ChoiceOption, Exercise, Generator } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { c, numberSpec, type Base } from '../programming/shared';

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const isOpen = (ch: string) => ch in CLOSE;
const isClose = (ch: string) => ch in PAIR;

// ── sa-balance ─────────────────────────────────────────────────────────────────────────────────────

type BalKind = 'ok' | 'extra' | 'mismatch' | 'open';
interface BalResult { kind: BalKind; pos: number; ch: string; top: string; left: string[]; rows: string[][] }

const stackTxt = (s: string[]) => (s.length ? s.join(' ') : '(vacía)');

/** Sigue el algoritmo: la pila de aperturas, fila por símbolo (posición desde 1), hasta el primer error. */
export function balance(s: string): BalResult {
  const st: string[] = [];
  const rows: string[][] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], pos = i + 1;
    if (isOpen(ch)) { st.push(ch); rows.push([`${pos}: ${c(ch)}`, 'entra', stackTxt(st)]); continue; }
    if (!isClose(ch)) continue;
    if (!st.length) { rows.push([`${pos}: ${c(ch)}`, 'pila vacía: error', '(vacía)']); return { kind: 'extra', pos, ch, top: '', left: [], rows }; }
    const top = st[st.length - 1];
    if (top !== PAIR[ch]) { rows.push([`${pos}: ${c(ch)}`, `no cierra ${c(top)}: error`, stackTxt(st)]); return { kind: 'mismatch', pos, ch, top, left: [], rows }; }
    st.pop();
    rows.push([`${pos}: ${c(ch)}`, `sale ${c(top)}`, stackTxt(st)]);
  }
  return { kind: st.length ? 'open' : 'ok', pos: 0, ch: '', top: '', left: st, rows };
}

/** Secuencia balanceada de `n` pares con los símbolos de `kinds`. */
function balanced(r: Rng, n: number, kinds: string): string {
  let out = '', opened = 0;
  const st: string[] = [];
  while (opened < n || st.length) {
    if (opened < n && (!st.length || r.int(0, 2) > 0)) { const o = r.pick([...kinds]); st.push(o); out += o; opened++; } else out += CLOSE[st.pop()!];
  }
  return out;
}

/** Expresión con letras y operadores cuyos símbolos de agrupación siguen `shape` (una secuencia balanceada). */
function withLetters(r: Rng, shape: string): string {
  let out = '', letter = 0;
  const L = 'abcdefghijkmnpqrstuvwxyz';
  const op = () => r.pick(['+', '-', '*', '/']);
  for (let i = 0; i < shape.length; i++) {
    const ch = shape[i], prev = out[out.length - 1];
    if (isOpen(ch)) { if (prev && (isClose(prev) || /[a-z]/.test(prev))) out += op(); out += ch; if (!isOpen(shape[i + 1] ?? '')) out += L[letter++ % L.length]; continue; }
    if (prev && isOpen(prev)) out += L[letter++ % L.length];
    if (prev && /[a-z]/.test(prev) && r.bool()) out += op() + L[letter++ % L.length];
    out += ch;
  }
  if (r.bool()) out += op() + L[letter % L.length];
  return out;
}

/** Mete un error: un cierre de más donde la pila está vacía, cambiar un cierre por otro, o quitar un cierre. */
function corrupt(r: Rng, s: string, kind: BalKind, kinds: string): string {
  const closes = [...s].map((ch, i) => (isClose(ch) ? i : -1)).filter(i => i >= 0);
  if (kind === 'extra') {
    // Posiciones donde la pila queda vacía (incluido el final, pero no el inicio, para que no sea obvio).
    const depth0: number[] = [];
    let d = 0;
    [...s].forEach((ch, i) => { if (isOpen(ch)) d++; if (isClose(ch)) d--; if (d === 0 && isClose(ch)) depth0.push(i + 1); });
    const at = r.pick(depth0);
    return s.slice(0, at) + CLOSE[r.pick([...kinds])] + s.slice(at);
  }
  if (kind === 'mismatch') {
    const i = r.pick(closes);
    const other = [...kinds].map(o => CLOSE[o]).filter(x => x !== s[i]);
    if (!other.length) return s;
    return s.slice(0, i) + r.pick(other) + s.slice(i + 1);
  }
  if (kind === 'open') {
    // Quitar el cierre de una apertura del nivel de afuera (la última que se cierra) deja esa apertura sin cerrar.
    const i = closes[closes.length - 1];
    return s.slice(0, i) + s.slice(i + 1);
  }
  return s;
}

const balLabel = (b: { kind: BalKind; pos: number; ch: string; top: string; left: string[] }): string => {
  switch (b.kind) {
    case 'ok': return 'Está balanceada';
    case 'extra': return `No: el ${c(b.ch)} de la posición ${b.pos} no tiene apertura (la pila está vacía)`;
    case 'mismatch': return `No: el ${c(b.ch)} de la posición ${b.pos} no corresponde con el ${c(b.top)} de la cima`;
    case 'open': return `No: al terminar quedan sin cerrar: ${b.left.map(x => c(x)).join(' ')}`;
  }
};

/** El texto con la posición de cada carácter debajo (en LaTeX). */
function rulerTex(s: string): string {
  const esc = (ch: string) => (ch === '{' ? '\\{' : ch === '}' ? '\\}' : ch);
  const cols = [...s].map(esc);
  return `\\begin{array}{${'c'.repeat(s.length)}}${cols.join(' & ')} \\\\ ${[...s].map((_, i) => String(i + 1)).join(' & ')}\\end{array}`;
}

function balanceEx(r: Rng, d: number, base: Base): Exercise | null {
  const kinds = d <= 1 ? (d === 0 ? '(' : '([') : '([{';
  const n = d === 0 ? r.int(3, 4) : d === 1 ? r.int(4, 5) : d === 2 ? r.int(4, 6) : r.int(3, 4);
  const want: BalKind = r.int(0, 4) === 0 ? 'ok' : r.pick((d === 0 ? ['extra', 'open'] : ['extra', 'mismatch', 'open']) as BalKind[]);
  let s = corrupt(r, balanced(r, n, kinds), want, kinds);
  if (d === 3) s = withLetters(r, s);
  // Hasta 14 caracteres: la tabla con las posiciones cabe en un teléfono.
  if (s.length > 14) return null;
  const res = balance(s);
  if (res.kind !== want) return null;
  // Opciones: la correcta, «está balanceada» (si no lo es) y errores verosímiles en otras posiciones.
  const closes = [...s].map((ch, i) => (isClose(ch) ? i + 1 : 0)).filter(Boolean);
  const cand: string[] = [];
  const add = (x: string) => { if (!cand.includes(x)) cand.push(x); };
  const right = balLabel(res);
  if (res.kind !== 'ok') add(balLabel({ kind: 'ok', pos: 0, ch: '', top: '', left: [] }));
  const fakes = r.shuffle(closes).slice(0, 4);
  for (const p of fakes) {
    const ch = s[p - 1];
    const opens = [...kinds].filter(o => o !== PAIR[ch]);
    if (res.kind !== 'mismatch' || p !== res.pos) add(balLabel({ kind: opens.length ? 'mismatch' : 'extra', pos: p, ch, top: opens.length ? r.pick(opens) : '', left: [] }));
    if (res.kind !== 'extra' || p !== res.pos) add(balLabel({ kind: 'extra', pos: p, ch, top: '', left: [] }));
  }
  const leftFake = res.kind === 'open' ? [...res.left, r.pick([...kinds])] : [r.pick([...kinds])];
  add(balLabel({ kind: 'open', pos: 0, ch: '', top: '', left: leftFake }));
  const wrong = r.shuffle(cand.filter(x => x !== right));
  // «Está balanceada» siempre entre las opciones cuando no lo es; el resto, al azar.
  const okLabel = balLabel({ kind: 'ok', pos: 0, ch: '', top: '', left: [] });
  const pick = res.kind === 'ok' ? wrong.slice(0, 3) : [okLabel, ...wrong.filter(x => x !== okLabel).slice(0, 2)];
  if (pick.length < 3) return null;
  const all = r.shuffle([right, ...pick]);
  const options: ChoiceOption[] = all.map((label, i) => ({ id: 'abcd'[i], label }));
  const verdict = res.kind === 'ok'
    ? 'Al terminar, la pila está vacía y ningún cierre falló: está balanceada.'
    : res.kind === 'open'
      ? `Al terminar quedan aperturas en la pila (${res.left.map(x => c(x)).join(' ')}): les falta su cierre.`
      : res.kind === 'extra'
        ? `En la posición ${res.pos} llega ${c(res.ch)} y la pila está vacía: no hay apertura que cerrar.`
        : `En la posición ${res.pos} llega ${c(res.ch)}, pero la cima es ${c(res.top)}: debía llegar ${c(CLOSE[res.top])}.`;
  return {
    ...base,
    prompt: `¿Están balanceados los símbolos de agrupación de esta ${d === 3 ? 'expresión' : 'secuencia'}? Las posiciones se cuentan desde 1${d === 3 ? ', con todos los caracteres' : ''}.`,
    display: rulerTex(s),
    answer: { kind: 'choice', options, correct: options[all.indexOf(right)].id },
    answerTex: `\\text{${res.kind === 'ok' ? 'Está balanceada' : res.kind === 'open' ? 'Quedan aperturas sin cerrar' : `Error en la posición ${res.pos}`}}`,
    hints: ['Recorre de izquierda a derecha: cada apertura entra a la pila; cada cierre debe corresponder con la cima, que sale.', 'Hay tres errores posibles: un cierre con la pila vacía, un cierre que no corresponde con la cima, o aperturas que quedan al final.'],
    steps: [
      { text: `Algoritmo con una pila: cada apertura (${[...kinds].map(x => c(x)).join(' ')}) entra a la pila; con cada cierre, la cima debe ser su apertura, y sale. ${d === 3 ? 'Las letras y los operadores no cuentan. ' : ''}Es la última apertura sin cerrar la que debe cerrarse primero (LIFO).` },
      { text: 'Símbolo por símbolo (la pila se escribe del fondo a la cima):', table: { head: ['Pos.', 'Qué pasa', 'Pila'], rows: res.rows } },
      { text: verdict },
    ],
  };
}

export const saBalance: Generator = {
  id: 'sa-balance',
  topic: 'stackapps',
  title: 'Símbolos balanceados',
  description: 'Decidir con una pila si los paréntesis, corchetes y llaves están balanceados o encontrar el primer error (un cierre con la pila vacía, un cierre que no corresponde con la cima o aperturas sin cerrar): solo paréntesis (básico), paréntesis y corchetes (normal), con llaves (intermedio) y en expresiones con letras y operadores (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = balanceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = balanceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── sa-postfix ─────────────────────────────────────────────────────────────────────────────────────

type Op = '+' | '-' | '*' | '/';
type Tree = { leaf: string } | { op: Op; a: Tree; b: Tree };
const PREC: Record<Op, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };

function randTree(r: Rng, ops: number, leaf: () => string, opPool: Op[]): Tree {
  if (ops === 0) return { leaf: leaf() };
  const left = r.int(0, ops - 1);
  return { op: r.pick(opPool), a: randTree(r, left, leaf, opPool), b: randTree(r, ops - 1 - left, leaf, opPool) };
}
const postfix = (t: Tree): string[] => ('leaf' in t ? [t.leaf] : [...postfix(t.a), ...postfix(t.b), t.op]);

/** Evalúa la posfija con la pila (con `swap`, cada operador usa los operandos al revés: la trampa). */
export function evalPostfix(tokens: string[], swap = false): { value: Q | null; rows: string[][] } {
  const st: Q[] = [];
  const rows: string[][] = [];
  const show = () => (st.length ? st.map(q => q.toString()).join(' ') : '(vacía)');
  for (const t of tokens) {
    if (/^\d+$/.test(t)) { st.push(Q.of(Number(t))); rows.push([c(t), 'entra', show()]); continue; }
    const b0 = st.pop()!, a0 = st.pop()!;
    const [a, b] = swap ? [b0, a0] : [a0, b0];
    let x: Q;
    if (t === '+') x = a.add(b); else if (t === '-') x = a.sub(b); else if (t === '*') x = a.mul(b);
    else { if (b.isZero() || b.eq(Q.of(1)) || !a.div(b).isInt()) return { value: null, rows }; x = a.div(b); }
    st.push(x);
    const par = (q: Q) => (q.cmp(Q.of(0)) < 0 ? `(${q})` : q.toString());
    rows.push([c(t), `saca ${b0} y ${a0}: ${par(a)} ${t === '*' ? '×' : t === '/' ? '÷' : t === '-' ? '−' : '+'} ${par(b)} = ${x}`, show()]);
  }
  return { value: st.length === 1 ? st[0] : null, rows };
}

/** Infija con los paréntesis necesarios (y con `extra`, a veces uno de más alrededor de un producto). */
function infix(t: Tree, parentPrec = 0, right = false): string {
  if ('leaf' in t) return t.leaf;
  const p = PREC[t.op];
  const s = `${infix(t.a, p, false)} ${t.op} ${infix(t.b, p, true)}`;
  const need = p < parentPrec || (right && p === parentPrec);
  return need ? `(${s})` : s;
}

/** Pasa de infija a posfija con la pila de operadores; filas: símbolo, salida, pila. */
export function toPostfix(expr: string, ignorePrec = false, ignoreParens = false): { out: string[]; rows: string[][] } {
  const toks = expr.replace(/\s+/g, '').split('');
  const out: string[] = [], st: string[] = [], rows: string[][] = [];
  const prec = (o: string) => (ignorePrec ? 1 : PREC[o as Op]);
  const show = () => (st.length ? st.join(' ') : '(vacía)');
  for (const t of toks) {
    if (/[a-z]/.test(t)) out.push(t);
    else if (t === '(') { if (!ignoreParens) st.push(t); }
    else if (t === ')') { if (!ignoreParens) { while (st.length && st[st.length - 1] !== '(') out.push(st.pop()!); st.pop(); } }
    else {
      while (st.length && st[st.length - 1] !== '(' && prec(st[st.length - 1]) >= prec(t)) out.push(st.pop()!);
      st.push(t);
    }
    rows.push([c(t), out.join(' ') || '—', show()]);
  }
  while (st.length) out.push(st.pop()!);
  rows.push(['fin', out.join(' '), '(vacía)']);
  return { out, rows };
}

const tt = (s: string) => `\\texttt{${s.replace(/ /g, '~')}}`;

function evalEx(r: Rng, d: number, base: Base): Exercise | null {
  const nOps = d === 0 ? 2 : r.int(3, 4);
  const pool: Op[] = d === 0 ? ['+', '-', '*'] : ['+', '-', '*', '/'];
  const t = randTree(r, nOps, () => String(r.int(2, 9)), pool);
  const toks = postfix(t);
  if (d >= 1 && !toks.includes('-') && !toks.includes('/')) return null;
  const ev = evalPostfix(toks);
  if (!ev.value || ev.value.abs().cmp(Q.of(200)) > 0) return null;
  const sw = evalPostfix(toks, true);
  const traps = sw.value && !sw.value.eq(ev.value) ? [{ value: sw.value, message: 'Ese sería el resultado con los operandos al revés. Al sacar dos números de la pila, el primero que sale es el operando derecho: en «a b −» se calcula a − b.' }] : [];
  const txt = toks.join(' ');
  return {
    ...base,
    prompt: '¿Cuánto vale esta expresión en notación posfija?',
    display: tt(txt),
    answer: numberSpec(ev.value, 'Valor', traps),
    answerTex: ev.value.toString(),
    hints: ['Los números entran a la pila; cada operador saca dos, opera y mete el resultado.', 'El primero que sale es el operando derecho.'],
    steps: [
      { text: 'En notación posfija el operador va después de sus dos operandos. Se evalúa con una pila: cada número entra; cada operador saca los dos de arriba (primero el derecho, después el izquierdo), opera y mete el resultado. Al final queda un solo número.' },
      { text: 'Símbolo por símbolo (la pila se escribe del fondo a la cima):', table: { head: ['Símbolo', 'Qué pasa', 'Pila'], rows: ev.rows } },
      { text: `En la notación usual: ${c(infix(t))} = ${ev.value}.` },
    ],
  };
}

function convertEx(r: Rng, d: number, base: Base): Exercise | null {
  const letters = 'abcdef';
  let li = 0;
  const t = randTree(r, d === 2 ? r.int(3, 4) : r.int(4, 5), () => letters[li++], ['+', '-', '*', '/']);
  const expr = infix(t);
  const hasParens = expr.includes('(');
  if (d === 2 && hasParens) return null;
  if (d === 3 && !hasParens) return null;
  const right = toPostfix(expr);
  const rs = right.out.join(' ');
  const cands: { s: string; why: string }[] = [
    { s: toPostfix(expr, true).out.join(' '), why: 'de izquierda a derecha, sin precedencia' },
    { s: [...right.out.filter(x => /[a-z]/.test(x)), ...expr.replace(/[^+\-*/]/g, '').split('')].join(' '), why: 'los operadores al final, en el orden en que aparecen' },
    { s: [...right.out.filter(x => /[a-z]/.test(x)), ...expr.replace(/[^+\-*/]/g, '').split('').reverse()].join(' '), why: 'los operadores al final, al revés' },
  ];
  if (hasParens) cands.unshift({ s: toPostfix(expr, false, true).out.join(' '), why: 'sin tomar en cuenta los paréntesis' });
  const seen = new Set([rs]);
  const wrong = cands.filter(x => { if (seen.has(x.s)) return false; seen.add(x.s); return true; }).slice(0, 3);
  if (wrong.length < 3) return null;
  const all = r.shuffle([rs, ...wrong.map(w => w.s)]);
  const options: ChoiceOption[] = all.map((s, i) => ({ id: 'abcd'[i], label: c(s) }));
  return {
    ...base,
    prompt: '¿Cuál es esta expresión en notación posfija?',
    display: tt(expr),
    answer: { kind: 'choice', options, correct: options[all.indexOf(rs)].id },
    answerTex: tt(rs),
    hints: ['Las letras pasan directo a la salida; los operadores esperan en una pila.', `Antes de meter un operador, saca de la pila los que tienen precedencia mayor o igual (${c('*')} y ${c('/')} antes que ${c('+')} y ${c('-')}).${hasParens ? ' Un paréntesis que cierra saca todo hasta el que abre.' : ''}`],
    steps: [
      { text: `Algoritmo con una pila de operadores: cada letra va directo a la salida. Antes de meter un operador, salen a la salida los de la pila con precedencia mayor o igual (${c('*')} y ${c('/')} tienen más que ${c('+')} y ${c('-')}; entre iguales, el de la izquierda primero).${hasParens ? ` Un ${c('(')} entra a la pila y un ${c(')')} saca todo hasta su ${c('(')}.` : ''} Al final se vacía la pila.` },
      { text: 'Símbolo por símbolo:', table: { head: ['Símbolo', 'Salida', 'Pila de operadores'], rows: right.rows } },
      { text: `Las otras opciones salen de errores típicos: ${wrong.map(w => `${c(w.s)}, ${w.why}`).join('; ')}.` },
    ],
  };
}

export const saPostfix: Generator = {
  id: 'sa-postfix',
  topic: 'stackapps',
  title: 'Notación posfija',
  description: 'Evaluar con una pila una expresión en notación posfija con dos operadores (básico) o con más operadores, restas y divisiones (normal), y pasar de notación infija a posfija con la pila de operadores, sin paréntesis (intermedio) y con paréntesis (difícil). Trampas: los operandos al revés, sin precedencia o sin los paréntesis.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = d === 1 ? evalEx(r, 1, base) : convertEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = evalEx(r, 0, base); if (ex) return ex; }
  },
};

// ── sa-queue: simulación de una fila ────────────────────────────────────────────────────────────────

interface Cust { name: string; arrive: number; need: number }

/** Un cajero que atiende en orden de llegada: cuándo empieza y termina cada cliente. */
export function fcfs(cs: Cust[]): { start: number; end: number }[] {
  let t = 0;
  return cs.map(x => { const start = Math.max(t, x.arrive); t = start + x.need; return { start, end: t }; });
}

/**
 * Planificación por turnos (round robin): cada proceso corre a lo más `q` minutos y vuelve al final de la cola. Los
 * que llegan durante un turno (o justo al terminar) entran antes que el que vuelve (`arrivalsFirst`). Regresa el
 * minuto en que termina cada proceso y los turnos (inicio, proceso, minutos, le falta, cola después).
 */
export function roundRobin(cs: Cust[], q: number, arrivalsFirst = true): { end: number[]; turns: { t: number; i: number; ran: number; left: number; queue: number[] }[] } {
  const left = cs.map(x => x.need), end = cs.map(() => -1);
  const order = cs.map((_, i) => i).sort((a, b) => cs[a].arrive - cs[b].arrive || a - b);
  const queue: number[] = [];
  let t = 0, next = 0;
  const admit = (upTo: number) => { while (next < order.length && cs[order[next]].arrive <= upTo) queue.push(order[next++]); };
  const turns: { t: number; i: number; ran: number; left: number; queue: number[] }[] = [];
  admit(0);
  while (end.some(e => e < 0)) {
    if (!queue.length) { t = Math.max(t, cs[order[next]].arrive); admit(t); continue; }
    const i = queue.shift()!;
    const ran = Math.min(q, left[i]);
    const t0 = t;
    t += ran; left[i] -= ran;
    if (left[i] === 0) { end[i] = t; admit(t); } else if (arrivalsFirst) { admit(t); queue.push(i); } else { queue.push(i); admit(t); }
    turns.push({ t: t0, i, ran, left: left[i], queue: [...queue] });
  }
  return { end, turns };
}

const NAMES = 'ABCDE';

function queueEx(r: Rng, d: number, base: Base): Exercise | null {
  const n = d <= 1 ? 4 : r.int(3, 4);
  const need = () => r.int(2, d >= 2 ? 7 : 6);
  let cs: Cust[];
  if (d === 0 || d === 2) cs = Array.from({ length: n }, (_, i) => ({ name: NAMES[i], arrive: 0, need: need() }));
  else {
    let a = 0;
    cs = Array.from({ length: n }, (_, i) => { if (i) a += r.int(1, d === 1 ? 6 : 4); return { name: NAMES[i], arrive: a, need: need() }; });
    // Con llegadas (normal): al menos una vez el cajero se queda sin clientes y espera al siguiente.
    if (d === 1) { const f = fcfs(cs); if (!cs.some((x, i) => i > 0 && x.arrive > f[i - 1].end)) return null; }
  }
  const target = r.int(d === 0 ? 2 : 1, n - 1);
  const X = cs[target].name;
  const given = [`${d >= 2 ? 'Procesos' : 'Clientes'}: ${cs.map(x => `${x.name} (${d === 0 || d === 2 ? '' : `llega en el minuto ${x.arrive}, `}${d >= 2 ? 'necesita' : 'tarda'} ${x.need} min)`).join(', ')}.`];
  if (d <= 1) {
    const f = fcfs(cs);
    const asks = d === 1 && r.bool() ? 'wait' : 'end';
    const value = asks === 'end' ? f[target].end : f[target].start - cs[target].arrive;
    const traps: { value: Q; message: string }[] = [];
    if (asks === 'end') traps.push({ value: Q.of(f[target].start), message: `Ese es el minuto en que ${X} empieza a ser atendido; termina ${cs[target].need} minutos después.` });
    const noIdle = cs.slice(0, target).reduce((s, x) => s + x.need, 0);
    if (d === 1) traps.push({ value: Q.of(asks === 'end' ? noIdle + cs[target].need : noIdle - cs[target].arrive), message: 'Ese sería el resultado si el cajero nunca se quedara sin clientes. Cuando la fila se vacía, espera al siguiente: empieza a atenderlo en cuanto llega.' });
    const rows = cs.map((x, i) => [x.name, `${x.arrive} → ${f[i].start} → ${f[i].end}`, String(f[i].start - x.arrive)]);
    return {
      ...base,
      prompt: d === 0
        ? `Cuatro clientes hacen fila en una caja desde el minuto 0, en el orden A, B, C, D. El cajero atiende a uno a la vez, en orden de llegada. ¿En qué minuto termina de atenderse ${X}?`
        : `Un cajero atiende a los clientes de uno en uno, en orden de llegada (una cola). ¿${asks === 'end' ? `En qué minuto termina de atenderse ${X}` : `Cuántos minutos espera ${X} en la fila antes de que lo empiecen a atender`}?`,
      given,
      answer: numberSpec(Q.of(value), asks === 'end' ? 'Minuto' : 'Minutos de espera', traps),
      answerTex: String(value),
      hints: ['El primero en llegar es el primero en ser atendido.', d === 1 ? 'Cada cliente empieza cuando el cajero se desocupa o cuando llega, lo que pase después.' : 'Suma los tiempos de los que van antes.'],
      steps: [
        { text: `La fila es una cola: sale (pasa a la caja) el que llegó primero. Cada cliente empieza cuando el cajero se desocupa${d === 1 ? ' o cuando llega, lo que pase después' : ''} y termina después de su tiempo de atención.` },
        { text: 'Cliente por cliente:', table: { head: ['Cliente', 'Llega → empieza → termina', 'Espera'], rows } },
        { text: asks === 'end' ? `${X} termina en el minuto ${value}.` : `${X} llega en el minuto ${cs[target].arrive} y empieza en el ${f[target].start}: espera ${value} minutos.` },
      ],
    };
  }
  const q = r.int(2, 3);
  const rr = roundRobin(cs, q);
  const value = rr.end[target];
  if (rr.turns.length < n + 2) return null;
  const traps: { value: Q; message: string }[] = [];
  const f = fcfs(cs);
  traps.push({ value: Q.of(f[target].end), message: 'Ese sería el minuto si cada proceso corriera completo, en orden de llegada. Por turnos, cada uno corre a lo más el quantum y, si le falta, vuelve al final de la cola.' });
  if (d === 3) {
    const alt = roundRobin(cs, q, false).end[target];
    traps.push({ value: Q.of(alt), message: 'Ese sería el minuto si el proceso que vuelve se formara antes que los que acaban de llegar. Los que llegan durante el turno (o justo al terminar) ya están en la cola.' });
  }
  const rows = rr.turns.map(x => [`${x.t}–${x.t + x.ran}`, `${cs[x.i].name} corre ${x.ran}${x.left ? `, le faltan ${x.left}` : ', termina'}`, x.queue.length ? x.queue.map(i => cs[i].name).join(' ') : '(vacía)']);
  return {
    ...base,
    prompt: `Un procesador atiende los procesos por turnos (round robin) con un quantum de ${q} minutos: el del frente de la cola corre a lo más ${q} minutos y, si le falta, vuelve al final de la cola. ${d === 2 ? 'Todos están en la cola desde el minuto 0, en orden alfabético.' : 'Los que llegan durante un turno, o justo al terminar, entran a la cola antes que el que vuelve.'} ¿En qué minuto termina ${X}?`,
    given,
    answer: numberSpec(Q.of(value), 'Minuto', traps),
    answerTex: String(value),
    hints: [`Cada turno dura ${q} minutos o lo que le falte al proceso, si es menos.`, 'Lleva la cola después de cada turno.'],
    steps: [
      { text: `La cola de procesos es FIFO: corre el del frente durante ${q} minutos (o menos, si le falta menos) y, si no ha terminado, vuelve al final.${d === 3 ? ' Si la cola se vacía, el procesador espera al siguiente que llegue.' : ''}` },
      { text: 'Turno por turno:', table: { head: ['Minutos', 'Qué pasa', 'Cola después'], rows } },
      { text: `${X} termina en el minuto ${value}.` },
    ],
  };
}

export const saQueue: Generator = {
  id: 'sa-queue',
  topic: 'stackapps',
  title: 'Simulación de una fila',
  description: 'Simular una cola: un cajero que atiende en orden de llegada, con todos formados desde el inicio (básico) o llegando en minutos distintos, con esperas y tiempos libres (normal); planificación por turnos (round robin) con un quantum, todos desde el minuto 0 (intermedio) y con llegadas durante la simulación (difícil). Trampas: el minuto en que empieza, olvidar los tiempos libres y atender sin turnos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = queueEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = queueEx(r, 0, base); if (ex) return ex; }
  },
};

export const stackappsGenerators: readonly Generator[] = [saBalance, saPostfix, saQueue];
