// Símbolo de cada tema (LaTeX), compartido por el panel lateral y las páginas de materia.
import type { Topic } from '../domain/types';

export const TOPIC_ICON: Record<Topic, string> = { complex: '\\mathbb{C}', sets: '\\cup', relations: '\\sim', functions: 'f(x)', sequences: 'a_n', binomial: '\\tbinom{n}{k}', induction: 'P(n)', polynomials: 'p(x)', limits: '\\lim', derivatives: "f'(x)", applications: '\\max', integrals: '\\int', techniques: '\\int u\\,dv', expressions: '\\texttt{x++}', conditionals: '\\texttt{if}', loops: '\\texttt{for}', routines: '\\texttt{f()}', arrays: '\\texttt{a[i]}', matrices: '\\texttt{[][]}', pointers: '\\texttt{*p}', structs: '\\texttt{p.x}', sorting: '\\texttt{a[mid]}', writing: '\\texttt{\\{ \\}}' };
