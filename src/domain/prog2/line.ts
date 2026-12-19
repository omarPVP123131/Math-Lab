// «Completar la línea» (Programación 2, desde 0.61.0): cuatro versiones de un programa que difieren en una línea
// (la correcta y tres errores típicos). Cada una se ejecuta y la solución dice qué hace; el listado lleva el hueco
// y las opciones se escriben en el lenguaje de la pestaña. Lo usan pilas y colas (sq-line) y recursión (rl-line).
import type { ChoiceOption, CodeLang, CodeListing, Exercise, Step } from '../types';
import type { Rng } from '../rng';
import { HeapError, InvalidProgram, listingOf, run, type Program } from '../programming/lang';
import { c, outputTex, type Base } from '../programming/shared';
import { holeOf } from '../programming/blanks';
import { emitPython, NoPython } from '../programming/python';
import { emitRust, NoRust } from '../programming/rust';

export const LANGS5: CodeLang[] = ['c', 'cpp', 'java', 'py', 'rs'];
export const NAME5: Record<CodeLang, string> = { c: 'C', cpp: 'C++', java: 'Java', py: 'Python', rs: 'Rust' };

/** Lo que hace el programa con una opción: su salida, o el error con el que se detiene. null: no sirve como opción. */
export function outcome(p: Program, py = false, rec = 'no termina: la recursión nunca llega al caso base'): string | null {
  try {
    const out = run(p, { maxSteps: 20000, maxDepth: 100, ...(py ? { py: true, pyIndex: true } : {}) }).out.replace(/\n+$/, '');
    return out.trim() ? `imprime ${c(out.replace(/\n/g, ' ⏎ '))}` : 'no imprime nada';
  } catch (e) {
    if (e instanceof HeapError) return e.kind === 'null' ? 'se detiene: usa un campo de NULL' : null;
    if (e instanceof InvalidProgram) {
      if (/demasiados pasos/.test(e.message)) return 'no termina';
      if (/recursión demasiado profunda/.test(e.message)) return rec;
      if (/índice fuera/.test(e.message)) return 'se detiene: se sale del arreglo';
    }
    return null;
  }
}

export interface LineEx { listing: CodeListing; options: ChoiceOption[]; correct: string; labels: Record<CodeLang, string[] | null>; results: string[]; target: string; order: number[] }

/**
 * Las opciones en cada lenguaje: el listado con el hueco y el texto de cada opción (null si no se puede). Con `noC`
 * (clases, 0.69.0) no hay versión en C: la pestaña de C muestra esa nota y el programa en C++.
 */
export function lineVersions(progs: Program[], noC?: string): { listing: CodeListing; labels: Record<CodeLang, string[] | null> } | null {
  const ls = progs.map(p => listingOf(p));
  const labels = {} as Record<CodeLang, string[] | null>;
  const listing: Partial<CodeListing> & Record<string, string> = {};
  // Python y Rust se escriben directamente: listingOf los descarta si el programa se detiene, y aquí detenerse
  // (salirse del arreglo, usar NULL) es justo lo que hace alguna opción, igual en los cinco lenguajes.
  const other = (l: 'py' | 'rs') => progs.map(p => {
    try { return { text: l === 'py' ? emitPython(p, true) : emitRust(p, true) }; } catch (e) {
      if (e instanceof NoPython || e instanceof NoRust) return { why: `Este programa no tiene versión en ${NAME5[l]}: ${e.message}.` };
      throw e;
    }
  });
  const oth = { py: other('py'), rs: other('rs') };
  for (const l of LANGS5) {
    if (l === 'c' && noC) { labels.c = null; continue; }
    const texts = l === 'py' || l === 'rs' ? oth[l].map(x => x.text) : ls.map(x => x[l]);
    const why = l === 'py' || l === 'rs' ? oth[l].find(x => x.why)?.why : undefined;
    if (texts.some(t => t === undefined)) { labels[l] = null; listing[l === 'py' ? 'noPy' : 'noRs'] = why ?? `Este ejercicio no tiene versión en ${NAME5[l]}.`; continue; }
    const hole = holeOf(texts as string[], 0);
    if (!hole || hole.count !== 1) {
      if (l === 'c' || l === 'cpp' || l === 'java') return null;
      labels[l] = null; listing[l === 'py' ? 'noPy' : 'noRs'] = `Este ejercicio no tiene versión en ${NAME5[l]}: ahí las opciones cambian más de una línea del programa.`; continue;
    }
    labels[l] = hole.labels;
    listing[l] = hole.blanked;
  }
  if (noC) { listing.c = listing.cpp; listing.noC = noC; }
  return { listing: listing as unknown as CodeListing, labels };
}

