import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { PROP_RULES, ruleRelation, type Rule } from './rules';
import {
  COMBO_LABEL, COMBO_ORDER, comboId, comboOptions, comboProps, graphSpec, matrixTex, noLoop, asymPair, brokenChain, numbersSet,
  propsOf, propsSentence, randomRelation, reflexiveStep, relTex, setTex, symmetricStep, transitiveStep, REL_NAMES, type Rel, type View,
} from './shared';

const HINTS = [
  '**Reflexiva**: $(a, a) \\in R$ para todo $a \\in A$. **Simétrica**: si $(a, b) \\in R$, entonces $(b, a) \\in R$. **Transitiva**: si $(a, b) \\in R$ y $(b, c) \\in R$, entonces $(a, c) \\in R$.',
  'Para descartar una propiedad basta un contraejemplo. En el grafo: reflexiva es un lazo en cada vértice; simétrica, que cada flecha tenga su vuelta; transitiva, que cada camino de dos flechas tenga su atajo. Ojo: si están $(a, b)$ y $(b, a)$, la transitividad exige $(a, a)$.',
];
const MATRIX_HINT = 'En la matriz: reflexiva es tener unos en toda la diagonal; simétrica, que la matriz sea simétrica respecto a la diagonal. Para la transitiva, por cada $1$ en la fila $a$, columna $b$, mire la fila $b$: cada $1$ de esa fila debe estar también en la fila $a$.';

function finiteProps(g: Generator, r: Rng, d: 1 | 2, seed: number): Exercise {
  const target = r.pick(COMBO_ORDER);
  const n = d === 1 ? r.int(3, 4) : 4;
  const rel: Rel = { name: r.pick(REL_NAMES), A: numbersSet(n), m: randomRelation(r, n, comboProps(target), n === 3 ? 7 : 10) };
  const view: View = d === 1 ? 'graph' : r.bool() ? 'matrix' : 'pairs';
  const p = propsOf(rel.m);
  const c = comboId(p);
  const steps: Step[] = [reflexiveStep(rel, view), symmetricStep(rel, view), transitiveStep(rel)];
  if (view === 'graph') {
    // En el grafo de la solución se resaltan los vértices de los contraejemplos.
    const marks = new Set<number>();
    const i = noLoop(rel.m); if (i >= 0) marks.add(i);
    const sp = asymPair(rel.m); if (sp) sp.forEach(x => marks.add(x));
    const ch = brokenChain(rel.m); if (ch) ch.forEach(x => marks.add(x));
    if (marks.size) steps[0].graph = graphSpec(rel, { nodes: [...marks].sort(), caption: 'En azul, los elementos de los contraejemplos.' });
  }
  steps.push({ text: `Conclusión: $${rel.name}$ ${propsSentence(p)}.` });
  const how = view === 'graph' ? 'el grafo' : view === 'matrix' ? 'su matriz' : 'sus pares';
  return {
    ...meta(g, seed, d),
    prompt: `La relación $${rel.name}$ en $${rel.A.name} = ${setTex(rel.A.items)}$ está dada por ${how}. ¿Qué propiedades cumple?`,
    display: view === 'graph' ? undefined : view === 'matrix' ? matrixTex(rel) : relTex(rel),
    ...(view === 'graph' ? { graph: graphSpec(rel) } : {}),
    answer: { kind: 'choice', options: comboOptions(p), correct: c },
    answerTex: `\\text{${COMBO_LABEL[c]}}`,
    hints: view === 'matrix' ? [HINTS[0], MATRIX_HINT] : HINTS,
    steps,
  };
}

const PROP_WORD = { r: 'Reflexiva', s: 'Simétrica', t: 'Transitiva' } as const;

/** Pasos para una relación dada por una regla: justificación general o contraejemplo. */
export function ruleSteps(rule: Rule, rel: Rel): Step[] {
  const A = rule.items, R = rel.name;
  const steps: Step[] = [{ text: `Una propiedad de «para todo» se justifica en general; para descartarla basta un contraejemplo con elementos de $${rel.A.name}$. Para orientarse, esta es la matriz de $${R}$:`, math: matrixTex(rel) }];
  const i = noLoop(rel.m);
  steps.push({ text: i < 0 ? `**${PROP_WORD.r}**: sí, para todo $a$: ${rule.why.r}.` : `**${PROP_WORD.r}**: no. Con $a = ${A[i]}$: ${rule.fact(A[i], A[i])}, así que $(${A[i]}, ${A[i]}) \\notin ${R}$.` });
  const sp = asymPair(rel.m);
  steps.push({ text: !sp ? `**${PROP_WORD.s}**: sí: ${rule.why.s}, así que $a \\mathrel{${R}} b$ implica $b \\mathrel{${R}} a$.` : `**${PROP_WORD.s}**: no. ${rule.fact(A[sp[0]], A[sp[1]])}, así que $(${A[sp[0]]}, ${A[sp[1]]}) \\in ${R}$; pero ${rule.fact(A[sp[1]], A[sp[0]])}, así que $(${A[sp[1]]}, ${A[sp[0]]}) \\notin ${R}$.` });
  const ch = brokenChain(rel.m);
  if (!ch) steps.push({ text: `**${PROP_WORD.t}**: sí: ${rule.why.t}.` });
  else {
    const [a, b, c] = ch.map(k => A[k]);
    steps.push({ text: `**${PROP_WORD.t}**: no. $(${a}, ${b}) \\in ${R}$ porque ${rule.fact(a, b)}, y $(${b}, ${c}) \\in ${R}$ porque ${rule.fact(b, c)}; pero $(${a}, ${c}) \\notin ${R}$, porque ${rule.fact(a, c)}.` });
  }
  return steps;
}

function ruleProps(g: Generator, r: Rng, seed: number): Exercise {
  const target = r.pick(COMBO_ORDER);
  let rule: Rule, rel: Rel;
  for (let k = 0; ; k++) {
    rule = r.pick(PROP_RULES[target])(r, r.int(5, 6));
    rel = ruleRelation(rule);
    if (comboId(propsOf(rel.m)) === rule.combo) break;
    if (k > 500) throw new Error(`regla ${rule.id}: no se encontró un conjunto adecuado`);
  }
  const p = propsOf(rel.m);
  const c = comboId(p);
  const steps = ruleSteps(rule, rel);
  steps.push({ text: `Conclusión: $${rel.name}$ ${propsSentence(p)}.` });
  return {
    ...meta(g, seed, 3),
    prompt: `En $${rel.A.name}$ se define la relación $${rel.name}$. ¿Qué propiedades cumple?`,
    given: [`$${rel.A.name} = ${setTex(rel.A.items)}$`],
    display: `a \\mathrel{${rel.name}} b \\iff ${rule.cond}`,
    answer: { kind: 'choice', options: comboOptions(p), correct: c },
    answerTex: `\\text{${COMBO_LABEL[c]}}`,
    hints: [HINTS[0], 'Cuando una propiedad se cumple, la regla lo explica para cualquier $a$, $b$, $c$. Cuando no, busque elementos concretos de $A$ que la incumplan.'],
    steps,
  };
}

export const relProps: Generator = {
  id: 'r-props', topic: 'relations', title: 'Reflexiva, simétrica, transitiva',
  description: 'Decidir qué propiedades cumple una relación dada por un grafo, sus pares, su matriz o una regla, con contraejemplos.',
  generate(r, d, seed) { return d === 3 ? ruleProps(this, r, seed) : finiteProps(this, r, d, seed); },
};
