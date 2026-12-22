// Programación 3, Unidad 10 (0.84.0): ordenamientos avanzados. Programación 2 ya rastrea mergesort (cada tramo después
// de mezclarlo) y quicksort con el último elemento como pivote (divide y vencerás); aquí se estudia lo que falta: la
// mezcla y sus comparaciones, mergesort de abajo hacia arriba (sin recursión), quicksort con el pivote del centro y dos
// índices que se cruzan, el peor caso de quicksort y los ordenamientos lineales (por conteo y radix), que no comparan.
//
// - so-trace: qué imprime un programa: mezclar dos arreglos ordenados contando comparaciones (básico), mergesort de
//   abajo hacia arriba, que imprime el arreglo después de cada pasada (normal), quicksort con el pivote del centro, que
//   imprime el tramo, el pivote y el arreglo después de cada partición (intermedio), y radix sort por dígitos, del de las
//   unidades al más alto, con un conteo estable (difícil). Las trampas son la salida del mismo programa con el error
//   típico: olvidar copiar lo que sobra, detener las pasadas en n / 2 o saltarse el tramo incompleto, tomar el primer
//   elemento como pivote u ordenar primero la parte derecha, colocar de izquierda a derecha (no estable) o empezar por
//   el dígito más alto.
// - so-step: sin programa, a mano: mezclar dos listas (básico), las mezclas y comparaciones de mergesort (normal), una
//   partición con el pivote del centro (intermedio) y el ordenamiento por conteo con sumas acumuladas (difícil).
// - so-cost: sin programa, el costo: las comparaciones al mezclar (básico), mergesort: niveles, mezclas y peor caso
//   (normal), quicksort: las comparaciones y el peor caso con un arreglo ya ordenado (intermedio), y radix sort contra
//   mergesort (difícil).
//
// Los programas usan arreglos de enteros y funciones, así que están en los cinco lenguajes (C incluido).
import type { Exercise, Generator, ProofPart, Step, Trap } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { Q } from '../../core/numbers/rational';
import { arr, aset, astep, at, bin, call, decl, exec, fn, int, print, ret, run, set, step, v, zeros, type Expr, type Func, type Program, type Stmt } from '../programming/lang';
import { c, numberSpec, outputExercise, type Base } from '../programming/shared';

/** Elemento al azar sin la inclinación de SimpleRng.pick (que favorece al primero). */
const any = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r.next() * xs.length)];
const N = v('n'), I = v('i'), J = v('j'), K = v('k');
const whileS = (cond: Expr, body: Stmt[]): Stmt => ({ k: 'while', c: cond, body });
const iff = (cond: Expr, then: Stmt[], els?: Stmt[]): Stmt => (els ? { k: 'if', c: cond, then, els } : { k: 'if', c: cond, then });
const forS = (init: Stmt, cond: Expr, upd: Stmt, body: Stmt[]): Stmt => ({ k: 'for', init, c: cond, upd, body });
const forTo = (name: string, lim: Expr, body: Stmt[]): Stmt => forS(decl('int', [name, int(0)]), bin('<', v(name), lim), step(name), body);
const add = (a: Expr, b: Expr) => bin('+', a, b);
const sub = (a: Expr, b: Expr) => bin('-', a, b);
const printArr = (name: string, n: Expr): Stmt[] => [forTo('k', n, [print(false, at(name, K), ' ')]), print(true)];
const outOf = (p: Program) => run(p, { maxSteps: 400000 }).out.replace(/\n+$/, '');
const list = (xs: readonly number[]) => xs.join(', ');
const code = (xs: readonly number[]) => c(xs.join(' '));
/** n números distintos de [lo, hi]. */
const distinct = (r: Rng, n: number, lo: number, hi: number): number[] => r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n);
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);
const log2c = (n: number) => { let k = 0; while (2 ** k < n) k++; return k; };

const MERGE_TEXT = 'Mezclar dos listas ordenadas: se compara el primero que queda de cada una y pasa el menor al resultado; cuando una lista se acaba, lo que queda de la otra se copia sin comparar (ya está ordenado).';

// ── Simuladores ────────────────────────────────────────────────────────────────────────────────────

interface MergeRow { x: number; y: number; take: number }
/** Mezcla de dos listas ordenadas: el resultado, las comparaciones y lo que se copia al final. */
function merge2(a: readonly number[], b: readonly number[]) {
  const out: number[] = [];
  let i = 0, j = 0, comps = 0;
  while (i < a.length && j < b.length) { comps++; out.push(a[i] <= b[j] ? a[i++] : b[j++]); }
  const rest = [...a.slice(i), ...b.slice(j)];
  out.push(...rest);
  return { out, comps, rest };
}
/** Las comparaciones de la mezcla, con los dos valores comparados (para la tabla). */
function mergeRows(a: readonly number[], b: readonly number[]): MergeRow[] {
  const rows: MergeRow[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const x = a[i], y = b[j];
    if (x <= y) i++; else j++;
    rows.push({ x, y, take: Math.min(x, y) });
  }
  return rows;
}

interface MergeRec { lo: number; mid: number; hi: number; left: number[]; right: number[]; comps: number; after: number[] }
/** Mezcla los tramos a[lo..mid] y a[mid+1..hi] en su lugar. */
function mergeAt(a: number[], lo: number, mid: number, hi: number): MergeRec {
  const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1), m = merge2(left, right);
  for (let k = 0; k < m.out.length; k++) a[lo + k] = m.out[k];
  return { lo, mid, hi, left, right, comps: m.comps, after: [...a] };
}
/** Mergesort recursivo (mid = (lo + hi) / 2): las mezclas en el orden en que se hacen. */
function topDown(xs: readonly number[]): MergeRec[] {
  const a = [...xs], recs: MergeRec[] = [];
  const go = (lo: number, hi: number) => { if (lo >= hi) return; const mid = Math.floor((lo + hi) / 2); go(lo, mid); go(mid + 1, hi); recs.push(mergeAt(a, lo, mid, hi)); };
  go(0, a.length - 1);
  return recs;
}
type BuVariant = 'ok' | 'half' | 'skip';
/** Mergesort de abajo hacia arriba: las pasadas (w = 1, 2, 4, …) con sus mezclas. */
function bottomUp(xs: readonly number[], w0: BuVariant = 'ok') {
  const a = [...xs], n = a.length, passes: { w: number; merges: MergeRec[]; after: number[] }[] = [];
  for (let w = 1; w0 === 'half' ? w < Math.floor(n / 2) : w < n; w *= 2) {
    const merges: MergeRec[] = [];
    for (let lo = 0; w0 === 'skip' ? lo + 2 * w <= n : lo < n - w; lo += 2 * w) merges.push(mergeAt(a, lo, lo + w - 1, Math.min(lo + 2 * w - 1, n - 1)));
    passes.push({ w, merges, after: [...a] });
  }
  return passes;
}

