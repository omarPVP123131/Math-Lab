// Estructuras de repetición (Introducción a la programación, Unidad 4, desde 0.58.0).
//  · ir-count: cuántas vueltas da un ciclo. Básico: Para de a en 1 o Mientras con < o <=. Normal: con paso
//    (Con Paso k, hacia arriba o hacia abajo, o Mientras que suma k). Intermedio: el contador se multiplica o
//    se divide, Repetir (que da al menos una vuelta) y dos variables que se acercan. Difícil: ciclos anidados
//    (rectángulo y triángulos de asteriscos). La solución rastrea el ciclo en una tabla.
//  · ir-trace: qué escribe un algoritmo con un ciclo (prueba de escritorio) con los datos dados: cuenta
//    regresiva, tablas, centinela con Repetir, paso, dígitos, Fibonacci, Euclides, Collatz, triángulo de números.
//    La solución es la tabla de rastreo con lo que escribe cada vuelta.
//  · ir-acc: completar un contador o un acumulador: la actualización (suma <- suma + x), el valor inicial
//    (0 para sumar, 1 para multiplicar, el primer dato para el mayor), la condición del ciclo o su límite.
//    Cada opción equivocada se refuta ejecutándola con datos de prueba.
import type { Exercise, Generator, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, not, print, read, run, set, v, type Expr, type Stmt } from '../programming/lang';
import { pseudoTexts } from '../programming/pseudo';
import { execStep } from '../programming/shared';
import { Q } from '../../core/numbers/rational';
import { blankChoice, c, followExercise, introListing, loopTable, typed, type Base } from './shared';
import { si } from './programs';

type Lvl = 1 | 2 | 3 | 4;
const lvlOf = (d: number) => (d + 1) as Lvl;

// ── Constructores ──────────────────────────────────────────────────────────────
const lt = (a: Expr, b: Expr) => bin('<', a, b), le = (a: Expr, b: Expr) => bin('<=', a, b);
const gt = (a: Expr, b: Expr) => bin('>', a, b), ge = (a: Expr, b: Expr) => bin('>=', a, b);
const eq = (a: Expr, b: Expr) => bin('==', a, b), ne = (a: Expr, b: Expr) => bin('!=', a, b);
const add = (a: Expr, b: Expr) => bin('+', a, b), sub = (a: Expr, b: Expr) => bin('-', a, b), mul = (a: Expr, b: Expr) => bin('*', a, b);
const md = (a: Expr, b: Expr) => bin('%', a, b), dv = (a: Expr, b: Expr) => bin('/', a, b);
const n_ = int;
const T = (vars: string[]) => ({ id: 't', vars });
/** Mientras (while) con rastreo. */
const W = (cnd: Expr, body: Stmt[], vars?: string[]): Stmt => ({ k: 'while', c: cnd, body, ...(vars ? { trace: T(vars) } : {}) });
/** Repetir … Hasta Que: `cont` es la condición para seguir (el pseudocódigo escribe su negación). */
const R = (body: Stmt[], cont: Expr, vars?: string[]): Stmt => ({ k: 'do', body, c: cont, ...(vars ? { trace: T(vars) } : {}) });
/** Para name <- from Hasta to [Con Paso step]: for con la condición <= (>= si el paso es negativo). */
const P = (name: string, from: Expr, to: Expr, body: Stmt[], step = 1, vars?: string[]): Stmt => ({
  k: 'for', init: set(name, from), c: bin(step > 0 ? '<=' : '>=', v(name), to),
  upd: step === 1 ? { k: 'step', name, op: '++' } : step === -1 ? { k: 'step', name, op: '--' } : set(name, n_(Math.abs(step)), step > 0 ? '+=' : '-='),
  body, ...(vars ? { trace: T(vars) } : {}),
});
const D = (...names: string[]): Stmt => decl('int', ...names.map(x => [x] as [string]));
const W1 = (s: string): Stmt => print(true, s);
const star: Stmt = print(false, '*');

/** Negación de una condición, escrita como la escribe el pseudocódigo en Hasta Que. */
function negate(e: Expr): Expr {
  if (e.k !== 'bin') return not(e);
  const flip: Partial<Record<string, '<' | '<=' | '>' | '>=' | '==' | '!='>> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };
  const f = flip[e.op];
  if (f) return { ...e, op: f };
  if (e.op === '&&') return bin('||', negate(e.a), negate(e.b));
  if (e.op === '||') return bin('&&', negate(e.a), negate(e.b));
  return not(e);
}

/** Copia del cuerpo con una instrucción (buscada en cualquier nivel) cambiada por otra. */
function swapStmt(body: Stmt[], target: Stmt, repl: Stmt): Stmt[] {
  return body.map(s => {
    if (s === target) return repl;
    if (s.k === 'if') return { ...s, then: swapStmt(s.then, target, repl), ...(s.els ? { els: swapStmt(s.els, target, repl) } : {}) };
    if (s.k === 'while' || s.k === 'do' || s.k === 'for') return { ...s, body: swapStmt(s.body, target, repl) };
    return s;
  });
}
/** El primer ciclo con rastreo (en cualquier nivel). */
function tracedLoop(body: Stmt[]): Extract<Stmt, { k: 'while' | 'do' | 'for' }> | null {
  for (const s of body) {
    if ((s.k === 'while' || s.k === 'do' || s.k === 'for') && s.trace) return s;
    const inner = s.k === 'if' ? tracedLoop([...s.then, ...(s.els ?? [])]) : s.k === 'while' || s.k === 'do' || s.k === 'for' ? tracedLoop(s.body) : null;
    if (inner) return inner;
  }
  return null;
}
/** Texto de la condición que se revisa (en Repetir, la de salida). */
function condText(body: Stmt[], loop: Extract<Stmt, { k: 'while' | 'do' | 'for' }>): string {
  const tx = pseudoTexts(body);
  return tx.expr(loop.k === 'do' ? negate(loop.c) : loop.c);
}
const FORM_TEXT = {
  for: `${c('Para i <- a Hasta b')} le da a ${c('i')} los valores ${c('a')}, ${c('a + 1')}, …, ${c('b')} (con ${c('Con Paso k')} avanza de k en k): antes de cada vuelta revisa si ${c('i')} todavía no pasa del límite.`,
  while: `${c('Mientras')} revisa la condición **antes** de cada vuelta: si es verdadera, ejecuta el cuerpo y vuelve a revisar; en cuanto es falsa, sigue después de ${c('FinMientras')}.`,
  do: `${c('Repetir')} ejecuta el cuerpo y **después** revisa la condición de ${c('Hasta Que')}: termina cuando es verdadera. Por eso siempre da al menos una vuelta.`,
};

// ── ir-count ───────────────────────────────────────────────────────────────────

interface CountItem { name: string; body: Stmt[]; traps: Trap<Q>[]; note: string; hint: string; nested?: boolean; ask?: string }

