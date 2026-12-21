// Programación 3, Unidad 7 (0.81.0): tablas hash. Una función hash h(k) convierte la clave en el número de una casilla
// (aquí, h(k) = k mod m con m casillas); cuando dos claves caen en la misma casilla hay una colisión, que se resuelve
// con encadenamiento (cada casilla guarda una lista) o con direccionamiento abierto (se busca otra casilla libre: sondeo
// lineal, cuadrático o doble hash). Es lo que hay dentro de unordered_map, HashMap, dict y HashMap de Rust.
//
// - ht-trace: qué imprime un programa con una tabla hash de direccionamiento abierto en un arreglo de enteros (-1 es una
//   casilla vacía): insertar con sondeo lineal (básico: una colisión; normal: varias, con vuelta a la casilla 0), buscar
//   contando las casillas revisadas o regresando la posición (intermedio) y sondeo cuadrático o doble hash (difícil).
//   Las trampas son la salida del mismo programa con el error típico (sobrescribir la casilla en vez de buscar otra,
//   sondeo lineal en vez del cuadrático, contar las colisiones en vez de las casillas revisadas).
// - ht-place: sin programa, dónde queda cada clave: encadenamiento (básico) y sondeo lineal, cuadrático y doble hash
//   (normal, intermedio y difícil): la casilla de una clave, cuántas casillas se revisan al insertarla y qué clave queda
//   en una casilla.
// - ht-cost: el factor de carga α = n/m y cuántas claves caben antes de agrandar la tabla (básico), el promedio de
//   comparaciones con encadenamiento (normal) y con sondeo lineal (intermedio), y el rehash: la tabla nueva y dónde queda
//   una clave en ella (difícil).
//
// Los programas usan arreglos y funciones, así que están en los cinco lenguajes (C incluido).
import type { Exercise, Generator, ProofPart, Step, TableSpec, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { arr, aset, at, bin, call, decl, exec, fn, int, print, ret, run, set, step, v, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { c, numberSpec, outputExercise, type Base } from '../programming/shared';

/** Elemento al azar sin la inclinación de SimpleRng.pick (que favorece al primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];
const X = v('x'), M = v('m'), I = v('i');
const mod = (a: Expr, b: Expr) => bin('%', a, b);
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const iff = (cond: Expr, then: Stmt[]): Stmt => ({ k: 'if', c: cond, then });
const forM = (body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', ['i', int(0)]), c: bin('<', I, M), upd: step('i'), body });

const IDEA = `Una tabla hash guarda cada clave en una casilla de un arreglo; la casilla la decide una función hash $h(k)$. Aquí, $h(k) = k \\bmod m$ con $m$ casillas (de la 0 a la $m - 1$): el residuo de dividir la clave entre $m$. Así, buscar una clave no recorre todo el arreglo: se va directo a su casilla. Es lo que hay dentro de ${c('unordered_map')} en C++, ${c('HashMap')} en Java y en Rust y los diccionarios de Python.`;
const COLLISION = 'Cuando la casilla de una clave ya está ocupada por otra, hay una colisión.';
const METHOD_TEXT: Record<Method, string> = {
  lin: 'Con sondeo lineal se prueba la casilla siguiente, y la siguiente, hasta encontrar una libre; después de la última se vuelve a la 0.',
  quad: 'Con sondeo cuadrático se prueban las casillas $h(k) + 1$, $h(k) + 4$, $h(k) + 9$, … (se suma $j^2$ con $j = 1, 2, 3, \\dots$, siempre módulo $m$), hasta encontrar una libre. Así las claves que chocan no se amontonan en casillas seguidas.',
  dbl: 'Con doble hash se avanza de $p$ en $p$ casillas (módulo $m$), donde el paso $p = h_2(k) = 1 + (k \\bmod (m - 1))$ depende de la clave: dos claves que chocan en la misma casilla casi nunca siguen el mismo camino.',
};
const METHOD_NAME: Record<Method, string> = { lin: 'sondeo lineal', quad: 'sondeo cuadrático', dbl: 'doble hash' };

// ── Simulación ─────────────────────────────────────────────────────────────────────────────────────

type Method = 'lin' | 'quad' | 'dbl';
interface Ins { key: number; home: number; tried: number[]; slot: number }
const step2 = (k: number, m: number) => 1 + (k % (m - 1));
const probe = (method: Method, k: number, m: number, j: number) =>
  method === 'lin' ? (k % m + j) % m : method === 'quad' ? (k % m + j * j) % m : (k % m + j * step2(k, m)) % m;

/** Inserta con direccionamiento abierto; null si alguna clave no encuentra casilla en m intentos. */
function openInsert(keys: number[], m: number, method: Method, start?: (number | null)[]): { table: (number | null)[]; ins: Ins[] } | null {
  const table = start ? [...start] : Array<number | null>(m).fill(null), ins: Ins[] = [];
  for (const key of keys) {
    const tried: number[] = [];
    let slot = -1;
    for (let j = 0; j < m; j++) {
      const i = probe(method, key, m, j);
      tried.push(i);
      if (table[i] === null) { slot = i; break; }
    }
    if (slot < 0) return null;
    table[slot] = key;
    ins.push({ key, home: key % m, tried, slot });
  }
  return { table, ins };
}
/** Búsqueda con sondeo lineal: casillas revisadas y posición (-1 si no está). */
function searchLin(table: (number | null)[], x: number): { probes: number; pos: number; tried: number[] } {
  const m = table.length;
  let i = x % m;
  const tried = [i];
  while (table[i] !== null && table[i] !== x && tried.length < m) { i = (i + 1) % m; tried.push(i); }
  return { probes: tried.length, pos: table[i] === x ? i : -1, tried };
}
/** Encadenamiento: cada casilla, sus claves en el orden en que llegaron. */
const chains = (keys: number[], m: number): number[][] => {
  const b: number[][] = Array.from({ length: m }, () => []);
  for (const k of keys) b[k % m].push(k);
  return b;
};
/** n claves distintas de 1 a 99. */
const keysOf = (r: Rng, n: number, hi = 99) => r.sample(Array.from({ length: hi }, (_, i) => i + 1), n);
const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const nextPrime = (n: number) => { let p = n; while (!isPrime(p)) p++; return p; };

// ── Textos y tablas de la solución ─────────────────────────────────────────────────────────────────

const triedText = (ins: Ins) => ins.tried.join(' → ');
const homeCell = (ins: Ins, m: number) => `$${ins.key} \\bmod ${m} = ${ins.home}$`;
function insTable(ins: Ins[], m: number, method: Method): TableSpec {
  return {
    head: ['Clave', '$h(k)$', ...(method === 'dbl' ? ['Paso $p$'] : []), 'Casillas revisadas', 'Queda en'],
    rows: ins.map(x => [String(x.key), homeCell(x, m), ...(method === 'dbl' ? [`$1 + (${x.key} \\bmod ${m - 1}) = ${step2(x.key, m)}$`] : []), triedText(x), String(x.slot)]),
  };
}
const finalTable = (table: (number | null)[], empty = 'vacía'): TableSpec => ({
  head: ['Casilla', 'Clave'], rows: table.map((x, i) => [String(i), x === null ? empty : String(x)]),
});
const keysText = (keys: number[]) => keys.join(', ');
const collisions = (ins: Ins[]) => ins.filter(x => x.tried.length > 1);
function collisionText(ins: Ins[], method: Method): string {
  const col = collisions(ins);
  if (!col.length) return 'Ninguna clave choca con otra.';
  const items = col.map(x => `${x.key} (su casilla ${x.home} estaba ocupada${x.tried.length > 2 ? `; revisa ${x.tried.length} casillas` : ''})`);
  const list = items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
  return `${items.length === 1 ? 'Choca' : 'Chocan'} ${list}. ${METHOD_TEXT[method]}`;
}

// ── ht-trace ───────────────────────────────────────────────────────────────────────────────────────

type Mode = 'table' | 'slots' | 'count' | 'pos';
type Variant = 'ok' | 'over' | 'lin' | 'zero' | 'home';

/** inserta(t, m, x): la versión correcta del método o la del error típico. */
function insertFn(method: Method, returns: boolean, variant: Variant): Func {
  const tail: Stmt[] = returns ? [ret(I)] : [];
  if (variant === 'over') return fn('inserta', returns ? 'int' : 'void', [['int[]', 't'], ['int', 'm'], ['int', 'x']], [decl('int', ['i', mod(X, M)]), aset('t', I, X), ...tail]);
  const m2 = variant === 'lin' ? 'lin' : method;
  const head: Stmt = m2 === 'quad' ? decl('int', ['i', mod(X, M)], ['j', int(0)]) : m2 === 'dbl' ? decl('int', ['i', mod(X, M)], ['paso', bin('+', int(1), mod(X, bin('-', M, int(1))))]) : decl('int', ['i', mod(X, M)]);
  const next: Stmt[] = m2 === 'quad' ? [step('j'), set('i', mod(bin('+', mod(X, M), bin('*', v('j'), v('j'))), M))] : m2 === 'dbl' ? [set('i', mod(bin('+', I, v('paso')), M))] : [set('i', mod(bin('+', I, int(1)), M))];
  return fn('inserta', returns ? 'int' : 'void', [['int[]', 't'], ['int', 'm'], ['int', 'x']], [head, whileS(bin('!=', at('t', I), int(-1)), next), aset('t', I, X), ...tail]);
}
/** busca(t, m, x) con sondeo lineal: cuántas casillas revisa, o en qué casilla está (-1 si no está). */
function searchFn(mode: 'count' | 'pos', variant: Variant): Func {
  const P: [ 'int[]' | 'int', string][] = [['int[]', 't'], ['int', 'm'], ['int', 'x']];
  if (mode === 'count') {
    return fn('busca', 'int', P, [
      decl('int', ['i', mod(X, M)], ['revisadas', int(variant === 'zero' ? 0 : 1)]),
      whileS(bin('&&', bin('!=', at('t', I), int(-1)), bin('!=', at('t', I), X)), [set('i', mod(bin('+', I, int(1)), M)), step('revisadas')]),
      ret(v('revisadas')),
    ]);
  }
  if (variant === 'home') return fn('busca', 'int', P, [decl('int', ['i', mod(X, M)]), iff(bin('==', at('t', I), X), [ret(I)]), ret(int(-1))]);
  return fn('busca', 'int', P, [
    decl('int', ['i', mod(X, M)]),
    whileS(bin('!=', at('t', I), int(-1)), [iff(bin('==', at('t', I), X), [ret(I)]), set('i', mod(bin('+', I, int(1)), M))]),
    ret(int(-1)),
  ]);
}
interface TraceCfg { m: number; keys: number[]; method: Method; mode: Mode; queries: number[] }
function traceProgram(g: TraceCfg, variant: Variant = 'ok'): Program {
  const returns = g.mode === 'slots';
  const funcs = [insertFn(g.method, returns, variant === 'over' || variant === 'lin' ? variant : 'ok')];
  if (g.mode === 'count' || g.mode === 'pos') funcs.push(searchFn(g.mode, variant === 'zero' || variant === 'home' ? variant : 'ok'));
  const main: Stmt[] = [decl('int', ['m', int(g.m)]), arr('t', Array(g.m).fill(-1))];
  if (returns) main.push(...g.keys.map(x => print(true, `${x} -> `, call('inserta', v('t'), M, int(x)))));
  else main.push(...g.keys.map(x => exec('inserta', v('t'), M, int(x))));
  if (g.mode === 'table') main.push(forM([print(false, at('t', I), ' ')]), print(true));
  if (g.mode === 'count' || g.mode === 'pos') main.push(...g.queries.map(q => print(true, `busca(${q}) = `, call('busca', v('t'), M, int(q)))));
  return { funcs, main };
}
const outOf = (p: Program) => run(p, { maxSteps: 200000 }).out.replace(/\n+$/, '');

/** Claves y casillas según el nivel; null si no cumple lo que pide el nivel. */
function traceCfg(r: Rng, t: number): TraceCfg | null {
  if (t <= 1) {
    const m = t === 0 ? any(r, [7, 10, 11]) : any(r, [7, 11, 13]), n = t === 0 ? 4 : r.int(5, 6);
    const keys = keysOf(r, n), res = openInsert(keys, m, 'lin');
    if (!res) return null;
    const col = collisions(res.ins), extra = res.ins.reduce((s, x) => s + x.tried.length - 1, 0);
    if (t === 0) {
      if (col.length !== 1 || extra !== 1 || col[0].slot < col[0].home) return null;
      return { m, keys, method: 'lin', mode: 'table', queries: [] };
    }
    const wrap = res.ins.some(x => x.slot < x.home), long = res.ins.some(x => x.tried.length >= 3);
    if (col.length < 2 || extra < 3 || !(wrap || long)) return null;
    return { m, keys, method: 'lin', mode: any(r, ['table', 'slots'] as const), queries: [] };
  }
  if (t === 2) {
    const m = any(r, [7, 11]), n = r.int(5, 6), keys = keysOf(r, n), res = openInsert(keys, m, 'lin');
    if (!res || collisions(res.ins).length < 2) return null;
    const mode = any(r, ['count', 'pos'] as const);
    // Una clave que está después de chocar, una que no está (y revisa varias casillas) y otra más.
    const hit = res.ins.filter(x => x.tried.length >= 2);
    if (!hit.length) return null;
    const present = any(r, hit).key;
    const absent = Array.from({ length: 99 }, (_, i) => i + 1).filter(x => !keys.includes(x) && searchLin(res.table, x).probes >= 3);
    if (!absent.length) return null;
    const miss = any(r, absent);
    const others = [...keys.filter(x => x !== present), ...Array.from({ length: 99 }, (_, i) => i + 1).filter(x => !keys.includes(x) && x !== miss && searchLin(res.table, x).probes === 1)];
    const third = any(r, others);
    return { m, keys, method: 'lin', mode, queries: r.shuffle([present, miss, third]) };
  }
  const method = any(r, ['quad', 'dbl'] as const), m = any(r, [7, 11, 13]), n = method === 'quad' ? Math.min(r.int(4, 6), (m + 1) / 2) : r.int(4, 6);
  const keys = keysOf(r, n), res = openInsert(keys, m, method), lin = openInsert(keys, m, 'lin');
  if (!res || !lin) return null;
  if (!res.ins.some(x => x.tried.length >= 3)) return null;
  if (res.table.every((x, i) => x === lin.table[i])) return null;
  return { m, keys, method, mode: any(r, ['table', 'slots'] as const), queries: [] };
}

function traceEx(r: Rng, t: number, base: Base): Exercise | null {
  const g = traceCfg(r, t);
  if (!g) return null;
  const p = traceProgram(g), res = openInsert(g.keys, g.m, g.method)!;
  const traps: { expected: string; message: string }[] = [];
  const over = outOf(traceProgram(g, 'over'));
  traps.push({ expected: over, message: `Si la casilla ya está ocupada, la clave nueva no reemplaza a la que estaba: ${c('inserta')} busca otra casilla con el ${c('while')}.` });
  if (g.method !== 'lin') traps.push({ expected: outOf(traceProgram(g, 'lin')), message: `Eso sería con sondeo lineal (de una en una). Aquí ${g.method === 'quad' ? `se suma ${c('j * j')} a la casilla de origen: +1, +4, +9, …` : `se avanza de ${c('paso')} en ${c('paso')}, y el paso depende de la clave`}.` });
  if (g.mode === 'count') traps.push({ expected: outOf(traceProgram(g, 'zero')), message: `${c('revisadas')} empieza en 1: también cuenta la primera casilla que se revisa (y la última, la vacía o la de la clave).` });
  if (g.mode === 'pos') traps.push({ expected: outOf(traceProgram(g, 'home')), message: `Si la casilla ${c('x % m')} tiene otra clave, ${c('busca')} no se rinde: sigue con la siguiente hasta encontrar la clave o una casilla vacía (${c('-1')}).` });

  const how = g.method === 'lin'
    ? `${c('inserta')} empieza en la casilla ${c('x % m')}; mientras esté ocupada (distinta de ${c('-1')}), pasa a la siguiente con ${c('i = (i + 1) % m')}: el ${c('% m')} hace que después de la casilla ${g.m - 1} siga la 0.`
    : g.method === 'quad'
      ? `${c('inserta')} empieza en la casilla ${c('x % m')}; mientras esté ocupada, prueba ${c('(x % m + j * j) % m')} con ${c('j')} = 1, 2, 3, …: la casilla de origen más 1, más 4, más 9…`
      : `${c('inserta')} empieza en la casilla ${c('x % m')} y calcula ${c('paso = 1 + x % (m - 1)')}; mientras la casilla esté ocupada, avanza ${c('paso')} casillas (módulo ${c('m')}).`;
  const steps = (): Step[] => {
    const s: Step[] = [
      { text: `${IDEA} En el programa, ${c('t')} tiene ${g.m} casillas y ${c('-1')} marca una casilla vacía. ${how}` },
      { text: `${COLLISION} ${collisionText(res.ins, g.method)}`, table: insTable(res.ins, g.m, g.method) },
    ];
    if (g.mode === 'table') s.push({ text: `Así queda la tabla; el ciclo la imprime de la casilla 0 a la ${g.m - 1}: ${c(res.table.map(x => x ?? -1).join(' '))}.`, table: finalTable(res.table, '-1 (vacía)') });
    if (g.mode === 'slots') s.push({ text: `${c('inserta')} regresa la casilla donde quedó cada clave, y eso imprime el programa: ${res.ins.map(x => c(`${x.key} -> ${x.slot}`)).join(', ')}.`, table: finalTable(res.table, '-1 (vacía)') });
    if (g.mode === 'count' || g.mode === 'pos') {
      s.push({
        text: `Así queda la tabla. ${c('busca')} empieza en la casilla de la clave y sigue de una en una${g.mode === 'count' ? ', contando las casillas que revisa,' : ''} hasta encontrarla o llegar a una casilla vacía: si hay una vacía, la clave no está (si estuviera, habría quedado ahí o antes).`,
        table: finalTable(res.table, '-1 (vacía)'),
      });
      s.push({
        text: g.mode === 'count' ? `Cada búsqueda, con las casillas que revisa (la última es la de la clave o una vacía):` : `Cada búsqueda regresa la casilla donde encontró la clave, o ${c('-1')} si llegó a una casilla vacía:`,
        table: { head: ['Busca', '$h(k)$', 'Casillas revisadas', 'Imprime'], rows: g.queries.map(q => { const s2 = searchLin(res.table, q); return [String(q), `$${q} \\bmod ${g.m} = ${q % g.m}$`, s2.tried.join(' → '), String(g.mode === 'count' ? s2.probes : s2.pos)]; }) },
      });
    }
    return s;
  };
  const prompt = g.mode === 'count'
    ? `La tabla hash ${c('t')} usa sondeo lineal; ${c('-1')} marca una casilla vacía. ${c('busca')} regresa cuántas casillas revisa hasta encontrar la clave o una casilla vacía. ¿Qué imprime el programa?`
    : g.mode === 'pos'
      ? `La tabla hash ${c('t')} usa sondeo lineal; ${c('-1')} marca una casilla vacía. ${c('busca')} regresa la casilla donde está la clave, o ${c('-1')} si no está. ¿Qué imprime el programa?`
      : `La tabla hash ${c('t')} usa ${METHOD_NAME[g.method]}: ${c('inserta')} pone cada clave en la casilla ${c('x % m')} o, si está ocupada, busca otra libre. ${c('-1')} marca una casilla vacía. ¿Qué imprime el programa?`;
  return outputExercise(base, {
    prompt, body: p, traps, steps,
    hints: [
      `Haz una tabla con las casillas 0 a ${g.m - 1}, todas vacías, y agrega las claves en orden: primero calcula ${c('x % m')}.`,
      g.method === 'lin' ? 'Si la casilla está ocupada, prueba la siguiente; después de la última viene la 0.' : g.method === 'quad' ? 'Si está ocupada, suma 1, luego 4, luego 9… a la casilla de origen (no a la última que probaste), siempre módulo m.' : 'Calcula el paso de cada clave: 1 + x % (m - 1). Si la casilla está ocupada, avanza ese paso (módulo m).',
    ],
  });
}

// ── ht-place ───────────────────────────────────────────────────────────────────────────────────────

function placeEx(r: Rng, t: number, base: Base): Exercise | null {
  const hashText = (m: number) => `$h(k) = k \\bmod ${m}$`;
  if (t === 0) {
    // Encadenamiento.
    const m = any(r, [5, 7, 10]), n = r.int(6, 8), keys = keysOf(r, n), b = chains(keys, m);
    const maxLen = Math.max(...b.map(x => x.length));
    if (n === m || maxLen < 2 || b.filter(x => x.length === maxLen).length > 1) return null;
    const x = any(r, keys.filter(k => b[k % m].length >= 2 && b[k % m][0] !== k));
    if (x === undefined) return null;
    const alpha = Q.of(n, m), full = b.findIndex(l => l.length === maxLen);
    const parts: ProofPart[] = [
      { key: 'casilla', title: `Casilla de ${x}`, prompt: `¿En qué casilla queda la clave ${x}?`, spec: numberSpec(Q.of(x % m), 'Casilla', [{ value: Q.of((x % m + 1) % m), message: 'Con encadenamiento la clave no busca otra casilla: se agrega a la lista de su casilla $h(k)$, aunque ya tenga otras claves.' }]), answerTex: String(x % m) },
      { key: 'llena', title: 'La más llena', prompt: '¿Cuántas claves quedan en la casilla que tiene más?', spec: numberSpec(Q.of(maxLen), 'Claves', [{ value: Q.ONE, message: 'Con encadenamiento, una casilla puede guardar varias claves: todas las que tienen el mismo $h(k)$ quedan en su lista.' }]), answerTex: String(maxLen) },
      { key: 'alpha', title: 'Factor de carga', prompt: `El factor de carga $\\alpha = \\frac{n}{m}$ ($n$ claves, $m$ casillas), como fracción o decimal.`, spec: numberSpec(alpha, '$\\alpha$', [{ value: Q.of(m, n), message: 'Al revés: $\\alpha = \\frac{n}{m}$, las claves entre las casillas.' }]), answerTex: alpha.tex() },
    ];
    const rows = b.map((l, i) => [String(i), l.length ? `$${l.join(' \\to ')}$` : 'vacía']);
    return {
      ...base,
      prompt: `Una tabla hash de $m = ${m}$ casillas (de la 0 a la ${m - 1}) usa ${hashText(m)} y resuelve las colisiones con encadenamiento: cada casilla guarda una lista, y cada clave se agrega al final de la lista de su casilla. Se insertan, en este orden, las claves ${keysText(keys)}.`,
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}&\\text{casilla de } ${x}: ${x % m} \\\\ &\\text{la más llena: } ${maxLen} \\\\ &\\alpha = ${alpha.tex()}\\end{aligned}`,
      hints: ['Calcula $k \\bmod m$ para cada clave: es el residuo de dividirla entre $m$.', 'Las claves con el mismo residuo quedan en la misma casilla, una detrás de otra, en el orden en que llegaron.'],
      steps: [
        { text: `${IDEA} ${COLLISION} Con encadenamiento, cada casilla guarda una lista: las claves que chocan quedan en la misma casilla, una detrás de otra.`, table: { head: ['Clave', '$h(k)$'], rows: keys.map(k => [String(k), `$${k} \\bmod ${m} = ${k % m}$`]) } },
        { text: `Así queda la tabla (cada lista en el orden en que llegaron las claves). La clave ${x} queda en la casilla ${x % m}; la casilla ${full} es la más llena, con ${maxLen} claves.`, table: { head: ['Casilla', 'Lista'], rows } },
        { text: `Hay $n = ${n}$ claves en $m = ${m}$ casillas: $\\alpha = \\frac{${n}}{${m}}${alpha.isInt() || alpha.d === BigInt(n) && alpha.n === BigInt(m) ? '' : ` = ${alpha.tex()}`}$. Es cuántas claves hay, en promedio, en cada lista: si crece mucho, buscar se vuelve lento y conviene agrandar la tabla.` },
      ],
    };
  }
  const method: Method = t === 1 ? 'lin' : t === 2 ? 'quad' : 'dbl';
  const m = method === 'lin' ? any(r, [7, 10, 11]) : any(r, [7, 11, 13]), n = method === 'quad' ? Math.min(r.int(5, 6), (m + 1) / 2) : Math.min(r.int(5, 7), m - 2);
  const keys = keysOf(r, n), res = openInsert(keys, m, method);
  if (!res) return null;
  const worst = Math.max(...res.ins.map(x => x.tried.length));
  if (worst < 3) return null;
  const xi = res.ins.filter(x => x.tried.length === worst).pop()!;
  const lin = method === 'lin' ? null : openInsert(keys, m, 'lin');
  if (lin && lin.ins.find(x => x.key === xi.key)!.slot === xi.slot) return null;
  // Una casilla con una clave que no es la suya (llegó ahí después de chocar), distinta de la de xi.
  const moved = res.ins.filter(x => x.slot !== x.home && x.key !== xi.key);
  if (!moved.length) return null;
  // Mejor una casilla que también es la de origen de otra clave (la trampa de quien no siguió buscando).
  const pref = moved.filter(y => res.ins.some(z => z.home === y.slot && z.key !== y.key));
  const y = any(r, pref.length ? pref : moved), s = y.slot;
  const home = res.table[s];
  const parts: ProofPart[] = [
    {
      key: 'casilla', title: `Casilla de ${xi.key}`, prompt: `¿En qué casilla queda la clave ${xi.key}?`,
      spec: numberSpec(Q.of(xi.slot), 'Casilla', [
        { value: Q.of(xi.home), message: `Esa es su casilla de origen, $${xi.key} \\bmod ${m} = ${xi.home}$, pero ya estaba ocupada: hay que buscar otra con ${METHOD_NAME[method]}.` },
        ...(lin ? [{ value: Q.of(lin.ins.find(x => x.key === xi.key)!.slot), message: `Eso sería con sondeo lineal (de una en una). ${METHOD_TEXT[method]}` }] : []),
      ]),
      answerTex: String(xi.slot),
    },
    {
      key: 'revisadas', title: 'Casillas revisadas', prompt: `¿Cuántas casillas se revisan al insertar la clave ${xi.key}, contando la casilla donde queda?`,
      spec: numberSpec(Q.of(worst), 'Casillas', [{ value: Q.of(worst - 1), message: 'Esas son las colisiones (las casillas ocupadas); falta contar la casilla libre donde queda.' }]),
      answerTex: String(worst),
    },
    {
      key: 'clave', title: `Casilla ${s}`, prompt: `¿Qué clave queda en la casilla ${s}?`,
      spec: numberSpec(Q.of(home!), 'Clave', [
        ...res.ins.filter(z => z.home === s && z.key !== home).map(z => ({ value: Q.of(z.key), message: `La casilla de origen de ${z.key} es la ${s}, pero cuando llegó ya estaba ocupada por ${home}: siguió buscando y quedó en la ${z.slot}.` })),
        ...(lin && lin.table[s] !== null && lin.table[s] !== home ? [{ value: Q.of(lin.table[s]!), message: `Eso sería con sondeo lineal. ${METHOD_TEXT[method]}` }] : []),
      ]),
      answerTex: String(home),
    },
  ];
  const given = method === 'dbl' ? [`Paso de cada clave: $h_2(k) = 1 + (k \\bmod ${m - 1})$. Se prueban las casillas $h(k)$, $h(k) + p$, $h(k) + 2p$, …, todas módulo ${m}.`] : method === 'quad' ? [`Se prueban las casillas $h(k)$, $h(k) + 1$, $h(k) + 4$, $h(k) + 9$, …, todas módulo ${m}.`] : [`Si la casilla está ocupada, se prueba la siguiente; después de la casilla ${m - 1} sigue la 0.`];
  return {
    ...base,
    prompt: `Una tabla hash de $m = ${m}$ casillas (de la 0 a la ${m - 1}) usa ${hashText(m)} y resuelve las colisiones con direccionamiento abierto y ${METHOD_NAME[method]}. Se insertan, en este orden, las claves ${keysText(keys)}.`,
    given,
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}&\\text{casilla de } ${xi.key}: ${xi.slot} \\\\ &\\text{casillas revisadas: } ${worst} \\\\ &\\text{en la casilla } ${s}: ${home}\\end{aligned}`,
    hints: [
      `Haz una tabla con las casillas 0 a ${m - 1} y agrega las claves en orden; para cada una, calcula primero $k \\bmod ${m}$.`,
      method === 'lin' ? 'Si la casilla está ocupada, prueba la siguiente, y así hasta encontrar una libre.' : method === 'quad' ? 'Si está ocupada, suma 1, 4, 9… a la casilla de origen (no a la última que probaste), módulo m.' : `Calcula el paso de cada clave, $1 + (k \\bmod ${m - 1})$; si la casilla está ocupada, avanza ese paso, módulo ${m}.`,
    ],
    steps: [
      { text: `${IDEA} ${COLLISION} Con direccionamiento abierto, cada casilla guarda una sola clave: la que choca busca otra. ${METHOD_TEXT[method]}` },
      { text: `${collisionText(res.ins, method).replace(METHOD_TEXT[method], '').trim()} Al insertar ${xi.key} se revisan ${worst} casillas (${triedText(xi)}) y queda en la ${xi.slot}.`, table: insTable(res.ins, m, method) },
      { text: `Así queda la tabla. En la casilla ${s} queda la clave ${home}: su casilla de origen era la ${y.home}, pero estaba ocupada.`, table: finalTable(res.table) },
    ],
  };
}

// ── ht-cost ────────────────────────────────────────────────────────────────────────────────────────

function costEx(r: Rng, t: number, base: Base): Exercise | null {
  const mk = (prompt: string, value: Q, label: string, traps: Trap<Q>[], steps: Step[], hints: string[]): Exercise => ({
    ...base, prompt, answer: numberSpec(value, label, traps), answerTex: value.isInt() ? String(value.n) : value.tex(), hints, steps,
  });
  if (t === 0) {
    if (r.bool(0.5)) {
      const m = any(r, [8, 10, 16, 20, 25, 40, 50]), n = r.int(Math.ceil(m / 4), m - 1), a = Q.of(n, m);
      return mk(
        `Una tabla hash de ${m} casillas guarda ${n} claves. ¿Cuál es su factor de carga $\\alpha$? Escríbelo como fracción o decimal.`,
        a, '$\\alpha$',
        [{ value: Q.of(m, n), message: 'Al revés: $\\alpha = \\frac{n}{m}$, las claves entre las casillas.' }, { value: Q.of(m - n, m), message: 'Esa es la parte de la tabla que está vacía. $\\alpha$ es la parte ocupada.' }],
        [{ text: `El factor de carga es $\\alpha = \\frac{n}{m}$: claves entre casillas. Aquí $\\alpha = \\frac{${n}}{${m}}${a.d === BigInt(m) ? '' : ` = ${a.tex()}`}${Number.isInteger(n * 100 / m) ? ` = ${(n / m).toString()}` : ''}$.` },
          { text: `Quiere decir que la tabla está ocupada en un ${Math.round(n * 1000 / m) / 10} %. Con encadenamiento, $\\alpha$ es el largo promedio de las listas; con direccionamiento abierto nunca pasa de 1, y cuando se acerca a 1 las búsquedas se vuelven lentas.` }],
        ['$\\alpha = \\frac{n}{m}$, con $n$ claves y $m$ casillas.', 'Simplifica la fracción, o divídela para tener un decimal.'],
      );
    }
    const [lim, limTex] = any(r, [[0.75, '0.75'], [0.5, '0.5']] as const);
    const m = lim === 0.75 ? any(r, [10, 12, 14, 16, 18, 20, 30]) : any(r, [11, 13, 15, 17, 20]);
    const max = Math.floor(lim * m);
    const exact = max === lim * m;
    return mk(
      `Una tabla hash de ${m} casillas se agranda (rehash) en cuanto su factor de carga $\\alpha = \\frac{n}{m}$ pasaría de ${limTex}. ¿Cuántas claves puede guardar como máximo sin agrandarse?`,
      Q.of(max), 'Claves',
      [{ value: Q.of(max + 1), message: `Con ${max + 1} claves, $\\alpha = \\frac{${max + 1}}{${m}}$, que ya pasa de ${limTex}.` }, ...(max > 1 ? [{ value: Q.of(max - 1), message: `Con ${max} claves todavía cabe: $\\frac{${max}}{${m}} \\le ${limTex}$.` }] : [])],
      [{ text: `Se busca el mayor $n$ con $\\frac{n}{${m}} \\le ${limTex}$, es decir, $n \\le ${limTex} \\cdot ${m} = ${lim * m}$.${exact ? '' : ` Como $n$ es entero, $n = ${max}$.`}` },
        { text: `Comprobación: con ${max} claves, $\\alpha = \\frac{${max}}{${m}} \\le ${limTex}$; con ${max + 1}, $\\alpha = \\frac{${max + 1}}{${m}} > ${limTex}$ y la tabla se agranda.` }],
      [`El factor de carga debe quedar en ${limTex} o menos: $\\frac{n}{${m}} \\le ${limTex}$.`, 'Despeja $n$ y quédate con el entero más grande que lo cumple.'],
    );
  }
  if (t === 1) {
    // Encadenamiento: promedio de comparaciones.
    const m = any(r, [5, 7]), n = r.int(6, 9), keys = keysOf(r, n), b = chains(keys, m);
    if (Math.max(...b.map(x => x.length)) < 3) return null;
    const rows = b.map((l, i) => [String(i), l.length ? `$${l.join(' \\to ')}$` : 'vacía']);
    const tableStep: Step = { text: `${COLLISION} Con encadenamiento cada clave se agrega al final de la lista de su casilla $h(k) = k \\bmod ${m}$. Así queda la tabla:`, table: { head: ['Casilla', 'Lista'], rows } };
    if (r.bool(0.65)) {
      const total = b.reduce((s, l) => s + (l.length * (l.length + 1)) / 2, 0), avg = Q.of(total, n);
      const sums = b.filter(l => l.length).map(l => l.map((_, i) => i + 1).join(' + '));
      return mk(
        `Una tabla hash de $m = ${m}$ casillas usa $h(k) = k \\bmod ${m}$ y encadenamiento (cada clave se agrega al final de la lista de su casilla). Se insertan, en este orden, las claves ${keysText(keys)}. Buscar una clave recorre la lista de su casilla desde el principio, comparando con cada clave. Si se busca cada una de las ${n} claves una vez, ¿cuántas comparaciones se hacen en promedio? Escríbelo como fracción o decimal.`,
        avg, 'Comparaciones',
        [{ value: Q.of(n, m), message: 'Ese es el factor de carga $\\alpha$, el largo promedio de las listas: lo que cuesta buscar una clave que no está. Una clave que está se encuentra a la mitad del camino, más o menos.' },
          { value: Q.of(Math.max(...b.map(x => x.length))), message: 'Ese es el peor caso, la lista más larga. Se pide el promedio de todas las claves.' }],
        [tableStep,
          { text: `Encontrar la primera clave de una lista cuesta 1 comparación, la segunda 2, y así. Sumando por casilla: ${sums.map(s2 => `$${s2}$`).join(', ')}; en total, ${total} comparaciones para ${n} claves: $\\frac{${total}}{${n}}${avg.d === BigInt(n) ? '' : ` = ${avg.tex()}`}$.` },
          { text: (() => {
            const est = Q.ONE.add(Q.of(n, 2 * m)), cmp = avg.sub(est).sign();
            return `La fórmula del promedio cuando las claves se reparten parejo es $1 + \\frac{\\alpha}{2} = 1 + \\frac{${n}}{${2 * m}} = ${est.tex()}$ (aquí $\\alpha = \\frac{${n}}{${m}}$). ${cmp === 0 ? 'Sale justo lo mismo.' : `Aquí sale un poco ${cmp > 0 ? 'más' : 'menos'}, porque las listas ${cmp > 0 ? 'no quedaron parejas: una larga cuesta más que dos cortas' : 'quedaron más parejas de lo que da la fórmula'}.`}`;
          })() }],
        ['Haz la tabla: la lista de cada casilla en el orden en que llegaron las claves.', 'La clave que está en la posición $j$ de su lista cuesta $j$ comparaciones. Suma todas y divide entre el número de claves.'],
      );
    }
    const avg = Q.of(n, m);
    return mk(
      `Una tabla hash de $m = ${m}$ casillas usa $h(k) = k \\bmod ${m}$ y encadenamiento. Se insertan, en este orden, las claves ${keysText(keys)}. Buscar una clave que no está recorre toda la lista de su casilla. Si la clave buscada puede caer en cualquier casilla con la misma probabilidad, ¿cuántas comparaciones se hacen en promedio? Escríbelo como fracción o decimal.`,
      avg, 'Comparaciones',
      [{ value: Q.of(b.reduce((s, l) => s + (l.length * (l.length + 1)) / 2, 0), n), message: 'Ese es el promedio para las claves que sí están. Una que no está recorre la lista completa.' }, { value: Q.of(Math.max(...b.map(x => x.length))), message: 'Ese es el peor caso. Se pide el promedio de las casillas.' }],
      [tableStep,
        { text: `Si la clave cae en la casilla $i$, hace tantas comparaciones como claves tiene esa lista: ${b.map(l => l.length).join(', ')}. El promedio de las ${m} casillas: $\\frac{${b.map(l => l.length).join(' + ')}}{${m}} = \\frac{${n}}{${m}}${avg.d === BigInt(m) ? '' : ` = ${avg.tex()}`}$.` },
        { text: `Es justo el factor de carga $\\alpha = \\frac{n}{m}$: la suma de los largos de las listas es el número de claves. Por eso, con encadenamiento, buscar cuesta $O(1 + \\alpha)$ y conviene que $\\alpha$ no crezca.` }],
      ['Haz la tabla y cuenta cuántas claves tiene la lista de cada casilla.', 'Promedia esos largos sobre todas las casillas, también las vacías (cuestan 0).'],
    );
  }
  if (t === 2) {
    // Sondeo lineal: promedio de casillas revisadas, o las de una clave que no está.
    const m = any(r, [7, 10, 11]), n = Math.min(r.int(5, 7), m - 2), keys = keysOf(r, n), res = openInsert(keys, m, 'lin');
    if (!res || res.ins.reduce((s, x) => s + x.tried.length - 1, 0) < 3) return null;
    const tblStep: Step = { text: `${COLLISION} ${METHOD_TEXT.lin} Al insertar:`, table: insTable(res.ins, m, 'lin') };
    if (r.bool(0.6)) {
      const total = res.ins.reduce((s, x) => s + x.tried.length, 0), avg = Q.of(total, n);
      return mk(
        `Una tabla hash de $m = ${m}$ casillas usa $h(k) = k \\bmod ${m}$ y sondeo lineal. Se insertan, en este orden, las claves ${keysText(keys)}. Si se busca cada una de las ${n} claves una vez, ¿cuántas casillas se revisan en promedio? Escríbelo como fracción o decimal.`,
        avg, 'Casillas',
        [{ value: Q.of(total - n, n), message: 'Eso cuenta solo las casillas ocupadas por otras claves; también se revisa la casilla donde está la clave buscada.' }, { value: Q.ONE, message: 'Eso sería sin colisiones. Las claves que chocaron están más lejos de su casilla.' }],
        [tblStep,
          { text: `Buscar una clave revisa las mismas casillas que se revisaron al insertarla: ${res.ins.map(x => x.tried.length).join(' + ')} = ${total}. El promedio: $\\frac{${total}}{${n}}${avg.d === BigInt(n) ? '' : ` = ${avg.tex()}`}$.` },
          { text: 'Cuanto más llena está la tabla, más largas se hacen las rachas de casillas ocupadas seguidas y más casillas se revisan: por eso se agranda antes de llenarse.' }],
        ['Inserta las claves en orden y anota cuántas casillas revisa cada una, contando donde queda.', 'Buscar una clave que está revisa las mismas casillas que se revisaron al insertarla.'],
      );
    }
    const cands = Array.from({ length: 99 }, (_, i) => i + 1).filter(x => !keys.includes(x) && searchLin(res.table, x).probes >= 3);
    if (!cands.length) return null;
    const q = any(r, cands), s = searchLin(res.table, q);
    return mk(
      `Una tabla hash de $m = ${m}$ casillas usa $h(k) = k \\bmod ${m}$ y sondeo lineal. Se insertan, en este orden, las claves ${keysText(keys)}. ¿Cuántas casillas se revisan al buscar la clave ${q}, que no está, contando la casilla vacía donde termina la búsqueda?`,
      Q.of(s.probes), 'Casillas',
      [{ value: Q.ONE, message: `La casilla ${q % m} no está vacía: la búsqueda sigue con la siguiente hasta encontrar una vacía.` }, { value: Q.of(s.probes - 1), message: 'Falta contar la casilla vacía donde termina la búsqueda.' }],
      [tblStep,
        { text: `Así queda la tabla. La búsqueda de ${q} empieza en $${q} \\bmod ${m} = ${q % m}$ y sigue mientras encuentre otras claves: revisa ${s.tried.join(' → ')}. La casilla ${s.tried[s.tried.length - 1]} está vacía, así que ${q} no está: ${s.probes} casillas.`, table: finalTable(res.table) },
        { text: 'Una casilla vacía basta para saber que la clave no está: si estuviera, habría quedado ahí o antes. (Por eso, al borrar en direccionamiento abierto, la casilla se marca como borrada en vez de dejarla vacía.)' }],
      ['Haz la tabla con sondeo lineal.', 'La búsqueda revisa casillas seguidas desde $h(k)$ hasta encontrar una vacía.'],
    );
  }
  // Difícil: rehash.
  const m = any(r, [5, 7]), lim = 0.75, max = Math.floor(lim * m), m2 = nextPrime(2 * m);
  const n = max + 1 + r.int(0, 1), keys = keysOf(r, n), old = openInsert(keys.slice(0, max), m, 'lin');
  if (!old) return null;
  const order = old.table.filter((x): x is number => x !== null);
  const re = openInsert([...order, ...keys.slice(max)], m2, 'lin');
  if (!re) return null;
  const naive = openInsert(keys, m2, 'lin')!;
  // Una clave vieja que cambia de lugar respecto del orden de llegada, o que choca en la tabla nueva.
  const cands = order.filter(k => re.ins.find(x => x.key === k)!.tried.length > 1 || naive.ins.find(x => x.key === k)!.slot !== re.ins.find(x => x.key === k)!.slot);
  if (!cands.length) return null;
  const xk = any(r, cands), xi = re.ins.find(x => x.key === xk)!;
  const oldSlot = old.table.indexOf(xk), naiveSlot = naive.ins.find(x => x.key === xk)!.slot;
  const parts: ProofPart[] = [
    { key: 'm', title: 'Tamaño nuevo', prompt: 'El número de casillas de la tabla nueva.', spec: numberSpec(Q.of(m2), '$m$', [...(2 * m !== m2 ? [{ value: Q.of(2 * m), message: `${2 * m} no es primo: se toma el primer primo que sea al menos el doble, ${m2}.` }] : [])]), answerTex: String(m2) },
    {
      key: 'casilla', title: `Casilla de ${xk}`, prompt: `¿En qué casilla de la tabla nueva queda la clave ${xk}?`,
      spec: numberSpec(Q.of(xi.slot), 'Casilla', [
        { value: Q.of(oldSlot), message: `Esa era su casilla en la tabla vieja. Con $m = ${m2}$, la función hash cambia: $h(k) = k \\bmod ${m2}$, y todas las claves se vuelven a insertar.` },
        ...(naiveSlot !== xi.slot ? [{ value: Q.of(naiveSlot), message: 'Así quedaría si se reinsertaran en el orden en que llegaron. El rehash recorre la tabla vieja de la casilla 0 a la última.' }] : []),
      ]),
      answerTex: String(xi.slot),
    },
  ];
  return {
    ...base,
    prompt: `Una tabla hash empieza con $m = ${m}$ casillas, usa $h(k) = k \\bmod m$ y sondeo lineal, y se agranda en cuanto su factor de carga $\\alpha = \\frac{n}{m}$ pasaría de 0.75. Se insertan, en este orden, las claves ${keysText(keys)}.`,
    given: [
      `Al agrandarse, la tabla nueva tiene como tamaño el primer número primo que sea al menos el doble de $m$.`,
      `Las claves de la tabla vieja se insertan otra vez en la nueva (con la nueva $h(k)$), en el orden de sus casillas, de la 0 a la última; después se inserta la clave que provocó el rehash y las que siguen.`,
    ],
    answer: { kind: 'proof', parts, multi: true },
    answerTex: `\\begin{aligned}&m = ${m2} \\\\ &\\text{casilla de } ${xk}: ${xi.slot}\\end{aligned}`,
    hints: [
      `Con $m = ${m}$ caben ${max} claves ($\\frac{${max}}{${m}} \\le 0.75$); la siguiente provoca el rehash.`,
      `Llena la tabla vieja, léela de la casilla 0 a la ${m - 1} y vuelve a insertar esas claves con $h(k) = k \\bmod m$ nueva.`,
    ],
    steps: [
      { text: `Con $m = ${m}$ caben ${max} claves: $\\frac{${max}}{${m}} \\le 0.75$ pero $\\frac{${max + 1}}{${m}} > 0.75$. Las primeras ${max} (${keysText(keys.slice(0, max))}) quedan así:`, table: insTable(old.ins, m, 'lin') },
      { text: `Al insertar ${keys[max]} la tabla se agranda: el doble de ${m} es ${2 * m}${2 * m === m2 ? ', que es primo' : `, que no es primo; el primer primo desde ahí es ${m2}`}. Se reinsertan las claves viejas en el orden de sus casillas (${keysText(order)}) y después ${keysText(keys.slice(max))}, con $h(k) = k \\bmod ${m2}$:`, table: insTable(re.ins, m2, 'lin') },
      { text: `La clave ${xk} queda en la casilla ${xi.slot} de la tabla nueva (en la vieja estaba en la ${oldSlot}). Por eso el rehash cuesta $O(n)$: todas las claves cambian de lugar. Se hace pocas veces (cada vez que la tabla se duplica), así que en promedio insertar sigue costando $O(1)$.`, table: finalTable(re.table) },
    ],
  };
}

// ── Generadores ────────────────────────────────────────────────────────────────────────────────────

const gen = (id: string, title: string, description: string, f: (r: Rng, t: number, base: Base) => Exercise | null): Generator => ({
  id, topic: 'hashing', title, description,
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) { const ex = f(r, d, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 200; i++) { const ex = f(r, 0, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
});

export const htTrace = gen('ht-trace', 'Rastreo con una tabla hash',
  'Qué imprime un programa con una tabla hash de direccionamiento abierto en un arreglo: insertar con sondeo lineal, con una colisión (básico) o varias, con vuelta a la casilla 0 (normal); buscar una clave contando las casillas que revisa o regresando su casilla (intermedio), y sondeo cuadrático o doble hash (difícil).',
  traceEx);
export const htPlace = gen('ht-place', '¿Dónde queda cada clave?',
  'Insertar claves con h(k) = k mod m: con encadenamiento, la casilla de una clave, la lista más larga y el factor de carga (básico); con sondeo lineal (normal), cuadrático (intermedio) o doble hash (difícil), la casilla de una clave, cuántas casillas se revisan y qué clave queda en una casilla.',
  placeEx);
export const htCost = gen('ht-cost', 'Factor de carga y rehash',
  'El costo de una tabla hash: el factor de carga y cuántas claves caben antes de agrandarla (básico); el promedio de comparaciones al buscar con encadenamiento (normal) y las casillas que se revisan con sondeo lineal (intermedio), y el rehash: el tamaño de la tabla nueva y dónde queda una clave en ella (difícil).',
  costEx);

export const hashGenerators: readonly Generator[] = [htTrace, htPlace, htCost];

export const _test = { openInsert, searchLin, chains, nextPrime, probe, step2, traceProgram };
