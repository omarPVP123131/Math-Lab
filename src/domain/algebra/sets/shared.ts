// Utilidades compartidas por los generadores de conjuntos.
import type { SetAst } from '../../../core/parsing';
import { S, setTex, rows, type FSet } from '../../../core/sets/sets';
import type { Rng } from '../../rng';
import type { VennSpec } from '../../types';

// ---------- expresión aleatoria ----------
export function randExpr(r: Rng, vars: string[], depth: number, ops: SetAst['k'][]): SetAst {
  if (depth <= 0) { const v = S.v(r.pick(vars)); return r.bool(0.2) ? S.c(v) : v; }
  const op = r.pick(ops);
  if (op === 'comp') return S.c(randExpr(r, vars, depth - 1, ops.filter(o => o !== 'comp')));
  const a = randExpr(r, vars, depth - 1 - (r.bool(0.4) ? 1 : 0), ops);
  let b = randExpr(r, vars, depth - 1 - (r.bool(0.4) ? 1 : 0), ops);
  let guard = 0;
  while (setTex(a) === setTex(b) && guard++ < 10) b = randExpr(r, vars, depth - 1, ops);
  return { k: op as 'cup', a, b };
}

/** Diagrama de Venn sombreado sin etiquetas. */
export function vennPlain(vars: string[], shade: boolean[], caption?: string): VennSpec {
  return { vars, shade, caption };
}
/** Diagrama con los elementos de cada región. */
export function vennEnv(vars: string[], shade: boolean[], env: Record<string, FSet>, U: FSet): VennSpec {
  const labels = rows(vars).map(rw => U.filter(x => vars.every(v => env[v].includes(x) === rw[v])));
  return { vars, shade, labels };
}
/** Diagrama con el número de elementos de cada región. */
export function vennCounts(vars: string[], shade: boolean[], counts: number[]): VennSpec {
  return { vars, shade, labels: counts.map(n => [String(n)]) };
}
