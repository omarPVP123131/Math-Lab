// Ejercicios de completar un hueco (elegir el encabezado, la condición o la línea que falta) en Python y en Rust.
// En C, C++ y Java cada generador escribe sus opciones con la sintaxis común a los tres. Para Python y Rust se
// escribe el programa completo con cada opción (python.ts, rust.ts) y se compara con el de la opción correcta: si
// todas las opciones cambian una sola línea, y siempre la misma, esa línea es la opción en ese lenguaje y el hueco
// del listado. Además, cada opción debe significar lo mismo que en C: en Python, `//` y `%` con negativos o un
// índice negativo (a[-1] es el último elemento, no un error) darían otro resultado. Si algo de esto falla, el
// ejercicio no tiene versión en ese lenguaje y el listado dice por qué.
import type { CodeLang, CodeListing, Step, TableSpec } from '../types';
import { InvalidProgram, run, type Program, type RunOptions } from './lang';
import { emitPython, NoPython } from './python';
import { emitRust, NoRust } from './rust';
import { c } from './shared';

export const BLANK = '__________';
export type OtherLang = 'py' | 'rs';
const NAME: Record<OtherLang, string> = { py: 'Python', rs: 'Rust' };
/** Palabras que abren la línea del hueco y se quedan en el listado (la opción es lo que sigue). */
const LEAD = ['} else if ', 'else if ', 'if ', 'elif ', 'while ', 'return '];

export interface OtherVersions {
  /** listado en Python y Rust con el hueco, o la razón por la que no lo hay */
  code: Pick<CodeListing, 'py' | 'noPy' | 'rs' | 'noRs'>;
  /** texto de cada opción (en el orden recibido) en cada lenguaje, si no es el mismo que en C */
  labels: Partial<Record<OtherLang, string[]>>;
  /** lo que hace cada opción en ese lenguaje, si no es lo mismo que en C (ver `describe`) */
  results: Partial<Record<OtherLang, string[]>>;
  /** alguna opción hace otra cosa por las reglas de Python (a[-1], // y %), no solo se describe distinto */
  pyRules?: boolean;
}

export interface Hole { blanked: string; labels: string[]; count: number }

/**
 * Huecos: las líneas en las que difieren los programas (a lo más tres, p. ej. el valor inicial, la condición y el
 * cambio de un ciclo que en Python o Rust se escribe con while). La opción es el texto de esas líneas, en orden y
 * separado por «; ». null si no se puede.
 */
export function holeOf(texts: string[], correct: number): Hole | null {
  const lines = texts.map(t => t.split('\n'));
  if (lines.some(l => l.length !== lines[correct].length)) return null;
  const diff = new Set<number>();
  lines.forEach((l, o) => { if (o !== correct) l.forEach((x, i) => { if (x !== lines[correct][i]) diff.add(i); }); });
  if (diff.size < 1 || diff.size > 3) return null;
  const at = [...diff].sort((a, b) => a - b);
  const out = [...lines[correct]];
  const pieces: string[][] = lines.map(() => []);
  for (const i of at) {
    const parts = lines.map(l => {
      const raw = l[i], indent = /^\s*/.exec(raw)![0];
      let body = raw.trim(), tail = '';
      for (const t of [':', ' {', ';']) if (body.endsWith(t)) { tail = t; body = body.slice(0, -t.length); break; }
      return { indent, body, tail };
    });
    if (parts.some(p => p.tail !== parts[correct].tail)) return null;
    const lead = LEAD.find(w => parts.every(p => p.body.startsWith(w))) ?? '';
    parts.forEach((p, o) => pieces[o].push(p.body.slice(lead.length)));
    out[i] = `${parts[correct].indent}${lead}${BLANK}${parts[correct].tail}`;
  }
  const labels = pieces.map(p => p.join('; '));
  if (new Set(labels).size !== labels.length || pieces.some(p => p.some(x => !x.trim()))) return null;
  return { blanked: out.join('\n'), labels, count: at.length };
}

