// Contratos del dominio de ejercicios. Sin dependencias de la interfaz.
import type { CS } from '../core/complex/complex';
import type { Q } from '../core/numbers/rational';
import type { Surd } from '../core/numbers/surd';
import type { SetAst } from '../core/parsing';
import type { RealSet } from '../core/sets/intervals';
import type { Rng } from './rng';

export type Difficulty = 1 | 2 | 3;
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' };
export type Topic = 'complex' | 'sets' | 'functions';
export const TOPIC_LABEL: Record<Topic, string> = { complex: 'Números complejos', sets: 'Álgebra de conjuntos', functions: 'Funciones' };
/** Orden de presentación de los temas (barra lateral, práctica mixta, catálogo). */
export const TOPIC_ORDER: readonly Topic[] = ['sets', 'functions', 'complex'];

export interface Step {
  /** texto con LaTeX en línea entre $...$ */
  text: string;
  /** ecuación centrada (LaTeX) */
  math?: string;
  /** Diagramas de Venn (datos; la interfaz decide cómo dibujarlos) */
  venn?: VennSpec[];
  /** Diagrama sagital (datos; la interfaz decide cómo dibujarlo) */
  arrows?: ArrowSpec;
}

/** Diagrama sagital de una función entre dos conjuntos finitos. */
export interface ArrowSpec {
  /** nombre de la función (f, g, h) */
  fname: string;
  from: { name: string; items: string[] };
  to: { name: string; items: string[] };
  /** `map[i]` es el índice en `to.items` de la imagen de `from.items[i]` */
  map: number[];
  /** elementos resaltados en cada conjunto (p. ej. el rango en la solución) */
  markFrom?: number[];
  markTo?: number[];
  caption?: string;
}

/** Descripción de un diagrama de Venn de 2 o 3 conjuntos. Las regiones siguen el orden de `rows(vars)`. */
export interface VennSpec {
  vars: string[];
  /** región sombreada, una entrada por fila de la tabla de pertenencia */
  shade: boolean[];
  /** texto opcional por región (elementos o cardinalidades) */
  labels?: string[][];
  caption?: string;
}

export type AnswerSpec =
  | { kind: 'complex'; target: CS; form: 'binomial' | 'any' }
  | { kind: 'complexList'; targets: CS[]; form: 'binomial' | 'any' }
  | { kind: 'polar'; r: Surd; t: Q }                 // t·π (cualquier representante mod 2π)
  | { kind: 'roots'; r: Surd; ts: Q[] }              // argumentos t·π
  | { kind: 'setLiteral'; canon: string }
  /** `minimal: false` acepta cualquier expresión equivalente como correcta (por defecto se exige la más corta). */
  | { kind: 'setExpr'; vars: string[]; target: SetAst; minimal?: boolean }
  /** Regiones de un diagrama de Venn, en el orden de `rows(vars)`. */
  | { kind: 'regions'; vars: string[]; shade: boolean[] }
  /** Subconjunto de ℝ escrito con intervalos; se compara de forma exacta. */
  | { kind: 'interval'; target: RealSet }
  | { kind: 'integer'; value: bigint }
  | { kind: 'choice'; options: { id: string; label: string }[]; correct: string };

export interface Exercise {
  type: string;
  seed: number;
  difficulty: Difficulty;
  /** enunciado (texto + $LaTeX$) */
  prompt: string;
  /** datos del enunciado, uno por línea (texto + $LaTeX$) */
  given?: string[];
  /** expresión principal centrada */
  display?: string;
  /** diagrama de Venn que forma parte del enunciado */
  figure?: VennSpec;
  /** diagrama sagital que forma parte del enunciado */
  arrows?: ArrowSpec;
  answer: AnswerSpec;
  /** LaTeX de la respuesta final */
  answerTex: string;
  hints: string[];
  steps: Step[];
}

export interface Generator {
  id: string;
  topic: Topic;
  title: string;
  description: string;
  generate(rng: Rng, d: Difficulty, seed: number): Exercise;
}
