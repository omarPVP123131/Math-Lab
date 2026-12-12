// Variables, asignación, entrada y salida (Introducción a la programación, Unidad 2, desde 0.56.0).
//  · iv-trace: el valor final de cada variable después de una secuencia de asignaciones. Básico: dos variables
//    y tres asignaciones. Normal: tres variables, x <- x + 1 y copias entre variables. Intermedio: intercambio
//    (con auxiliar, o el que falla sin ella), rotaciones, trunc y MOD. Difícil: con Leer (también dos veces en
//    la misma variable) y siete u ocho instrucciones.
//  · iv-io: qué escribe en pantalla un algoritmo que lee y escribe. Básico: texto entre comillas frente al valor
//    de una variable. Normal: valores separados por comas (pegados), Sin Saltar, el orden de los Leer.
//    Intermedio: Leer dos veces en la misma variable, asignaciones entre lecturas, expresiones dentro y fuera de
//    las comillas. Difícil: varias de estas trampas juntas (horas con trunc y MOD, cifras pegadas).
//  · iv-errors: errores con variables. Básico: nombres válidos. Normal: qué asignación no corresponde al tipo.
//    Intermedio: la línea con el error en un algoritmo corto. Difícil: el tipo con que hay que definir una
//    variable según cómo se calcula.
import type { Exercise, Generator, ProofPart, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { bin, decl, int, print, read, run, set, v, type BinOp, type Expr, type Stmt } from '../programming/lang';
import { choiceSpec, numberSpec } from '../programming/shared';
import { c, followExercise, introValues, numberedLines, outOf, psLine, typed, valueTable } from './shared';
import { texSafe } from './ipo';

type Base = ReturnType<typeof meta>;
const IDS = ['a', 'b', 'c', 'd'];
const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);

function choiceEx(r: Rng, base: Base, o: { prompt: string; given?: string[]; correct: string; wrongs: string[]; hints: string[]; steps: Step[]; keepOrder?: boolean }): Exercise {
  const labels = [o.correct, ...o.wrongs.filter((w, i) => w !== o.correct && o.wrongs.indexOf(w) === i)].slice(0, 4);
  if (labels.length < 3) throw new Error(`${base.type}: pocas opciones`);
  const sh = o.keepOrder ? labels.sort() : r.shuffle(labels);
  return {
    ...base, prompt: o.prompt, ...(o.given ? { given: o.given } : {}),
    answer: choiceSpec(sh.map((label, i) => ({ id: IDS[i], label })), IDS[sh.indexOf(o.correct)]),
    answerTex: `\\text{${texSafe(o.correct)}}`,
    hints: o.hints, steps: o.steps,
  };
}

// ── iv-trace: rastrear asignaciones ────────────────────────────────────────────────────────────────

const div = (a: Expr, b: Expr) => bin('/', a, b);
const mod = (a: Expr, b: Expr) => bin('%', a, b);
const K = (r: Rng, a: number, b: number) => int(r.int(a, b));

/** Expresión al azar con las variables que ya tienen valor. */
function rhs(r: Rng, have: string[], target: string, d: number): Expr {
  const u = r.pick(have), others = have.filter(x => x !== u), w = others.length ? r.pick(others) : u;
  const forms: (() => Expr)[] = [
    () => bin(r.pick(['+', '-'] as BinOp[]), v(u), K(r, 1, 9)),
    () => bin('*', v(u), K(r, 2, 4)),
    ...(w !== u ? [() => bin(r.pick(['+', '-'] as BinOp[]), v(u), v(w))] : []),
  ];
  if (have.includes(target)) forms.push(() => bin('+', v(target), K(r, 1, 5)), () => bin('+', v(target), v(r.pick(have))));
  if (d >= 2) forms.push(() => div(v(u), K(r, 2, 5)), () => mod(v(u), K(r, 2, 7)), () => bin('*', bin('+', v(u), v(w)), K(r, 2, 3)));
  if (d >= 3) forms.push(() => mod(v(u), int(10)), () => div(v(u), int(10)), () => bin('-', bin('*', v(u), K(r, 2, 3)), v(w)));
  return r.pick(forms)();
}

/** Divisiones y residuos de una expresión. */
function divMods(e: Expr): Expr[] {
  if (e.k !== 'bin') return [];
  return [...(e.op === '/' || e.op === '%' ? [e.a] : []), ...divMods(e.a), ...divMods(e.b)];
}
/** ¿Algún trunc o MOD opera con un número negativo, o algún valor se sale de ±999? */
function badValues(body: Stmt[], input: number[], allowNeg = true): boolean {
  try {
    const res = run(body, { input });
    for (const x of res.env.values()) if (x.t !== 'bool' && x.v.abs().sub(Q.of(999)).sign() > 0) return true;
    if (!allowNeg) for (let k = 1; k <= body.length; k++) for (const x of run(body.slice(0, k), { input }).env.values()) if (x.t !== 'bool' && x.v.sign() < 0) return true;
    for (let k = 0; k < body.length; k++) {
      const s = body[k];
      if (s.k !== 'set') continue;
      for (const a of divMods(s.e)) {
        const x = run([...body.slice(0, k), decl('int', ['zz__', a])], { input }).env.get('zz__');
        if (!x || x.t === 'bool' || x.v.sign() < 0) return true;
      }
    }
    return false;
  } catch { return true; }
}

