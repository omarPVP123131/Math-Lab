import type { Exercise, Generator } from '../../types';
import { binomCoef } from './bcoef';
import { binomTerm } from './bterm';
import { binomExpand } from './bexpand';
import { binomProblems } from './bproblems';

/** «x^{1}» → «x» en todos los textos (los exponentes salen de cálculos y pueden valer 1). */
const fix = (s: string) => s.replace(/x\^\{1\}/g, 'x');
function tidy(ex: Exercise): Exercise {
  const a = ex.answer as Exercise['answer'] & { label?: string };
  return {
    ...ex,
    prompt: fix(ex.prompt),
    display: ex.display === undefined ? undefined : fix(ex.display),
    hints: ex.hints.map(fix),
    steps: ex.steps.map(s => ({ ...s, text: fix(s.text), ...(s.math === undefined ? {} : { math: fix(s.math) }) })),
    answer: a.label === undefined ? ex.answer : ({ ...a, label: fix(a.label) } as Exercise['answer']),
  };
}
const tidied = (g: Generator): Generator => ({ ...g, generate: (r, d, seed) => tidy(g.generate.call(g, r, d, seed)) });

/** Generadores del teorema del binomio, en el orden en que aparecen en la interfaz. */
export const binomialGenerators: Generator[] = [binomCoef, binomTerm, binomExpand, binomProblems].map(tidied);