/**
 * Opciones de «completar la línea» a partir de los cuatro programas (el correcto primero): cada uno se ejecuta y
 * debe hacer algo distinto; el correcto debe imprimir. null si no sirven. `rec`: qué decir si una opción no termina por
 * llamarse sin fin (herencia, 0.71.0: el método redefinido que se llama a sí mismo).
 */
export function lineChoice(r: Rng, progs: Program[], noC?: string, rec?: string): LineEx | null {
  const res = progs.map(p => outcome(p, false, rec));
  if (res.some(x => x === null) || new Set(res).size !== res.length) return null;
  if (!res[0]!.startsWith('imprime')) return null;
  const order = r.shuffle([0, 1, 2, 3]);
  const shown = order.map(i => progs[i]);
  const ver = lineVersions([progs[0], ...order.filter(i => i !== 0).map(i => progs[i])], noC);
  if (!ver) return null;
  // Las etiquetas vienen en el orden [correcta, incorrectas…]; se reordenan como se muestran.
  const perm = [0, ...order.filter(i => i !== 0)];
  const lab = (l: CodeLang) => (ver.labels[l] ? order.map(i => ver.labels[l]![perm.indexOf(i)]) : null);
  const labels = Object.fromEntries(LANGS5.map(l => [l, lab(l)])) as Record<CodeLang, string[] | null>;
  // En Python, un índice negativo lee el final de la lista: si alguna opción hace otra cosa, no hay versión en Python.
  if (labels.py && shown.some((p, i) => outcome(p, true, rec) !== res[order[i]])) {
    labels.py = null;
    delete (ver.listing as Partial<CodeListing>).py;
    ver.listing.noPy = 'Este ejercicio no tiene versión en Python: ahí un índice negativo (a[-1]) lee el último elemento de la lista en lugar de ser un error, y alguna opción haría otra cosa.';
  }
  // Las opciones se escriben como en C (o en C++, si no hay versión en C) y cambian con la pestaña.
  const b: CodeLang = labels.c ? 'c' : 'cpp';
  const options: ChoiceOption[] = order.map((_, i) => {
    const langLabel: Partial<Record<CodeLang, string>> = {};
    for (const l of LANGS5) if (l !== b && labels[l] && labels[l]![i] !== labels[b]![i]) langLabel[l] = c(labels[l]![i]);
    return { id: 'abcd'[i], label: c(labels[b]![i]), ...(Object.keys(langLabel).length ? { langLabel } : {}) };
  });
  const target = run(progs[0]).out.replace(/\n+$/, '');
  return { listing: ver.listing, options, correct: options[order.indexOf(0)].id, labels, results: order.map(i => res[i]!), target, order };
}


/**
 * Ejercicio de «completar la línea» a partir de las opciones ya probadas: el enunciado, la salida pedida, el listado
 * con el hueco, la tabla de lo que hace cada opción (en el lenguaje de la pestaña si se escribe distinto) y la
 * explicación `why` de la línea correcta.
 */
export function lineExerciseOf(base: Base, e: LineEx, o: { fname: string; why: string; intro?: string; outro?: string; hints: string[] }): Exercise {
  const okIx = e.options.findIndex(x => x.id === e.correct);
  const b: CodeLang = e.labels.c ? 'c' : 'cpp';
  const head = ['Opción', 'Código', 'Con esa línea, el programa'];
  const rows = (l: CodeLang) => e.options.map((x, i) => [`${x.id})`, c(e.labels[l]![i]), e.results[i]]);
  const byLang: NonNullable<Step['byLang']> = {};
  for (const l of ['cpp', 'java', 'py', 'rs'] as const) {
    if (l !== b && e.labels[l] && e.labels[l]!.some((x, i) => x !== e.labels[b]![i])) byLang[l] = { table: { head, rows: rows(l) } };
  }
  const steps: Step[] = [
    { text: `${o.intro ? `${o.intro} ` : ''}En el hueco, ${o.why}.` },
    { text: 'Se prueba cada opción en el hueco:', table: { head, rows: rows(b) }, ...(Object.keys(byLang).length ? { byLang } : {}) },
    { text: `Solo la opción ${e.correct}) da exactamente la salida pedida.${o.outro ? ` ${o.outro}` : ''}` },
  ];
  return {
    ...base,
    prompt: `¿Qué instrucción falta en ${c(o.fname)} para que el programa imprima la salida de abajo?`,
    display: outputTex(e.target),
    code: e.listing,
    answer: { kind: 'choice', options: e.options, correct: e.correct },
    answerTex: `\\texttt{${e.labels[b]![okIx].replace(/[{}%&#_]/g, m => `\\${m}`).replace(/ /g, '~')}}`,
    hints: o.hints,
    steps,
  };
}
