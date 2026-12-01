// Álgebra de conjuntos: evaluación, tablas de pertenencia, formato LaTeX, leyes.
import { SetAst, cmpCanon } from '../parsing';

export const VARS = ['A', 'B', 'C'];

// ---------- formato ----------
export function setTex(e: SetAst): string {
  switch (e.k) {
    case 'set': return e.name;
    case 'empty': return '\\varnothing';
    case 'comp': {
      const inner = e.a.k === 'set' || e.a.k === 'empty' ? setTex(e.a) : `\\left(${setTex(e.a)}\\right)`;
      return `${inner}^{c}`;
    }
    default: {
      const op = { cup: '\\cup', cap: '\\cap', diff: '\\setminus', sym: '\\,\\triangle\\,' }[e.k];
      const side = (x: SetAst) => {
        if (x.k === 'set' || x.k === 'empty' || x.k === 'comp') return setTex(x);
        // operadores asociativos encadenados (A∪B∪C, A∩B∩C, A△B△C) sin paréntesis
        if (x.k === e.k && e.k !== 'diff') return setTex(x);
        return `\\left(${setTex(x)}\\right)`;
      };
      return `${side(e.a)} ${op} ${side(e.b)}`;
    }
  }
}

export function leaves(e: SetAst): number {
  switch (e.k) {
    case 'set': case 'empty': return 1;
    case 'comp': return leaves(e.a);
    default: return leaves(e.a) + leaves(e.b);
  }
}
export function size(e: SetAst): number {
  switch (e.k) {
    case 'set': case 'empty': return 1;
    case 'comp': return 1 + size(e.a);
    default: return 1 + size(e.a) + size(e.b);
  }
}
export function varsOf(e: SetAst, acc = new Set<string>()): Set<string> {
  if (e.k === 'set' && e.name !== 'U') acc.add(e.name);
  else if (e.k === 'comp') varsOf(e.a, acc);
  else if (e.k !== 'set' && e.k !== 'empty') { varsOf(e.a, acc); varsOf(e.b, acc); }
  return acc;
}
export function eqAst(a: SetAst, b: SetAst): boolean {
  if (a.k !== b.k) return false;
  if (a.k === 'set') return a.name === (b as any).name;
  if (a.k === 'empty') return true;
  if (a.k === 'comp') return eqAst(a.a, (b as any).a);
  return eqAst(a.a, (b as any).a) && eqAst(a.b, (b as any).b);
}

// ---------- evaluación booleana (pertenencia) ----------
export function member(e: SetAst, row: Record<string, boolean>): boolean {
  switch (e.k) {
    case 'set': if (e.name === 'U') return true; if (!(e.name in row)) throw new Error(`Conjunto desconocido: ${e.name}`); return row[e.name];
    case 'empty': return false;
    case 'comp': return !member(e.a, row);
    case 'cup': return member(e.a, row) || member(e.b, row);
    case 'cap': return member(e.a, row) && member(e.b, row);
    case 'diff': return member(e.a, row) && !member(e.b, row);
    case 'sym': return member(e.a, row) !== member(e.b, row);
  }
}
/** Filas de la tabla de pertenencia en orden 11..1 → 00..0 (convención usual: 1 primero). */
export function rows(vars: string[]): Record<string, boolean>[] {
  const n = vars.length; const out: Record<string, boolean>[] = [];
  for (let m = (1 << n) - 1; m >= 0; m--) {
    const r: Record<string, boolean> = {};
    vars.forEach((v, i) => { r[v] = !!(m & (1 << (n - 1 - i))); });
    out.push(r);
  }
  return out;
}
export function truthVector(e: SetAst, vars: string[]): boolean[] { return rows(vars).map(r => member(e, r)); }
export function equivalent(a: SetAst, b: SetAst, vars: string[]) {
  const ta = truthVector(a, vars), tb = truthVector(b, vars);
  return ta.every((x, i) => x === tb[i]);
}

/** Subexpresiones en orden post-orden (sin hojas), sin repetir. */
export function subexprs(e: SetAst, acc: SetAst[] = []): SetAst[] {
  if (e.k === 'set' || e.k === 'empty') return acc;
  if (e.k === 'comp') subexprs(e.a, acc);
  else { subexprs(e.a, acc); subexprs(e.b, acc); }
  if (!acc.some(x => eqAst(x, e))) acc.push(e);
  return acc;
}

/** Tabla de pertenencia en LaTeX (array). */
export function membershipTableTex(exprs: SetAst[], vars: string[], highlight: number[] = []): string {
  const cols = [...vars.map(v => ({ tex: v, f: (r: Record<string, boolean>) => r[v] })),
    ...exprs.map(e => ({ tex: setTex(e), f: (r: Record<string, boolean>) => member(e, r) }))];
  const spec = vars.map(() => 'c').join('') + '|' + exprs.map(() => 'c').join('');
  const head = cols.map(c => c.tex).join(' & ');
  const body = rows(vars).map(r => cols.map((c, ci) => {
    const v = c.f(r) ? '1' : '0';
    return highlight.includes(ci - vars.length) ? `\\mathbf{${v}}` : v;
  }).join(' & ')).join(' \\\\ ');
  return `\\begin{array}{${spec}} ${head} \\\\ \\hline ${body} \\end{array}`;
}

