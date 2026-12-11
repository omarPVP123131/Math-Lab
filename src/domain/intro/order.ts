// Ordenar los pasos de un algoritmo (ia-order): las líneas de un algoritmo en pseudocódigo vienen revueltas y
// el alumno escribe sus letras en orden. Se acepta cualquier orden que haga lo que pide el problema: el
// generador recorre los órdenes posibles y se queda con los que (1) leen los datos en el orden en que los
// escribe el usuario, (2) escriben los resultados en el orden pedido, (3) no usan una variable antes de que
// tenga valor (ni antes de definirla) y (4) dan la misma salida que el algoritmo original con varios datos
// distintos (lo comprueba el intérprete). Los órdenes equivocados más probables (mover una sola línea) llevan
// una explicación propia.
// Básico: 3 o 4 líneas sin Definir. Normal: 4 o 5 líneas con Definir. Intermedio: 5 o 6, con dos resultados o
// cuentas encadenadas. Difícil: 6 o 7, con asignaciones cuyo orden importa (intercambio, acumular) o un Si.
import type { Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, print, read, run, set, v, type Expr, type Stmt } from '../programming/lang';
import { c, introListing, psLine } from './shared';

interface Problem {
  name: string;
  /** enunciado: qué debe hacer, con los datos en el orden en que se escriben y los resultados en orden */
  task: string;
  /** líneas en el orden correcto (sin la de Definir) */
  lines: Stmt[];
  /** variables (para la línea Definir) */
  vars: string[];
  /** datos de prueba: genera una entrada válida */
  data: (r: Rng) => number[];
}

const div = (a: Expr, b: Expr) => bin('/', a, b);
const mod = (a: Expr, b: Expr) => bin('%', a, b);
const mul = (a: Expr, b: Expr) => bin('*', a, b);
const add = (a: Expr, b: Expr) => bin('+', a, b);
const sub = (a: Expr, b: Expr) => bin('-', a, b);

