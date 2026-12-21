// Programación 3, Unidad 4 (0.78.0): colecciones, segunda parte: mapas y conjuntos. Un mapa guarda parejas clave → valor
// (cada clave una sola vez) y un conjunto guarda valores sin repetir: map y set en C++, TreeMap y TreeSet en Java, dict
// y set en Python, BTreeMap y BTreeSet en Rust. Se usan las versiones ordenadas, que se recorren de la clave menor a la
// mayor (en Python, con sorted), para que la salida sea la misma en los cinco lenguajes.
//
// - mp-trace: qué imprime un programa con un conjunto (básico: los repetidos cuentan una vez y se recorre en orden), un
//   mapa (normal: guardar en una clave que ya está reemplaza su valor), contar cuántas veces aparece cada valor
//   (intermedio) y encontrar los repetidos o la última posición de cada valor (difícil).
// - mp-final: cómo queda un mapa después de guardar, reemplazar, quitar y contar (con modelos de quien se equivoca).
// - mp-errors: qué error tiene un programa que cuenta o suma por clave: lee una clave que todavía no está (se detiene),
//   reemplaza en vez de sumar, empieza la cuenta en 0, o ninguno.
//
// C no tiene mapas ni conjuntos en su biblioteca: su pestaña lo explica (y muestra el programa en C++).
import type { ChoiceOption, Exercise, Generator, Step, TableSpec } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import {
  bin, cadd, cdel, cfor, chas, cnew, csize, ddel, decl, dfor, dget, dhas, dinc, dnew, dput, dsize, InvalidProgram, lfor,
  lget, list, listingOf, lsize, print, run, step, Uncaught, type Expr, type FrameView, type Program, type Stmt,
} from '../programming/lang';
import { c, execStep, outputExercise, type Base } from '../programming/shared';
import { iff, k } from '../programming/structs/lib';
import { dropC } from '../prog2/classes';

export const NO_C_MAP = 'C no tiene mapas ni conjuntos en su biblioteca: se programan con una tabla hash o un árbol binario de búsqueda (como en Programación 2), o con un arreglo que uno mismo mantiene. Este ejercicio usa C++, Java, Python y Rust.';

const v = (name: string): Expr => ({ k: 'var', name });
const forS = (init: Stmt, cond: Expr, upd: Stmt, body: Stmt[]): Stmt => ({ k: 'for', init, c: cond, upd, body });

const IDEA = `Un mapa guarda parejas clave → valor, y cada clave aparece una sola vez: ${c('map<int, int>')} en C++, ${c('TreeMap<Integer, Integer>')} en Java, un diccionario de Python (${c('{}')}) y ${c('BTreeMap<i32, i32>')} en Rust. Un conjunto guarda valores sin repetir: ${c('set<int>')}, ${c('TreeSet<Integer>')}, ${c('set()')} y ${c('BTreeSet<i32>')}. Aquí se escriben como ${c('{3: 40, 7: 10}')} (clave: valor) y ${c('{3, 7}')}.`;
const ORDER = `Estas versiones están ordenadas: un ${c('for')} recorre las claves de la menor a la mayor, sin importar en qué orden se agregaron (en Python, un diccionario se recorre en el orden en que se agregaron las claves y un conjunto en ningún orden fijo: por eso se usa ${c('sorted')}). ${c('unordered_map')}, ${c('HashMap')} y ${c('HashSet')} son más rápidos, pero su orden no se puede predecir.`;
const OPS = `Guardar: ${c('m[k] = x')} (en Java, ${c('m.put(k, x)')}; en Rust, ${c('m.insert(k, x)')}); si la clave ya estaba, su valor se reemplaza. Leer: ${c('m.at(k)')}, ${c('m.get(k)')}, ${c('m[k]')}, ${c('m[&k]')}. ¿Está la clave?: ${c('m.count(k) > 0')}, ${c('containsKey')}, ${c('k in m')}, ${c('contains_key')}. Quitar: ${c('erase')}, ${c('remove')}, ${c('del m[k]')}.`;
const SET_OPS = `En un conjunto, agregar un valor que ya está no cambia nada (${c('insert')}, ${c('add')}), y quitar uno que no está tampoco (${c('erase')}, ${c('remove')}, ${c('discard')}). El tamaño cuenta los valores distintos.`;
const KEY_TEXT = `Leer una clave que no está detiene el programa: en C++, ${c('m.at(k)')} lanza ${c('out_of_range')} (con ${c('m[k]')} no se detendría: agregaría la clave con 0); en Java, ${c('m.get(k)')} regresa ${c('null')} y al usarlo como ${c('int')} lanza ${c('NullPointerException')}; en Python, ${c('KeyError')}, y en Rust, un pánico.`;

