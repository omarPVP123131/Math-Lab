import { parseSetExpr } from '../../../core/parsing';
import { setTex, evalFinite, fsetTex, subexprs, membershipTableTex, equivalent, rows, member, rename, varsOf } from '../../../core/sets/sets';
import type { Generator, Step } from '../../types';
import { meta } from '../../shared';
import { vennPlain } from './shared';

// ===================== 3. Identidades: ¿verdadera o falsa? =====================
const TRUE_IDS: [string, string][] = [
  ['(X \\cup Y)^c', 'X^c \\cap Y^c'], ['(X \\cap Y)^c', 'X^c \\cup Y^c'],
  ['X \\setminus (Y \\cup Z)', '(X \\setminus Y) \\cap (X \\setminus Z)'], ['X \\setminus (Y \\cap Z)', '(X \\setminus Y) \\cup (X \\setminus Z)'],
  ['X \\cap (Y \\setminus Z)', '(X \\cap Y) \\setminus (X \\cap Z)'], ['X \\cup (Y \\cap Z)', '(X \\cup Y) \\cap (X \\cup Z)'],
  ['(X \\setminus Y) \\setminus Z', 'X \\setminus (Y \\cup Z)'], ['X \\triangle Y', '(X \\cup Y) \\setminus (X \\cap Y)'],
  ['X \\setminus (X \\setminus Y)', 'X \\cap Y'], ['(X \\cup Y) \\setminus Z', '(X \\setminus Z) \\cup (Y \\setminus Z)'],
  ['X \\cup (X^c \\cap Y)', 'X \\cup Y'], ['X \\cap (Y \\triangle Z)', '(X \\cap Y) \\triangle (X \\cap Z)'],
  ['(X \\triangle Y)^c', 'X^c \\triangle Y'],
];
const FALSE_IDS: [string, string][] = [
  ['(X \\cup Y)^c', 'X^c \\cup Y^c'], ['(X \\cap Y)^c', 'X^c \\cap Y^c'],
  ['X \\setminus (Y \\cup Z)', '(X \\setminus Y) \\cup (X \\setminus Z)'], ['X \\cup (Y \\cap Z)', '(X \\cup Y) \\cap Z'],
  ['(X \\setminus Y) \\setminus Z', 'X \\setminus (Y \\setminus Z)'], ['X \\setminus Y', 'Y \\setminus X'],
  ['X \\cap (Y \\cup Z)', '(X \\cap Y) \\cup Z'], ['(X \\setminus Y) \\cup Y', 'X'],
  ['X \\cup (Y \\setminus Z)', '(X \\cup Y) \\setminus Z'], ['X \\cup (Y \\triangle Z)', '(X \\cup Y) \\triangle (X \\cup Z)'],
  ['(X \\setminus Y)^c', 'X^c \\setminus Y^c'],
];

export const setIdentity: Generator = {
  id: 's-ident', topic: 'sets', title: '¿Identidad verdadera?',
  description: 'Decide y justifica con tabla de pertenencia o contraejemplo.',
  generate(r, d, seed) {
    const isTrue = r.bool();
    const [ls, rs] = r.pick(isTrue ? TRUE_IDS : FALSE_IDS);
    const perm = r.shuffle(['A', 'B', 'C']);
    const map = { X: perm[0], Y: perm[1], Z: perm[2] };
    let L = rename(parseSetExpr(ls), map), R = rename(parseSetExpr(rs), map);
    if (r.bool()) [L, R] = [R, L];
    const vars = [...new Set([...varsOf(L), ...varsOf(R)])].sort();
    const eq = equivalent(L, R, vars);
    const subs = [...subexprs(L), ...subexprs(R)].filter((x, i, arr) => arr.findIndex(y => setTex(y) === setTex(x)) === i && !(x.k === 'set'));
    const cols = subs.filter(x => setTex(x) !== setTex(L) && setTex(x) !== setTex(R));
    const all = [...cols, L, R];
    const steps: Step[] = [
      { text: 'Construimos la tabla de pertenencia ($1$: el elemento pertenece, $0$: no pertenece). Cada fila representa una región del diagrama de Venn:', math: membershipTableTex(all, vars, [all.length - 2, all.length - 1]) },
    ];
    if (eq) steps.push({ text: 'Las columnas de ambos lados coinciden en **todas** las filas, por lo tanto la identidad es **verdadera**.' });
    else {
      const rw = rows(vars).find(rw => member(L, rw) !== member(R, rw))!;
      const desc = vars.map(v => `${rw[v] ? '' : 'no '}está en $${v}$`).join(', ');
      // contraejemplo concreto: un elemento x en esa región
      const env: Record<string, string[]> = {}; vars.forEach(v => (env[v] = rw[v] ? ['1'] : []));
      steps.push({ text: `Hay una fila donde difieren: un elemento que ${desc}. Ahí el lado izquierdo da ${member(L, rw) ? 1 : 0} y el derecho ${member(R, rw) ? 1 : 0}.` });
      steps.push({ text: `Contraejemplo concreto: $U = \\{1\\}$, ${vars.map(v => `$${v} = ${env[v].length ? '\\{1\\}' : '\\varnothing'}$`).join(', ')}. Entonces:`, math: `${setTex(L)} = ${fsetTex(evalFinite(L, env, ['1']))} \\neq ${fsetTex(evalFinite(R, env, ['1']))} = ${setTex(R)}` });
      steps.push({ text: 'Por lo tanto la identidad es **falsa**.' });
    }
    steps.push({ text: 'Comparación visual de ambos lados:', venn: [vennPlain(vars, rows(vars).map(rw => member(L, rw)), 'Lado izquierdo'), vennPlain(vars, rows(vars).map(rw => member(R, rw)), 'Lado derecho')] });
    return {
      ...meta(this, seed, d),
      prompt: '¿La siguiente identidad es válida para cualesquiera conjuntos?',
      display: `${setTex(L)} = ${setTex(R)}`,
      answer: { kind: 'choice', options: [{ id: 'v', label: 'Verdadera' }, { id: 'f', label: 'Falsa' }], correct: eq ? 'v' : 'f' },
      answerTex: eq ? '\\text{Verdadera}' : '\\text{Falsa}',
      hints: ['Prueba con una tabla de pertenencia: si alguna fila difiere, es falsa.', 'Dibuja ambos lados en un diagrama de Venn y compara las regiones.'],
      steps,
    };
  },
};