function countItems(r: Rng, lvl: Lvl): CountItem[] {
  const out: CountItem[] = [];
  if (lvl === 1) {
    const a = r.int(0, 4), b = a + r.int(3, 8);
    const msg = r.pick(['Hola', 'Hi', 'Listo']);
    out.push({
      name: 'Saludos', body: [D('i'), P('i', n_(a), n_(b), [W1(msg)], 1, ['i'])],
      traps: [{ value: Q.of(b - a), message: `${c(`Para i <- ${a} Hasta ${b}`)} incluye los dos extremos: ${c('i')} vale ${a} en la primera vuelta y ${b} en la última.` }, { value: Q.of(b), message: `${c('i')} no empieza en 1 sino en ${a}.` }],
      note: `Se cuentan los valores de ${a} a ${b}, los dos incluidos: ${b} − ${a} + 1 = ${b - a + 1}.`,
      hint: `Cuenta los valores que toma ${c('i')} desde ${a} hasta ${b}, incluidos los dos.`,
    });
    const strict = r.bool();
    out.push({
      name: 'Contador', body: [D('i'), set('i', n_(a)), W((strict ? lt : le)(v('i'), n_(b)), [print(true, v('i')), set('i', add(v('i'), n_(1)))], ['i'])],
      traps: [{ value: Q.of(strict ? b - a + 1 : b - a), message: strict ? `Con ${c('<')} el ciclo se detiene cuando ${c('i')} llega a ${b}: con ${c(`i = ${b}`)} la condición ya es falsa.` : `Con ${c('<=')} todavía se da una vuelta con ${c(`i = ${b}`)}.` }],
      note: strict ? `${c('i')} toma los valores ${a}, …, ${b - 1}: son ${b} − ${a} = ${b - a}.` : `${c('i')} toma los valores ${a}, …, ${b}: son ${b} − ${a} + 1 = ${b - a + 1}.`,
      hint: `La condición se revisa antes de cada vuelta; cuando ${c('i')} vale ${b}, ¿es verdadera?`,
    });
    const hi = r.int(4, 9), lo = r.int(0, 2);
    out.push({
      name: 'Regresiva', body: [D('i'), set('i', n_(hi)), W(gt(v('i'), n_(lo)), [print(true, v('i')), set('i', sub(v('i'), n_(1)))], ['i'])],
      traps: [{ value: Q.of(hi - lo + 1), message: `Con ${c('>')} no se da la vuelta con ${c(`i = ${lo}`)}: ahí la condición ya es falsa.` }],
      note: `${c('i')} toma los valores ${hi}, ${hi - 1}, …, ${lo + 1}: son ${hi} − ${lo} = ${hi - lo}.`,
      hint: `${c('i')} baja de 1 en 1 desde ${hi}; ¿con qué valor se detiene?`,
    });
  } else if (lvl === 2) {
    const k = r.int(2, 4), a = r.int(1, 5), b = a + r.int(2 * k, 4 * k + 2);
    const n = Math.floor((b - a) / k) + 1;
    out.push({
      name: 'Paso', body: [D('i'), P('i', n_(a), n_(b), [print(true, v('i'))], k, ['i'])],
      traps: [{ value: Q.of(n - 1), message: `También se cuenta la primera vuelta, con ${c(`i = ${a}`)}.` }, { value: Q.of(b - a + 1), message: `${c(`Con Paso ${k}`)}: ${c('i')} avanza de ${k} en ${k}, no de 1 en 1.` }],
      note: `${c('i')} vale ${a}, ${a + k}, ${a + 2 * k}, … mientras no pase de ${b}; el último es ${a + (n - 1) * k}. Son trunc((${b} − ${a}) / ${k}) + 1 = ${n} vueltas.`,
      hint: `Escribe los valores de ${c('i')}: ${a}, ${a + k}, ${a + 2 * k}, … y detente antes de pasar de ${b}.`,
    });
    const hi = r.int(12, 20), lo = r.int(0, 3);
    const m = Math.floor((hi - lo) / k) + 1;
    out.push({
      name: 'Bajada', body: [D('i'), P('i', n_(hi), n_(lo), [print(true, v('i'))], -k, ['i'])],
      traps: [{ value: Q.of(m - 1), message: `También se cuenta la primera vuelta, con ${c(`i = ${hi}`)}.` }, { value: Q.of(hi - lo + 1), message: `${c(`Con Paso -${k}`)}: ${c('i')} baja de ${k} en ${k}.` }],
      note: `${c('i')} vale ${hi}, ${hi - k}, ${hi - 2 * k}, … mientras sea mayor o igual que ${lo}; el último es ${hi - (m - 1) * k}. Son ${m} vueltas.`,
      hint: `Con paso negativo el ciclo cuenta hacia abajo; escribe los valores de ${c('i')} hasta que sea menor que ${lo}.`,
    });
    const lim = a + r.int(2 * k + 1, 4 * k);
    const w = Math.ceil((lim - a) / k);
    out.push({
      name: 'Saltos', body: [D('x'), set('x', n_(a)), W(lt(v('x'), n_(lim)), [print(true, v('x')), set('x', add(v('x'), n_(k)))], ['x'])],
      traps: [{ value: Q.of(w + 1), message: `La última revisión (la que da falsa) no es una vuelta: ahí el ciclo ya no ejecuta el cuerpo.` }, { value: Q.of(lim - a), message: `${c('x')} avanza de ${k} en ${k}, no de 1 en 1.` }],
      note: `${c('x')} vale ${a}, ${a + k}, … y el ciclo se detiene en cuanto ${c('x')} llega a ${lim} o lo pasa. Son ${w} vueltas.`,
      hint: `Escribe los valores de ${c('x')}; cada vuelta le suma ${k}.`,
    });
  } else if (lvl === 3) {
    const f = r.pick([2, 3]), lim = r.int(20, 200);
    let x = 1, cnt = 0; while (x < lim) { x *= f; cnt++; }
    out.push({
      name: 'Doble', body: [D('x'), set('x', n_(1)), W(lt(v('x'), n_(lim)), [set('x', mul(v('x'), n_(f)))], ['x'])],
      traps: [{ value: Q.of(cnt + 1), message: 'La última revisión (la que da falsa) no es una vuelta.' }, { value: Q.of(lim - 1), message: `${c('x')} no aumenta de 1 en 1: se multiplica por ${f} en cada vuelta.` }],
      note: `${c('x')} vale 1, ${f}, ${f * f}, … (se multiplica por ${f}); se detiene al llegar a ${x}, que ya no es menor que ${lim}. Son ${cnt} vueltas.`,
      hint: `Multiplica por ${f} hasta pasar de ${lim} y cuenta cuántas veces lo hiciste.`,
    });
    const num = r.int(1000, 99999);
    const dg = String(num).length;
    out.push({
      name: 'Digitos', body: [D('n'), set('n', n_(num)), W(gt(v('n'), n_(0)), [set('n', dv(v('n'), n_(10)))], ['n'])],
      traps: [{ value: Q.of(dg + 1), message: 'Cuando n llega a 0 la condición es falsa y ya no se da otra vuelta.' }, { value: Q.of(dg - 1), message: `También cuenta la vuelta en la que ${c('n')} pasa de un dígito a 0.` }],
      note: `${c('trunc(n / 10)')} le quita el último dígito a ${c('n')}; el ciclo da una vuelta por cada dígito de ${num}: ${dg}.`,
      hint: `${c('trunc(n / 10)')} quita el último dígito: ${c(`trunc(${num} / 10)`)} = ${Math.trunc(num / 10)}.`,
    });
    const k = r.int(3, 6), lim2 = r.int(5, 15), start = lim2 + r.int(1, 10);
    out.push({
      name: 'AlMenosUna', body: [D('x'), set('x', n_(start)), R([print(true, v('x')), set('x', add(v('x'), n_(k)))], le(v('x'), n_(lim2)), ['x'])],
      traps: [{ value: Q.of(0), message: `${c('Repetir')} ejecuta el cuerpo antes de revisar la condición: aunque ${c('x')} ya pasa de ${lim2}, da una vuelta.` }],
      note: `La primera vuelta se da sin revisar nada; al final, ${c(`x = ${start + k}`)} ya es mayor que ${lim2}, así que termina. Da 1 vuelta.`,
      hint: `¿Cuándo revisa ${c('Repetir')} su condición: antes o después del cuerpo?`,
    });
    const a = r.int(0, 3), b = a + r.int(12, 30), p = r.int(1, 3), q = r.int(1, 3);
    let aa = a, bb = b, cc = 0; while (aa < bb) { aa += p; bb -= q; cc++; }
    out.push({
      name: 'Encuentro', body: [D('a', 'b'), set('a', n_(a)), set('b', n_(b)), W(lt(v('a'), v('b')), [set('a', add(v('a'), n_(p))), set('b', sub(v('b'), n_(q)))], ['a', 'b'])],
      traps: [{ value: Q.of(cc + 1), message: 'La última revisión (la que da falsa) no es una vuelta.' }, { value: Q.of(Math.ceil((b - a) / p)), message: `${c('b')} también cambia: baja ${q} en cada vuelta.` }],
      note: `En cada vuelta ${c('a')} sube ${p} y ${c('b')} baja ${q}: la distancia ${c('b - a')} se reduce ${p + q}. Empieza en ${b - a}, así que hacen falta ${cc} vueltas para que ${c('a')} alcance a ${c('b')}.`,
      hint: `La distancia entre ${c('a')} y ${c('b')} se reduce ${p + q} en cada vuelta.`,
    });
  } else {
    const n = r.int(3, 6), m = r.int(3, 7);
    out.push({
      name: 'Rectangulo', nested: true, ask: '¿Cuántos asteriscos escribe en total?',
      body: [D('i', 'j'), P('i', n_(1), n_(n), [P('j', n_(1), n_(m), [star]), W1('')], 1, ['i'])],
      traps: [{ value: Q.of(n + m), message: `El ciclo de ${c('j')} da sus ${m} vueltas **en cada** vuelta del ciclo de ${c('i')}: se multiplican.` }],
      note: `Por cada uno de los ${n} valores de ${c('i')}, el ciclo de ${c('j')} escribe ${m} asteriscos: ${n} × ${m} = ${n * m}.`,
      hint: 'El ciclo de adentro empieza de nuevo en cada vuelta del de afuera.',
    });
    const tri = r.pick(['1i', 'in', 'i1'] as const);
    const inner = tri === '1i' ? P('j', n_(1), v('i'), [star]) : tri === 'in' ? P('j', v('i'), n_(n), [star]) : P('j', n_(1), sub(v('i'), n_(1)), [star]);
    const total = tri === 'i1' ? (n * (n - 1)) / 2 : (n * (n + 1)) / 2;
    const rowsTxt = tri === '1i' ? `1, 2, …, ${n}` : tri === 'in' ? `${n}, ${n - 1}, …, 1` : `0, 1, …, ${n - 1}`;
    out.push({
      name: 'Triangulo', nested: true, ask: '¿Cuántos asteriscos escribe en total?',
      body: [D('i', 'j'), P('i', n_(1), n_(n), [inner, W1('')], 1, ['i'])],
      traps: [{ value: Q.of(n * n), message: `El límite del ciclo de ${c('j')} depende de ${c('i')}: no da ${n} vueltas cada vez.` }, ...(tri === 'i1' ? [{ value: Q.of((n * (n + 1)) / 2), message: `Con ${c('Hasta i - 1')} el renglón ${c('i = 1')} no escribe nada.` }] : [])],
      note: `En los renglones ${c('i = 1')}, …, ${c(`i = ${n}`)} se escriben ${rowsTxt} asteriscos: en total ${total}.`,
      hint: `Cuenta cuántas vueltas da el ciclo de ${c('j')} con ${c('i = 1')}, con ${c('i = 2')}, … y súmalas.`,
    });
  }
  return out;
}

function countEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(countItems(r, lvl));
  const res = run(it.body);
  const loop = tracedLoop(it.body)!;
  const rows = res.traces.t;
  const vueltas = loop.k === 'do' ? rows.length : rows.filter(x => x.cond).length;
  const answer = it.nested ? (res.out.match(/\*/g) ?? []).length : vueltas;
  const code = introListing(it.body, it.name);
  const steps: Step[] = [{ text: FORM_TEXT[loop.k] }];
  if (it.nested) {
    const per: string[][] = [];
    for (let k = 0; k + 1 < rows.length; k++) if (rows[k].cond) per.push([c(`i = ${k + 1}`), String((rows[k + 1].out.slice(rows[k].out.length).match(/\*/g) ?? []).length)]);
    steps.push({ text: `Asteriscos que escribe el ciclo de ${c('j')} en cada vuelta del ciclo de ${c('i')}:`, table: { head: ['Vuelta', 'Asteriscos'], rows: per } });
  } else {
    steps.push({ text: `Se rastrea el ciclo: cada renglón es una revisión de la condición${loop.k === 'do' ? ', al final de la vuelta' : ''}.`, table: loopTable(rows, loop.trace!.vars, { cond: condText(it.body, loop), until: loop.k === 'do' }) });
  }
  steps.push({ text: `${it.note} La respuesta es ${c(String(answer))}.` });
  return {
    ...base,
    prompt: it.ask ?? `¿Cuántas vueltas da el ciclo de este algoritmo (cuántas veces se ejecuta su cuerpo)?`,
    code,
    answer: { kind: 'number', value: Q.of(answer), label: it.nested ? 'Asteriscos' : 'Vueltas', ...(it.traps.filter(t => !t.value.eq(Q.of(answer))).length ? { traps: it.traps.filter((t, i, a) => !t.value.eq(Q.of(answer)) && a.findIndex(u => u.value.eq(t.value)) === i) } : {}) },
    answerTex: String(answer),
    hints: [it.hint, loop.k === 'do' ? 'Repetir revisa la condición al final: la cuenta empieza con una vuelta segura.' : 'La última revisión de la condición, la que da falsa, no es una vuelta.'],
    steps: [...steps, ...execStep(code)],
  };
}

