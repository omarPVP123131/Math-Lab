import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import {
  added, classes, components, equivalenceClosure, graphSpec, isReflexive, isSymmetric, isTransitive, matrixTex, numbersSet, pairCanon,
  pairSetCanon, pairSetTex, pairTex, pairsListTex, reflexiveClosure, relTex, setTex, elemsTex, symmetricClosure, transitiveRounds,
  emptyM, REL_NAMES, type Matrix, type Pair, type Rel,
} from './shared';

type Goal = 'r' | 's' | 't' | 'rs' | 'eq';
const GOAL_WORDS: Record<Goal, string> = { r: 'reflexiva', s: 'simétrica', t: 'transitiva', rs: 'reflexiva y simétrica', eq: 'una relación de equivalencia' };

const closureOf = (m: Matrix, goal: Goal): Matrix =>
  goal === 'r' ? reflexiveClosure(m) : goal === 's' ? symmetricClosure(m) : goal === 'rs' ? symmetricClosure(reflexiveClosure(m))
    : goal === 'eq' ? equivalenceClosure(m) : transitiveRounds(m).at(-1) ?? m;

const has = (m: Matrix, goal: Goal) =>
  goal === 'r' ? isReflexive(m) : goal === 's' ? isSymmetric(m) : goal === 't' ? isTransitive(m) : goal === 'rs' ? isReflexive(m) && isSymmetric(m)
    : isReflexive(m) && isSymmetric(m) && isTransitive(m);

/** Relación aleatoria a la que le faltan entre `lo` y `hi` pares para cumplir el objetivo. */
function relationFor(r: Rng, n: number, goal: Goal, lo: number, hi: number): Matrix {
  for (let k = 0; k < 20000; k++) {
    const m = emptyM(n);
    const p = r.pick([0.2, 0.3, 0.4]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) m[i][j] = i === j ? (goal === 't' || goal === 'eq' ? r.bool(0.4) : r.bool(0.5)) : r.bool(p);
    if (goal === 't' && transitiveRounds(m).length > 3) continue;
    const add = added(m, closureOf(m, goal)).length;
    const offDiag = m.flatMap((row, i) => row.filter((v, j) => v && i !== j)).length;
    if (!has(m, goal) && add >= lo && add <= hi && offDiag >= 2) {
      if (goal === 'eq' && components(m).length < 2) continue; // que no acabe siendo A × A
      return m;
    }
  }
  throw new Error('No se encontró una relación adecuada');
}

const loopsStep = (rel: Rel, cur: Matrix): Step => {
  const A = rel.A.items, miss = A.map((_, i) => i).filter(i => !cur[i][i]);
  return miss.length
    ? { text: `**Reflexiva**: deben estar todos los lazos $(a, a)$. Faltan $${pairsListTex(A, miss.map(i => [i, i] as Pair))}$.` }
    : { text: `**Reflexiva**: ya están todos los lazos $(a, a)$; no falta ninguno.` };
};

const symStep = (rel: Rel, cur: Matrix): Step => {
  const A = rel.A.items;
  const lonely = A.flatMap((_, i) => A.map((_, j) => [i, j] as Pair)).filter(([i, j]) => cur[i][j] && !cur[j][i]);
  return lonely.length
    ? { text: `**Simétrica**: por cada par sin su inverso hay que agregar el inverso:`, math: lonely.map(([i, j]) => `${pairTex(A, [i, j])} \\Rightarrow ${pairTex(A, [j, i])}`).join(',\\quad ') }
    : { text: `**Simétrica**: cada par ya tiene su inverso.` };
};

/** Rondas de la clausura transitiva, cada par nuevo con la cadena que lo exige. */
function transSteps(rel: Rel, start: Matrix): Step[] {
  const A = rel.A.items, steps: Step[] = [];
  let cur = start;
  const rounds = transitiveRounds(start);
  rounds.forEach((next, k) => {
    const news = added(cur, next);
    const why = news.map(([i, c]) => {
      const j = A.findIndex((_, b) => cur[i][b] && cur[b][c]);
      return `${pairTex(A, [i, j])}, ${pairTex(A, [j, c])} \\Rightarrow ${pairTex(A, [i, c])}`;
    });
    steps.push({ text: k === 0 ? `**Transitiva**: por cada cadena $(a, b), (b, c)$ cuyo atajo $(a, c)$ falta, se agrega el atajo.${rounds.length > 1 ? ' Primera ronda:' : ''}` : `Con los pares nuevos aparecen cadenas nuevas. Ronda ${k + 1}:`, math: why.join(',\\quad ') });
    cur = next;
  });
  steps.push({ text: rounds.length > 1 ? 'En la ronda siguiente ya no aparece ningún par nuevo: la relación es transitiva.' : 'Con estos pares no se forman cadenas nuevas sin atajo: la relación es transitiva.' });
  return steps;
}

