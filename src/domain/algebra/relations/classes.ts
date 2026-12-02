import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { EQUIVALENCE_RULES, ruleRelation, type Rule } from './rules';
import {
  classOf, classes, elemsCanon, elemsTex, fromBlocks, graphSpec, matrixTex, numbersSet, quotientCanon, quotientTex, randomPartition,
  setTex, REL_NAMES, type Rel,
} from './shared';

const DEF_HINT = 'La clase de $a$, $[a]$, es el conjunto de los $x \\in A$ con $x \\mathrel{R} a$: todos los elementos relacionados con $a$, incluido el propio $a$.';

/** Relación de equivalencia en A dada por una partición aleatoria. */
function partitionRel(r: Rng, n: number): { rel: Rel; blocks: number[][] } {
  const blocks = randomPartition(r, n, r.int(2, Math.min(3, n - 1)));
  return { rel: { name: r.pick(REL_NAMES), A: numbersSet(n), m: fromBlocks(n, blocks) }, blocks };
}

/** Elemento cuya clase se pregunta: casi siempre uno con compañía. */
function pickElement(r: Rng, rel: Rel): number {
  const idx = rel.A.items.map((_, i) => i);
  const crowded = idx.filter(i => classOf(rel.m, i).length > 1);
  return crowded.length && r.bool(0.85) ? r.pick(crowded) : r.pick(idx);
}

function classExercise(g: Generator, r: Rng, d: 1 | 2, seed: number): Exercise {
  let rel: Rel, rule: Rule | undefined;
  if (d === 1) rel = partitionRel(r, r.int(4, 5)).rel;
  else {
    for (let k = 0; ; k++) {
      rule = r.pick(EQUIVALENCE_RULES)(r, r.int(7, 8));
      rel = ruleRelation(rule, r.pick(REL_NAMES));
      // al menos dos clases y una con más de un elemento
      const cs = classes(rel.m);
      if (cs.length >= 2 && cs.some(c => c.length > 1)) break;
      if (k > 300) throw new Error('sin conjunto adecuado');
    }
  }
  const A = rel.A.items, R = rel.name;
  const i = pickElement(r, rel), a = A[i], pa = a.startsWith('-') ? `(${a})` : a;
  const cls = classOf(rel.m, i);
  const steps: Step[] = [{ text: `Por definición, $[${a}]$ es el conjunto de los $x \\in ${rel.A.name}$ con $x \\mathrel{${R}} ${pa}$: los elementos relacionados con $${a}$. Como $${R}$ es reflexiva, $${a}$ siempre está en su propia clase.` }];
  if (rule) {
    const facts = cls.map(k => `$${A[k]}$: ${rule!.fact(Number(A[k]), Number(a))}`);
    const out = A.map((_, k) => k).filter(k => !cls.includes(k));
    steps.push({ text: `La clase de $${a}$ la forman ${rule.classWords!(a)}. Se comprueba la condición con $b = ${a}$ en cada elemento de $${rel.A.name}$. Cumplen la condición: ${facts.join('; ')}.` });
    if (out.length) steps.push({ text: `Los demás no la cumplen; por ejemplo, ${rule.fact(Number(A[out[0]]), Number(a))}, así que $${A[out[0]]} \\notin [${a}]$.` });
  } else {
    const ps = cls.map(k => `(${A[k]}, ${a})`);
    steps.push({
      text: `En el grafo, son los vértices con una flecha hacia $${a}$ (incluido el lazo de $${a}$): $${ps.join(',\\ ')} \\in ${R}$.`,
      graph: graphSpec(rel, { nodes: cls, edges: cls.map(k => [k, i] as [number, number]), caption: `En azul, la clase de ${a} y sus flechas hacia ${a}.` }),
    });
  }
  steps.push({ text: 'Resultado:', math: `[${a}] = ${elemsTex(A, cls)}` });
  return {
    ...meta(g, seed, d),
    prompt: d === 1
      ? `La relación de equivalencia $${R}$ en $${rel.A.name} = ${setTex(A)}$ está dada por el grafo. Escriba la clase de equivalencia $[${a}]$.`
      : `En $${rel.A.name}$ se define la relación de equivalencia $${R}$. Escriba la clase de equivalencia $[${a}]$.`,
    ...(d === 1 ? { graph: graphSpec(rel) } : { given: [`$${rel.A.name} = ${setTex(A)}$`], display: `a \\mathrel{${R}} b \\iff ${rule!.cond}` }),
    answer: { kind: 'setLiteral', canon: elemsCanon(A, cls) },
    answerTex: elemsTex(A, cls),
    hints: [DEF_HINT, d === 1 ? `Busque en el grafo los vértices unidos con $${a}$ por una flecha.` : `Compruebe la condición con $b = ${a}$ para cada elemento de $A$.`],
    steps,
  };
}

