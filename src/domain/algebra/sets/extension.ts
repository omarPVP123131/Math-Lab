// Conjuntos por extensión y por comprensión: tres tipos de ejercicio.
//  s-ext  — de comprensión a extensión (respuesta: conjunto)
//  s-comp — de extensión a comprensión (opción múltiple)
//  s-rel  — igualdad e inclusión entre conjuntos descritos de distinta forma (opción múltiple)
import { canon } from '../../../core/parsing';
import type { Difficulty, Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { describe, FAMILIES, FAMILY, listTex, N_NOTE, sameSet, type Described } from './comprehension';

const literal = (xs: number[]) => canon({ k: 'set', items: xs.map(v => ({ k: 'atom' as const, v: String(v) })) });
const note = (...ds: Described[]) => (ds.some(x => x.domain === 'N') ? [N_NOTE] : undefined);

// ───────────── 1. De comprensión a extensión ─────────────
export const toExtension: Generator = {
  id: 's-ext',
  topic: 'sets',
  title: 'De comprensión a extensión',
  description: 'Enumerar los elementos de un conjunto descrito por una propiedad.',
  generate(r, d, seed) {
    const D = describe(r, d, d === 3 ? 0 : 1, 12);
    const steps: Step[] = [
      ...D.explain,
      { text: 'Por lo tanto, por extensión:', math: `A = ${listTex(D.members)}` },
    ];
    return {
      ...meta(this, seed, d),
      given: note(D),
      prompt: 'Escribe el conjunto por extensión:',
      display: `A = ${D.tex}`,
      answer: { kind: 'setLiteral', canon: literal(D.members) },
      answerTex: `A = ${listTex(D.members)}`,
      hints: ['Recorra los valores posibles de la variable y conserve solo los que cumplen la condición.', D.hint],
      steps,
    };
  },
};

// ───────────── 2. De extensión a comprensión ─────────────
const OPTION_IDS = ['a', 'b', 'c', 'd'];

/** Tres distractores con extensión distinta a la correcta y entre sí; preferentemente de la misma familia. */
function distractors(r: Rng, d: Difficulty, target: Described): Described[] {
  const out: Described[] = [];
  const same = [FAMILY[target.family]];
  for (let i = 0; i < 400 && out.length < 3; i++) {
    const pool = i < 200 ? same : FAMILIES[d];
    const x = describe(r, d, 1, 12, pool);
    if (x.tex === target.tex || sameSet(x.members, target.members)) continue;
    if (out.some(o => o.tex === x.tex || sameSet(o.members, x.members))) continue;
    out.push(x);
  }
  return out;
}

export const toComprehension: Generator = {
  id: 's-comp',
  topic: 'sets',
  title: 'De extensión a comprensión',
  description: 'Reconocer la propiedad que define un conjunto dado por sus elementos.',
  generate(r, d, seed) {
    const D = describe(r, d, 2, 10);
    const wrong = distractors(r, d, D);
    const all = r.shuffle([D, ...wrong]);
    const options = all.map((x, i) => ({ id: OPTION_IDS[i], label: `$${x.tex}$` }));
    const correct = OPTION_IDS[all.indexOf(D)];
    const steps: Step[] = all.map((x, i) => ({
      text: x === D ? `**Opción ${OPTION_IDS[i]}:** coincide con $B$.` : `**Opción ${OPTION_IDS[i]}:** no coincide.`,
      math: `${x.tex} = ${listTex(x.members)}`,
    }));
    steps.push({ text: `Cómo se obtiene la extensión de la opción ${correct}:` }, ...D.explain);
    return {
      ...meta(this, seed, d),
      given: note(...all),
      prompt: '¿Qué descripción por comprensión corresponde al conjunto $B$?',
      display: `B = ${listTex(D.members)}`,
      answer: { kind: 'choice', options, correct },
      answerTex: `B = ${D.tex}`,
      hints: ['Escriba por extensión cada opción y compárela con $B$.', 'Revise los extremos: ¿están incluidos o excluidos?'],
      steps,
    };
  },
};

// ───────────── 3. Igualdad e inclusión ─────────────
type Rel = 'eq' | 'sub' | 'sup' | 'none';
const REL_OPTIONS = [
  { id: 'eq', label: '$A = B$' },
  { id: 'sub', label: '$A \\subsetneq B$' },
  { id: 'sup', label: '$B \\subsetneq A$' },
  { id: 'none', label: 'Ninguna de las anteriores' },
];
function relation(a: number[], b: number[]): Rel {
  const aInB = a.every(x => b.includes(x)), bInA = b.every(x => a.includes(x));
  return aInB && bInA ? 'eq' : aInB ? 'sub' : bInA ? 'sup' : 'none';
}
/** Modifica la extensión de A para obtener B con la relación pedida. */
function tweak(r: Rng, a: number[], rel: Rel): number[] {
  const lo = Math.min(...a) - 3, hi = Math.max(...a) + 3;
  const outside: number[] = []; for (let x = lo; x <= hi; x++) if (!a.includes(x)) outside.push(x);
  const add = (xs: number[], k: number) => [...xs, ...r.sample(outside, k)];
  const remove = (xs: number[], k: number) => { const drop = r.sample(xs, k); return xs.filter(x => !drop.includes(x)); };
  const k = a.length > 3 && r.bool() ? 2 : 1;
  const b = rel === 'eq' ? [...a] : rel === 'sub' ? add(a, k) : rel === 'sup' ? remove(a, Math.min(k, a.length - 1)) : add(remove(a, 1), 1);
  return [...new Set(b)].sort((x, y) => x - y);
}

export const setRelation: Generator = {
  id: 's-rel',
  topic: 'sets',
  title: 'Igualdad e inclusión',
  description: 'Comparar conjuntos dados por extensión y por comprensión.',
  generate(r, d, seed) {
    const target = r.pick<Rel>(['eq', 'sub', 'sup', 'none']);
    const A = describe(r, d, 2, 10);
    // En el nivel avanzado, B también se describe por comprensión cuando se encuentra una con la relación buscada.
    let B: Described | null = null;
    if (d === 3) {
      for (let i = 0; i < 300 && !B; i++) {
        const x = describe(r, d, 1, 12, [...FAMILIES[2], ...FAMILIES[3]]);
        if (x.tex !== A.tex && relation(A.members, x.members) === target) B = x;
      }
    }
    const bMembers = B ? B.members : tweak(r, A.members, target);
    const rel = relation(A.members, bMembers);
    const onlyA = A.members.filter(x => !bMembers.includes(x));
    const onlyB = bMembers.filter(x => !A.members.includes(x));
    const steps: Step[] = [
      { text: 'Escribimos $A$ por extensión.' }, ...A.explain,
      { text: 'Así:', math: `A = ${listTex(A.members)}` },
      ...(B ? [{ text: 'Hacemos lo mismo con $B$.' }, ...B.explain, { text: 'Así:', math: `B = ${listTex(B.members)}` }] : []),
      { text: 'Comparamos elemento a elemento:', math: `A \\setminus B = ${listTex(onlyA)},\\qquad B \\setminus A = ${listTex(onlyB)}` },
      { text: {
        eq: 'Ninguna diferencia tiene elementos: los conjuntos son iguales.',
        sub: 'Todo elemento de $A$ está en $B$, pero $B$ tiene elementos que no están en $A$: $A \\subsetneq B$.',
        sup: 'Todo elemento de $B$ está en $A$, pero $A$ tiene elementos que no están en $B$: $B \\subsetneq A$.',
        none: 'Cada conjunto tiene elementos que no están en el otro: ninguno contiene al otro.',
      }[rel] },
    ];
    return {
      ...meta(this, seed, d),
      given: [`$A = ${A.tex}$`, `$B = ${B ? B.tex : listTex(bMembers)}$`, ...(note(A, ...(B ? [B] : [])) ?? [])],
      prompt: '¿Qué relación hay entre $A$ y $B$? ($\\subsetneq$ indica inclusión estricta.)',
      answer: { kind: 'choice', options: REL_OPTIONS, correct: rel },
      answerTex: REL_OPTIONS.find(o => o.id === rel)!.label.replace(/\$/g, '').replace('Ninguna de las anteriores', '\\text{Ninguna de las anteriores}'),
      hints: ['Escriba $A$ (y $B$, si hace falta) por extensión.', 'Busque elementos que estén en un conjunto y no en el otro.'],
      steps,
    };
  },
};

export const extensionGenerators: Generator[] = [toExtension, toComprehension, setRelation];