function make(g: Generator, r: Rng, d: 1 | 2 | 3, seed: number): Exercise {
  const goal: Goal = d === 1 ? r.pick(['r', 's'] as Goal[]) : d === 2 ? r.pick(['t', 'rs'] as Goal[]) : 'eq';
  const n = d === 1 ? r.int(3, 4) : d === 2 ? 4 : r.int(5, 6);
  const [lo, hi] = d === 1 ? [1, 4] : d === 2 ? [2, 6] : [3, 9];
  const rel: Rel = { name: r.pick(REL_NAMES), A: numbersSet(n), m: relationFor(r, n, goal, lo, hi) };
  const A = rel.A.items;
  const closure = closureOf(rel.m, goal);
  const add = added(rel.m, closure);
  const view = d === 1 ? 'graph' : d === 2 && r.bool() ? 'matrix' : 'pairs';
  const steps: Step[] = [];
  if (goal === 'r') steps.push(loopsStep(rel, rel.m));
  else if (goal === 's') steps.push(symStep(rel, rel.m));
  else if (goal === 'rs') { steps.push(loopsStep(rel, rel.m)); steps.push(symStep(rel, reflexiveClosure(rel.m))); steps.push({ text: 'Agregar inversos no quita lazos, y los lazos son su propio inverso: con todos estos pares la relación es reflexiva y simétrica.' }); }
  else if (goal === 't') steps.push(...transSteps(rel, rel.m));
  else {
    const blocks = classes(closure);
    steps.push(loopsStep(rel, rel.m));
    steps.push(symStep(rel, rel.m));
    steps.push({ text: `**Transitiva**: en vez de ir cadena por cadena, conviene pensar en clases. Dos elementos unidos por una sucesión de pares (en cualquier sentido) tienen que acabar relacionados, así que las clases son los grupos de elementos conectados: $${blocks.map(b => elemsTex(A, b)).join(',\\ ')}$.` });
    steps.push({ text: 'La relación de equivalencia más pequeña que contiene a la original relaciona entre sí a todos los elementos de cada clase:', math: blocks.map(b => `(${elemsTex(A, b)} \\times ${elemsTex(A, b)})`).join(' \\cup ') });
    const fromTrans = add.filter(([i, j]) => i !== j && !rel.m[j][i]);
    if (fromTrans.length) steps.push({ text: `Además de los lazos y los inversos, la transitividad exige $${pairsListTex(A, fromTrans)}$.` });
  }
  steps.push({
    text: `Pares que hay que agregar (${add.length}):`, math: pairSetTex(A, add),
    graph: graphSpec({ ...rel, m: closure }, { edges: add, caption: 'En azul, los pares agregados.' }),
  });
  const how = view === 'graph' ? 'el grafo' : view === 'matrix' ? 'su matriz' : 'sus pares';
  const hint2 = goal === 'r' ? 'Revise qué elementos no tienen lazo.'
    : goal === 's' ? 'Busque las flechas que no tienen flecha de vuelta: hay que agregar la vuelta.'
      : goal === 't' ? 'Por cada cadena $(a, b), (b, c)$ agregue el atajo $(a, c)$. Después revise si los pares nuevos forman cadenas nuevas; repita hasta que no aparezcan más.'
        : goal === 'rs' ? 'Agregue los lazos que faltan y el inverso de cada par que no lo tenga.'
          : 'Agrupe los elementos conectados por pares (en cualquier sentido): cada grupo será una clase. Faltan todos los pares $(a, b)$ con $a$ y $b$ en la misma clase que no estén ya en la relación.';
  return {
    ...meta(g, seed, d),
    prompt: `La relación $${rel.name}$ en $${rel.A.name} = ${setTex(A)}$ está dada por ${how}. ¿Qué pares hay que agregar, como mínimo, para que sea ${GOAL_WORDS[goal]}? Escriba el conjunto de los pares que faltan.`,
    display: view === 'graph' ? undefined : view === 'matrix' ? matrixTex(rel) : relTex(rel),
    ...(view === 'graph' ? { graph: graphSpec(rel) } : {}),
    answer: { kind: 'setLiteral', canon: pairSetCanon(A, add), noun: ['par', 'pares'], known: rel.m.flatMap((row, i) => row.flatMap((v, j) => (v ? [pairCanon(A, [i, j])] : []))) },
    answerTex: `\\{${add.map(p => pairTex(A, p)).join(', ')}\\}`,
    hints: ['Solo se agregan los pares imprescindibles, nunca se quitan. **Reflexiva**: los lazos $(a, a)$ que falten. **Simétrica**: el inverso $(b, a)$ de cada par $(a, b)$ que no lo tenga. **Transitiva**: el atajo $(a, c)$ de cada cadena $(a, b), (b, c)$.', hint2],
    steps,
  };
}

export const relClose: Generator = {
  id: 'r-close', topic: 'relations', title: 'Completar una relación',
  description: 'Pares mínimos que hay que agregar para que una relación sea reflexiva, simétrica, transitiva o de equivalencia (clausuras).',
  generate(r, d, seed) { return make(this, r, d, seed); },
};