const PROBLEMS: Record<number, Problem[]> = {
  // Básico: 3 o 4 líneas.
  0: [
    { name: 'Doble', task: 'leer un número y escribir su doble', vars: ['n', 'd'], lines: [read('n'), set('d', mul(v('n'), int(2))), print(true, 'Doble: ', v('d'))], data: r => [r.int(1, 99)] },
    { name: 'Edad', task: 'leer el año de nacimiento de una persona y escribir cuántos años cumple en 2026', vars: ['nac', 'e'], lines: [read('nac'), set('e', sub(int(2026), v('nac'))), print(true, 'Edad: ', v('e'))], data: r => [r.int(1950, 2020)] },
    { name: 'Area', task: 'leer la base y después la altura de un rectángulo y escribir su área', vars: ['b', 'h', 'a'], lines: [read('b'), read('h'), set('a', mul(v('b'), v('h'))), print(true, 'Area: ', v('a'))], data: r => [r.int(1, 30), r.int(1, 30)] },
    { name: 'Suma', task: 'leer dos números (primero x y después y) y escribir su suma', vars: ['x', 'y', 's'], lines: [read('x'), read('y'), set('s', add(v('x'), v('y'))), print(true, 'Suma: ', v('s'))], data: r => [r.int(-50, 50), r.int(-50, 50)] },
    { name: 'Perimetro', task: 'leer el lado de un cuadrado y escribir su perímetro', vars: ['l', 'p'], lines: [read('l'), set('p', mul(int(4), v('l'))), print(true, 'Perimetro: ', v('p'))], data: r => [r.int(1, 50)] },
  ],
  // Normal: 3 o 4 líneas más la de Definir.
  1: [
    { name: 'Horas', task: 'leer una cantidad de minutos y escribir cuántas horas completas y cuántos minutos sobran', vars: ['m', 'h', 'r'], lines: [read('m'), set('h', div(v('m'), int(60))), set('r', mod(v('m'), int(60))), print(true, v('h'), ' h ', v('r'), ' min')], data: r => [r.int(61, 600)] },
    { name: 'Velocidad', task: 'leer la distancia (km) y después el tiempo (h) de un viaje y escribir la velocidad media', vars: ['d', 't', 'vel'], lines: [read('d'), read('t'), set('vel', div(v('d'), v('t'))), print(true, v('vel'), ' km/h')], data: r => { const t = r.int(1, 6); return [t * r.int(30, 110), t]; } },
    { name: 'Pago', task: 'leer las horas trabajadas y después el pago por hora y escribir cuánto se le paga al trabajador', vars: ['h', 'ph', 'pago'], lines: [read('h'), read('ph'), set('pago', mul(v('h'), v('ph'))), print(true, 'Pago: ', v('pago'))], data: r => [r.int(5, 48), r.int(40, 120)] },
    { name: 'Cambio', task: 'leer el precio de un producto y después el dinero con que se paga, y escribir el cambio', vars: ['precio', 'dinero', 'cambio'], lines: [read('precio'), read('dinero'), set('cambio', sub(v('dinero'), v('precio'))), print(true, 'Cambio: ', v('cambio'))], data: r => { const p = r.int(10, 480); return [p, p + r.int(1, 200)]; } },
    { name: 'Fahrenheit', task: 'leer una temperatura en grados Celsius y escribirla en grados Fahrenheit (sin decimales)', vars: ['gc', 'gf'], lines: [read('gc'), set('gf', add(div(mul(v('gc'), int(9)), int(5)), int(32))), print(true, v('gf'), ' F')], data: r => [r.int(-10, 40)] },
  ],
  // Intermedio: 4 o 5 líneas más Definir.
  2: [
    { name: 'IVA', task: 'leer el precio de un producto y escribir primero el IVA (16 %) y después el total con IVA', vars: ['p', 'iva', 'tot'], lines: [read('p'), set('iva', div(mul(v('p'), int(16)), int(100))), set('tot', add(v('p'), v('iva'))), print(true, 'IVA: ', v('iva')), print(true, 'Total: ', v('tot'))], data: r => [r.int(10, 900)] },
    { name: 'Promedio', task: 'leer tres calificaciones (c1, c2 y c3, en ese orden) y escribir su promedio sin decimales', vars: ['c1', 'c2', 'c3', 's', 'p'], lines: [read('c1'), read('c2'), read('c3'), set('s', add(add(v('c1'), v('c2')), v('c3'))), set('p', div(v('s'), int(3))), print(true, 'Promedio: ', v('p'))], data: r => [r.int(0, 10), r.int(0, 10), r.int(0, 10)] },
    { name: 'Rectangulo', task: 'leer la base y después la altura de un rectángulo y escribir primero su área y después su perímetro', vars: ['b', 'h', 'a', 'p'], lines: [read('b'), read('h'), set('a', mul(v('b'), v('h'))), set('p', mul(int(2), add(v('b'), v('h')))), print(true, 'Area: ', v('a')), print(true, 'Perimetro: ', v('p'))], data: r => [r.int(1, 30), r.int(1, 30)] },
    { name: 'Cifras', task: 'leer un número de dos cifras y escribir primero sus decenas y después sus unidades', vars: ['n', 'de', 'u'], lines: [read('n'), set('de', div(v('n'), int(10))), set('u', mod(v('n'), int(10))), print(true, 'Decenas: ', v('de')), print(true, 'Unidades: ', v('u'))], data: r => [r.int(10, 99)] },
  ],
  // Difícil: el orden de algunas asignaciones importa.
  3: [
    { name: 'Intercambio', task: 'leer a y después b, intercambiar sus valores usando una variable auxiliar t y escribir los dos ya intercambiados', vars: ['a', 'b', 't'], lines: [read('a'), read('b'), set('t', v('a')), set('a', v('b')), set('b', v('t')), print(true, 'a = ', v('a'), ', b = ', v('b'))], data: r => { const a = r.int(1, 50); return [a, a + r.int(1, 30)]; } },
    { name: 'Descuento', task: 'leer el precio de un producto, quitarle un descuento del 20 % guardando el resultado en la misma variable precio, y escribir primero el descuento y después el precio final', vars: ['precio', 'des'], lines: [read('precio'), set('des', div(mul(v('precio'), int(20)), int(100))), set('precio', sub(v('precio'), v('des'))), print(true, 'Descuento: ', v('des')), print(true, 'Precio final: ', v('precio'))], data: r => [r.int(2, 90) * 10] },
    { name: 'Segundos', task: 'leer una cantidad de segundos y escribir cuántas horas, minutos y segundos son (usando la variable s para lo que va sobrando)', vars: ['s', 'h', 'm'], lines: [read('s'), set('h', div(v('s'), int(3600))), set('s', mod(v('s'), int(3600))), set('m', div(v('s'), int(60))), set('s', mod(v('s'), int(60))), print(true, v('h'), ' h ', v('m'), ' min ', v('s'), ' s')], data: r => [r.int(3700, 20000)] },
    { name: 'Aprobado', task: 'leer dos calificaciones (primero c1 y después c2), escribir su promedio sin decimales y después «Aprobado» si es 6 o más, o «Reprobado» si no', vars: ['c1', 'c2', 'p'], lines: [read('c1'), read('c2'), set('p', div(add(v('c1'), v('c2')), int(2))), print(true, 'Promedio: ', v('p')), { k: 'if', c: bin('>=', v('p'), int(6)), then: [print(true, 'Aprobado')], els: [print(true, 'Reprobado')] }], data: r => [r.int(0, 10), r.int(0, 10)] },
  ],
};