interface TraceProg { vars: string[]; body: Stmt[]; input: number[]; notes: string[]; extraTraps: Map<string, Trap<Q>[]> }

function traceProg(r: Rng, d: number): TraceProg {
  for (let tries = 0; tries < 200; tries++) {
    const notes: string[] = [];
    const extra = new Map<string, Trap<Q>[]>();
    const pool = r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r'], ['m', 'n', 'k']]);
    const vars = d === 0 ? pool.slice(0, 2) : pool;
    const body: Stmt[] = [decl('int', ...vars.map(n => [n] as [string]))];
    const input: number[] = [];
    const have: string[] = [];
    // Valores iniciales: constantes (o Leer en Difícil).
    const first = d === 0 ? 1 : 2;
    for (const n of vars.slice(0, first)) {
      if (d === 3) { body.push(read(n)); input.push(r.int(2, 20)); } else body.push(set(n, K(r, 1, d === 0 ? 9 : 15)));
      have.push(n);
    }
    const len = [3, 5, 6, 7][d] - first;
    let swapAt = d === 2 ? r.int(0, len - 3) : -1;
    let reread = d === 3 ? r.int(1, len - 2) : -1;
    for (let i = 0; i < len; i++) {
      if (i === swapAt) {
        const [a, b] = r.shuffle(have.length >= 2 ? have : [...have, ...vars.filter(x => !have.includes(x))]).slice(0, 2);
        if (!have.includes(b)) { body.push(set(b, K(r, 1, 15))); have.push(b); }
        const good = r.bool(0.6);
        const t = vars.find(x => x !== a && x !== b)!;
        if (good) {
          body.push(set(t, v(a)), set(a, v(b)), set(b, v(t)));
          if (!have.includes(t)) have.push(t);
          notes.push(`${c(`${t} <- ${a}`)}, ${c(`${a} <- ${b}`)} y ${c(`${b} <- ${t}`)} intercambian ${c(a)} y ${c(b)}: ${c(t)} guarda el valor de ${c(a)} antes de que se pierda.`);
        } else {
          body.push(set(a, v(b)), set(b, v(a)));
          notes.push(`${c(`${a} <- ${b}`)} seguido de ${c(`${b} <- ${a}`)} **no** intercambia: después de la primera, el valor original de ${c(a)} ya se perdió, y la segunda copia en ${c(b)} el valor nuevo de ${c(a)} (que es el de ${c(b)}). Las dos variables quedan iguales.`);
          // Trampa: los valores intercambiados.
          const pre = run(body.slice(0, body.length - 2)).env;
          const va = pre.get(a)!, vb = pre.get(b)!;
          if (va.t !== 'bool' && vb.t !== 'bool' && !va.v.eq(vb.v)) {
            extra.set(b, [...(extra.get(b) ?? []), { value: va.v, message: `Sin variable auxiliar no hay intercambio: cuando se ejecuta ${b} <- ${a}, ${a} ya vale lo mismo que ${b}.` }]);
          }
        }
        i += good ? 2 : 1;
        swapAt = -1;
        continue;
      }
      if (i === reread && have.length) {
        const n = r.pick(have);
        body.push(read(n)); input.push(r.int(2, 20));
        notes.push(`El segundo ${c(`Leer ${n}`)} reemplaza el valor que tenía ${c(n)} por el nuevo dato: lo anterior se pierde.`);
        reread = -1;
        continue;
      }
      const missing = vars.filter(x => !have.includes(x));
      const target = missing.length && (r.bool(0.6) || i >= len - missing.length) ? missing[0] : r.pick(vars);
      body.push(set(target, rhs(r, have, target, d)));
      if (!have.includes(target)) have.push(target);
    }
    if (have.length < vars.length) continue;
    if (badValues(body, input, d >= 2)) continue;
    // Todas las variables cambian al menos una vez después de recibir su primer valor, salvo en Básico.
    const res = run(body, { input });
    const finals = vars.map(n => res.env.get(n)!);
    if (finals.some(x => x.t === 'bool')) continue;
    if (d >= 1 && new Set(finals.map(x => x.t !== 'bool' && x.v.toString())).size < 2) continue;
    return { vars, body, input, notes, extraTraps: extra };
  }
  throw new Error('iv-trace: sin programa');
}

/** Para cada variable, el valor que tenía antes de su última asignación (trampa: no actualizar). */
function staleTraps(p: TraceProg): Map<string, Trap<Q>[]> {
  const out = new Map<string, Trap<Q>[]>();
  for (const n of p.vars) {
    const k = p.body.map((s, i) => ((s.k === 'set' || s.k === 'read') && s.name === n ? i : -1)).filter(i => i >= 0).pop();
    if (k === undefined) continue;
    const before = run(p.body.slice(0, k), { input: p.input }).env.get(n);
    if (!before || before.t === 'bool') continue;
    out.set(n, [{ value: before.v, message: `Ese es el valor que tenía ${n} antes de la línea ${psLine(p.body[k])}, que lo reemplaza: una variable guarda solo su último valor.` }]);
  }
  return out;
}