// ---------- conjuntos finitos ----------
export type FSet = string[]; // elementos canónicos ordenados
export function fsetNorm(xs: string[]): FSet { return [...new Set(xs)].sort(cmpCanon); }
export function fsetTex(xs: FSet): string { return xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing'; }
export function evalFinite(e: SetAst, env: Record<string, FSet>, U: FSet): FSet {
  switch (e.k) {
    case 'set': return e.name === 'U' ? U : env[e.name];
    case 'empty': return [];
    case 'comp': { const a = new Set(evalFinite(e.a, env, U)); return U.filter(x => !a.has(x)); }
    case 'cup': return fsetNorm([...evalFinite(e.a, env, U), ...evalFinite(e.b, env, U)]);
    case 'cap': { const b = new Set(evalFinite(e.b, env, U)); return evalFinite(e.a, env, U).filter(x => b.has(x)); }
    case 'diff': { const b = new Set(evalFinite(e.b, env, U)); return evalFinite(e.a, env, U).filter(x => !b.has(x)); }
    case 'sym': { const a = evalFinite(e.a, env, U), b = evalFinite(e.b, env, U); const sa = new Set(a), sb = new Set(b); return fsetNorm([...a.filter(x => !sb.has(x)), ...b.filter(x => !sa.has(x))]); }
  }
}

// ---------- constructores ----------
export const S = {
  v: (name: string): SetAst => ({ k: 'set', name }),
  U: { k: 'set', name: 'U' } as SetAst,
  E: { k: 'empty' } as SetAst,
  cup: (a: SetAst, b: SetAst): SetAst => ({ k: 'cup', a, b }),
  cap: (a: SetAst, b: SetAst): SetAst => ({ k: 'cap', a, b }),
  diff: (a: SetAst, b: SetAst): SetAst => ({ k: 'diff', a, b }),
  sym: (a: SetAst, b: SetAst): SetAst => ({ k: 'sym', a, b }),
  c: (a: SetAst): SetAst => ({ k: 'comp', a }),
};

/** Sustituye variables (A→X...) */
export function rename(e: SetAst, map: Record<string, string>): SetAst {
  switch (e.k) {
    case 'set': return e.name in map ? { k: 'set', name: map[e.name] } : e;
    case 'empty': return e;
    case 'comp': return { k: 'comp', a: rename(e.a, map) };
    default: return { k: e.k, a: rename(e.a, map), b: rename(e.b, map) };
  }
}

// ---------- rutas para reescritura ----------
export type Path = ('a' | 'b')[];
export function allPaths(e: SetAst, p: Path = [], acc: Path[] = []): Path[] {
  acc.push(p);
  if (e.k === 'comp') allPaths(e.a, [...p, 'a'], acc);
  else if (e.k !== 'set' && e.k !== 'empty') { allPaths(e.a, [...p, 'a'], acc); allPaths(e.b, [...p, 'b'], acc); }
  return acc;
}
export function getAt(e: SetAst, p: Path): SetAst { let x: any = e; for (const s of p) x = x[s]; return x; }
export function setAt(e: SetAst, p: Path, v: SetAst): SetAst {
  if (!p.length) return v;
  const [h, ...t] = p; const x: any = { ...e }; x[h] = setAt(x[h], t, v); return x;
}

// ---------- regiones de un diagrama de Venn ----------
/** Código de una región: una cifra por conjunto, 1 si está dentro (p. ej. «101»: en A y C, fuera de B). */
export function regionCode(vars: string[], row: Record<string, boolean>): string {
  return vars.map(v => (row[v] ? '1' : '0')).join('');
}
/** Región como intersección de conjuntos y complementos (LaTeX), p. ej. `A \cap B^{c}`. */
export function regionTex(vars: string[], row: Record<string, boolean>): string {
  return vars.map(v => (row[v] ? v : `${v}^{c}`)).join(' \\cap ');
}
/** Descripción en lenguaje llano: «solo en A», «en A y B, fuera de C», «fuera de todos los conjuntos». */
export function regionLabel(vars: string[], row: Record<string, boolean>): string {
  const ins = vars.filter(v => row[v]), outs = vars.filter(v => !row[v]);
  const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  if (!ins.length) return vars.length === 2 ? `fuera de ${vars[0]} y de ${vars[1]}` : 'fuera de los tres conjuntos';
  if (ins.length === 1) return `solo en ${ins[0]}`;
  if (!outs.length) return `en ${list(ins)}`;
  return `en ${list(ins)}, fuera de ${list(outs)}`;
}