// ── Valores ────────────────────────────────────────────────────────────────────────────────────────

/** n valores distintos entre lo y hi. */
const distinct = (r: Rng, n: number, lo = 1, hi = 30) => r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n);
const outOf = (p: Program, coll?: 'insertion' | 'list' | 'keepFirst' | 'incOne'): string | null => {
  try { return run(p, coll ? { coll } : {}).out.replace(/\n+$/, ''); } catch { return null; }
};
const mapText = (xs: readonly (readonly [number, number])[]) => c(`{${xs.map(([a, b]) => `${a}: ${b}`).join(', ')}}`);

/** Lee {1: 2, 3: 4} o {1, 3}. */
function parseColl(text: string): Map<number, number | null> {
  const m = new Map<number, number | null>();
  const body = text.replace(/^\{|\}$/g, '').trim();
  if (!body) return m;
  for (const part of body.split(', ')) {
    const [a, b] = part.split(': ');
    m.set(Number(a), b === undefined ? null : Number(b));
  }
  return m;
}
/** El valor de una expresión sencilla (número, variable, suma…) con las variables de main; null si no se puede. */
function valOf(e: Expr, st: FrameView[]): number | null {
  if (e.k === 'lit' && e.t === 'int') return Number(e.v.n);
  if (e.k === 'var') { const x = st[0].vars.find(y => y.name === e.name && y.kind === 'val'); return x ? Number(x.text) : null; }
  if (e.k === 'bin' && (e.op === '+' || e.op === '-' || e.op === '*' || e.op === '%')) {
    const a = valOf(e.a, st), b = valOf(e.b, st);
    if (a === null || b === null) return null;
    return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : a % b;
  }
  if (e.k === 'lget') {
    const arr = st[0].vars.find(y => y.name === e.name)?.cells, i = valOf(e.i, st);
    return arr && i !== null && i >= 0 && i < arr.length ? Number(arr[i]) : null;
  }
  return null;
}

/** Los mapas y conjuntos después de cada instrucción que los cambia, con lo que hizo. */
function collRows(p: Program, max = 24): { rows: string[][]; more: boolean } | null {
  const rows: string[][] = [];
  const last = new Map<string, string>();
  let count = 0, ok = true;
  const textOf = (st: FrameView[], name: string) => st[0].vars.find(x => x.name === name && (x.kind === 'map' || x.kind === 'set'))?.text;
  try {
    run(p, {
      onStep: (e, stack) => {
        if (e.k !== 'run' || !ok) return;
        const s = e.s;
        if (s.k !== 'dnew' && s.k !== 'dput' && s.k !== 'dinc' && s.k !== 'ddel' && s.k !== 'cnew' && s.k !== 'cadd' && s.k !== 'cdel') return;
        const name = s.name, st = stack();
        const after = textOf(st, name);
        if (after === undefined) { ok = false; return; }
        const before = parseColl(last.get(name) ?? '{}'), now = parseColl(after);
        last.set(name, after);
        let what: string;
        if (s.k === 'dnew') what = 'crea el mapa, vacío';
        else if (s.k === 'cnew') what = s.init.length > now.size ? 'crea el conjunto (los repetidos cuentan una vez)' : 'crea el conjunto';
        else {
          const x = valOf(s.k === 'cadd' || s.k === 'cdel' ? s.e : s.key, st);
          if (x === null) { ok = false; return; }
          const had = before.has(x), old = before.get(x);
          if (s.k === 'cadd') what = had ? `${c(String(x))} ya estaba: no cambia` : `agrega ${c(String(x))}`;
          else if (s.k === 'cdel') what = had ? `quita ${c(String(x))}` : `${c(String(x))} no estaba: no cambia`;
          else if (s.k === 'ddel') what = `quita la clave ${c(String(x))} (con su valor, ${c(String(old))})`;
          else if (s.k === 'dinc') what = had ? `suma 1 al valor de ${c(String(x))}: ${c(String(now.get(x)))}` : `${c(String(x))} no estaba: queda con 1`;
          else what = had ? `${c(String(x))} ya estaba (con ${c(String(old))}): su valor ahora es ${c(String(now.get(x)))}` : `guarda ${c(`${x}: ${now.get(x)}`)}`;
        }
        if (++count <= max) rows.push([c(name), what, c(after)]);
      },
    });
  } catch (e) { if (!(e instanceof Uncaught)) return null; }
  return ok ? { rows, more: count > max } : null;
}
const collTable = (o: { rows: string[][] }): TableSpec => ({ head: ['Colección', 'Qué hace', 'Queda'], rows: o.rows });