function ivTraceEx(r: Rng, base: Base, d: number): Exercise {
  const p = traceProg(r, d);
  const res = run(p.body, { input: p.input });
  const stale = staleTraps(p);
  const parts: ProofPart[] = p.vars.map(n => {
    const val = res.env.get(n)!;
    const q = val.t === 'bool' ? Q.of(0) : val.v;
    return { key: n, title: `Valor de ${n}`, prompt: `El valor final de ${c(n)}.`, spec: numberSpec(q, c(n), [...(p.extraTraps.get(n) ?? []), ...(stale.get(n) ?? [])]), answerTex: q.toString() };
  });
  const steps: Step[] = [
    { text: `Una asignación ${c('x <- expresión')} primero calcula la expresión con los valores que tienen las variables **en ese momento** y después guarda el resultado en ${c('x')}; el valor anterior de ${c('x')} se pierde.${p.input.length ? ` Los datos se toman en orden: ${p.input.map((x, i) => `el ${i + 1}.º ${c('Leer')} recibe ${c(String(x))}`).join(', ')}.` : ''}` },
    { text: 'Valor de cada variable después de cada instrucción (— significa que todavía no tiene valor):', table: valueTable(p.body, p.input, p.vars, false) },
    ...(p.notes.length ? [{ text: p.notes.join(' ') }] : []),
    { text: `Valores finales: ${p.vars.map(n => c(`${n} = ${parts.find(x => x.key === n)!.answerTex}`)).join(', ')}.` },
  ];
  return introValues(base, {
    prompt: `${p.input.length ? `Si ${typed(p.input)}, ¿qué` : '¿Qué'} valor tiene cada variable al terminar el algoritmo?`,
    body: p.body, name: 'Asignaciones', input: p.input.length ? p.input : undefined, parts,
    hints: [
      'Haz una tabla con una columna por variable y avanza línea por línea, anotando el valor nuevo de la variable que cambia.',
      `En ${c('x <- x + 1')} se usa el valor actual de ${c('x')} para calcular el nuevo. ${d >= 2 ? `${c('trunc(a / b)')} es la división sin decimales y ${c('a MOD b')} el residuo.` : 'Una variable que no aparece a la izquierda de una flecha no cambia.'}`,
    ],
    steps,
  });
}

export const ivTrace: Generator = {
  id: 'iv-trace',
  topic: 'variables',
  title: 'Rastrear asignaciones',
  description: 'El valor final de cada variable después de una secuencia de asignaciones en pseudocódigo: copias entre variables, x <- x + 1, el intercambio con variable auxiliar (y el que falla sin ella), trunc y MOD, y Leer.',
  generate(r, d, seed) { return ivTraceEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return ivTraceEx(r, meta(this, seed, 1), 0); },
};

// ── iv-io: Leer y Escribir ─────────────────────────────────────────────────────────────────────────

interface Io { name: string; story: string; body: Stmt[]; input: number[]; key: string; traps?: { expected: string; message: string }[] }

/** Salida del mismo algoritmo con un espacio entre los valores que Escribir separa con comas. */
function spaced(body: Stmt[]): Stmt[] {
  return body.map(s => {
    if (s.k !== 'print') return s;
    const parts: (string | Expr)[] = [];
    s.parts.forEach((p, i) => { if (i > 0 && typeof p !== 'string' && typeof s.parts[i - 1] !== 'string') parts.push(' '); parts.push(p); });
    return { ...s, parts };
  });
}
/** El mismo algoritmo sin «Sin Saltar» (cada Escribir en su renglón). */
const allLines = (body: Stmt[]): Stmt[] => body.map(s => (s.k === 'print' ? { ...s, nl: true } : s));
const P = print;