const LETTERS = 'ABCDEFGH';

/** Variables que lee (usa) y que escribe (cambia) una instrucción. */
function usesOf(s: Stmt): { reads: Set<string>; writes: Set<string> } {
  const reads = new Set<string>(), writes = new Set<string>();
  const walkE = (x: unknown) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach(walkE); return; }
    const o = x as Record<string, unknown>;
    if (o.k === 'var' && typeof o.name === 'string') reads.add(o.name);
    for (const [key, val] of Object.entries(o)) if (key !== 'v' && typeof val === 'object') walkE(val);
  };
  const walkS = (st: Stmt) => {
    if (st.k === 'read') writes.add(st.name);
    else if (st.k === 'set') { if (st.op !== '=') reads.add(st.name); walkE(st.e); writes.add(st.name); }
    else if (st.k === 'print') walkE(st.parts);
    else if (st.k === 'if') { walkE(st.c); st.then.forEach(walkS); (st.els ?? []).forEach(walkS); }
  };
  walkS(s);
  return { reads, writes };
}

interface Item { s: Stmt; kind: 'decl' | 'read' | 'print' | 'other'; idx: number }

/** Primer problema de un orden (posiciones de `items`), o null si cumple las reglas de orden. */
function problemOf(order: Item[], all: Item[]): string | null {
  const reads = all.filter(i => i.kind === 'read'), prints = all.filter(i => i.kind === 'print');
  const declItem = all.find(i => i.kind === 'decl');
  const defined = new Set<string>();
  let declared = !declItem, ri = 0, pi = 0;
  for (const it of order) {
    const txt = c(psLine(it.s));
    if (it.kind === 'decl') { declared = true; continue; }
    const u = usesOf(it.s);
    if (!declared) return `Antes de usar las variables hay que definirlas: la línea ${c(psLine(declItem!.s))} debe ir antes que ${txt}.`;
    for (const name of u.reads) if (!defined.has(name)) {
      const src = all.find(j => j !== it && usesOf(j.s).writes.has(name));
      return `${txt} usa ${c(name)} cuando todavía no tiene valor${src ? `: antes debe ir ${c(psLine(src.s))}` : ''}.`;
    }
    if (it.kind === 'read') { if (it !== reads[ri]) return `Los datos se leen en el orden en que el usuario los escribe: primero va ${c(psLine(reads[ri].s))}.`; ri++; }
    if (it.kind === 'print') { if (it !== prints[pi]) return `Los resultados se escriben en el orden que pide el problema: primero va ${c(psLine(prints[pi].s))}.`; pi++; }
    for (const name of u.writes) defined.add(name);
  }
  return null;
}