/** Programa con mapas o conjuntos: C repite el de C++ (y lo explica). */
const codeOf = (p: Program) => dropC(listingOf(p), NO_C_MAP);

/** Datos con repetidos: n valores tomados de `pool`, con todos los de pool y al menos uno dos veces o más. */
function withRepeats(r: Rng, pool: number[], n: number): number[] {
  const xs = [...pool];
  // (cada uno, a lo más tres veces)
  while (xs.length < n) { const ok = pool.filter(p => xs.filter(x => x === p).length < 3); if (!ok.length) break; xs.push(ok[Math.floor(r.next() * ok.length)]); }
  return r.shuffle(xs);
}
/** El orden en que aparecen por primera vez no es el orden de menor a mayor (la trampa del orden se nota). */
const unsorted = (xs: number[]) => { const f = [...new Set(xs)]; return f.some((x, i) => i > 0 && x < f[i - 1]); };

// ── mp-trace ───────────────────────────────────────────────────────────────────────────────────────

type Trap = 'insertion' | 'list' | 'keepFirst' | 'incOne';
interface TScene { p: Program; text: string[]; traps: { coll: Trap; message: string }[] }
const TRAP_TEXT: Record<Trap, string> = {
  insertion: `Esa sería la salida recorriendo en el orden en que se agregaron: ${c('map')}, ${c('set')}, ${c('TreeMap')}, ${c('TreeSet')}, ${c('BTreeMap')}, ${c('BTreeSet')} (y ${c('sorted')} en Python) dan las claves de la menor a la mayor.`,
  list: 'Esa sería la salida si el conjunto guardara los repetidos (como una lista): un conjunto guarda cada valor una sola vez, y se recorre de menor a mayor.',
  keepFirst: `Esa sería la salida si guardar en una clave que ya está no cambiara nada: ${c('m[k] = x')}, ${c('put')} e ${c('insert')} reemplazan el valor que tenía.`,
  incOne: `Esa sería la salida si contar pusiera el valor en 1 cada vez: ${c('m[x]++')} (y ${c('m.get(x, 0) + 1')}, ${c('getOrDefault')}, ${c('or_insert(0)')}) suma 1 a lo que ya tenía; solo la primera vez queda en 1.`,
};