/** Lenguaje de un resultado: C, C++ y Java se describen juntos. */
export type ResultLang = 'c' | OtherLang;

export interface OtherOptions {
  /** opciones del intérprete (pasos y profundidad máximos) */
  run?: RunOptions;
  /** programa completo (con main) o solo el cuerpo */
  full?: boolean;
  /**
   * Lo que hace el programa (la celda «Imprime» de la tabla), con las reglas de cada lenguaje: en Python, // y %
   * redondean hacia abajo y a[-1] es el último elemento (`opts` las incluye). Con esto, las opciones que en Python
   * hacen otra cosa se describen tal como son; sin esto, el ejercicio no tiene versión en Python si alguna difiere.
   */
  describe?: (p: Program, lang: ResultLang, opts: RunOptions) => string;
}

/** Reglas del intérprete para Python. */
const PY_RULES: RunOptions = { py: true, pyIndex: true };

/** ¿Significa lo mismo la opción en Python que en C? Devuelve la razón si no. */
function pyMeaning(p: Program, opts: RunOptions): string | null {
  try { run(p, opts); } catch (e) {
    if (e instanceof InvalidProgram && /índice fuera de rango.*: -\d/.test(e.message)) return 'una de las opciones usa un índice negativo, y en Python a[-1] es el último elemento, no un error';
    return null;   // no termina o se sale del arreglo por arriba: igual en Python (IndexError)
  }
  try { run(p, { ...opts, pyCheck: true }); } catch (e) {
    if (e instanceof InvalidProgram && /Python/.test(e.message)) return 'con números negativos, // y % redondean hacia abajo en Python y alguna opción daría otra salida';
  }
  return null;
}

/**
 * Versiones en Python y Rust de un ejercicio de completar un hueco.
 * @param progs el programa con cada opción, en el orden en que se muestran las opciones
 * @param correct posición de la opción correcta en `progs`
 * @param cLabels texto de cada opción en C, C++ y Java: si en un lenguaje es el mismo, no se repite
 */
export function otherVersions(progs: Program[], correct: number, cLabels: string[], o: OtherOptions = {}): OtherVersions {
  const out: OtherVersions = { code: {}, labels: {}, results: {} };
  const opts = o.run ?? {};
  const cResults = o.describe ? progs.map(p => o.describe!(p, 'c', opts)) : null;
  for (const lang of ['py', 'rs'] as const) {
    const no = (why: string) => { out.code[lang === 'py' ? 'noPy' : 'noRs'] = `Este ejercicio no tiene versión en ${NAME[lang]}: ${why}.`; };
    let texts: string[];
    try { texts = progs.map(p => (lang === 'py' ? emitPython(p, o.full ?? true) : emitRust(p, o.full ?? true))); } catch (e) {
      if (e instanceof NoPython || e instanceof NoRust) { no(e.message); continue; }
      throw e;
    }
    if (o.describe) {
      // Lo que hace cada opción en este lenguaje: la correcta debe seguir dando la salida pedida, y ninguna otra.
      const res = progs.map(p => o.describe!(p, lang, lang === 'py' ? { ...opts, ...PY_RULES } : opts));
      if (res[correct] !== cResults![correct] || res.some((x, i) => i !== correct && x === res[correct])) { no(lang === 'py' ? 'en Python a[-1] es el último elemento de la lista y // y % redondean hacia abajo, así que alguna opción incorrecta daría la salida pedida o la correcta no la daría' : 'con las reglas de Rust, alguna opción incorrecta daría la salida pedida o la correcta no la daría'); continue; }
      if (res.some((x, i) => x !== cResults![i])) out.results[lang] = res;
      if (lang === 'py' && res.some((x, i) => x !== o.describe!(progs[i], 'py', opts))) out.pyRules = true;
    } else if (lang === 'py') {
      const why = progs.map(p => pyMeaning(p, opts)).find(Boolean);
      if (why) { no(why); continue; }
    }
    const hole = holeOf(texts, correct);
    if (!hole) { no('ahí las opciones cambian demasiadas partes del programa'); continue; }
    if (!hole.labels.every((x, i) => x === cLabels[i])) out.labels[lang] = hole.labels;
    // Con varios huecos, un comentario al inicio dice cómo se llenan (ASCII, como todo el código).
    out.code[lang] = hole.count > 1 ? `${lang === 'py' ? '#' : '//'} Cada opcion llena los ${hole.count} huecos, en orden.\n${hole.blanked}` : hole.blanked;
  }
  return out;
}