function quotientExercise(g: Generator, r: Rng, seed: number): Exercise {
  let rel: Rel, rule: Rule | undefined;
  if (r.bool()) {
    for (let k = 0; ; k++) {
      rule = r.pick(EQUIVALENCE_RULES)(r, r.int(7, 8));
      rel = ruleRelation(rule, r.pick(REL_NAMES));
      const cs = classes(rel.m);
      if (cs.length >= 2 && cs.length <= 5 && cs.some(c => c.length > 1)) break;
      if (k > 300) throw new Error('sin conjunto adecuado');
    }
  } else rel = partitionRel(r, r.int(5, 6)).rel;
  const A = rel.A.items, R = rel.name;
  const blocks = classes(rel.m);
  const steps: Step[] = [
    { text: `El conjunto cociente $${rel.A.name}/${R}$ es el conjunto de todas las clases de equivalencia. Se calcula la clase de un elemento, después la de uno que todavía no haya aparecido, y así hasta repartir todo $${rel.A.name}$.` },
  ];
  if (rule) steps.push({ text: `La clase de cada $a$ la forman ${rule.classWords!('a')}.` });
  blocks.forEach((b, k) => {
    const lead = A[b[0]];
    steps.push({ text: k === 0 ? `Empezando por $${lead}$:` : `El primer elemento que no está en las clases anteriores es $${lead}$:`, math: `[${lead}] = ${elemsTex(A, b)}` });
  });
  steps.push({ text: `Las ${blocks.length} clases son disjuntas y entre todas contienen cada elemento de $${rel.A.name}$ exactamente una vez: forman una **partición** de $${rel.A.name}$.`, math: `${rel.A.name}/${R} = ${quotientTex(A, blocks)}` });
  return {
    ...meta(g, seed, 3),
    prompt: rule
      ? `En $${rel.A.name}$ se define la relación de equivalencia $${R}$. Escriba el conjunto cociente $${rel.A.name}/${R}$ (el conjunto de las clases de equivalencia).`
      : `La relación de equivalencia $${R}$ en $${rel.A.name} = ${setTex(A)}$ está dada por su matriz. Escriba el conjunto cociente $${rel.A.name}/${R}$ (el conjunto de las clases de equivalencia).`,
    ...(rule ? { given: [`$${rel.A.name} = ${setTex(A)}$`], display: `a \\mathrel{${R}} b \\iff ${rule.cond}` } : { display: matrixTex(rel) }),
    answer: { kind: 'setLiteral', canon: quotientCanon(A, blocks), noun: ['clase', 'clases'] },
    answerTex: quotientTex(A, blocks).replace(/,\\ /g, ', '),
    hints: [
      `${DEF_HINT} El conjunto cociente $A/R$ reúne todas las clases, cada una como un conjunto: por ejemplo, $\\{\\{1, 3\\}, \\{2\\}\\}$.`,
      rule ? 'Agrupe los elementos que cumplen la condición entre sí. Cada elemento está en exactamente una clase.' : 'En la matriz, la fila de $a$ tiene un $1$ en las columnas de los elementos de su clase. Las filas de elementos de la misma clase son iguales.',
    ],
    steps,
  };
}

export const relClasses: Generator = {
  id: 'r-classes', topic: 'relations', title: 'Clases de equivalencia y cociente',
  description: 'Clase de equivalencia de un elemento y conjunto cociente, con relaciones dadas por un grafo, una matriz o una regla.',
  generate(r, d, seed) { return d === 3 ? quotientExercise(this, r, seed) : classExercise(this, r, d, seed); },
};
