// Piezas comunes de «Búsqueda y ordenamiento»: los algoritmos clásicos como programas (burbuja, selección,
// inserción, búsqueda binaria), con partes intercambiables para las trampas y para «completar el algoritmo»,
// y sus versiones en TypeScript para las tablas de las soluciones.
import { aset, at, bin, decl, exec, fn, print, ret, set, step, v, type Expr, type Func, type Stmt } from '../lang';
import { I, N, each, forI, iff, k } from '../arrays/lib';

export { I, N, each, forI, iff, k };
export { arrText, values } from '../arrays/lib';

export const J = v('j');
export const brk: Stmt = { k: 'break' };
export const whileS = (c: Expr, body: Stmt[]): Stmt => ({ k: 'while', c, body });
export const inc = (name: string): Stmt => step(name);
export const dec = (name: string): Stmt => step(name, '--');
const plus1 = (e: Expr) => bin('+', e, k(1));
const minus1 = (e: Expr) => bin('-', e, k(1));

/** muestra(a, n): imprime el arreglo en una línea. */
export const muestra: Func = fn('muestra', 'void', [['int[]', 'a'], ['int', 'n']], [each([print(false, at('a', I), ' ')]), print(true)]);
export const show = (name = 'a'): Stmt => exec('muestra', v(name), N);

/** int t = a[i]; a[i] = a[j]; a[j] = t; */
export const swap = (i: Expr, j: Expr, name = 'a'): Stmt[] => [decl('int', ['t', at(name, i)]), aset(name, i, at(name, j)), aset(name, j, v('t'))];

/** Comparación de la burbuja: a[j] > a[j + 1]. */
export const BUBBLE_CMP = bin('>', at('a', J), at('a', plus1(J)));
/**
 * Burbuja: n − 1 pasadas; la pasada i compara los vecinos hasta n − 1 − i. Con `early`, termina cuando una
 * pasada no intercambia nada (y cuenta las pasadas en `pasadas`, declarada en main).
 */
export function bubble(o: { passes: boolean; early?: boolean; cmp?: Expr; inner?: Expr }): Stmt {
  const cmp = o.cmp ?? BUBBLE_CMP;
  const inner = forI(k(0), '<', o.inner ?? bin('-', minus1(N), I), [iff(cmp, [...swap(J, plus1(J)), ...(o.early ? [set('cambio', k(1))] : [])])], { name: 'j' });
  return forI(k(0), '<', minus1(N), [
    ...(o.early ? [inc('pasadas'), decl('int', ['cambio', k(0)])] : []),
    inner,
    ...(o.passes ? [show()] : []),
    ...(o.early ? [iff(bin('==', v('cambio'), k(0)), [brk])] : []),
  ]);
}

/** Comparación de la selección: a[j] < a[m]. */
export const SELECTION_CMP = bin('<', at('a', J), at('a', v('m')));
/**
 * Selección: en la pasada i busca la posición m del menor entre i y n − 1 y lo intercambia con a[i]. Con
 * `count`, solo intercambia si m != i y cuenta los intercambios en `intercambios` (declarada en main).
 */
export function selection(o: { passes: boolean; cmp?: Expr; count?: boolean }): Stmt {
  const cmp = o.cmp ?? SELECTION_CMP;
  const sw = swap(I, v('m'));
  return forI(k(0), '<', minus1(N), [
    decl('int', ['m', I]),
    forI(plus1(I), '<', N, [iff(cmp, [set('m', J)])], { name: 'j' }),
    ...(o.count ? [iff(bin('!=', v('m'), I), [...sw, inc('intercambios')])] : sw),
    ...(o.passes ? [show()] : []),
  ]);
}

/** Condición del ciclo interno de la inserción: j >= 0 && a[j] > t. */
export const INSERTION_COND = bin('&&', bin('>=', J, k(0)), bin('>', at('a', J), v('t')));
/** a[j + 1] = a[j]; (el corrimiento de la inserción) */
export const INSERTION_SHIFT = aset('a', plus1(J), at('a', J));
/**
 * Inserción: en la pasada i guarda t = a[i], recorre a la derecha los mayores que t y lo coloca en su lugar.
 * Con `count`, cuenta los corrimientos en `corrimientos` (declarada en main).
 */
export function insertion(o: { passes: boolean; cond?: Expr; shift?: Stmt; count?: boolean }): Stmt {
  return forI(k(1), '<', N, [
    decl('int', ['t', at('a', I)], ['j', minus1(I)]),
    whileS(o.cond ?? INSERTION_COND, [o.shift ?? INSERTION_SHIFT, dec('j'), ...(o.count ? [inc('corrimientos')] : [])]),
    aset('a', plus1(J), v('t')),
    ...(o.passes ? [show()] : []),
  ]);
}