/** El listado de C, C++ y Java con las versiones en Python y Rust (o la razón por la que no las hay). */
export function withOther(l: CodeListing, other: OtherVersions): CodeListing {
  return { c: l.c, cpp: l.cpp, java: l.java, ...other.code };
}

/** Opciones con su texto en cada lenguaje: `label` es el de C, C++ y Java. */
export function langOptions(labels: string[], other: OtherVersions): { id: string; label: string; langLabel?: Partial<Record<CodeLang, string>> }[] {
  return labels.map((label, i) => {
    const langLabel: Partial<Record<CodeLang, string>> = {};
    for (const l of ['py', 'rs'] as const) if (other.labels[l]) langLabel[l] = c(other.labels[l]![i]);
    return { id: 'abcd'[i], label: c(label), ...(Object.keys(langLabel).length ? { langLabel } : {}) };
  });
}

/**
 * El paso con la tabla de opciones en Python y en Rust: `table` tiene en la columna `col` el texto de cada opción
 * en C; `text`, si se da, se escribe en cada lenguaje con `textFor`.
 */
export function langStep(step: Step & { table: TableSpec }, col: number, other: OtherVersions, textFor?: (label: (i: number) => string) => string, resultCol?: number): Step {
  const byLang: NonNullable<Step['byLang']> = {};
  for (const l of ['py', 'rs'] as const) {
    const labels = other.labels[l], results = resultCol === undefined ? undefined : other.results[l];
    if (!labels && !results) continue;
    byLang[l] = {
      table: {
        ...step.table,
        head: step.table.head.map((x, j) => (j === col && labels ? 'Código' : x)),
        rows: step.table.rows.map((r, i) => r.map((x, j) => (j === col && labels ? c(labels[i]) : j === resultCol && results ? results[i] : x))),
      },
      ...(textFor && labels ? { text: textFor(i => c(labels[i])) } : {}),
    };
  }
  return Object.keys(byLang).length ? { ...step, byLang } : step;
}

/** Un paso de solo texto que nombra opciones: `make` lo escribe con el texto de la opción i en cada lenguaje. */
export function langText(make: (label: (i: number) => string) => string, cLabels: string[], other: OtherVersions): Step {
  const byLang: NonNullable<Step['byLang']> = {};
  for (const l of ['py', 'rs'] as const) { const ls = other.labels[l]; if (ls) byLang[l] = { text: make(i => c(ls[i])) }; }
  return { text: make(i => c(cLabels[i])), ...(Object.keys(byLang).length ? { byLang } : {}) };
}

/** Una explicación escrita para C, C++ y Java, en Python: los operadores lógicos del código entre comillas. */
export function pyProse(text: string): string {
  return text.replace(/`([^`]*)`/g, (_, x: string) => `\`${x.replace(/&&/g, 'and').replace(/\|\|/g, 'or').replace(/!(?!=)/g, 'not ')}\``);
}

/** Nota para Python cuando una opción lee un índice negativo (en C, C++ y Java se sale del arreglo). */
export const PY_NEGATIVE = `En Python un índice negativo no es un error: ${'`a[-1]`'} es el último elemento de la lista. Por eso la opción que en C, C++ y Java se sale del arreglo, en Python lee otro elemento y hace otra cosa.`;

/** Cambia (o pone) el texto del paso en Python y en Rust. */
export function withLangText(step: Step, text: Partial<Record<OtherLang, string>>): Step {
  const byLang = { ...step.byLang };
  for (const l of ['py', 'rs'] as const) if (text[l]) byLang[l] = { ...byLang[l], text: text[l] };
  return { ...step, byLang };
}