function ioPick(r: Rng, d: number): Io {
  const a = r.int(2, 9), b = (a + r.int(1, 7)) % 8 + 2, n = r.int(3, 40);
  const B0: (() => Io)[] = [
    () => ({
      name: 'Eco', story: 'lee un número y lo escribe', body: [decl('int', ['n']), read('n'), P(true, 'n'), P(true, v('n'))], input: [n],
      key: `Lo que está entre comillas se escribe tal cual (${c('"n"')} escribe la letra n); sin comillas, ${c('n')} es la variable y se escribe su valor.`,
      traps: [{ expected: `${n}\n${n}`, message: 'La primera línea escribe "n" entre comillas: el texto n, no el valor de la variable.' }, { expected: 'n\nn', message: 'Sin comillas, Escribir n escribe el valor de la variable n.' }],
    }),
    () => ({
      name: 'Doble', story: 'lee un número y escribe su doble', body: [decl('int', ['n']), read('n'), P(true, 'El doble de ', v('n'), ' es ', bin('*', v('n'), int(2)))], input: [n],
      key: `Escribir junta, en orden, los textos entre comillas y los valores separados por comas; ${c('n * 2')} sin comillas se calcula.`,
      traps: [{ expected: 'El doble de n es n * 2', message: 'n y n * 2 están fuera de las comillas: se escriben sus valores, no las letras.' }],
    }),
    () => ({
      name: 'Edad', story: 'lee la edad de una persona', body: [decl('int', ['edad']), read('edad'), P(true, 'Edad: ', v('edad')), P(true, 'Edad + 5: ', bin('+', v('edad'), int(5)))], input: [n],
      key: `${c('"Edad + 5: "')} está entre comillas y se escribe tal cual; ${c('edad + 5')} sin comillas se calcula, pero ${c('edad')} no cambia: no hay ninguna asignación.`,
    }),
    () => ({
      name: 'Suma', story: 'lee dos números y escribe su suma', body: [decl('int', ['a'], ['b']), read('a'), read('b'), P(true, 'a + b'), P(true, bin('+', v('a'), v('b')))], input: [a, b],
      key: `${c('"a + b"')} entre comillas es un texto y se escribe tal cual; ${c('a + b')} sin comillas es una suma.`,
      traps: [{ expected: `${a + b}\n${a + b}`, message: 'La primera línea tiene comillas: escribe el texto a + b, sin calcular.' }],
    }),
  ];
  const B1: (() => Io)[] = [
    () => ({
      name: 'Pegados', story: 'lee dos números y los escribe de varias formas', body: [decl('int', ['a'], ['b']), read('a'), read('b'), P(true, v('a'), v('b')), P(true, v('a'), ' ', v('b')), P(true, v('a'), '+', v('b'), '=', bin('+', v('a'), v('b')))], input: [a, b],
      key: `Escribir pone los valores uno pegado al otro: un espacio solo aparece si está dentro de unas comillas (${c('" "')}).`,
    }),
    () => ({
      name: 'SinSaltar', story: 'escribe un número y su triple', body: [decl('int', ['n']), read('n'), P(false, 'n = '), P(true, v('n')), P(false, 'triple = '), P(false, bin('*', v('n'), int(3))), P(true, '.'), P(true, 'Fin')], input: [n],
      key: `Con ${c('Sin Saltar')} el siguiente ${c('Escribir')} continúa en el mismo renglón; sin él, se pasa al renglón siguiente.`,
    }),
    () => ({
      name: 'Orden', story: 'lee dos números', body: [decl('int', ['a'], ['b']), read('b'), read('a'), P(true, 'a = ', v('a')), P(true, 'a - b = ', bin('-', v('a'), v('b')))], input: [a + 5, b],
      key: `El primer dato que escribe el usuario lo recibe el primer ${c('Leer')}, que aquí es ${c('Leer b')}: el nombre de la variable no importa, importa el orden.`,
      traps: [{ expected: `a = ${a + 5}\na - b = ${a + 5 - b}`, message: 'El primer Leer es Leer b: el primer dato se guarda en b, no en a.' }],
    }),
    () => ({
      name: 'Precio', story: 'lee el precio de un producto y cuántas piezas se compran', body: [decl('int', ['p'], ['k']), read('p'), read('k'), P(false, v('k'), ' piezas: '), P(true, bin('*', v('p'), v('k')))], input: [r.int(10, 60), r.int(2, 6)],
      key: `Lo de las comillas se escribe igual, letra por letra y con sus espacios; ${c('Sin Saltar')} deja el siguiente valor en el mismo renglón.`,
    }),
  ];
  const B2: (() => Io)[] = [
    () => ({
      name: 'DosVeces', story: 'lee datos en la misma variable', body: [decl('int', ['x'], ['s', int(0)]), read('x'), set('s', bin('+', v('s'), v('x'))), P(true, 'x = ', v('x')), read('x'), set('s', bin('+', v('s'), v('x'))), P(true, 'x = ', v('x')), P(true, 's = ', v('s'))], input: [a + 3, b],
      key: `El segundo ${c('Leer x')} reemplaza el valor de ${c('x')}: el primer dato se pierde (salvo lo que ya se sumó en ${c('s')}).`,
      traps: [{ expected: `x = ${a + 3}\nx = ${a + 3}\ns = ${a + 3 + b}`, message: 'El segundo Leer x guarda el segundo dato en x, en lugar del primero.' }],
    }),
    () => ({
      name: 'Copia', story: 'lee un número y hace una copia', body: [decl('int', ['n'], ['m']), read('n'), set('m', v('n')), set('n', bin('+', v('n'), int(a))), P(true, v('m'), ' ', v('n')), set('m', bin('*', v('m'), int(2))), P(true, v('m'), ' ', v('n'))], input: [n],
      key: `${c('m <- n')} copia el valor que tiene ${c('n')} en ese momento; si después ${c('n')} cambia, ${c('m')} no cambia.`,
      traps: [{ expected: `${n + a} ${n + a}\n${2 * (n + a)} ${n + a}`, message: 'm <- n copia el valor de n en ese momento; cuando n cambia después, m conserva el valor que copió.' }],
    }),
    () => ({
      name: 'Formula', story: 'lee dos números y escribe una cuenta', body: [decl('int', ['a'], ['b']), read('a'), read('b'), P(true, 'a * b = ', bin('*', v('a'), v('b'))), P(true, 'a', ' * ', 'b', ' = ', 'a * b'), P(false, v('a'), ' * ', v('b')), P(true, ' = ', bin('*', v('a'), v('b')))], input: [a, b],
      key: `Lo que está entre comillas nunca se calcula, aunque parezca una cuenta: ${c('"a * b"')} escribe a * b. Solo lo que está fuera de las comillas se reemplaza por su valor.`,
    }),
    () => ({
      name: 'Cambio', story: 'calcula el cambio de una compra', body: [decl('int', ['precio'], ['pago'], ['cambio']), read('precio'), read('pago'), set('cambio', bin('-', v('pago'), v('precio'))), P(false, 'Pagas ', v('pago')), P(true, ' por ', v('precio')), P(true, 'Cambio: ', v('cambio'))], input: [r.int(12, 89), r.pick([100, 200])],
      key: `El primer dato va al primer ${c('Leer')} (${c('precio')}) y el segundo a ${c('pago')}; ${c('Sin Saltar')} junta los dos primeros ${c('Escribir')} en un renglón.`,
    }),
  ];
  const B3: (() => Io)[] = [
    () => {
      const s = r.int(3700, 9999);
      return {
        name: 'Horas', story: 'convierte segundos a horas, minutos y segundos', body: [decl('int', ['s'], ['h'], ['m']), read('s'), set('h', div(v('s'), int(3600))), set('m', div(mod(v('s'), int(3600)), int(60))), set('s', mod(v('s'), int(60))), P(true, v('h'), ':', v('m'), ':', v('s'))], input: [s],
        key: `${c('trunc(s / 3600)')} son las horas completas; ${c('s MOD 3600')} los segundos que sobran, y de ellos ${c('trunc(… / 60)')} son los minutos. Los números se escriben sin ceros a la izquierda.`,
        traps: [{ expected: `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, message: 'Escribir no agrega ceros a la izquierda: un 5 se escribe 5, no 05.' }],
      };
    },
    () => ({
      name: 'Cifras', story: 'junta y suma dos números', body: [decl('int', ['a'], ['b'], ['c']), read('a'), read('b'), set('c', bin('+', bin('*', v('a'), int(10)), v('b'))), P(true, v('a'), v('b')), P(true, bin('+', v('a'), v('b'))), P(true, bin('+', v('c'), int(1)))], input: [a, b],
      key: `${c('Escribir a, b')} escribe los dos valores pegados (parece un número de dos cifras), pero ${c('a + b')} es una suma; ${c('a * 10 + b')} sí forma el número de dos cifras.`,
      traps: [{ expected: `${a + b}\n${a + b}\n${a * 10 + b + 1}`, message: 'Escribir a, b no suma: escribe un valor y luego el otro, pegados.' }],
    }),
    () => ({
      name: 'Turnos', story: 'lee tres datos en dos variables', body: [decl('int', ['x'], ['y']), read('x'), read('y'), P(false, v('x'), '-', v('y'), ' '), read('x'), P(false, v('x'), '-', v('y'), ' '), set('y', bin('+', v('x'), v('y'))), P(true, v('y')), P(true, 'x', v('x'))], input: [a, b, r.int(10, 20)],
      key: `El tercer dato lo recibe el tercer ${c('Leer')}, que vuelve a ser ${c('x')}; ${c('y')} conserva el segundo dato hasta que se le asigna ${c('x + y')}.`,
    }),
    () => {
      const t = r.int(101, 999);
      return {
        name: 'Digitos', story: 'separa las cifras de un número de tres cifras', body: [decl('int', ['n'], ['u'], ['d']), read('n'), set('u', mod(v('n'), int(10))), set('n', div(v('n'), int(10))), set('d', mod(v('n'), int(10))), set('n', div(v('n'), int(10))), P(true, v('u'), v('d'), v('n')), P(true, v('n'), '+', v('d'), '+', v('u'), '=', bin('+', bin('+', v('n'), v('d')), v('u')))], input: [t],
        key: `${c('n MOD 10')} es la última cifra y ${c('trunc(n / 10)')} la quita; como ${c('n')} cambia, al final solo le queda la primera cifra. ${c('Escribir u, d, n')} escribe las cifras pegadas: el número al revés.`,
        traps: [{ expected: `${t % 10}${Math.floor(t / 10) % 10}${t}\n${t}+${Math.floor(t / 10) % 10}+${t % 10}=${t + Math.floor(t / 10) % 10 + t % 10}`, message: 'n cambia en n <- trunc(n / 10): al final solo le queda la primera cifra.' }],
      };
    },
  ];
  return r.pick([B0, B1, B2, B3][d])();
}

function ivIoEx(r: Rng, base: Base, d: number): Exercise {
  const f = ioPick(r, d);
  const traps = [...(f.traps ?? [])];
  const sp = outOf(spaced(f.body), f.input);
  if (sp) traps.push({ expected: sp, message: 'Escribir no pone espacios entre los valores separados por comas: van pegados, salvo que haya un espacio dentro de unas comillas.' });
  const al = outOf(allLines(f.body), f.input);
  if (al) traps.push({ expected: al, message: 'Con Sin Saltar no se cambia de renglón: el siguiente Escribir continúa en el mismo renglón.' });
  return followExercise(base, {
    prompt: `Este algoritmo ${f.story}. Si ${typed(f.input)}, ¿qué escribe en la pantalla?`,
    given: ['Cada `Leer` toma el siguiente dato que escribe el usuario, en orden. En la pantalla solo aparece lo que escribe el algoritmo con `Escribir`.'],
    body: f.body, name: f.name, input: f.input,
    hints: [
      `Lo que está entre comillas se escribe tal cual; lo que está fuera de las comillas (una variable o una cuenta) se reemplaza por su valor.`,
      f.key,
    ],
    traps,
    steps: () => [
      { text: `${f.key} Los datos se toman en orden: ${f.input.map((x, i) => `el ${i + 1}.º ${c('Leer')} recibe ${c(String(x))}`).join(', ')}.` },
      { text: 'Valor de cada variable y lo que se escribe en cada instrucción (↵ es un cambio de renglón):', table: valueTable(f.body, f.input) },
      { text: 'Lo que queda escrito en la pantalla es la respuesta.' },
    ],
  });
}

export const ivIo: Generator = {
  id: 'iv-io',
  topic: 'variables',
  title: 'Leer y Escribir',
  description: 'Qué escribe en pantalla un algoritmo que lee datos y los escribe: texto entre comillas frente al valor de una variable, valores separados por comas (pegados), Sin Saltar, el orden de los Leer, leer dos veces la misma variable y copias.',
  generate(r, d, seed) { return ivIoEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return ivIoEx(r, meta(this, seed, 1), 0); },
};

// ── iv-errors: errores con variables ───────────────────────────────────────────────────────────────

const VALID_NAMES = ['edad', 'total', 'precio2', 'suma_total', 'nombreAlumno', 'x1', 'contador', 'promedioFinal', 'base', 'altura', 'num_hijos', 'precioUnitario'];
const INVALID_NAMES: [string, string][] = [
  ['2total', 'empieza con un número'], ['1x', 'empieza con un número'], ['3er_lugar', 'empieza con un número'],
  ['mi edad', 'tiene un espacio (serían dos nombres)'], ['precio final', 'tiene un espacio (serían dos nombres)'],
  ['precio-final', 'tiene un guion, que se leería como una resta'], ['num-hijos', 'tiene un guion, que se leería como una resta'],
  ['total%', 'tiene el símbolo %'], ['costo$', 'tiene el símbolo $'], ['suma+1', 'tiene el símbolo +, que se leería como una suma'],
  ['Escribir', 'es una palabra reservada del pseudocódigo'], ['Leer', 'es una palabra reservada del pseudocódigo'], ['Definir', 'es una palabra reservada del pseudocódigo'], ['Si', 'es una palabra reservada del pseudocódigo'],
];
const NAME_RULES = 'Un nombre de variable empieza con una letra; después puede llevar letras, números y guion bajo (`_`), sin espacios ni otros símbolos, y no puede ser una palabra reservada (`Leer`, `Escribir`, `Si`…). Conviene evitar acentos y la ñ: muchos lenguajes no los aceptan.';

function namesQ(r: Rng, base: Base): Exercise {
  const notValid = r.bool();
  const bad = r.sample(INVALID_NAMES, 3);
  const good = r.sample(VALID_NAMES, 3);
  const rows = notValid
    ? [[c(bad[0][0]), `No: ${bad[0][1]}.`], ...good.map(g => [c(g), 'Sí.'])]
    : [[c(good[0]), 'Sí.'], ...bad.map(b => [c(b[0]), `No: ${b[1]}.`])];
  return choiceEx(r, base, {
    prompt: notValid ? '¿Cuál de estos **NO** es un nombre válido para una variable?' : '¿Cuál de estos es un nombre válido para una variable?',
    correct: c(notValid ? bad[0][0] : good[0]),
    wrongs: notValid ? good.map(c) : bad.map(b => c(b[0])),
    hints: ['Un nombre de variable empieza con una letra y no tiene espacios.', 'Solo se permiten letras, números y el guion bajo; tampoco se puede usar una palabra del pseudocódigo como Leer o Escribir.'],
    steps: [{ text: NAME_RULES }, { text: 'Revisión de cada opción:', table: { head: ['Nombre', '¿Válido?'], rows } }],
  });
}

const DECLS = ['Definir n Como Entero', 'Definir p Como Real', 'Definir letra Como Caracter', 'Definir nombre Como Cadena', 'Definir ok Como Logico'];
const OK_ASG: [string, string][] = [
  ['n <- 25', 'Un Entero guarda números sin punto decimal.'], ['n <- -3', 'Los enteros también pueden ser negativos.'], ['p <- 2.5', 'Un Real guarda números con punto decimal.'],
  ['p <- 7', 'Un Real también puede guardar un número sin decimales (vale 7.0).'], ["letra <- 'a'", 'Un Caracter guarda una sola letra, entre comillas simples.'],
  ['nombre <- "Ana"', 'Una Cadena guarda texto entre comillas dobles.'], ['nombre <- "25"', 'Entre comillas, "25" es un texto (dos caracteres), y una Cadena guarda texto.'],
  ['ok <- Verdadero', 'Un Logico guarda Verdadero o Falso.'], ['ok <- 3 > 2', 'Una comparación da Verdadero o Falso, y eso guarda un Logico.'], ['n <- 7 MOD 2', 'MOD da un entero: el residuo.'],
];
const BAD_ASG: [string, string][] = [
  ['n <- 2.5', 'n es Entero y 2.5 tiene decimales: un Entero no puede guardarlos.'], ['n <- "25"', 'Entre comillas, "25" es un texto, no un número: no se puede guardar en un Entero.'],
  ['nombre <- Ana', 'Sin comillas, Ana se toma como el nombre de una variable (que no existe): el texto va entre comillas.'], ['ok <- "Verdadero"', 'Entre comillas es un texto; el valor lógico se escribe sin comillas: Verdadero.'],
  ['n <- 7 / 2', 'En pseudocódigo / siempre da decimales (3.5), y un Entero no puede guardarlos; habría que usar trunc(7 / 2).'], ['p <- "2.5"', 'Entre comillas, "2.5" es un texto, no un número.'],
  ['5 <- n', 'A la izquierda de <- va la variable que recibe el valor, no un número.'],
];

function typesQ(r: Rng, base: Base): Exercise {
  const askBad = r.bool();
  const pickOk = r.sample(OK_ASG, 3), pickBad = r.sample(BAD_ASG, 3);
  const correct = askBad ? pickBad[0] : pickOk[0];
  const wrongs = askBad ? pickOk : pickBad;
  return choiceEx(r, base, {
    prompt: askBad ? 'Con estas variables, ¿cuál asignación es **incorrecta**?' : 'Con estas variables, ¿cuál asignación es correcta?',
    given: DECLS.map(c),
    correct: c(correct[0]), wrongs: wrongs.map(w => c(w[0])),
    hints: ['Fíjate en el tipo con que se definió la variable de la izquierda.', 'Entre comillas siempre es texto; un Entero no guarda decimales, y en pseudocódigo / siempre da decimales.'],
    steps: [
      { text: 'Cada variable solo puede guardar valores de su tipo: **Entero** (sin decimales), **Real** (con decimales), **Caracter** (una letra entre comillas simples), **Cadena** (texto entre comillas dobles) y **Logico** (Verdadero o Falso).' },
      { text: 'Revisión de cada opción:', table: { head: ['Asignación', '¿Correcta?'], rows: [correct, ...wrongs].map(x => [c(x[0]), `${(askBad ? x === correct : x !== correct) ? 'No' : 'Sí'}. ${x[1]}`]) } },
    ],
  });
}

interface Prob { name: string; ins: string[]; out: string; f: string; label: string }
const PROBS: Prob[] = [
  { name: 'Area', ins: ['b', 'h'], out: 'area', f: 'b * h', label: 'Area: ' },
  { name: 'Pago', ins: ['horas', 'ph'], out: 'pago', f: 'horas * ph', label: 'Pago: ' },
  { name: 'Cambio', ins: ['precio', 'dinero'], out: 'cambio', f: 'dinero - precio', label: 'Cambio: ' },
  { name: 'Edad', ins: ['nac', 'hoy'], out: 'edad', f: 'hoy - nac', label: 'Edad: ' },
  { name: 'Total', ins: ['n', 'precio'], out: 'total', f: 'n * precio', label: 'Total: ' },
  { name: 'Perimetro', ins: ['b', 'h'], out: 'per', f: '2 * (b + h)', label: 'Perimetro: ' },
];
const typo = (s: string) => (s.length > 3 ? s.slice(0, 1) + s[2] + s[1] + s.slice(3) : s + s[s.length - 1]);

function lineQ(r: Rng, base: Base): Exercise {
  const p = r.pick(PROBS);
  const [x, y] = p.ins;
  const lines = [`Definir ${x}, ${y}, ${p.out} Como Entero`, `Leer ${x}`, `Leer ${y}`, `${p.out} <- ${p.f}`, `Escribir "${p.label}", ${p.out}`];
  const kind = r.pick(['reversed', 'typo', 'order', 'quote', 'text'] as const);
  let bad = 0, why = '';
  if (kind === 'reversed') { lines[3] = `${p.f} <- ${p.out}`; bad = 3; why = `A la izquierda de ${c('<-')} va la variable que recibe el valor; una cuenta no puede recibir nada. Se escribe ${c(`${p.out} <- ${p.f}`)}.`; }
  if (kind === 'typo') { const t = typo(p.out); lines[4] = `Escribir "${p.label}", ${t}`; bad = 4; why = `${c(t)} no es ninguna variable del algoritmo (no se definió ni tiene valor): es un error de escritura de ${c(p.out)}. La computadora no adivina: los nombres deben ser idénticos.`; }
  if (kind === 'order') { lines.splice(2, 1); lines.splice(3, 0, `Leer ${y}`); bad = 2; why = `${c(`${p.out} <- ${p.f}`)} usa ${c(y)}, que todavía no tiene valor: ${c(`Leer ${y}`)} está después. Un dato se lee antes de usarse.`; }
  if (kind === 'quote') { lines[4] = `Escribir "${p.label}, ${p.out}`; bad = 4; why = `Faltan las comillas que cierran el texto: todo lo que sigue a la primera comilla se toma como texto. Se escribe ${c(`Escribir "${p.label}", ${p.out}`)}.`; }
  if (kind === 'text') { lines[1] = `${x} <- "${x}"`; bad = 1; why = `${c(`"${x}"`)} entre comillas es un texto (la letra o palabra ${x}), y ${c(x)} es Entero. Para que el usuario escriba el dato se usa ${c(`Leer ${x}`)}.`; }
  // En el caso del Leer fuera de lugar no se ofrece la línea del Leer (también se podría decir que el error está ahí).
  const opts = [0, 1, 2, 3, 4].filter(i => i !== bad && !(kind === 'order' && i === 3));
  const shown = r.shuffle([bad, ...r.sample(opts, 3)]).sort((a, b) => a - b);
  const lab = (i: number) => `Línea ${i + 1}: ${c(lines[i])}`;
  return choiceEx(r, base, {
    prompt: `Este algoritmo debería leer ${list(p.ins.map(c))}, calcular ${c(p.out)} y escribirlo, pero tiene **un** error. ¿En qué línea está?`,
    given: numberedLines(lines),
    correct: lab(bad), wrongs: shown.filter(i => i !== bad).map(lab), keepOrder: true,
    hints: ['Revisa que cada variable tenga valor (leído o asignado) antes de usarse y que los nombres estén escritos igual en todas las líneas.', `Revisa también la forma de cada línea: ${c('variable <- valor')}, los textos entre comillas que abren y cierran.`],
    steps: [
      { text: `Error en la línea ${bad + 1}, ${c(lines[bad])}: ${why}` },
      { text: kind === 'order' ? `Se corrige moviendo ${c(`Leer ${y}`)} antes del cálculo: primero se definen las variables, después se leen los datos, se calcula el resultado y al final se escribe.` : 'Las demás líneas están bien: se definen las variables, se leen los datos, se calcula el resultado y se escribe.' },
    ],
  });
}

interface TypeCase { lines: string[]; target: string; type: string; why: string }
const TYPE_CASES: TypeCase[] = [
  { lines: ['Leer a', 'Leer b', 'prom <- (a + b) / 2'], target: 'prom', type: 'Real', why: 'En pseudocódigo `/` siempre da decimales: con a = 7 y b = 8, prom vale 7.5. Un Entero no puede guardarlo.' },
  { lines: ['Leer n', 'mitad <- trunc(n / 2)'], target: 'mitad', type: 'Entero', why: '`trunc` quita los decimales: el resultado siempre es un entero.' },
  { lines: ['Leer edad', 'mayor <- edad >= 18'], target: 'mayor', type: 'Logico', why: 'Una comparación da Verdadero o Falso: un valor lógico.' },
  { lines: ["inicial <- 'M'", 'Escribir inicial'], target: 'inicial', type: 'Caracter', why: "'M' es una sola letra entre comillas simples: un carácter." },
  { lines: ['saludo <- "Hola, mundo"', 'Escribir saludo'], target: 'saludo', type: 'Cadena', why: 'Es un texto de varios caracteres entre comillas dobles: una cadena.' },
  { lines: ['Leer n', 'resto <- n MOD 7'], target: 'resto', type: 'Entero', why: '`MOD` es el residuo de una división entre enteros: siempre es un entero.' },
  { lines: ['Leer r', 'area <- 3.1416 * r * r'], target: 'area', type: 'Real', why: '3.1416 tiene decimales, así que el resultado también.' },
  { lines: ['Leer n', 'par <- n MOD 2 = 0'], target: 'par', type: 'Logico', why: '`n MOD 2 = 0` es una comparación (¿el residuo es 0?): da Verdadero o Falso.' },
  { lines: ['Leer precio', 'iva <- precio * 0.16'], target: 'iva', type: 'Real', why: '0.16 tiene decimales: el resultado puede tenerlos.' },
  { lines: ['Leer h', 'Leer m', 'total <- h * 60 + m'], target: 'total', type: 'Entero', why: 'Sumas y multiplicaciones de enteros dan un entero.' },
  { lines: ['Leer a', 'Leer b', 'iguales <- a = b'], target: 'iguales', type: 'Logico', why: 'Aquí `=` compara (no asigna): a = b es Verdadero o Falso.' },
  { lines: ['Leer km', 'millas <- km / 1.609'], target: 'millas', type: 'Real', why: '`/` en pseudocódigo da decimales, y además 1.609 los tiene.' },
];
const TYPES = ['Entero', 'Real', 'Caracter', 'Cadena', 'Logico'];

function typeQ(r: Rng, base: Base): Exercise {
  const t = r.pick(TYPE_CASES);
  const wrongs = r.shuffle(TYPES.filter(x => x !== t.type));
  // La opción engañosa más común primero (Entero si es Real, y al revés).
  const lure = t.type === 'Real' ? 'Entero' : t.type === 'Entero' ? 'Real' : t.type === 'Logico' ? 'Cadena' : t.type === 'Caracter' ? 'Cadena' : 'Caracter';
  const ws = [lure, ...wrongs.filter(x => x !== lure)].slice(0, 3);
  return choiceEx(r, base, {
    prompt: `¿Con qué tipo hay que definir la variable ${c(t.target)} para que este fragmento funcione? (Las variables que se leen son enteras.)`,
    given: numberedLines(t.lines),
    correct: t.type, wrongs: ws,
    hints: [`Fíjate en qué valor recibe ${c(t.target)}: ¿un número con o sin decimales, una letra, un texto o un Verdadero/Falso?`, 'En pseudocódigo `/` siempre da decimales; `trunc` y `MOD` dan enteros; una comparación da un valor lógico.'],
    steps: [
      { text: `${c(t.target)} debe ser **${t.type}**. ${t.why}` },
      { text: `Recuerda: **Entero** sin decimales, **Real** con decimales, **Caracter** una letra (${c("'M'")}), **Cadena** un texto (${c('"Hola"')}) y **Logico** Verdadero o Falso. Se declara con ${c(`Definir ${t.target} Como ${t.type}`)}.` },
    ],
  });
}

function ivErrorsEx(r: Rng, base: Base, d: number): Exercise {
  if (d === 0) return namesQ(r, base);
  if (d === 1) return typesQ(r, base);
  if (d === 2) return lineQ(r, base);
  return r.bool(0.6) ? typeQ(r, base) : lineQ(r, base);
}

export const ivErrors: Generator = {
  id: 'iv-errors',
  topic: 'variables',
  title: 'Errores con variables',
  description: 'Nombres de variable válidos, asignaciones que no corresponden al tipo (Entero, Real, Caracter, Cadena, Logico), la línea con el error en un algoritmo corto y el tipo con que hay que definir una variable.',
  generate(r, d, seed) { return ivErrorsEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return ivErrorsEx(r, meta(this, seed, 1), 0); },
};