/** Básico: un conjunto con repetidos, agregar y quitar, si está un valor, y recorrerlo. */
function trace0(r: Rng): TScene | null {
  const xs = distinct(r, 4, 1, 30);
  const init = r.shuffle([...xs, xs[r.int(0, 3)]]);
  if (!unsorted(init)) return null;
  const [a, gone] = distinct(r, 2, 31, 50).concat(), there = xs[r.int(0, 3)];
  const del = r.pick(xs.filter(x => x !== there));
  const q = r.bool() ? r.pick(xs.filter(x => x !== del)) : r.pick([gone, del]);
  const main: Stmt[] = [
    cnew('s', init), print(true, 'tam = ', csize('s')),
    ...r.shuffle([cadd('s', k(a)), cadd('s', k(there))]), ...r.shuffle([cdel('s', k(del)), cdel('s', k(gone))]),
    print(true, 'tam = ', csize('s')),
    iff(chas('s', k(q)), [print(true, `${q} esta`)], [print(true, `${q} no esta`)]),
    cfor('x', 's', [print(false, v('x'), ' ')]), print(true, ''),
  ];
  return {
    p: { funcs: [], main }, text: ['Un valor repetido cuenta una vez; agregar uno que ya está o quitar uno que no está no cambia nada.'],
    traps: [{ coll: 'list', message: TRAP_TEXT.list }, { coll: 'insertion', message: TRAP_TEXT.insertion }],
  };
}
/** Normal: un mapa; guardar otra vez en una clave la reemplaza; leer, preguntar si está y recorrer. */
function trace1(r: Rng): TScene | null {
  const n = r.int(3, 4);
  const keys = distinct(r, n, 1, 20), vals = distinct(r, n + 1, 10, 99);
  if (!unsorted(keys)) return null;
  const j = r.int(0, n - 1), g = r.int(0, n - 1);
  const q = r.bool() ? keys[r.int(0, n - 1)] : r.pick(distinct(r, 3, 21, 30));
  const main: Stmt[] = [
    dnew('m'), ...keys.map((key, i) => dput('m', k(key), k(vals[i]))), dput('m', k(keys[j]), k(vals[n])),
    print(true, `m[${keys[g]}] = `, dget('m', k(keys[g]))), print(true, 'tam = ', dsize('m')),
    iff(dhas('m', k(q)), [print(true, `hay ${q}`)], [print(true, `no hay ${q}`)]),
    dfor('k', 'v', 'm', [print(true, v('k'), ' -> ', v('v'))]),
  ];
  return {
    p: { funcs: [], main }, text: ['Guardar en una clave que ya está reemplaza su valor (el tamaño no cambia).'],
    traps: [{ coll: 'keepFirst', message: TRAP_TEXT.keepFirst }, { coll: 'insertion', message: TRAP_TEXT.insertion }],
  };
}
/** Intermedio: contar cuántas veces aparece cada valor de una lista. */
function trace2(r: Rng): TScene | null {
  const pool = distinct(r, r.int(3, 4), 1, 20);
  const xs = withRepeats(r, pool, r.int(7, 8));
  if (!unsorted(xs)) return null;
  const q = r.pick(pool);
  const main: Stmt[] = [
    list('v', xs), dnew('cuenta'), lfor('x', 'v', [dinc('cuenta', v('x'))]),
    print(true, 'distintos: ', dsize('cuenta')), print(true, `veces que aparece ${q}: `, dget('cuenta', k(q))),
    dfor('k', 'n', 'cuenta', [print(true, v('k'), ': ', v('n'))]),
  ];
  return {
    p: { funcs: [], main }, text: [`Para contar, la clave es el valor y lo guardado es cuántas veces ha aparecido: la primera vez queda en 1 (${c('m[x]++')} empieza en 0).`],
    traps: [{ coll: 'incOne', message: TRAP_TEXT.incOne }, { coll: 'insertion', message: TRAP_TEXT.insertion }],
  };
}
/** Difícil: los repetidos con dos conjuntos, o la última posición de cada valor con un mapa. */
function trace3(r: Rng): TScene | null {
  const pool = distinct(r, r.int(4, 5), 1, 30);
  const xs = withRepeats(r, pool, r.int(7, 8));
  if (!unsorted(xs)) return null;
  if (r.bool()) {
    // (algún valor aparece tres veces: con repetidos, rep lo tendría dos veces)
    if (!pool.some(p => xs.filter(x => x === p).length >= 3)) return null;
    const main: Stmt[] = [
      list('v', xs), cnew('vistos'), cnew('rep'),
      lfor('x', 'v', [iff(chas('vistos', v('x')), [cadd('rep', v('x'))], [cadd('vistos', v('x'))])]),
      print(true, 'distintos: ', csize('vistos')), print(true, 'repetidos: ', csize('rep')),
      cfor('y', 'rep', [print(false, v('y'), ' ')]), print(true, ''),
    ];
    return {
      p: { funcs: [], main }, text: [`${c('rep')} recibe cada valor que ya estaba en ${c('vistos')}; si llega por tercera vez, ya estaba también en ${c('rep')} y no cambia.`],
      traps: [{ coll: 'list', message: TRAP_TEXT.list }, { coll: 'insertion', message: TRAP_TEXT.insertion }],
    };
  }
  const main: Stmt[] = [
    list('v', xs), dnew('ult'),
    forS(decl('int', ['i', k(0)]), bin('<', v('i'), lsize('v')), step('i'), [dput('ult', lget('v', v('i')), v('i'))]),
    dfor('k', 'p', 'ult', [print(true, v('k'), ' en ', v('p'))]),
  ];
  return {
    p: { funcs: [], main }, text: [`Cada vez que un valor vuelve a aparecer, su posición reemplaza a la de antes: queda la última.`],
    traps: [{ coll: 'keepFirst', message: `Esa sería la salida si guardar en una clave que ya está no cambiara nada (quedaría la primera posición): ${c('m[k] = x')}, ${c('put')} e ${c('insert')} reemplazan el valor.` }, { coll: 'insertion', message: TRAP_TEXT.insertion }],
  };
}

function traceEx(r: Rng, d: number, base: Base): Exercise | null {
  const s = [trace0, trace1, trace2, trace3][d](r);
  if (!s) return null;
  const out = outOf(s.p);
  if (out === null) return null;
  const rows = collRows(s.p);
  if (!rows) return null;
  const traps = s.traps.flatMap(t => { const e = outOf(s.p, t.coll); return e === null || e === out ? [] : [{ expected: e, message: t.message }]; });
  if (!traps.length) return null;
  const ex = outputExercise(base, {
    prompt: '¿Qué imprime el programa?',
    body: s.p,
    hints: ['¿Qué pasa al agregar algo que ya está? ¿En qué orden se recorren las claves?', 'Escribe cómo queda cada mapa o conjunto después de cada instrucción que lo cambia.'],
    steps: () => [
      { text: [IDEA, d === 0 ? SET_OPS : OPS].join(' ') },
      { text: [`Cómo queda cada colección después de cada instrucción que la cambia${rows.more ? ' (las primeras)' : ''}:`, ...s.text].join(' '), table: collTable(rows) },
      { text: ORDER },
    ],
    traps,
  });
  dropC(ex.code!, NO_C_MAP);
  ex.steps = [...ex.steps.filter(x => !x.exec), ...execStep(ex.code!)];
  return ex;
}