/** Partes de la búsqueda binaria que se pueden cambiar. */
export interface BinParts { cond?: Expr; mid?: Expr; lo?: Stmt; hi?: Stmt }
export const LO = v('lo'), HI = v('hi'), MID = v('mid');
export const BIN_COND = bin('<=', LO, HI);
export const BIN_MID = bin('/', bin('+', LO, HI), k(2));
export const BIN_LO = set('lo', plus1(MID));
export const BIN_HI = set('hi', minus1(MID));
/** int mid = (lo + hi) / 2; … if (a[mid] < x) lo = mid + 1; else hi = mid - 1; */
export function binBody(p: BinParts, found: Stmt[], before: Stmt[] = []): Stmt[] {
  return [
    decl('int', ['mid', p.mid ?? BIN_MID]),
    ...before,
    iff(bin('==', at('a', MID), v('x')), found),
    iff(bin('<', at('a', MID), v('x')), [p.lo ?? BIN_LO], [p.hi ?? BIN_HI]),
  ];
}
/** int binaria(int a[], int n, int x): posición de x en el arreglo ordenado, o -1. */
export function binaria(p: BinParts = {}): Func {
  return fn('binaria', 'int', [['int[]', 'a'], ['int', 'n'], ['int', 'x']], [
    decl('int', ['lo', k(0)], ['hi', minus1(N)]),
    whileS(p.cond ?? BIN_COND, binBody(p, [ret(MID)])),
    ret(k(-1)),
  ]);
}

// ── Versiones en TypeScript (para las tablas de las soluciones) ───────────────────────────────────

export interface Pass { after: number[]; note: string }
const sw = (b: number[], i: number, j: number) => { [b[i], b[j]] = [b[j], b[i]]; };

export function bubblePasses(a: number[], early = false): Pass[] {
  const b = [...a], out: Pass[] = [];
  for (let i = 0; i < b.length - 1; i++) {
    let s = 0;
    for (let j = 0; j < b.length - 1 - i; j++) if (b[j] > b[j + 1]) { sw(b, j, j + 1); s++; }
    out.push({ after: [...b], note: s ? `${s} ${s === 1 ? 'intercambio' : 'intercambios'}; el ${b[b.length - 1 - i]} queda fijo al final` : 'ningún intercambio' });
    if (early && s === 0) break;
  }
  return out;
}
export function selectionPasses(a: number[]): Pass[] {
  const b = [...a], out: Pass[] = [];
  for (let i = 0; i < b.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j;
    const note = m === i ? `el menor desde la posición ${i} es ${b[i]}, que ya está en su lugar` : `el menor desde la posición ${i} es ${b[m]} (posición ${m}); se intercambia con a[${i}] = ${b[i]}`;
    sw(b, i, m);
    out.push({ after: [...b], note });
  }
  return out;
}
export function insertionPasses(a: number[]): Pass[] {
  const b = [...a], out: Pass[] = [];
  for (let i = 1; i < b.length; i++) {
    const t = b[i]; let j = i - 1, s = 0;
    while (j >= 0 && b[j] > t) { b[j + 1] = b[j]; j--; s++; }
    b[j + 1] = t;
    out.push({ after: [...b], note: s ? `t = ${t}: se recorren ${s} ${s === 1 ? 'elemento' : 'elementos'} a la derecha y ${t} queda en la posición ${j + 1}` : `t = ${t}: ningún elemento a su izquierda es mayor; se queda en su lugar` });
  }
  return out;
}
export const passText = (a: number[]) => a.join(' ') + ' ';

/** Vueltas de la búsqueda binaria clásica (para la tabla de la solución). */
export interface BinRow { lo: number; hi: number; mid: number; v: number; what: string }
export function binRows(a: number[], x: number, first = false): { rows: BinRow[]; pos: number; lo: number } {
  let lo = 0, hi = a.length - 1, pos = -1;
  const rows: BinRow[] = [];
  while (lo <= hi) {
    const mid = Math.trunc((lo + hi) / 2), y = a[mid];
    if (first) {
      if (y >= x) { if (y === x) pos = mid; rows.push({ lo, hi, mid, v: y, what: y === x ? `igual: se guarda ${mid} y se sigue buscando a la izquierda (hi = ${mid - 1})` : `${y} > ${x}: hi = ${mid - 1}` }); hi = mid - 1; }
      else { rows.push({ lo, hi, mid, v: y, what: `${y} < ${x}: lo = ${mid + 1}` }); lo = mid + 1; }
      continue;
    }
    if (y === x) { rows.push({ lo, hi, mid, v: y, what: 'igual: encontrado' }); pos = mid; break; }
    if (y < x) { rows.push({ lo, hi, mid, v: y, what: `${y} < ${x}: lo = ${mid + 1}` }); lo = mid + 1; }
    else { rows.push({ lo, hi, mid, v: y, what: `${y} > ${x}: hi = ${mid - 1}` }); hi = mid - 1; }
  }
  return { rows, pos, lo };
}

/** Arreglo ordenado de enteros distintos. */
export function sortedDistinct(pick: (lo: number, hi: number) => number, n: number, max: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(pick(1, max));
  return [...s].sort((x, y) => x - y);
}