/** ¿El orden da la misma salida que el algoritmo original con todos los datos de prueba? */
function sameOutput(order: Item[], canon: Item[], hidden: Stmt[], tests: number[][]): boolean {
  const prog = (xs: Item[]) => [...hidden, ...xs.map(i => i.s)];
  return tests.every(input => {
    try { return run(prog(order), { input }).out === run(prog(canon), { input }).out; } catch { return false; }
  });
}

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map(p => [x, ...p]));
}

function build(r: Rng, d: number, base: ReturnType<typeof meta>): Exercise {
  const pb = r.pick(PROBLEMS[d]);
  const withDecl = d >= 1;
  const declStmt = decl('int', ...pb.vars.map(n => [n] as [string]));
  const canonS: Stmt[] = [...(withDecl ? [declStmt] : []), ...pb.lines];
  const hidden: Stmt[] = withDecl ? [] : [declStmt];
  const canon: Item[] = canonS.map((s, idx) => ({ s, idx, kind: s.k === 'decl' ? 'decl' : s.k === 'read' ? 'read' : s.k === 'print' ? 'print' : 'other' }));
  const tests = [pb.data(r), pb.data(r), pb.data(r)];
  // Todos los órdenes válidos (a lo más 7 líneas: 5040 órdenes).
  const valid = permutations(canon).filter(o => !problemOf(o, canon) && sameOutput(o, canon, hidden, tests));
  if (!valid.length) throw new Error('ia-order: el orden original no es válido');
  // Orden en que se muestran: uno que no sea ya válido, ni el original al revés en las primeras.
  let shown = r.shuffle(canon);
  for (let k = 0; k < 50 && valid.some(o => o.every((it, i) => it === shown[i])); k++) shown = r.shuffle(canon);
  const letterOf = (it: Item) => LETTERS[shown.indexOf(it)];
  const word = (o: Item[]) => o.map(letterOf).join(' ');
  const accept = valid.map(word);
  // Trampas: órdenes que mueven una sola línea del orden original y no sirven, con la explicación.
  const traps: { value: string; message: string }[] = [];
  const seen = new Set(accept);
  for (let from = 0; from < canon.length && traps.length < 60; from++) {
    for (let to = 0; to < canon.length && traps.length < 60; to++) {
      if (from === to) continue;
      const o = [...canon]; const [it] = o.splice(from, 1); o.splice(to, 0, it);
      const w = word(o);
      if (seen.has(w)) continue;
      seen.add(w);
      const why = problemOf(o, canon) ?? (sameOutput(o, canon, hidden, tests) ? null : 'Con ese orden el resultado cambia: cada asignación usa el valor que tienen las variables en ese momento, así que hay que hacer las cuentas en el orden correcto.');
      if (why) traps.push({ value: w, message: why });
    }
  }
  // Reglas de orden: lo que vale en todos los órdenes válidos («X siempre va después de Y»), con su explicación.
  const deps: { letter: string; after: string; why: string }[] = [];
  for (const x of canon) for (const y of canon) {
    if (x === y || !valid.every(o => o.indexOf(x) > o.indexOf(y))) continue;
    const why = depWhy(x, y);
    if (why) deps.push({ letter: letterOf(x), after: letterOf(y), why });
  }
  const input = tests[0];
  const code = introListing([...hidden, ...canonS], pb.name, input);
  const res = run([...hidden, ...canonS], { input });
  const out = res.out.replace(/\n+$/, '');
  const canonWord = word(canon);
  const others = accept.filter(w => w !== canonWord);
  const steps: Step[] = [
    { text: `Primero se ${withDecl ? 'definen las variables, después se ' : ''}leen los datos (en el orden en que el usuario los escribe), luego se hacen las cuentas (cada una cuando ya tiene los valores que usa) y al final se escriben los resultados.` },
    {
      text: 'Un orden correcto, con lo que hace cada línea:',
      table: {
        head: ['Letra', 'Línea', '¿Por qué ahí?'],
        rows: canon.map(it => [letterOf(it), c(psLine(it.s)), reason(it, canon)]),
      },
    },
    ...(others.length ? [{ text: `También ${others.length === 1 ? 'sirve' : 'sirven'} ${others.slice(0, 6).map(w => c(w)).join(', ')}${others.length > 6 ? ` y ${others.length - 6} más` : ''}: ${others.length === 1 ? 'cambia' : 'cambian'} de lugar líneas que no dependen una de la otra.` }] : []),
    { text: `El algoritmo completo, también en C, C++, Java, Python y Rust (con ${input.length === 1 ? `el dato ${c(String(input[0]))}` : `los datos ${input.map(x => c(String(x))).join(', ')}`} escribe ${c(out.replace(/\n/g, '↵'))}):`, code },
  ];
  return {
    ...base,
    prompt: `Un algoritmo debe ${pb.task}. Sus líneas están revueltas: escribe sus letras en el orden correcto.${withDecl ? '' : ' (Las variables ya están definidas.)'}`,
    given: shown.map(it => `**${letterOf(it)}.** ${c(psLine(it.s))}`),
    answer: { kind: 'token', form: 'order', accept, letters: LETTERS.slice(0, canon.length), label: 'Orden de las líneas', ...(traps.length ? { traps } : {}), ...(deps.length ? { deps } : {}) },
    answerTex: `\\text{${canonWord}}`,
    hints: [
      'Una variable solo se puede usar (en una cuenta o en Escribir) después de que recibe un valor, con Leer o con una asignación.',
      'Piensa en el orden natural de todo algoritmo: entrada (Leer), proceso (las cuentas) y salida (Escribir).',
    ],
    steps,
  };
}

