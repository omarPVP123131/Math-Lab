import { type SetAst, canon } from '../../core/parsing';
import { setTex, evalFinite, fsetTex, type FSet, subexprs, rows, member, size, varsOf } from '../../core/sets/sets';
import type { Generator, Step } from '../types';
import { meta } from '../shared';
import { randExpr, vennEnv } from './shared';

// ===================== 1. Operaciones con conjuntos finitos =====================
export const setOps: Generator = {
  id: 's-ops', topic: 'sets', title: 'Operaciones con conjuntos',
  description: 'Unión, intersección, diferencia, complemento y diferencia simétrica.',
  generate(r, d, seed) {
    const vars = d === 1 ? ['A', 'B'] : ['A', 'B', 'C'];
    const n = d === 1 ? 10 : d === 2 ? 12 : 15;
    const U: FSet = Array.from({ length: n }, (_, i) => String(i + 1));
    const env: Record<string, FSet> = {};
    for (const v of vars) env[v] = r.sample(U, r.int(Math.ceil(n * 0.3), Math.ceil(n * 0.55))).sort((a, b) => +a - +b);
    const ops: SetAst['k'][] = d === 1 ? ['cup', 'cap', 'diff', 'comp'] : ['cup', 'cap', 'diff', 'comp', 'sym'];
    let e: SetAst; let guard = 0;
    do { e = randExpr(r, vars, d === 1 ? 1 + (r.bool() ? 1 : 0) : d === 2 ? 2 : 3, ops); }
    while ((size(e) < (d === 1 ? 3 : d === 2 ? 5 : 7) || varsOf(e).size < Math.min(vars.length, d + 1) || degenerate(e, vars)) && guard++ < 200);
    const result = evalFinite(e, env, U);
    const steps: Step[] = subexprs(e).map(se => ({ text: stepText(se), math: `${setTex(se)} = ${fsetTex(evalFinite(se, env, U))}` }));
    steps.push({ text: 'Región sombreada en el diagrama de Venn:', venn: [vennEnv(vars, rows(vars).map(rw => member(e, rw)), env, U)] });
    const def = vars.map(v => `${v} = ${fsetTex(env[v])}`).join(',\\quad ');
    return {
      ...meta(this, seed, d),
      prompt: `Sea $U = ${n <= 12 ? fsetTex(U) : `\\{1, 2, \\dots, ${n}\\}`}$ y $${def}$. Calcula (escribe el conjunto entre llaves o $\\varnothing$):`,
      display: setTex(e),
      answer: { kind: 'setLiteral', canon: canon({ k: 'set', items: result.map(v => ({ k: 'atom', v })) }) },
      answerTex: fsetTex(result),
      hints: ['Resuelve primero lo que está entre paréntesis.', 'El complemento $X^c$ son los elementos de $U$ que no están en $X$.', '$X \\triangle Y = (X\\setminus Y) \\cup (Y\\setminus X)$.'],
      steps,
    };
  },
};
/** ¿Alguna subexpresión es trivialmente U o ∅, o repite un operando? */
function degenerate(e: SetAst, vars: string[]): boolean {
  return subexprs(e).some(se => {
    const tv = rows(vars).map(rw => member(se, rw));
    if (tv.every(Boolean) || tv.every(x => !x)) return true;
    if (se.k !== 'comp' && se.k !== 'set' && se.k !== 'empty') {
      const ta = rows(vars).map(rw => member(se.a, rw)), tb = rows(vars).map(rw => member(se.b, rw));
      if (ta.every((x, i) => x === tb[i]) || tv.every((x, i) => x === ta[i]) || tv.every((x, i) => x === tb[i])) return true;
    }
    return false;
  });
}
function stepText(e: SetAst): string {
  switch (e.k) {
    case 'cup': return 'Unión: elementos que están en al menos uno de los dos conjuntos.';
    case 'cap': return 'Intersección: elementos que están en ambos.';
    case 'diff': return 'Diferencia: elementos del primero que no están en el segundo.';
    case 'sym': return 'Diferencia simétrica: elementos que están en exactamente uno de los dos.';
    case 'comp': return 'Complemento: elementos de $U$ que no están en el conjunto.';
    default: return '';
  }
}