export const mpTrace: Generator = {
  id: 'mp-trace',
  topic: 'maps',
  title: 'Rastreo con mapas y conjuntos',
  description: 'Salida de programas con mapas y conjuntos ordenados (map y set, TreeMap y TreeSet, dict y set, BTreeMap y BTreeSet): un conjunto con repetidos que se recorre de menor a mayor (básico); un mapa en el que se guarda otra vez en una clave (normal); contar cuántas veces aparece cada valor (intermedio), y encontrar los repetidos o la última posición de cada valor (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = traceEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = traceEx(r, 0, base); if (ex) return ex; }
  },
};

// ── mp-final ───────────────────────────────────────────────────────────────────────────────────────

/** Un valor: un número o el de una clave más algo. */
type MVal = number | { get: number; plus: number };
type MOp = { op: 'put'; key: number; x: MVal } | { op: 'inc'; key: number } | { op: 'del'; key: number } | { op: 'count'; xs: number[] };
type Model = 'ok' | 'keepFirst' | 'dupKey' | 'delValue' | 'incOne' | 'incSkip' | 'skipLast';

const valExpr = (x: MVal): Expr => (typeof x === 'number' ? k(x) : bin('+', dget('m', k(x.get)), k(x.plus)));
const opStmts = (o: MOp): Stmt[] => (o.op === 'put' ? [dput('m', k(o.key), valExpr(o.x))] : o.op === 'inc' ? [dinc('m', k(o.key))] : o.op === 'del' ? [ddel('m', k(o.key))] : [lfor('x', 'w', [dinc('m', v('x'))])]);

/** Lo que cree cada modelo que queda: las parejas en orden de clave (null si el modelo no da un mapa). */
function simulate(ops: MOp[], m: Model): [number, number][] | null {
  const xs: [number, number][] = [];
  const find = (key: number) => { for (let i = xs.length - 1; i >= 0; i--) if (xs[i][0] === key) return i; return -1; };
  const val = (x: MVal): number | null => { if (typeof x === 'number') return x; const i = find(x.get); return i < 0 ? null : xs[i][1] + x.plus; };
  const inc = (key: number) => {
    const i = find(key);
    if (i < 0) { if (m !== 'incSkip') xs.push([key, 1]); return; }
    xs[i][1] = m === 'incOne' ? 1 : xs[i][1] + 1;
  };
  const list = m === 'skipLast' ? ops.slice(0, -1) : ops;
  for (const o of list) {
    if (o.op === 'put') {
      const x = val(o.x);
      if (x === null) return null;
      const i = find(o.key);
      if (i < 0 || m === 'dupKey') xs.push([o.key, x]);
      else if (m !== 'keepFirst') xs[i][1] = x;
    } else if (o.op === 'inc') inc(o.key);
    else if (o.op === 'count') o.xs.forEach(inc);
    else {
      const i = m === 'delValue' ? xs.findIndex(e => e[1] === o.key) : find(o.key);
      if (i < 0) return null;
      xs.splice(i, 1);
    }
  }
  return xs.map((e, i) => [e, i] as const).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(e => [...e[0]] as [number, number]);
}
const MODEL_WHY: Record<Exclude<Model, 'ok'>, string> = {
  keepFirst: 'como si guardar en una clave que ya está no cambiara nada: su valor se reemplaza',
  dupKey: 'como si una clave pudiera estar dos veces: guardar en una clave que ya está reemplaza su valor',
  delValue: `como si quitar ${c('k')} quitara la pareja cuyo valor es ${c('k')}: quita la clave ${c('k')}`,
  incOne: `como si contar pusiera el valor en 1: le suma 1 (solo una clave nueva queda en 1)`,
  incSkip: `como si contar una clave que no está no hiciera nada: la agrega con 1`,
  skipLast: 'sin la última instrucción',
};