/** Por qué `x` va siempre después de `y` (null si no hay una razón directa: solo es consecuencia de otras). */
function depWhy(x: Item, y: Item): string | null {
  const ux = usesOf(x.s), uy = usesOf(y.s);
  const tx = c(psLine(x.s)), ty = c(psLine(y.s));
  if (y.kind === 'decl') return `Las variables se definen antes de usarlas: primero ${ty}.`;
  if (x.kind === 'read' && y.kind === 'read') return `Los datos se leen en el orden en que el usuario los escribe: primero ${ty}.`;
  if (x.kind === 'print' && y.kind === 'print') return `Los resultados se escriben en el orden que pide el problema: primero ${ty}.`;
  const used = [...ux.reads].find(n => uy.writes.has(n));
  if (used) return `${tx} usa ${c(used)}, que recibe su valor en ${ty}.`;
  const over = [...uy.reads].find(n => ux.writes.has(n));
  if (over) return `${tx} cambia ${c(over)}, y ${ty} necesita el valor anterior: primero se usa y después se cambia.`;
  return null;
}

function reason(it: Item, all: Item[]): string {
  if (it.kind === 'decl') return 'Las variables se definen antes de usarlas.';
  if (it.kind === 'read') return 'Entrada: guarda el dato que escribe el usuario.';
  const u = usesOf(it.s);
  const uses = [...u.reads].map(c).join(', ');
  if (it.kind === 'print') return `Salida: ${uses ? `escribe ${uses}, que ya tiene${u.reads.size > 1 ? 'n' : ''} su valor` : 'escribe el resultado'}.`;
  if (it.s.k === 'if') return `Decide con ${uses}, que ya está calculado.`;
  const w = [...u.writes][0];
  const again = all.filter(j => usesOf(j.s).writes.has(w)).length > 1;
  return `Proceso: calcula ${c(w)}${uses ? ` con ${uses}` : ''}${again ? ' (el orden de las asignaciones a la misma variable importa)' : ''}.`;
}

export const iaOrder: Generator = {
  id: 'ia-order',
  topic: 'algorithms',
  title: 'Ordenar los pasos',
  description: 'Las líneas de un algoritmo en pseudocódigo vienen revueltas: escribir sus letras en un orden que funcione (entrada, proceso y salida; cada variable con valor antes de usarse). Se acepta cualquier orden válido.',
  generate(r, d, seed) { return build(r, d, meta(this, seed, d)); },
  generateBasic(r, seed) { return build(r, 0, meta(this, seed, 1)); },
};