export const irCount: Generator = {
  id: 'ir-count',
  topic: 'repetition',
  title: '¿Cuántas vueltas da?',
  description: 'Cuántas vueltas da un ciclo Para, Mientras o Repetir: límites incluidos o no, Con Paso hacia arriba y hacia abajo, contadores que se multiplican o se dividen, Repetir que da al menos una vuelta y ciclos anidados; la solución rastrea el ciclo en una tabla.',
  generate(r, d, seed) { return countEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return countEx(r, meta(this, seed, 1), 0); },
};

// ── ir-trace ───────────────────────────────────────────────────────────────────

interface TraceItem { name: string; story: string; body: Stmt[]; input: number[]; hint: string; alt?: { body: Stmt[]; message: string }[] }

function traceItems(r: Rng, lvl: Lvl): TraceItem[] {
  const out: TraceItem[] = [];
  if (lvl === 1) {
    out.push({
      name: 'Despegue', story: 'hace una cuenta regresiva', input: [r.int(3, 5)],
      body: [D('n'), read('n'), W(gt(v('n'), n_(0)), [print(true, v('n')), set('n', sub(v('n'), n_(1)))], ['n']), W1('Despegue')],
      hint: `El ciclo sigue mientras ${c('n > 0')}; cada vuelta escribe ${c('n')} y después le resta 1.`,
    });
    const k = r.int(3, 5);
    out.push({
      name: 'Tabla', story: 'escribe una parte de la tabla de multiplicar de un número', input: [r.int(2, 9)],
      body: [D('n', 'i'), read('n'), P('i', n_(1), n_(k), [print(true, v('n'), ' x ', v('i'), ' = ', mul(v('n'), v('i')))], 1, ['i'])],
      hint: `${c('i')} toma los valores 1, 2, …, ${k}; en cada vuelta se escribe un renglón.`,
    });
    out.push({
      name: 'Cuadrados', story: 'escribe los cuadrados de los primeros números', input: [r.int(3, 6)],
      body: [D('n', 'i'), read('n'), P('i', n_(1), v('n'), [print(true, mul(v('i'), v('i')))], 1, ['i'])],
      hint: `${c('i')} va de 1 hasta el número leído; cada vuelta escribe ${c('i * i')}.`,
    });
    out.push({
      name: 'SumaParcial', story: 'va sumando los números desde 1 y escribe cada suma parcial', input: [r.int(3, 5)],
      body: [D('n', 'i', 's'), read('n'), set('s', n_(0)), P('i', n_(1), v('n'), [set('s', add(v('s'), v('i'))), print(true, v('s'))], 1, ['i', 's'])],
      hint: `${c('s')} empieza en 0 y en cada vuelta se le suma ${c('i')} antes de escribirla.`,
    });
  } else if (lvl === 2) {
    const data = Array.from({ length: r.int(2, 4) }, () => r.int(1, 9));
    const body: Stmt[] = [D('x', 'suma', 'cont'), set('suma', n_(0)), set('cont', n_(0)),
      R([read('x'), set('suma', add(v('suma'), v('x'))), set('cont', add(v('cont'), n_(1)))], ne(v('x'), n_(0)), ['x', 'suma', 'cont']),
      print(true, 'Datos: ', v('cont')), print(true, 'Suma: ', v('suma'))];
    out.push({
      name: 'Centinela', story: 'lee números hasta que se escribe 0, los cuenta y los suma', input: [...data, 0], body,
      hint: `El ciclo termina cuando se lee el 0, pero esa vuelta ya sumó y contó.`,
      alt: [{ body: [...body.slice(0, -2), print(true, 'Datos: ', sub(v('cont'), n_(1))), print(true, 'Suma: ', v('suma'))], message: `La vuelta en la que se lee el 0 también ejecuta ${c('cont <- cont + 1')}: el 0 se cuenta.` }],
    });
    const k = r.pick([2, 3]), a = r.int(1, 5), b = a + r.int(3 * k, 4 * k + 1);
    out.push({
      name: 'Saltos', story: `escribe números de ${k} en ${k} entre dos datos`, input: [a, b],
      body: [D('a', 'b', 'i'), read('a'), read('b'), P('i', v('a'), v('b'), [print(true, v('i'))], k, ['i'])],
      hint: `${c('i')} empieza en ${c('a')} y aumenta ${k} en cada vuelta, sin pasar de ${c('b')}.`,
    });
    const a2 = r.int(0, 3), b2 = a2 + r.int(6, 11);
    out.push({
      name: 'Encuentro', story: 'acerca dos números hasta que se cruzan', input: [a2, b2],
      body: [D('a', 'b'), read('a'), read('b'), W(lt(v('a'), v('b')), [set('a', add(v('a'), n_(2))), set('b', sub(v('b'), n_(1))), print(true, v('a'), ' ', v('b'))], ['a', 'b'])],
      hint: `Antes de cada vuelta se revisa ${c('a < b')}; la vuelta cambia los dos y luego los escribe.`,
    });
    out.push({
      name: 'Potencias', story: 'escribe las potencias de 2 que no pasan de un número', input: [r.int(10, 70)],
      body: [D('n', 'p'), read('n'), set('p', n_(1)), W(le(v('p'), v('n')), [print(true, v('p')), set('p', mul(v('p'), n_(2)))], ['p'])],
      hint: `${c('p')} se duplica en cada vuelta; el ciclo sigue mientras ${c('p <= n')}.`,
    });
    out.push({
      name: 'Bajada', story: 'cuenta hacia abajo de 2 en 2', input: [r.int(3, 9)],
      body: [D('n'), read('n'), R([print(true, v('n')), set('n', sub(v('n'), n_(2)))], gt(v('n'), n_(0)), ['n'])],
      hint: `${c('Repetir')} escribe y resta 2; termina cuando ${c('n <= 0')}.`,
    });
  } else if (lvl === 3) {
    const k = r.int(2, 4);
    out.push({
      name: 'Multiplos', story: 'escribe los múltiplos de un número hasta otro', input: [r.int(8, 13), k],
      body: [D('n', 'k', 'i'), read('n'), read('k'), P('i', n_(1), v('n'), [si(eq(md(v('i'), v('k')), n_(0)), [print(true, v('i'))])], 1, ['i'])],
      hint: `${c('i MOD k = 0')} es verdadera cuando ${c('i')} es múltiplo de ${c('k')}.`,
    });
    const num = r.int(102, 9876);
    out.push({
      name: 'Reves', story: 'escribe las cifras de un número de la última a la primera', input: [num],
      body: [D('n'), read('n'), W(gt(v('n'), n_(0)), [print(true, md(v('n'), n_(10))), set('n', dv(v('n'), n_(10)))], ['n'])],
      hint: `${c('n MOD 10')} es la última cifra y ${c('trunc(n / 10)')} la quita.`,
    });
    const data = Array.from({ length: 4 }, () => r.int(1, 30));
    out.push({
      name: 'Pares', story: 'lee cuatro números y escribe cuántos son pares (y la cuenta en cada paso)', input: data,
      body: [D('i', 'x', 'cont'), set('cont', n_(0)), P('i', n_(1), n_(4), [read('x'), si(eq(md(v('x'), n_(2)), n_(0)), [set('cont', add(v('cont'), n_(1)))]), print(true, v('cont'))], 1, ['i', 'cont'])],
      hint: `${c('cont')} solo aumenta cuando el dato leído es par; se escribe en cada vuelta.`,
    });
    const md2 = Array.from({ length: 4 }, () => r.int(-9, 30));
    out.push({
      name: 'Mayor', story: 'lee cuatro números y va escribiendo el mayor hasta ese momento', input: md2,
      body: [D('i', 'x', 'mayor'), read('x'), set('mayor', v('x')), print(true, v('mayor')), P('i', n_(2), n_(4), [read('x'), si(gt(v('x'), v('mayor')), [set('mayor', v('x'))]), print(true, v('mayor'))], 1, ['i', 'mayor'])],
      hint: `${c('mayor')} solo cambia cuando llega un dato más grande que el que ya tiene.`,
    });
    out.push({
      name: 'SumaCifras', story: 'suma las cifras de un número', input: [r.int(100, 9999)],
      body: [D('n', 's'), read('n'), set('s', n_(0)), W(gt(v('n'), n_(0)), [set('s', add(v('s'), md(v('n'), n_(10)))), set('n', dv(v('n'), n_(10)))], ['n', 's']), print(true, 'Suma: ', v('s'))],
      hint: `Cada vuelta suma la última cifra (${c('n MOD 10')}) y la quita (${c('trunc(n / 10)')}).`,
    });
  } else {
    out.push({
      name: 'Fibonacci', story: 'escribe los primeros términos de la sucesión de Fibonacci', input: [r.int(5, 8)],
      body: [D('n', 'i', 'a', 'b', 't'), read('n'), set('a', n_(0)), set('b', n_(1)), P('i', n_(1), v('n'), [print(true, v('a')), set('t', add(v('a'), v('b'))), set('a', v('b')), set('b', v('t'))], 1, ['i', 'a', 'b'])],
      hint: `Cada vuelta escribe ${c('a')}; después ${c('a')} toma el valor de ${c('b')} y ${c('b')} el de la suma.`,
    });
    const pairs: [number, number][] = [[48, 18], [84, 36], [70, 25], [91, 35], [60, 22], [75, 45], [56, 21], [99, 42], [65, 39], [88, 30]];
    out.push({
      name: 'Euclides', story: 'calcula el máximo común divisor con el algoritmo de Euclides', input: r.pick(pairs),
      body: [D('a', 'b', 'r'), read('a'), read('b'), W(ne(v('b'), n_(0)), [print(true, v('a'), ' ', v('b')), set('r', md(v('a'), v('b'))), set('a', v('b')), set('b', v('r'))], ['a', 'b']), print(true, 'MCD: ', v('a'))],
      hint: `En cada vuelta ${c('r')} es el residuo de ${c('a')} entre ${c('b')}; luego ${c('a <- b')} y ${c('b <- r')}.`,
    });
    out.push({
      name: 'Collatz', story: 'aplica la regla de Collatz (mitad si es par, triple más uno si es impar) hasta llegar a 1', input: [r.pick([3, 5, 6, 10, 12, 20, 40])],
      body: [D('n', 'pasos'), read('n'), set('pasos', n_(0)), W(ne(v('n'), n_(1)), [si(eq(md(v('n'), n_(2)), n_(0)), [set('n', dv(v('n'), n_(2)))], [set('n', add(mul(n_(3), v('n')), n_(1)))]), set('pasos', add(v('pasos'), n_(1))), print(true, v('n'))], ['n', 'pasos']), print(true, 'Pasos: ', v('pasos'))],
      hint: `Si ${c('n')} es par se divide entre 2; si es impar, ${c('n <- 3 * n + 1')}. El ciclo termina al llegar a 1.`,
    });
    const nn = r.int(3, 4);
    out.push({
      name: 'Triangulo', story: 'escribe un triángulo de números', input: [nn],
      body: [D('n', 'i', 'j'), read('n'), P('i', n_(1), v('n'), [P('j', n_(1), v('i'), [print(false, v('j'))]), W1('')], 1, ['i'])],
      hint: `En cada renglón ${c('i')}, el ciclo de ${c('j')} escribe 1, 2, …, ${c('i')} sin cambiar de renglón; ${c('Escribir ""')} cambia de renglón.`,
    });
    out.push({
      name: 'Divisores', story: 'escribe los divisores de un número y cuántos son', input: [r.pick([6, 8, 10, 12, 15, 16, 18, 20, 21, 28])],
      body: [D('n', 'i', 'd'), read('n'), set('d', n_(0)), P('i', n_(1), v('n'), [si(eq(md(v('n'), v('i')), n_(0)), [print(true, v('i')), set('d', add(v('d'), n_(1)))])], 1, ['i', 'd']), print(true, 'Total: ', v('d'))],
      hint: `${c('n MOD i = 0')} es verdadera cuando ${c('i')} divide a ${c('n')}.`,
    });
  }
  return out;
}

function traceEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(traceItems(r, lvl));
  const loop = tracedLoop(it.body)!;
  const traps: { expected: string; message: string }[] = [];
  const cmp: Partial<Record<string, '<' | '<=' | '>' | '>='>> = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
  const other = loop.c.k === 'bin' ? cmp[loop.c.op] : undefined;
  const tryOut = (b: Stmt[]) => { try { return run(b, { input: it.input }).out.replace(/\n+$/, ''); } catch { return null; } };
  if (other && loop.c.k === 'bin') {
    const o = tryOut(swapStmt(it.body, loop, { ...loop, c: { ...loop.c, op: other } } as Stmt));
    if (o) traps.push({ expected: o, message: loop.k === 'for' ? `Revisa el límite: ${c('Para … Hasta')} incluye el valor final, y no se pasa de él.` : 'Revisa la última vuelta: el ciclo se detiene en cuanto la condición es falsa (fíjate si el límite se incluye o no).' });
  }
  if (loop.k === 'do') {
    const o = tryOut(swapStmt(it.body, loop, { k: 'while', c: loop.c, body: loop.body }));
    if (o) traps.push({ expected: o, message: `${c('Repetir')} ejecuta el cuerpo antes de revisar la condición.` });
  }
  for (const a of it.alt ?? []) { const o = tryOut(a.body); if (o) traps.push({ expected: o, message: a.message }); }
  const vars = loop.trace!.vars;
  return followExercise(base, {
    prompt: `El algoritmo ${it.story}. Si ${typed(it.input)}, ¿qué escribe en la pantalla?`,
    body: it.body, name: it.name, input: it.input, traps,
    hints: [it.hint, 'Haz una tabla con una columna por variable y un renglón por vuelta (prueba de escritorio).'],
    steps: res => {
      const rows = res.traces.t;
      const prints = rows.some((x, k) => (loop.k === 'do' ? x.out !== (k ? rows[k - 1].out : '') : rows[k + 1] && rows[k + 1].out !== x.out));
      const out = res.out.replace(/\n+$/, '');
      return [
        { text: FORM_TEXT[loop.k] },
        { text: `Prueba de escritorio del ciclo${prints ? ' (↵ es un cambio de renglón)' : ''}:`, table: loopTable(rows, vars, { cond: condText(it.body, loop), until: loop.k === 'do', out: prints && vars.length <= 2 }) },
        { text: `Así que en la pantalla queda ${c(out.replace(/\n/g, '↵'))}.` },
      ];
    },
  });
}