type Kind = 'new' | 'rep' | 'del' | 'incOld' | 'incNew' | 'inc' | 'get' | 'count';
function finalOps(r: Rng, d: number): { ops: MOp[]; w: number[] | null } | null {
  const kinds: Kind[] = ['new', 'new', ...r.shuffle<Kind>(d === 0 ? ['new', 'rep', 'del'] : d === 1 ? ['rep', 'del', 'incOld', 'incNew'] : d === 2 ? ['rep', 'del', 'inc', 'get', 'get'] : ['count', 'rep', 'del', 'get'])];
  const present: number[] = [];
  const pool = r.shuffle(Array.from({ length: 12 }, (_, i) => i + 1));
  const fresh = () => { const x = pool.find(y => !present.includes(y)); if (x === undefined) return null; pool.splice(pool.indexOf(x), 1); return x; };
  // (valores pequeños de vez en cuando: quitar la clave k se puede confundir con quitar el valor k)
  const value = () => (r.bool(0.35) ? r.int(1, 12) : r.int(13, 60));
  const ops: MOp[] = [];
  let w: number[] | null = null;
  for (const kd of kinds) {
    const old = () => present[Math.floor(r.next() * present.length)];
    if (kd === 'new') { const key = fresh(); if (key === null) return null; present.push(key); ops.push({ op: 'put', key, x: value() }); }
    if (kd === 'rep') { if (!present.length) return null; ops.push({ op: 'put', key: old(), x: value() }); }
    if (kd === 'del') {
      if (present.length < 2) return null;
      const key = old(); present.splice(present.indexOf(key), 1); ops.push({ op: 'del', key });
    }
    if (kd === 'incOld' || (kd === 'inc' && r.bool())) { if (!present.length) return null; ops.push({ op: 'inc', key: old() }); }
    else if (kd === 'incNew' || kd === 'inc') { const key = fresh(); if (key === null) return null; present.push(key); ops.push({ op: 'inc', key }); }
    if (kd === 'get') {
      if (!present.length) return null;
      const from = old(), plus = r.int(1, 9);
      const key = r.bool() ? old() : fresh();
      if (key === null) return null;
      if (!present.includes(key)) present.push(key);
      ops.push({ op: 'put', key, x: { get: from, plus } });
    }
    if (kd === 'count') {
      const nw = fresh();
      if (nw === null || !present.length) return null;
      w = r.shuffle([...r.sample(present, Math.min(2, present.length)), nw, nw, old()]);
      present.push(nw);
      ops.push({ op: 'count', xs: w });
    }
  }
  return { ops, w };
}

function finalEx(r: Rng, d: number, base: Base): Exercise | null {
  const f = finalOps(r, d);
  if (!f) return null;
  const p: Program = { funcs: [], main: [...(f.w ? [list('w', f.w)] : []), dnew('m'), ...f.ops.flatMap(opStmts)] };
  // El intérprete y la simulación deben coincidir.
  let real: [number, number][];
  try {
    let got = '';
    run(p, { onStep: (e, stack) => { if (e.k === 'run') got = stack()[0].vars.find(x => x.name === 'm')?.text ?? got; } });
    real = [...parseColl(got)].map(([a, b]) => [a, b!]);
  } catch (e) { if (e instanceof InvalidProgram || e instanceof Uncaught) return null; throw e; }
  const sim = simulate(f.ops, 'ok');
  if (!sim || JSON.stringify(sim) !== JSON.stringify(real) || real.length < 2) return null;
  const rows = collRows(p);
  if (!rows) return null;
  const wrong: { m: Model; xs: [number, number][] }[] = [];
  const seen = new Set([JSON.stringify(real)]);
  const models: Model[] = d === 0 ? ['keepFirst', 'dupKey', 'delValue'] : ['keepFirst', 'dupKey', 'delValue', 'incOne', 'incSkip'];
  for (const m of r.shuffle(models).concat(['skipLast'])) {
    const w = simulate(f.ops, m);
    if (!w || !w.length || seen.has(JSON.stringify(w))) continue;
    seen.add(JSON.stringify(w)); wrong.push({ m, xs: w });
  }
  if (wrong.length < 3) return null;
  const picks = wrong.slice(0, 3);
  const all = r.shuffle([{ m: 'ok' as Model, xs: real }, ...picks]);
  const options: ChoiceOption[] = all.map((o, i) => ({ id: 'abcd'[i], label: mapText(o.xs) }));
  const correct = options[all.findIndex(o => o.m === 'ok')].id;
  const code = codeOf(p);
  const whyWrong = picks.map(o => `${mapText(o.xs)} sería ${MODEL_WHY[o.m as Exclude<Model, 'ok'>]}`);
  const steps: Step[] = [
    { text: [IDEA, OPS, d >= 1 ? `Contar: ${c('m[k]++')}, ${c('m.put(k, m.getOrDefault(k, 0) + 1)')}, ${c('m[k] = m.get(k, 0) + 1')}, ${c('*m.entry(k).or_insert(0) += 1')}: si la clave no está, cuenta desde 0.` : ''].join(' ').trim() },
    { text: 'Cómo queda el mapa después de cada instrucción que lo cambia:', table: collTable(rows) },
    { text: `Queda ${mapText(real)}. ${whyWrong.join('; ')}.`.replace(/^./, x => x.toUpperCase()) },
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `¿Cómo queda el mapa ${c('m')} al final del programa? (Se escribe como ${c('{clave: valor, ...}')}, de la clave menor a la mayor.)`,
    code,
    answer: { kind: 'choice', options, correct },
    answerTex: `\\texttt{\\{${real.map(([a, b]) => `${a}: ${b}`).join(', ')}\\}}`,
    hints: ['Escribe el mapa después de cada instrucción. ¿Puede una clave estar dos veces?', `¿Qué pasa al guardar en una clave que ya está? ¿Y al contar una que no está?`],
    steps,
  };
}