interface PartRec { lo: number; hi: number; p: number; swaps: [number, number, number, number][]; i: number; j: number; after: number[] }
type QsVariant = 'ok' | 'first' | 'right';
/** Un intercambio para las tablas; con i = j el número se cambia consigo mismo. */
const swapText = (x: [number, number, number, number]) => (x[0] === x[1] ? `${x[2]} consigo mismo (i = j)` : `${x[2]} ↔ ${x[3]}`);
/** Quicksort con el pivote del centro y dos índices (i sube, j baja, se intercambian y se cruzan). */
function quickCentral(xs: readonly number[], w: QsVariant = 'ok'): PartRec[] {
  const a = [...xs], recs: PartRec[] = [];
  const go = (lo: number, hi: number) => {
    let i = lo, j = hi;
    const p = a[w === 'first' ? lo : Math.floor((lo + hi) / 2)], swaps: PartRec['swaps'] = [];
    while (i <= j) {
      while (a[i] < p) i++;
      while (a[j] > p) j--;
      if (i <= j) { swaps.push([i, j, a[i], a[j]]); [a[i], a[j]] = [a[j], a[i]]; i++; j--; }
    }
    recs.push({ lo, hi, p, swaps, i, j, after: [...a] });
    if (w === 'right') { if (i < hi) go(i, hi); if (lo < j) go(lo, j); } else { if (lo < j) go(lo, j); if (i < hi) go(i, hi); }
  };
  go(0, a.length - 1);
  return recs;
}
/** Quicksort con el último elemento como pivote (Lomuto): cada partición con sus comparaciones. */
function quickLast(xs: readonly number[]) {
  const a = [...xs], recs: { lo: number; hi: number; p: number; comps: number; pos: number }[] = [];
  const go = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const p = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) if (a[j] < p) { [a[i], a[j]] = [a[j], a[i]]; i++; }
    [a[i], a[hi]] = [a[hi], a[i]];
    recs.push({ lo, hi, p, comps: hi - lo, pos: i });
    go(lo, i - 1); go(i + 1, hi);
  };
  go(0, a.length - 1);
  return recs;
}
type RxVariant = 'ok' | 'fwd' | 'msd';
const digit = (x: number, e: number) => Math.floor(x / e) % 10;
/** Radix sort (base 10): una pasada estable por dígito; `buckets` dice qué números quedaron con cada dígito. */
function radix(xs: readonly number[], digits: number, w: RxVariant = 'ok') {
  let a = [...xs];
  const es = Array.from({ length: digits }, (_, k) => 10 ** k);
  if (w === 'msd') es.reverse();
  const passes: { e: number; buckets: number[][]; after: number[] }[] = [];
  for (const e of es) {
    const cnt = Array(10).fill(0);
    for (const x of a) cnt[digit(x, e)]++;
    for (let d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
    const out = Array(a.length).fill(0);
    if (w === 'fwd') for (let i = 0; i < a.length; i++) { const d = digit(a[i], e); cnt[d]--; out[cnt[d]] = a[i]; }
    else for (let i = a.length - 1; i >= 0; i--) { const d = digit(a[i], e); cnt[d]--; out[cnt[d]] = a[i]; }
    const buckets = Array.from({ length: 10 }, (_, d) => out.filter(x => digit(x, e) === d));
    a = out;
    passes.push({ e, buckets, after: [...a] });
  }
  return passes;
}
/** Ordenamiento por conteo con sumas acumuladas (estable). */
function counting(xs: readonly number[], k: number) {
  const cnt = Array(k + 1).fill(0);
  for (const x of xs) cnt[x]++;
  const acc = cnt.map((_, i) => cnt.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return { cnt, acc };
}

// ── so-trace: los programas ────────────────────────────────────────────────────────────────────────

type Mode = 'merge' | 'bottom' | 'quick' | 'radix';
interface TraceCfg { mode: Mode; a: number[]; b?: number[]; digits?: number }
interface Variant { notail?: boolean; bu?: BuVariant; qs?: QsVariant; rx?: RxVariant }

const AP: ['int[]', string] = ['int[]', 'a'];
const swap = (x: Expr, y: Expr): Stmt[] => [decl('int', ['t', at('a', x)]), aset('a', x, at('a', y)), aset('a', y, v('t'))];

/** mezclar(a, lo, mid, hi) en su lugar, con el arreglo auxiliar `aux` de n casillas. */
function mergeInPlace(n: number): Func {
  return fn('mezclar', 'void', [AP, ['int', 'lo'], ['int', 'mid'], ['int', 'hi']], [
    zeros('aux', n),
    decl('int', ['i', v('lo')], ['j', add(v('mid'), int(1))], ['t', int(0)]),
    whileS(bin('&&', bin('<=', I, v('mid')), bin('<=', J, v('hi'))), [
      iff(bin('<=', at('a', I), at('a', J)), [aset('aux', v('t'), at('a', I)), step('i')], [aset('aux', v('t'), at('a', J)), step('j')]),
      step('t'),
    ]),
    whileS(bin('<=', I, v('mid')), [aset('aux', v('t'), at('a', I)), step('i'), step('t')]),
    whileS(bin('<=', J, v('hi')), [aset('aux', v('t'), at('a', J)), step('j'), step('t')]),
    forTo('k', v('t'), [aset('a', add(v('lo'), K), at('aux', K))]),
  ]);
}

function traceProgram(g: TraceCfg, w: Variant = {}): Program {
  const n = g.a.length;
  if (g.mode === 'merge') {
    const b = g.b!, nb = b.length;
    const f = fn('mezclar', 'int', [AP, ['int', 'na'], ['int[]', 'b'], ['int', 'nb'], ['int[]', 'c']], [
      decl('int', ['i', int(0)], ['j', int(0)], ['k', int(0)], ['comps', int(0)]),
      whileS(bin('&&', bin('<', I, v('na')), bin('<', J, v('nb'))), [
        step('comps'),
        iff(bin('<=', at('a', I), at('b', J)), [aset('c', K, at('a', I)), step('i')], [aset('c', K, at('b', J)), step('j')]),
        step('k'),
      ]),
      ...(w.notail ? [] : [
        whileS(bin('<', I, v('na')), [aset('c', K, at('a', I)), step('i'), step('k')]),
        whileS(bin('<', J, v('nb')), [aset('c', K, at('b', J)), step('j'), step('k')]),
      ]),
      ret(v('comps')),
    ]);
    return {
      funcs: [f],
      main: [
        arr('a', g.a), arr('b', b), zeros('c', n + nb),
        decl('int', ['comps', call('mezclar', v('a'), int(n), v('b'), int(nb), v('c'))]),
        ...printArr('c', int(n + nb)),
        print(true, 'comparaciones: ', v('comps')),
      ],
    };
  }
  if (g.mode === 'bottom') {
    const bu = w.bu ?? 'ok', W = v('w'), LO = v('lo');
    return {
      funcs: [mergeInPlace(n)],
      main: [
        decl('int', ['n', int(n)]), arr('a', g.a),
        forS(decl('int', ['w', int(1)]), bin('<', W, bu === 'half' ? bin('/', N, int(2)) : N), set('w', int(2), '*='), [
          forS(decl('int', ['lo', int(0)]), bu === 'skip' ? bin('<=', add(LO, bin('*', int(2), W)), N) : bin('<', LO, sub(N, W)), set('lo', bin('*', int(2), W), '+='), [
            decl('int', ['hi', sub(add(LO, bin('*', int(2), W)), int(1))]),
            iff(bin('>', v('hi'), sub(N, int(1))), [set('hi', sub(N, int(1)))]),
            exec('mezclar', v('a'), LO, sub(add(LO, W), int(1)), v('hi')),
          ]),
          print(false, 'w=', W, ': '),
          ...printArr('a', N),
        ]),
      ],
    };
  }
  if (g.mode === 'quick') {
    const qs = w.qs ?? 'ok', LO = v('lo'), HI = v('hi');
    const left = iff(bin('<', LO, J), [exec('quick', v('a'), v('n'), LO, J)]);
    const right = iff(bin('<', I, HI), [exec('quick', v('a'), v('n'), I, HI)]);
    const f = fn('quick', 'void', [AP, ['int', 'n'], ['int', 'lo'], ['int', 'hi']], [
      decl('int', ['i', LO], ['j', HI], ['p', at('a', qs === 'first' ? LO : bin('/', add(LO, HI), int(2)))]),
      whileS(bin('<=', I, J), [
        whileS(bin('<', at('a', I), v('p')), [step('i')]),
        whileS(bin('>', at('a', J), v('p')), [step('j', '--')]),
        iff(bin('<=', I, J), [...swap(I, J), step('i'), step('j', '--')]),
      ]),
      print(false, LO, '-', HI, ' p=', v('p'), ': '),
      ...printArr('a', N),
      ...(qs === 'right' ? [right, left] : [left, right]),
    ]);
    return { funcs: [f], main: [decl('int', ['n', int(n)]), arr('a', g.a), exec('quick', v('a'), N, int(0), sub(N, int(1)))] };
  }
  // Radix sort.
  const rx = w.rx ?? 'ok', E = v('e'), D = v('d'), top = 10 ** (g.digits! - 1);
  const dig = (x: Expr) => bin('%', bin('/', x, E), int(10));
  const place: Stmt[] = [decl('int', ['d', dig(at('a', I))]), astep('cuenta', D, '--'), aset('sal', at('cuenta', D), at('a', I))];
  const f = fn('pasada', 'void', [AP, ['int', 'n'], ['int', 'e']], [
    zeros('cuenta', 10), zeros('sal', n),
    forTo('i', N, [astep('cuenta', dig(at('a', I)))]),
    forS(decl('int', ['d', int(1)]), bin('<', D, int(10)), step('d'), [aset('cuenta', D, at('cuenta', sub(D, int(1))), '+=')]),
    rx === 'fwd'
      ? forTo('i', N, place)
      : forS(decl('int', ['i', sub(N, int(1))]), bin('>=', I, int(0)), step('i', '--'), place),
    forTo('i', N, [aset('a', I, at('sal', I))]),
  ]);
  const loop = rx === 'msd'
    ? forS(decl('int', ['e', int(top)]), bin('>', E, int(0)), set('e', bin('/', E, int(10))), [])
    : forS(decl('int', ['e', int(1)]), bin('<=', E, int(top)), set('e', int(10), '*='), []);
  if (loop.k === 'for') loop.body = [exec('pasada', v('a'), N, E), print(false, 'e=', E, ': '), ...printArr('a', N)];
  return { funcs: [f], main: [decl('int', ['n', int(n)]), arr('a', g.a), loop] };
}

function traceCfg(r: Rng, t: number): TraceCfg | null {
  if (t === 0) {
    const na = r.int(3, 5), nb = r.int(3, 5), vals = distinct(r, na + nb, 1, 40);
    const a = sorted(vals.slice(0, na)), b = sorted(vals.slice(na)), m = merge2(a, b);
    if (m.rest.length < 2 || m.comps < 3) return null;
    return { mode: 'merge', a, b };
  }
  if (t === 1) {
    const n = any(r, [5, 6, 7]), a = distinct(r, n, 1, 40);
    const p = bottomUp(a);
    if (p[0].after.join() === a.join() || p.some((x, k) => k > 0 && x.after.join() === p[k - 1].after.join())) return null;
    return { mode: 'bottom', a };
  }
  if (t === 2) {
    const n = r.int(6, 7), a = distinct(r, n, 1, 40), recs = quickCentral(a);
    if (recs.length < 3 || recs.length > 5 || recs[0].swaps.length < 2) return null;
    return { mode: 'quick', a };
  }
  const digits = r.bool(0.5) ? 2 : 3, n = r.int(6, 7);
  const a = distinct(r, n, digits === 2 ? 10 : 100, digits === 2 ? 99 : 999);
  // Que haya dígitos repetidos en cada pasada (si no, la estabilidad no se nota).
  const ps = radix(a, digits);
  if (ps.some(p => !p.buckets.some(b => b.length >= 2))) return null;
  return { mode: 'radix', a, digits };
}

function traceEx(r: Rng, t: number, base: Base): Exercise | null {
  const g = traceCfg(r, t);
  if (!g) return null;
  const p = traceProgram(g), good = outOf(p), n = g.a.length;
  const traps: { expected: string; message: string }[] = [];
  const addT = (expected: string, message: string) => { if (expected !== good && !traps.some(x => x.expected === expected)) traps.push({ expected, message }); };
  if (g.mode === 'merge') {
    addT(outOf(traceProgram(g, { notail: true })), `Cuando una de las dos listas se acaba, los dos ${c('while')} del final copian lo que queda de la otra; sin ellos, esas casillas de ${c('c')} se quedarían en 0.`);
    addT(good.replace(/comparaciones: \d+/, `comparaciones: ${n + g.b!.length}`), `${c('comps')} solo cuenta las vueltas del primer ${c('while')}, cuando quedan elementos en las dos listas; lo que sobra se copia sin comparar.`);
  }
  if (g.mode === 'bottom') {
    addT(outOf(traceProgram(g, { bu: 'half' })), `El ciclo sigue mientras ${c('w < n')}: la última pasada mezcla dos tramos aunque el segundo sea más corto. Con ${c('w < n / 2')} el arreglo puede quedar sin ordenar.`);
    addT(outOf(traceProgram(g, { bu: 'skip' })), `El tramo de la derecha puede ser incompleto: ${c('hi')} se recorta a ${c('n - 1')}. Esa salida se salta las mezclas con un tramo incompleto.`);
  }
  if (g.mode === 'quick') {
    addT(outOf(traceProgram(g, { qs: 'first' })), `El pivote es el elemento del centro del tramo, ${c('a[(lo + hi) / 2]')}, no el primero.`);
    addT(outOf(traceProgram(g, { qs: 'right' })), `Después de partir, ${c('quick')} ordena primero la parte izquierda (${c('lo')} a ${c('j')}) y después la derecha (${c('i')} a ${c('hi')}); las líneas salen en ese orden.`);
  }
  if (g.mode === 'radix') {
    addT(outOf(traceProgram(g, { rx: 'fwd' })), `La colocación recorre el arreglo de derecha a izquierda (${c('i')} baja desde ${c('n - 1')}): así, entre los que tienen el mismo dígito, el último va al último lugar y no cambia su orden (es estable). Esa salida coloca de izquierda a derecha.`);
    addT(outOf(traceProgram(g, { rx: 'msd' })), `${c('e')} empieza en 1: la primera pasada ordena por las unidades y la última por el dígito más alto, que así decide al final. Esa salida empieza por el dígito más alto.`);
  }

  const steps = (): Step[] => {
    if (g.mode === 'merge') {
      const b = g.b!, m = merge2(g.a, b), rows = mergeRows(g.a, b);
      return [
        { text: `${MERGE_TEXT} ${c('mezclar')} cuenta en ${c('comps')} las vueltas del primer ${c('while')}, una comparación cada una:`, table: { head: ['Vuelta', 'Compara', 'Pasa a c'], rows: rows.map((x, k) => [String(k + 1), `${x.x} con ${x.y}`, String(x.take)]) } },
        { text: `Después se copia, sin comparar, lo que queda: ${list(m.rest)}. El arreglo ${c('c')} queda ${code(m.out)} y hubo ${m.comps} comparaciones (menos que los ${n + b.length} elementos).` },
      ];
    }
    if (g.mode === 'bottom') {
      const ps = bottomUp(g.a);
      return [
        { text: `Mergesort de abajo hacia arriba no usa recursión: primero mezcla los tramos de 1 elemento de dos en dos (${c('w = 1')}), luego los de 2 (${c('w = 2')}), los de 4, y así, mientras ${c('w < n')}. Cada mezcla junta ${c('a[lo..lo+w-1]')} con ${c('a[lo+w..hi]')}; el último tramo puede ser más corto (${c('hi')} se recorta a ${c('n - 1')}) y, si no tiene pareja, se queda igual.`, table: { head: ['w', 'Tramos que mezcla', 'Arreglo después'], rows: ps.map(x => [String(x.w), x.merges.map(m => `${m.lo}..${m.hi}`).join(', '), code(x.after)]) } },
        { text: `Imprime el arreglo después de cada pasada; en la última (${c(`w = ${ps[ps.length - 1].w}`)}) ya queda ordenado: ${code(ps[ps.length - 1].after)}. Hay $\\\\lceil \\\\log_2 ${n} \\\\rceil = ${ps.length}$ pasadas.` },
      ];
    }
    if (g.mode === 'quick') {
      const recs = quickCentral(g.a);
      return [
        { text: `Quicksort con el pivote del centro: ${c('p = a[(lo + hi) / 2]')}. ${c('i')} sube mientras ${c('a[i] < p')} y ${c('j')} baja mientras ${c('a[j] > p')}; cuando los dos se detienen y ${c('i <= j')}, se intercambian y avanzan. Al cruzarse, a la izquierda de ${c('i')} no hay nada mayor que ${c('p')} y a la derecha de ${c('j')} nada menor. Luego ordena ${c('lo..j')} y después ${c('i..hi')}.`, table: { head: ['Tramo', 'Pivote', 'Intercambios', 'i, j al final', 'Arreglo después'], rows: recs.map(x => [`${x.lo}-${x.hi}`, String(x.p), x.swaps.length ? x.swaps.map(swapText).join(', ') : 'ninguno', `${x.i}, ${x.j}`, code(x.after)]) } },
        { text: `Cada línea es una partición, en el orden de las llamadas (la parte izquierda completa antes que la derecha). Los tramos de un elemento no se llaman. Al final: ${code(recs[recs.length - 1].after)}.` },
      ];
    }
    const ps = radix(g.a, g.digits!), NAMES = ['unidades', 'decenas', 'centenas'];
    return [
      { text: `Radix sort no compara: en cada pasada reparte los números por un dígito (${c('(a[i] / e) % 10')}) con un conteo. ${c('cuenta[d]')} cuenta cuántos tienen el dígito $d$; con las sumas acumuladas dice dónde termina el grupo de $d$, y la colocación, de derecha a izquierda, pone a cada número al final de su grupo. Así es estable: los que tienen el mismo dígito conservan el orden de la pasada anterior.`, table: { head: ['Pasada', 'Grupos por dígito', 'Arreglo después'], rows: ps.map((x, k) => [`${c(`e = ${x.e}`)} (${NAMES[k]})`, x.buckets.flatMap((bk, d) => (bk.length ? [`${d}: ${bk.join(' ')}`] : [])).join('; '), code(x.after)]) } },
      { text: `Se ordena primero por las unidades y al final por el dígito más alto; como cada pasada es estable, al terminar quedan ordenados: ${code(ps[ps.length - 1].after)}.` },
    ];
  };
  const prompt = g.mode === 'merge'
    ? `${c('mezclar')} junta los arreglos ordenados ${c('a')} y ${c('b')} en ${c('c')} y regresa cuántas comparaciones hizo. ¿Qué imprime el programa?`
    : g.mode === 'bottom'
      ? `Mergesort de abajo hacia arriba: ${c('mezclar(a, lo, mid, hi)')} mezcla los tramos ordenados ${c('a[lo..mid]')} y ${c('a[mid+1..hi]')}. ¿Qué imprime el programa?`
      : g.mode === 'quick'
        ? `Quicksort con el pivote del centro del tramo y dos índices que se cruzan. ¿Qué imprime el programa?`
        : `Radix sort: ${c('pasada(a, n, e)')} ordena los números por el dígito que vale ${c('e')} (1 las unidades, 10 las decenas, …) con un conteo. ¿Qué imprime el programa?`;
  return outputExercise(base, {
    prompt, body: p, traps, steps,
    hints: g.mode === 'merge'
      ? ['Compara el primero que queda de cada arreglo y pasa el menor a c.', 'Cuando un arreglo se acaba, lo que queda del otro se copia sin comparar.']
      : g.mode === 'bottom'
        ? ['Con w = 1 se mezclan las parejas de elementos 0-1, 2-3, …; con w = 2, los tramos 0..3, 4..7, …', 'El último tramo puede ser más corto que los demás.']
        : g.mode === 'quick'
          ? ['El pivote es a[(lo + hi) / 2], con la división entera.', 'Lleva una tabla con i, j y el arreglo en cada intercambio.']
          : ['En la primera pasada solo importan las unidades; en la segunda, las decenas.', 'Entre los que tienen el mismo dígito, se conserva el orden que traían.'],
  });
}

// ── Respuestas por partes ──────────────────────────────────────────────────────────────────────────

const tr = (value: number, message: string): Trap<Q> => ({ value: Q.of(value), message });
function num(key: string, title: string, prompt: string, value: number, label: string, traps: Trap<Q>[]): ProofPart {
  const seen = new Set([value]);
  const tt = traps.filter(x => { const k = Number(x.value.n); if (seen.has(k)) return false; seen.add(k); return true; });
  return { key, title, prompt, spec: numberSpec(Q.of(value), label, tt), answerTex: String(value) };
}
const proofEx = (base: Base, prompt: string, parts: ProofPart[], hints: string[], steps: Step[], extra: Partial<Exercise> = {}): Exercise => ({
  ...base, prompt, ...extra,
  answer: { kind: 'proof', parts, multi: true },
  answerTex: `\\begin{aligned}${parts.map(x => `&\\text{${x.title.toLowerCase().replace(/[{}\\$]/g, '')}: } ${x.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
  hints, steps,
});

// ── so-step ────────────────────────────────────────────────────────────────────────────────────────

function stepEx(r: Rng, t: number, base: Base): Exercise | null {
  if (t === 0) {
    const na = r.int(4, 5), nb = r.int(3, 5), vals = distinct(r, na + nb, 1, 50);
    const a = sorted(vals.slice(0, na)), b = sorted(vals.slice(na)), m = merge2(a, b), rows = mergeRows(a, b);
    if (m.rest.length < 2 || m.comps < 3) return null;
    const q = r.int(1, na + nb - 2), glued = [...a, ...b];
    if (glued[q] === m.out[q]) return null;
    const parts = [
      num('comps', 'Comparaciones', '¿Cuántas comparaciones se hacen al mezclarlas?', m.comps, 'Comparaciones', [tr(na + nb, 'Esos son todos los elementos. Cuando una lista se acaba, lo que queda de la otra se copia sin comparar.'), tr(na + nb - 1, 'Ese es el máximo posible; aquí una lista se acaba antes.')]),
      num('pos', `Posición ${q}`, `¿Qué número queda en la posición ${q} del resultado (la primera es la 0)?`, m.out[q], 'Número', [tr(glued[q], 'Eso sería pegar una lista detrás de la otra. Al mezclar, el resultado queda ordenado.')]),
      num('resto', 'Sin comparar', '¿Cuántos números se copian al final sin comparar, cuando una lista ya se acabó?', m.rest.length, 'Números', [tr(0, 'Cuando una lista se acaba, lo que queda de la otra pasa directo al resultado, sin compararlo.')]),
    ];
    return proofEx(base, `Se mezclan las listas ordenadas $A = (${list(a)})$ y $B = (${list(b)})$ en una sola lista ordenada.`, parts,
      ['Compara el primero que queda de cada lista; el menor pasa al resultado.', 'Cuando una lista se acaba, ya no hay nada que comparar.'],
      [
        { text: MERGE_TEXT, table: { head: ['Comparación', 'Compara', 'Pasa'], rows: rows.map((x, k) => [String(k + 1), `${x.x} con ${x.y}`, String(x.take)]) } },
        { text: `Hubo ${m.comps} comparaciones; luego se copian ${m.rest.length} sin comparar (${list(m.rest)}). El resultado es $(${list(m.out)})$ y en la posición ${q} queda ${m.out[q]}.` },
      ]);
  }
  if (t === 1) {
    const n = r.int(6, 8), a = distinct(r, n, 1, 50), recs = topDown(a), total = recs.reduce((s, x) => s + x.comps, 0), last = recs[recs.length - 1];
    if (last.comps === n - 1 || total === n * log2c(n)) return null;
    const parts = [
      num('mezclas', 'Mezclas', '¿Cuántas mezclas hace mergesort en total?', n - 1, 'Mezclas', [tr(log2c(n), 'Esos son los niveles del árbol de llamadas; en cada nivel hay varias mezclas.'), tr(n, 'Cada mezcla junta dos tramos en uno: de n tramos de un elemento a uno solo hay n − 1 mezclas.')]),
      num('comps', 'Comparaciones', '¿Cuántas comparaciones hace en total, sumando todas las mezclas?', total, 'Comparaciones', [tr(n * log2c(n), `Eso es $n \\lceil \\log_2 n \\rceil$, una cota; hay que contar las de cada mezcla.`)]),
      num('ultima', 'Última mezcla', '¿Cuántas comparaciones hace la última mezcla (la de todo el arreglo)?', last.comps, 'Comparaciones', [tr(n, 'Esos son los elementos; cuando una mitad se acaba, el resto se copia sin comparar.'), tr(n - 1, 'Ese es el peor caso de esa mezcla; aquí una mitad se acaba antes.')]),
    ];
    return proofEx(base, `Mergesort ordena el arreglo $(${list(a)})$: parte el tramo ${c('lo..hi')} en ${c('lo..mid')} y ${c('mid+1..hi')} con ${c('mid = (lo + hi) / 2')} (división entera), ordena cada mitad y las mezcla. Cada mezcla compara el primero que queda de cada mitad.`, parts,
      ['Haz el árbol de llamadas; los tramos de un elemento no se mezclan.', 'Una mezcla compara hasta que una de las dos mitades se acaba.'],
      [
        { text: 'Las mezclas, en el orden en que se hacen (la mitad izquierda completa, la derecha y luego las dos juntas):', table: { head: ['Tramo', 'Izquierda', 'Derecha', 'Comparaciones', 'Queda'], rows: recs.map(x => [`${x.lo}..${x.hi}`, list(x.left), list(x.right), String(x.comps), list(x.after.slice(x.lo, x.hi + 1))]) } },
        { text: `Hay $n - 1 = ${n - 1}$ mezclas (cada una junta dos tramos en uno), con ${recs.map(x => x.comps).join(' + ')} = ${total} comparaciones; la última hace ${last.comps}. El peor caso es $n \\lceil \\log_2 n \\rceil - 2^{\\lceil \\log_2 n \\rceil} + 1$ y el orden es $O(n \\log n)$ siempre.` },
      ]);
  }
  if (t === 2) {
    const n = r.int(7, 8), a = distinct(r, n, 1, 50), rec = quickCentral(a)[0];
    if (rec.swaps.length < 2) return null;
    const s = sorted(a), cands = rec.after.flatMap((x, q) => (x !== s[q] && x !== a[q] ? [q] : []));
    if (!cands.length) return null;
    const q = any(r, cands), mid = Math.floor((n - 1) / 2);
    const parts = [
      num('pivote', 'Pivote', '¿Cuál es el pivote?', rec.p, 'Pivote', [tr(a[0], `El pivote es el del centro, ${c(`a[(0 + ${n - 1}) / 2]`)} = ${c(`a[${mid}]`)}, no el primero.`), tr(a[n - 1], 'Ese es el último; aquí el pivote es el del centro.')]),
      num('cambios', 'Intercambios', '¿Cuántos intercambios hace la partición?', rec.swaps.length, 'Intercambios', []),
      num('pos', `Posición ${q}`, `Al terminar la partición, ¿qué número queda en la posición ${q} (la primera es la 0)?`, rec.after[q], 'Número', [tr(s[q], 'Ese es el arreglo ya ordenado; una partición solo separa los menores del pivote de los mayores.'), tr(a[q], 'Ese número estaba ahí al principio; la partición lo movió.')]),
    ];
    return proofEx(base, `Una partición de quicksort con el pivote del centro, sobre el arreglo $(${list(a)})$ (posiciones 0 a ${n - 1}): ${c('p = a[(lo + hi) / 2]')}; ${c('i')} empieza en ${c('lo')} y sube mientras ${c('a[i] < p')}; ${c('j')} empieza en ${c('hi')} y baja mientras ${c('a[j] > p')}; si ${c('i <= j')}, se intercambian ${c('a[i]')} y ${c('a[j]')}, ${c('i')} sube y ${c('j')} baja. Se repite mientras ${c('i <= j')}.`, parts,
      ['El centro de 0..n−1 es (0 + n − 1) / 2, con la división entera.', 'Anota i, j y el arreglo después de cada intercambio.'],
      [
        { text: `El pivote es ${c(`a[${mid}]`)} = ${rec.p}. Cada intercambio lleva a la izquierda un número que no es mayor que el pivote y a la derecha uno que no es menor:`, table: { head: ['Intercambio', 'i', 'j', 'Cambia', 'Arreglo después'], rows: (() => { const b = [...a]; return rec.swaps.map((x, k) => { [b[x[0]], b[x[1]]] = [b[x[1]], b[x[0]]]; return [String(k + 1), String(x[0]), String(x[1]), swapText(x), list(b)]; }); })() } },
        { text: `Los índices se cruzan con ${c(`i = ${rec.i}`)} y ${c(`j = ${rec.j}`)}: de 0 a ${rec.j} no hay nada mayor que ${rec.p} y de ${rec.i} a ${n - 1} nada menor. Hubo ${rec.swaps.length} intercambios y en la posición ${q} quedó ${rec.after[q]}.` },
      ]);
  }
  // Conteo con sumas acumuladas.
  const k = r.int(4, 6), n = r.int(8, 9), a = Array.from({ length: n }, () => r.int(0, k));
  const { cnt, acc } = counting(a, k);
  const reps = cnt.flatMap((x, val) => (x >= 2 && val > 0 ? [val] : []));
  if (!reps.length || cnt[k] === 0) return null;
  const x = any(r, reps), less = acc[x] - cnt[x];
  const parts = [
    num('cuenta', `Cuenta de ${x}`, `Después de contar, ¿cuánto vale ${c(`cuenta[${x}]`)}?`, cnt[x], 'Cuenta', []),
    num('acum', `Acumulada de ${x}`, `Después de las sumas acumuladas, ¿cuánto vale ${c(`cuenta[${x}]`)}?`, acc[x], 'Cuenta', [tr(cnt[x], `Ese es el conteo; la suma acumulada le suma los de los valores menores: ${c(`cuenta[${x}]`)} pasa a ser cuántos valen ${x} o menos.`), tr(less, `Esos son los menores que ${x}; la suma acumulada incluye también a los ${x}.`)]),
    num('pos', `Primer ${x}`, `En el arreglo ordenado, ¿en qué posición queda el primer ${x} del arreglo original (el de más a la izquierda; la primera posición es la 0)?`, less, 'Posición', [tr(acc[x] - 1, `Ahí queda el último ${x}: al colocar de derecha a izquierda, el último ${x} llega primero y ocupa el final de su grupo. El primero queda al principio del grupo.`)]),
  ];
  return proofEx(base, `Ordenamiento por conteo del arreglo $(${list(a)})$, con valores de 0 a ${k}: primero ${c('cuenta[v]')} cuenta cuántas veces aparece cada valor; luego las sumas acumuladas (${c('cuenta[v] += cuenta[v - 1]')}, para ${c('v')} de 1 a ${k}); al final se recorre el arreglo de derecha a izquierda y cada número ${c('x')} va a la posición ${c('cuenta[x] - 1')} (y ${c('cuenta[x]')} baja en 1).`, parts,
    ['Cuenta cuántas veces aparece cada valor.', 'La suma acumulada de x es cuántos valen x o menos: el grupo de x termina ahí.'],
    [
      { text: 'El ordenamiento por conteo no compara: cuenta cuántas veces aparece cada valor, y con las sumas acumuladas sabe dónde termina el grupo de cada valor en el arreglo ordenado.', table: { head: ['Valor', 'Cuenta', 'Acumulada', 'Posiciones'], rows: cnt.map((x0, val) => [String(val), String(x0), String(acc[val]), x0 ? (x0 === 1 ? String(acc[val] - 1) : `${acc[val] - x0} a ${acc[val] - 1}`) : '—']) } },
      { text: `Hay ${cnt[x]} veces el ${x} y ${less} números menores, así que los ${x} ocupan las posiciones ${less} a ${acc[x] - 1}. Como se coloca de derecha a izquierda, el último ${x} va a la posición ${acc[x] - 1} y el primero a la ${less}: es estable. Cuesta $O(n + k)$.` },
    ]);
}

// ── so-cost ────────────────────────────────────────────────────────────────────────────────────────

function costEx(r: Rng, t: number, base: Base): Exercise | null {
  if (t === 0) {
    const na = r.int(3, 40), nb = r.int(3, 40);
    if (na === nb) return null;
    const lo = Math.min(na, nb);
    const parts = [
      num('min', 'Mínimo', '¿Cuántas comparaciones hace, como mínimo?', lo, 'Comparaciones', [tr(0, 'Hay que comparar al menos hasta acabar una de las listas.'), tr(Math.max(na, nb), 'Lo mejor es que se acabe primero la lista más corta: todos sus elementos son menores que el primero de la otra.')]),
      num('max', 'Máximo', '¿Cuántas comparaciones hace, como máximo?', na + nb - 1, 'Comparaciones', [tr(na + nb, 'El último elemento nunca se compara: cuando queda uno solo, la otra lista ya se acabó.')]),
      num('copias', 'Copias', '¿Cuántos elementos pasan al resultado?', na + nb, 'Elementos', []),
    ];
    return proofEx(base, `Se mezclan dos listas ordenadas, una de ${na} y otra de ${nb} números distintos. Cada comparación pasa un elemento al resultado; cuando una lista se acaba, el resto de la otra se copia sin comparar.`, parts,
      ['Cada comparación pasa un elemento al resultado.', 'Se deja de comparar cuando una de las dos listas se acaba.'],
      [
        { text: `${MERGE_TEXT} Pasan los ${na + nb} elementos; cada comparación pasa uno.` },
        { text: `Lo mejor: la lista de ${lo} se acaba primero sin que pase ninguno de la otra, con ${lo} comparaciones. Lo peor: las dos listas se acaban casi juntas y solo el último se copia sin comparar: $${na} + ${nb} - 1 = ${na + nb - 1}$ comparaciones. Mezclar cuesta $O(n_A + n_B)$.` },
      ]);
  }
  if (t === 1) {
    const k = r.int(3, 10), n = 2 ** k, worst = n * k - n + 1;
    const parts = [
      num('niveles', 'Niveles', '¿En cuántos niveles se hacen mezclas (cuántas veces se parte a la mitad hasta llegar a tramos de 1)?', k, 'Niveles', [tr(k + 1, 'Ese cuenta también el nivel de los tramos de un elemento, que no se mezclan.'), tr(n / 2, 'Esas son las mezclas del primer nivel; los niveles son las veces que se puede partir a la mitad.')]),
      num('mezclas', 'Mezclas', '¿Cuántas mezclas hace en total?', n - 1, 'Mezclas', [tr(n / 2, 'Esas son solo las del primer nivel (de tramos de 1 a tramos de 2).'), tr(n, 'Cada mezcla junta dos tramos en uno: de n tramos a uno hay n − 1 mezclas.')]),
      num('peor', 'Peor caso', '¿Cuántas comparaciones hace, como máximo?', worst, 'Comparaciones', [tr(n * k, `Esa es la cota $n \\log_2 n$; cada mezcla de tramos de $s$ elementos en total hace a lo más $s - 1$ comparaciones, así que cada nivel ahorra una por mezcla.`)]),
    ];
    const rows = Array.from({ length: k }, (_, l) => { const s = 2 ** (l + 1), m = n / s; return [String(l + 1), String(m), String(s), String(m * (s - 1))]; });
    return proofEx(base, `Mergesort ordena un arreglo de $n = ${n}$ números distintos: parte a la mitad, ordena cada mitad y las mezcla. Una mezcla de dos tramos que juntan $s$ elementos hace a lo más $s - 1$ comparaciones.`, parts,
      [`${n} = 2^{${k}}`, 'En cada nivel las mezclas juntan, entre todas, los n elementos.'],
      [
        { text: `Como $${n} = 2^{${k}}$, se parte a la mitad ${k} veces: hay ${k} niveles de mezclas. Nivel por nivel, se mezclan tramos para formar tramos de 2, de 4, de 8, …:`, table: { head: ['Nivel', 'Mezclas', 'Elementos por mezcla', 'Comparaciones como máximo'], rows } },
        { text: `Hay $${n / 2} + ${n / 4} + \\dots + 1 = n - 1 = ${n - 1}$ mezclas. En el peor caso, cada nivel hace $n$ menos sus mezclas: en total $n \\log_2 n - (n - 1) = ${n * k} - ${n - 1} = ${worst}$. Mergesort es $O(n \\log n)$ en todos los casos.` },
      ]);
  }
  if (t === 2) {
    const n = r.int(6, 7), a = distinct(r, n, 1, 50), recs = quickLast(a), total = recs.reduce((s, x) => s + x.comps, 0);
    const m = r.int(8, 30), worst = m * (m - 1) / 2;
    if (recs.length < 3) return null;
    const parts = [
      num('comps', 'Comparaciones', `¿Cuántas comparaciones con el pivote hace en total al ordenar $(${list(a)})$?`, total, 'Comparaciones', [tr(n * (n - 1) / 2, 'Ese es el peor caso, cuando cada partición deja todo de un lado.')]),
      num('ordenado', 'Ya ordenado', `¿Cuántas comparaciones hace con un arreglo de ${m} números que ya está ordenado?`, worst, 'Comparaciones', [tr(m * log2c(m), 'Eso sería el caso promedio, del orden de $n \\log_2 n$. Con un arreglo ordenado, el último es el mayor y la partición no separa nada.'), tr(m * m, 'Cada partición compara a los demás del tramo con el pivote: (m − 1) + (m − 2) + … + 1.')]),
      num('llamadas', 'Particiones', `Con ese arreglo ordenado de ${m}, ¿cuántas particiones hace?`, m - 1, 'Particiones', [tr(log2c(m), 'Eso sería si cada partición dividiera el tramo a la mitad; aquí cada una solo quita al pivote.')]),
    ];
    return proofEx(base, `Quicksort toma como pivote el último elemento del tramo, ${c('a[hi]')}: la partición compara con él a cada uno de los demás del tramo (${c('hi - lo')} comparaciones), lo pone en su lugar y ordena cada lado. Los tramos de uno o ningún elemento no se parten.`, parts,
      ['Una partición de un tramo de m elementos hace m − 1 comparaciones.', 'En un arreglo ordenado, el pivote es el mayor del tramo.'],
      [
        { text: `Las particiones de $(${list(a)})$:`, table: { head: ['Tramo', 'Pivote', 'Comparaciones', 'Queda en'], rows: recs.map(x => [`${x.lo}..${x.hi}`, String(x.p), String(x.comps), String(x.pos)]) } },
        { text: `En total ${recs.map(x => x.comps).join(' + ')} = ${total}. Con un arreglo ya ordenado, el pivote es el mayor y todo queda a su izquierda: los tramos miden ${m}, ${m - 1}, …, 2, son ${m - 1} particiones y $(${m} - 1) + (${m} - 2) + \\dots + 1 = \\frac{${m} \\cdot ${m - 1}}{2} = ${worst}$ comparaciones: el peor caso, $O(n^2)$. Por eso conviene el pivote del centro o uno al azar; el promedio es $O(n \\log n)$.` },
      ]);
  }
  const k = r.int(10, 14), n = 2 ** k, d = r.int(3, 6), worst = n * k - n + 1;
  const parts = [
    num('pasadas', 'Pasadas', `¿Cuántas pasadas hace radix sort?`, d, 'Pasadas', [tr(10, 'Diez son los dígitos posibles (los grupos de cada pasada); las pasadas son una por cifra.')]),
    num('coloca', 'Colocaciones', '¿Cuántas veces coloca un número en el arreglo de salida, sumando todas las pasadas?', d * n, 'Colocaciones', [tr(n, 'Eso es una pasada; cada pasada coloca a los n números.')]),
    num('mezcla', 'Mergesort', `Para comparar: ¿cuántas comparaciones hace mergesort, como máximo, con los mismos ${n} números? ($n \\log_2 n - n + 1$)`, worst, 'Comparaciones', [tr(n * k, 'Falta restar $n - 1$.')]),
  ];
  return proofEx(base, `Radix sort ordena $n = ${n}$ números enteros de hasta ${d} cifras: hace una pasada estable por cada cifra, de las unidades a la más alta, y en cada pasada coloca cada número en el arreglo de salida según su cifra.`, parts,
    ['Una pasada por cifra.', `${n} = 2^{${k}}`],
    [
      { text: `Hay ${d} cifras, así que ${d} pasadas, y cada una coloca a los ${n} números: $${d} \\cdot ${n} = ${d * n}$ colocaciones (además de contar, que también es $O(n)$ por pasada). Radix sort cuesta $O(d \\cdot n)$: es lineal si las cifras son pocas, y no compara.` },
      { text: `Mergesort, con $n = 2^{${k}}$, hace como máximo $${n} \\cdot ${k} - ${n} + 1 = ${worst}$ comparaciones. Ningún ordenamiento que solo compare puede bajar de $O(n \\log n)$; radix y el conteo lo logran porque usan los dígitos o los valores.` },
    ]);
}

// ── Generadores ────────────────────────────────────────────────────────────────────────────────────

const gen = (id: string, title: string, description: string, f: (r: Rng, t: number, base: Base) => Exercise | null): Generator => ({
  id, topic: 'advsort', title, description,
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 400; i++) { const ex = f(r, d, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 400; i++) { const ex = f(r, 0, base); if (ex) return ex; }
    throw new Error(`${id}: no se pudo generar`);
  },
});

export const soTrace = gen('so-trace', 'Rastreo de un ordenamiento',
  'Qué imprime un programa: mezclar dos arreglos ordenados contando las comparaciones (básico), mergesort de abajo hacia arriba, que imprime el arreglo después de cada pasada (normal), quicksort con el pivote del centro y dos índices que se cruzan (intermedio), y radix sort por dígitos, de las unidades al más alto (difícil).',
  traceEx);
export const soStep = gen('so-step', 'Ordenar a mano',
  'Sin programa: mezclar dos listas ordenadas (básico), las mezclas y comparaciones de mergesort (normal), una partición de quicksort con el pivote del centro (intermedio) y el ordenamiento por conteo con sumas acumuladas (difícil).',
  stepEx);
export const soCost = gen('so-cost', 'Costo de los ordenamientos',
  'Cuánto cuesta: las comparaciones al mezclar dos listas (básico); mergesort: niveles, mezclas y peor caso (normal); quicksort: las comparaciones de un arreglo y el peor caso con uno ya ordenado (intermedio), y radix sort contra mergesort (difícil).',
  costEx);

export const advsortGenerators: readonly Generator[] = [soTrace, soStep, soCost];

export const _test = { merge2, topDown, bottomUp, quickCentral, quickLast, radix, counting, traceProgram };