export const irTrace: Generator = {
  id: 'ir-trace',
  topic: 'repetition',
  title: 'Prueba de escritorio de un ciclo',
  description: 'Qué escribe un algoritmo con un ciclo con los datos dados: cuenta regresiva, tablas, centinela con Repetir, paso, cifras de un número, mayor, Fibonacci, Euclides, Collatz y ciclos anidados; la solución es la tabla de rastreo vuelta por vuelta.',
  generate(r, d, seed) { return traceEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return traceEx(r, meta(this, seed, 1), 0); },
};

// ── ir-acc ─────────────────────────────────────────────────────────────────────

interface AccItem {
  name: string; story: string;
  /** el algoritmo con la instrucción (o condición) `x` en el hueco */
  build: (x: Stmt | Expr) => Stmt[];
  correct: Stmt | Expr; wrongs: (Stmt | Expr | { x: Stmt | Expr; why: string })[];
  inputs: number[][]; note: string; hint: string;
}
const datos = (r: Rng, k: number, lo: number, hi: number) => Array.from({ length: k }, () => r.int(lo, hi));

function accItems(r: Rng, lvl: Lvl): AccItem[] {
  const out: AccItem[] = [];
  // Nombres y cantidades al azar: el mismo esquema se ve con otras variables.
  const A = r.pick(['suma', 'total']), X = r.pick(['x', 'dato', 'num']), C = r.pick(['cont', 'veces', 'cuantos']);
  const fixed = r.bool() ? r.int(3, 6) : 0;
  /** Cuántos datos: los da el usuario (Leer n) o son fijos. */
  const howMany = (body: (lim: Expr) => Stmt[], vars: string[]): Stmt[] => (fixed ? [D(...vars), ...body(n_(fixed))] : [D('n', ...vars), read('n'), ...body(v('n'))]);
  const sets = (lo: number, hi: number) => [0, 1, 2].map(k => { const m = fixed || [3, 4, 2][k]; return [...(fixed ? [] : [m]), ...datos(r, m, lo, hi)]; });
  const cuantos = fixed ? `${fixed} números` : 'cuántos datos hay, después los datos,';
  if (lvl === 1) {
    out.push({
      name: 'SumaDatos', story: `lee ${cuantos} y escribe su suma`,
      build: x => howMany(lim => [set(A, n_(0)), P('i', n_(1), lim, [read(X), x as Stmt]), print(true, 'Suma: ', v(A))], ['i', X, A]),
      correct: set(A, add(v(A), v(X))), wrongs: [set(A, v(X)), set(A, add(v(A), n_(1))), set(A, add(v(A), v('i'))), set(X, add(v(A), v(X)))],
      inputs: sets(4, 20),
      note: `${c(A)} es un **acumulador**: empieza en 0 y en cada vuelta se le agrega el dato que se acaba de leer.`,
      hint: 'Un acumulador se escribe a sí mismo más lo que se agrega: el valor nuevo depende del anterior.',
    });
    out.push({
      name: 'SumaHasta', story: 'suma los números enteros desde 1 hasta el dato',
      build: x => [D('n', 'i', A), read('n'), set(A, n_(0)), P('i', n_(1), v('n'), [x as Stmt]), print(true, v(A))],
      correct: set(A, add(v(A), v('i'))), wrongs: [set(A, add(v(A), n_(1))), set(A, v('i')), set(A, add(v(A), v('n'))), set(A, mul(v(A), v('i')))],
      inputs: [[r.int(4, 7)], [r.int(8, 10)], [3]],
      note: `En la vuelta ${c('i')} hay que agregar ${c('i')} a lo que ya lleva ${c(A)}: así termina con 1 + 2 + … + n.`,
      hint: `¿Qué número se agrega en cada vuelta? El que va cambiando es ${c('i')}.`,
    });
    const k = r.int(2, 5);
    out.push({
      name: 'Restas', story: `cuenta cuántas veces se le puede restar ${k} a un número antes de que llegue a 0 o menos`,
      build: x => [D('n', C), read('n'), set(C, n_(0)), W(gt(v('n'), n_(0)), [set('n', sub(v('n'), n_(k))), x as Stmt]), print(true, v(C))],
      correct: set(C, add(v(C), n_(1))), wrongs: [set(C, v('n')), set(C, add(v(C), n_(k))), set(C, add(v(C), v('n'))), set(C, n_(1))],
      inputs: [[r.int(7, 15)], [r.int(16, 25)], [k + 1]],
      note: `${c(C)} es un **contador**: aumenta exactamente 1 en cada vuelta.`,
      hint: 'Un contador aumenta siempre lo mismo (1) cada vez que pasa lo que se cuenta.',
    });
    out.push({
      name: 'Contar', story: `lee ${cuantos} y escribe cuántos se leyeron`,
      build: x => howMany(lim => [set(C, n_(0)), P('i', n_(1), lim, [read(X), x as Stmt]), print(true, v(C))], ['i', X, C]),
      correct: set(C, add(v(C), n_(1))), wrongs: [set(C, add(v(C), v(X))), set(C, v(X)), set(C, n_(1)), set(C, add(v(C), n_(2)))],
      inputs: sets(2, 9),
      note: `${c(C)} cuenta los datos: aumenta 1 por cada uno, sin importar cuánto vale.`,
      hint: 'Contar no es sumar: cada dato aumenta la cuenta en 1.',
    });
  } else if (lvl === 2) {
    const P_ = r.pick(['f', 'prod']);
    out.push({
      name: 'Factorial', story: 'calcula el factorial de un número (1 × 2 × … × n)',
      build: x => [D('n', 'i', P_), read('n'), x as Stmt, P('i', n_(1), v('n'), [set(P_, mul(v(P_), v('i')))]), print(true, v(P_))],
      correct: set(P_, n_(1)), wrongs: [set(P_, n_(0)), set(P_, v('n')), set(P_, sub(v('n'), n_(1))), { x: set(P_, mul(v(P_), n_(1))), why: `Antes del ciclo ${c(P_)} todavía no tiene valor: no se puede multiplicar.` }],
      inputs: [[r.int(3, 5)], [r.int(6, 7)], [3]],
      note: `Para multiplicar se empieza en ${c('1')}, que no cambia el producto (si empezara en 0, todo daría 0).`,
      hint: 'Un acumulador de sumas empieza en 0; ¿y uno de multiplicaciones?',
    });
    const par = r.bool();
    const m = fixed || 5;
    const pick2 = () => { const d = datos(r, m, 1, 40); const ok = (x: number) => (x % 2 === 0) === par; if (d.filter(ok).length < 2) { d[0] = 2 * r.int(1, 20) + (par ? 0 : 1); d[1] = 2 * r.int(1, 20) + (par ? 0 : 1); } if (d.every(ok)) d[2] = 2 * r.int(0, 19) + (par ? 1 : 0); return d; };
    out.push({
      name: par ? 'Pares' : 'Impares', story: `lee ${m} números y escribe cuántos son ${par ? 'pares' : 'impares'}`,
      build: x => [D('i', X, C), set(C, n_(0)), P('i', n_(1), n_(m), [read(X), si((par ? eq : ne)(md(v(X), n_(2)), n_(0)), [x as Stmt])]), print(true, v(C))],
      correct: set(C, add(v(C), n_(1))), wrongs: [set(C, add(v(C), v(X))), set(C, n_(1)), set(C, v(X)), set(C, add(v(C), v('i')))],
      inputs: [pick2(), pick2(), pick2()],
      note: `${c(C)} es un contador: dentro del ${c('Si')} aumenta 1 cada vez que el dato es ${par ? 'par' : 'impar'}.`,
      hint: 'Se cuentan, no se suman: ¿cuánto aumenta la cuenta cada vez?',
    });
    out.push({
      name: 'SumaInicio', story: `lee ${cuantos} y escribe su suma`,
      build: x => howMany(lim => [x as Stmt, P('i', n_(1), lim, [read(X), set(A, add(v(A), v(X)))]), print(true, 'Suma: ', v(A))], ['i', X, A]),
      correct: set(A, n_(0)), wrongs: [set(A, n_(1)), fixed ? set(A, n_(fixed)) : set(A, v('n')), set(A, n_(10)), { x: set(A, add(v(A), n_(1))), why: `Antes del ciclo ${c(A)} todavía no tiene valor: no se le puede sumar 1.` }],
      inputs: sets(1, 15),
      note: `Antes de acumular, ${c(A)} debe valer ${c('0')}: así, después de la primera vuelta, vale justo el primer dato.`,
      hint: '¿Cuánto llevas sumado antes de leer el primer dato?',
    });
    const cut = r.pick([6, 7, 8]);
    const pos = () => { const d = datos(r, 4, 0, 10); if (d.filter(x => x >= cut).length < 2) { d[0] = r.int(cut, 10); d[1] = r.int(cut, 10); } if (d.every(x => x >= cut)) d[3] = cut - r.int(1, 3); return d; };
    out.push({
      name: 'Aprobadas', story: `lee cuatro calificaciones y suma solo las aprobadas (${cut} o más)`,
      build: x => [D('i', 'cal', A), set(A, n_(0)), P('i', n_(1), n_(4), [read('cal'), si(ge(v('cal'), n_(cut)), [x as Stmt])]), print(true, v(A))],
      correct: set(A, add(v(A), v('cal'))), wrongs: [set(A, add(v(A), n_(1))), set(A, v('cal')), set(A, add(v(A), v('i'))), set(A, add(v(A), n_(cut)))],
      inputs: [pos(), pos(), pos()],
      note: `Dentro del ${c('Si')} se acumula la calificación aprobada: ${c(`${A} <- ${A} + cal`)}.`,
      hint: 'Se suman las calificaciones, no se cuentan.',
    });
  } else if (lvl === 3) {
    const sent = () => [...datos(r, r.int(2, 3), 1, 9), -r.int(1, 5), r.int(6, 9), 0];
    out.push({
      name: 'Centinela', story: 'suma los números que se leen hasta que llega un 0 (el 0 no es un dato, solo marca el final)',
      build: x => [D(X, A), set(A, n_(0)), read(X), W(x as Expr, [set(A, add(v(A), v(X))), read(X)]), print(true, v(A))],
      correct: ne(v(X), n_(0)), wrongs: [eq(v(X), n_(0)), gt(v(X), n_(0)), ne(v(A), n_(0)), lt(v(X), n_(0))],
      inputs: [sent(), sent(), [r.int(1, 9), 0]],
      note: `El ciclo debe seguir **mientras** el dato no sea el 0 que marca el final: ${c(`${X} <> 0`)}.`,
      hint: `${c('Mientras')} repite cuando la condición es verdadera: ¿cuándo hay que seguir leyendo?`,
    });
    out.push({
      name: 'Promedio', story: 'lee números hasta que llega un 0 y escribe la suma y cuántos fueron (sin contar el 0)',
      build: x => [D(X, A, C), set(A, n_(0)), set(C, n_(0)), R([read(X), si(ne(v(X), n_(0)), [set(A, add(v(A), v(X))), set(C, add(v(C), n_(1)))])], negate(x as Expr)), print(true, v(A), ' ', v(C))],
      correct: eq(v(X), n_(0)), wrongs: [ne(v(X), n_(0)), lt(v(X), n_(0)), eq(v(C), n_(3)), gt(v(X), n_(0))],
      inputs: [sent(), [...datos(r, 4, 1, 9), 0], [...datos(r, 2, 1, 9), 0]],
      note: `${c('Repetir')} termina cuando la condición de ${c('Hasta Que')} es verdadera: hay que parar cuando el dato es el 0, ${c(`${X} = 0`)}.`,
      hint: `${c('Hasta Que')} dice cuándo **terminar**, no cuándo seguir.`,
    });
    const from = r.pick([1, 1, 2]);
    out.push({
      name: 'SumaHasta', story: `suma los números enteros desde ${from} hasta el dato (incluido)`,
      build: x => [D('n', 'i', A), read('n'), set(A, n_(0)), P('i', n_(from), x as Expr, [set(A, add(v(A), v('i')))]), print(true, v(A))],
      correct: v('n'), wrongs: [sub(v('n'), n_(1)), add(v('n'), n_(1)), n_(10), mul(n_(2), v('n'))],
      inputs: [[r.int(4, 6)], [r.int(11, 14)], [3]],
      note: `${c(`Para i <- ${from} Hasta n`)} incluye a ${c('n')}: suma exactamente ${from} + ${from + 1} + … + n.`,
      hint: `El límite de ${c('Para')} se incluye. ¿Hasta qué número hay que llegar?`,
    });
    const last = r.pick([0, 1]);
    out.push({
      name: 'Regresiva', story: `escribe una cuenta regresiva desde el dato hasta ${last}`,
      build: x => [D('n'), read('n'), W(x as Expr, [print(true, v('n')), set('n', sub(v('n'), n_(1)))])],
      correct: last ? gt(v('n'), n_(0)) : ge(v('n'), n_(0)), wrongs: last ? [ge(v('n'), n_(0)), lt(v('n'), n_(0)), gt(v('n'), n_(1)), ne(v('n'), n_(1))] : [gt(v('n'), n_(0)), lt(v('n'), n_(0)), ge(v('n'), n_(1)), gt(v('n'), n_(-2))],
      inputs: [[r.int(3, 6)], [r.int(7, 9)], [2]],
      note: `Debe escribir hasta el ${last} y no el ${last - 1}: se sigue mientras ${c(last ? 'n > 0' : 'n >= 0')}.`,
      hint: `Prueba la condición con el último valor que sí debe escribirse (${last}) y con el primero que no (${last - 1}).`,
    });
  } else {
    const S_ = r.pick(['s', 'suma']);
    out.push({
      name: 'SumaCifras', story: 'suma las cifras de un número',
      build: x => [D('n', S_), read('n'), set(S_, n_(0)), W(gt(v('n'), n_(0)), [set(S_, add(v(S_), md(v('n'), n_(10)))), x as Stmt]), print(true, v(S_))],
      correct: set('n', dv(v('n'), n_(10))), wrongs: [set('n', md(v('n'), n_(10))), set('n', sub(v('n'), n_(10))), set('n', dv(v('n'), n_(2))), set('n', sub(v('n'), n_(1)))],
      inputs: [[r.int(1000, 9999)], [r.int(100, 999)], [r.int(10000, 99999)]],
      note: `Después de sumar la última cifra (${c('n MOD 10')}) hay que quitarla: ${c('n <- trunc(n / 10)')}.`,
      hint: `${c('MOD 10')} da la última cifra; ¿qué operación la quita?`,
    });
    const b0 = r.int(2, 5), e0 = r.int(3, 5);
    out.push({
      name: 'Potencia', story: 'calcula una potencia (la base multiplicada por sí misma tantas veces como dice el exponente)',
      build: x => [D('b', 'e', 'i', 'p'), read('b'), read('e'), set('p', n_(1)), P('i', n_(1), v('e'), [x as Stmt]), print(true, v('p'))],
      correct: set('p', mul(v('p'), v('b'))), wrongs: [set('p', mul(v('p'), v('i'))), set('p', mul(v('b'), v('e'))), set('p', add(v('p'), v('b'))), set('p', mul(v('p'), v('e')))],
      inputs: [[b0, e0], [3, 4], [2, 5]],
      note: `${c('p')} acumula productos: en cada una de las ${c('e')} vueltas se multiplica por la base, ${c('p <- p * b')}.`,
      hint: '¿Qué número se multiplica en cada vuelta? Siempre el mismo.',
    });
    const big = r.bool();
    const M = big ? 'mayor' : 'menor';
    const extreme = (sign: number) => [3, ...datos(r, 3, 1, 40).map(x => sign * x)];
    out.push({
      name: big ? 'Mayor' : 'Menor', story: `lee cuántos datos hay, después los datos, y escribe el ${M}`,
      build: x => [D('n', 'i', X, M), read('n'), read(X), x as Stmt, P('i', n_(2), v('n'), [read(X), si((big ? gt : lt)(v(X), v(M)), [set(M, v(X))])]), print(true, v(M))],
      correct: set(M, v(X)), wrongs: [set(M, n_(0)), set(M, v('n')), set(M, n_(1)), set(M, n_(100))],
      inputs: [extreme(big ? -1 : 1), [4, ...datos(r, 4, 1, 20)], extreme(big ? -1 : 1), big ? [3, 2, 1, 0] : [3, 200, 150, 120], [2, 50, 60]],
      note: `El ${M} empieza siendo el **primer dato**: con un número fijo fallaría si todos los datos son ${big ? 'menores' : 'mayores'} que él.`,
      hint: `¿Qué pasa si todos los datos son ${big ? 'negativos' : 'grandes'}?`,
    });
    const nd = r.pick([12, 18, 20, 28, 30]);
    out.push({
      name: 'Divisores', story: 'cuenta los divisores de un número',
      build: x => [D('n', 'i', C), read('n'), set(C, n_(0)), P('i', n_(1), v('n'), [si(x as Expr, [set(C, add(v(C), n_(1)))])]), print(true, v(C))],
      correct: eq(md(v('n'), v('i')), n_(0)), wrongs: [eq(md(v('i'), v('n')), n_(0)), eq(md(v('n'), n_(2)), n_(0)), eq(md(v('n'), v('i')), n_(1)), ne(md(v('n'), v('i')), n_(0))],
      inputs: [[nd], [r.pick([7, 9, 15, 16])], [r.pick([5, 11, 13])]],
      note: `${c('i')} divide a ${c('n')} cuando el residuo de ${c('n')} entre ${c('i')} es 0: ${c('n MOD i = 0')}.`,
      hint: `${c('a MOD b')} es el residuo de dividir a entre b.`,
    });
  }
  return out;
}

function accEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(accItems(r, lvl));
  const wr = r.shuffle(it.wrongs).slice(0, 3);
  return blankChoice(r, base, {
    variants: [{ p: it.build(it.correct) }, ...wr.map(w => ('why' in w && 'x' in w ? { p: it.build(w.x), why: w.why } : { p: it.build(w as Stmt | Expr) }))],
    name: it.name, inputs: it.inputs,
    prompt: `Este algoritmo ${it.story}. ¿Qué va en el hueco ${c('________')}?`,
    hints: [it.hint, 'Prueba cada opción con datos pequeños: haz la prueba de escritorio y compara con lo que debe escribir.'],
    note: it.note,
  });
}

export const irAcc: Generator = {
  id: 'ir-acc',
  topic: 'repetition',
  title: 'Contadores y acumuladores',
  description: 'Completar un ciclo: la actualización de un contador o un acumulador, su valor inicial (0 para sumar, 1 para multiplicar, el primer dato para el mayor), la condición de un Mientras o de un Hasta Que y el límite de un Para; cada opción equivocada se refuta ejecutándola con datos de prueba.',
  generate(r, d, seed) { return accEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return accEx(r, meta(this, seed, 1), 0); },
};
