// Piezas comunes de «Apuntadores y referencias»: la tabla de memoria (valor de cada variable compartida y a
// qué apunta cada apuntador después de cada instrucción) y la versión «con copias» de un programa, que da
// la trampa de quien cree que un apuntador guarda una copia del valor.
import type { Step, TableSpec } from '../../types';
import { box, bset, bvar, decl, emit, int, v, type Expr, type MemSnap, type Stmt } from '../lang';
import { c } from '../shared';

export const k = (x: number) => int(x);
export const iff = (cnd: Expr, then: Stmt[], els?: Stmt[]): Stmt => ({ k: 'if', c: cnd, then, ...(els ? { els } : {}) });
export const loop = (name: string, from: Expr, op: '<' | '<=', to: Expr, body: Stmt[]): Stmt => ({ k: 'for', init: decl('int', [name, from]), c: { k: 'bin', op, a: v(name), b: to }, upd: { k: 'step', name, op: '++' }, body });

/** Código en C de una instrucción, en una línea. */
const lineC = (s: Stmt) => emit([s], 'c', false).split('\n')[0].replace(/ \{$/, '');

/**
 * Tabla de memoria: una fila por instrucción de main (salvo las impresiones), con el valor de las variables
 * compartidas y el destino de cada apuntador («→ a»). Las columnas aparecen en el orden en que se declaran.
 */
export function memTable(main: Stmt[], mem: MemSnap[]): TableSpec {
  const boxes: string[] = [], ptrs: string[] = [];
  for (const m of mem) {
    for (const b of Object.keys(m.boxes)) if (!boxes.includes(b)) boxes.push(b);
    for (const p of Object.keys(m.ptrs)) if (!ptrs.includes(p)) ptrs.push(p);
  }
  const rows: string[][] = [];
  main.forEach((s, i) => {
    if (s.k === 'print') return;
    const m = mem[i];
    rows.push([c(lineC(s)), ...boxes.map(b => (b in m.boxes ? `${m.boxes[b]}` : '—')), ...ptrs.map(p => (p in m.ptrs ? `→ ${m.ptrs[p]}` : '—'))]);
  });
  return { head: ['Instrucción (en C)', ...boxes.map(c), ...ptrs.map(p => `${c(p)} apunta a`)], rows };
}
export const memStep = (text: string, main: Stmt[], mem: MemSnap[]): Step => ({ text, table: memTable(main, mem) });

/**
 * El mismo programa si cada apuntador guardara una copia del valor: int *p = &a se vuelve int p = a,
 * *p se vuelve p y p = &b se vuelve p = b. Solo para apuntadores a variables compartidas.
 */
export function asCopies(ss: Stmt[]): Stmt[] {
  const ex = (e: Expr): Expr => {
    switch (e.k) {
      case 'deref': return bvar(e.name);
      case 'bin': return { ...e, a: ex(e.a), b: ex(e.b) };
      case 'neg': case 'not': case 'cast': return { ...e, a: ex(e.a) };
      case 'peq': return { k: 'bin', op: '==', a: bvar(e.a), b: bvar(e.b) };
      default: return e;
    }
  };
  return ss.map((s): Stmt => {
    switch (s.k) {
      case 'ptr': return s.decl ? box(s.name, bvar(s.to)) : bset(s.name, bvar(s.to));
      case 'dset': return bset(s.name, ex(s.e), s.op);
      case 'bset': return { ...s, e: ex(s.e) };
      case 'box': return { ...s, init: ex(s.init) };
      case 'decl': return { ...s, vars: s.vars.map(x => (x.init ? { ...x, init: ex(x.init) } : x)) };
      case 'print': return { ...s, parts: s.parts.map(p => (typeof p === 'string' ? p : ex(p))) };
      case 'if': return { ...s, c: ex(s.c), then: asCopies(s.then), ...(s.els ? { els: asCopies(s.els) } : {}) };
      default: return s;
    }
  });
}