export const mpFinal: Generator = {
  id: 'mp-final',
  topic: 'maps',
  title: '¿Cómo queda el mapa?',
  description: 'Elegir cómo queda un mapa después de guardar (si la clave ya está, se reemplaza su valor), quitar claves y contar: guardar y quitar (básico); también contar claves que están y que no (normal); valores tomados de otras claves (intermedio), y contar los valores de una lista (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = finalEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = finalEx(r, 0, base); if (ex) return ex; }
  },
};

// ── mp-errors ──────────────────────────────────────────────────────────────────────────────────────

type Goal = 'count' | 'sum' | 'digit';
type Bug = 'missing' | 'reset' | 'zero' | 'none';
const BUG_ORDER: Bug[] = ['missing', 'reset', 'zero', 'none'];
const BUG_LABEL: Record<Bug, string> = {
  missing: 'Lee el valor de una clave que todavía no está en el mapa: el programa se detiene con un error',
  reset: 'Reemplaza el valor de la clave en vez de sumarle: cada una se queda con lo del último',
  zero: 'Cuando una clave aparece por primera vez, la guarda con 0 y no cuenta ese primer valor',
  none: 'Ninguno: hace lo que debe',
};

/** La instrucción que actualiza la clave `key` sumándole `add`, con ese error (o sin ninguno). */
function update(bug: Bug, key: Expr, add: Expr): Stmt[] {
  const plus = dput('m', key, bin('+', dget('m', key), add));
  if (bug === 'missing') return [plus];
  if (bug === 'reset') return [dput('m', key, add)];
  return [iff(dhas('m', key), [plus], [dput('m', key, bug === 'zero' ? k(0) : add)])];
}
function goalProg(goal: Goal, bug: Bug, xs: number[], ys: number[]): Program {
  const show = dfor('k', 'n', 'm', [print(true, v('k'), ': ', v('n'))]);
  if (goal === 'sum') {
    return { funcs: [], main: [list('g', xs), list('a', ys), dnew('m'), forS(decl('int', ['i', k(0)]), bin('<', v('i'), lsize('g')), step('i'), [decl('int', ['gr', lget('g', v('i'))]), ...update(bug, v('gr'), lget('a', v('i')))]), show] };
  }
  if (goal === 'digit') return { funcs: [], main: [list('v', xs), dnew('m'), lfor('x', 'v', [decl('int', ['d', bin('%', v('x'), k(10))]), ...update(bug, v('d'), k(1))]), show] };
  return { funcs: [], main: [list('v', xs), dnew('m'), lfor('x', 'v', update(bug, v('x'), k(1))), show] };
}
const GOAL_TEXT: Record<Goal, string> = {
  count: `contar cuántas veces aparece cada valor de ${c('v')} e imprimir cada valor con su cuenta`,
  sum: `sumar las cantidades de ${c('a')} de cada grupo (el grupo de ${c('a[i]')} es ${c('g[i]')}) e imprimir cada grupo con su suma`,
  digit: `contar cuántos valores de ${c('v')} terminan en cada dígito e imprimir cada dígito con su cuenta`,
};

function goalData(r: Rng, goal: Goal): { xs: number[]; ys: number[] } {
  if (goal === 'sum') {
    const xs = withRepeats(r, distinct(r, 3, 1, 9), r.int(5, 6));
    return { xs, ys: xs.map(() => r.int(2, 20)) };
  }
  if (goal === 'digit') {
    const ds = distinct(r, 3, 0, 9);
    const dg = withRepeats(r, ds, r.int(6, 7));
    return { xs: dg.map(x => x + 10 * r.int(1, 9)), ys: [] };
  }
  return { xs: withRepeats(r, distinct(r, r.int(3, 4), 1, 20), r.int(6, 7)), ys: [] };
}

function errorsEx(r: Rng, d: number, base: Base): Exercise | null {
  // Primero el error (cada uno igual de probable), luego una tarea en la que puede estar.
  // (con next(): en el nivel básico, pick se inclina hacia las primeras)
  const bugs: Bug[] = d >= 2 ? BUG_ORDER : ['missing', 'reset', 'none'];
  const bug = bugs[Math.floor(r.next() * bugs.length)];
  const goals: Goal[] = d === 0 ? ['count'] : d === 1 ? ['count', 'sum'] : d === 2 ? ['count', 'sum'] : ['sum', 'digit'];
  const goal = goals[Math.floor(r.next() * goals.length)];
  const { xs, ys } = goalData(r, goal);
  const p = goalProg(goal, bug, xs, ys), good = goalProg(goal, 'none', xs, ys);
  const want = outOf(good);
  if (want === null) return null;
  let got: string | null = null, stops = false;
  try { got = run(p).out.replace(/\n+$/, ''); } catch (e) { if (e instanceof Uncaught) { stops = true; got = e.out.replace(/\n+$/, ''); } else return null; }
  if ((bug === 'missing') !== stops || (bug !== 'none' && !stops && got === want)) return null;
  const options: ChoiceOption[] = BUG_ORDER.map((b, i) => ({ id: 'abcd'[i], label: BUG_LABEL[b] }));
  const code = codeOf(p);
  const shown = (o: string) => (o ? c(o.split('\n').join(' / ')) : 'nada');
  const key = goal === 'sum' ? 'gr' : goal === 'digit' ? 'd' : 'x';
  const add = goal === 'sum' ? c('a[i]') : c('1');
  const explain: Record<Bug, string> = {
    missing: `La primera vez que aparece una clave, ${c(`m.at(${key})`)} (${c(`m.get(${key})`)}, ${c(`m[${key}]`)}, ${c(`m[&${key}]`)}) la lee, y todavía no está. ${KEY_TEXT} Antes hay que preguntar si está (${c(`m.count(${key}) > 0`)}, ${c(`containsKey`)}, ${c(`${key} in m`)}, ${c('contains_key')}) y, si no, guardarla con ${add}.`,
    reset: `${c(`m[${key}] = ${add.replace(/`/g, '')}`)} reemplaza lo que tenía la clave: cada una se queda solo con ${goal === 'sum' ? 'la última cantidad' : '1'}, e imprime ${shown(got!)} en vez de ${shown(want)}. Hay que sumarle a lo que ya tenía (si ya está) o guardarla con ${add} (si no está).`,
    zero: `Cuando la clave no está, la guarda con 0: ese primer ${goal === 'sum' ? 'monto' : 'valor'} no se cuenta, y cada ${goal === 'sum' ? 'suma' : 'cuenta'} queda ${goal === 'sum' ? 'sin su primera cantidad' : 'uno abajo'}. Imprime ${shown(got!)} en vez de ${shown(want)}. Debe guardarla con ${add}.`,
    none: `No tiene errores: si la clave ya está, le suma ${add}; si no, la guarda con ${add}, y nunca lee una clave que no esté. Imprime ${shown(want)} (las claves de la menor a la mayor).`,
  };
  const steps: Step[] = [
    { text: `${IDEA} ${OPS}` },
    { text: explain[bug] },
    ...(bug === 'none' ? [] : [{ text: 'El programa corregido:', code: codeOf(good) }]),
    ...execStep(code),
  ];
  return {
    ...base,
    prompt: `Este programa debería ${GOAL_TEXT[goal]}. ¿Qué error tiene?`,
    code,
    answer: { kind: 'choice', options, correct: options[BUG_ORDER.indexOf(bug)].id },
    answerTex: `\\text{${{ missing: 'Lee una clave que no está', reset: 'Reemplaza en vez de sumar', zero: 'Empieza en 0', none: 'Ninguno' }[bug]}}`,
    hints: ['¿Qué pasa la primera vez que aparece una clave? ¿Y la segunda?', `¿${c('m[k] = x')} suma ${c('x')} a lo que tenía la clave, o lo reemplaza?`],
    steps,
  };
}

export const mpErrors: Generator = {
  id: 'mp-errors',
  topic: 'maps',
  title: 'Errores al contar con un mapa',
  description: 'Identificar el error de un programa que cuenta o suma por clave con un mapa: lee una clave que todavía no está y se detiene, reemplaza el valor en vez de sumarle, o empieza la cuenta de una clave nueva en 0; o ver que no tiene: contar los valores de una lista (básico), también sumar por grupo (normal e intermedio) y contar por el último dígito (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) { const ex = errorsEx(r, d, base); if (ex) return ex; }
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (;;) { const ex = errorsEx(r, 0, base); if (ex) return ex; }
  },
};

export const mapGenerators: readonly Generator[] = [mpTrace, mpFinal, mpErrors];
/** Para las pruebas. */
export const _test = { simulate, collRows, goalProg, parseColl, finalOps };
