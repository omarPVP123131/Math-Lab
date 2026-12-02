// ===================== Diagramas de Venn (0.6.0) =====================
// Tres tipos en los que el diagrama forma parte del enunciado o de la respuesta:
//  - s-vread:  leer la región sombreada y escribir una expresión que la describa;
//  - s-vshade: sombrear en el diagrama las regiones de una expresión;
//  - s-vcount: completar las regiones desconocidas a partir de totales y contar una expresión.
import { parseSetExpr, type SetAst } from '../../../core/parsing';
import { membershipTableTex, regionLabel, regionTex, rename, rows, setTex, size, subexprs, truthVector } from '../../../core/sets/sets';
import type { Difficulty, Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { randExpr, vennCounts, vennPlain } from './shared';

const AB = ['A', 'B'];
const ABC = ['A', 'B', 'C'];

/** Expresiones breves por nivel; cada una describe su región con pocas apariciones de conjuntos. */
const POOL: Record<Difficulty, string[]> = {
  1: ['A \\cap B', 'A \\cup B', 'A \\setminus B', 'A \\triangle B', '(A \\cup B)^{c}', 'A^{c}', '(A \\cap B)^{c}', 'A^{c} \\cup B'],
  2: ['A \\cap B \\cap C', 'A \\cup B \\cup C', '(A \\cap B) \\setminus C', 'A \\setminus (B \\cup C)', '(A \\cup B) \\cap C',
    'A \\cap (B \\cup C)', '(A \\cup B \\cup C)^{c}', '(A \\cup B) \\setminus C', 'A \\cup (B \\cap C)',
    'A \\cap B', 'A \\setminus B', 'A \\triangle B', 'A^{c}', 'A^{c} \\cap B \\cap C', '(A \\cup B)^{c}'],
  3: ['(A \\triangle B) \\setminus C', '(A \\triangle B) \\cap C', '(A \\cap B) \\cup (A \\cap C) \\cup (B \\cap C)', '(A \\cup B)^{c} \\cup C',
    'A^{c} \\cap (B \\cup C)', '(A \\cap B) \\cup C^{c}', '(A \\setminus B) \\cup (B \\cap C)', '(A \\triangle B) \\triangle C', 'C \\setminus (A \\cap B)',
    'A \\triangle (B \\cap C)', '(A \\cup B) \\triangle C', 'A \\cup (B \\triangle C)', '(A \\setminus B) \\cup (C \\setminus A)', '(A \\cup B) \\setminus (A \\cap B \\cap C)'],
};
const varsFor = (d: Difficulty) => (d === 1 ? AB : ABC);

/** Primera letra de conjunto que aparece en una expresión (para ordenar operandos). */
const firstVar = (e: SetAst): string => setTex(e).match(/[A-Z]/)?.[0] ?? 'Z';

/**
 * Presentación canónica: aplana las cadenas de ∪, ∩ y △ (asociativas y conmutativas), quita los
 * operandos repetidos de ∪ y ∩ (idempotencia: A ∩ A = A) y ordena los operandos alfabéticamente.
 * `C \cup B \cup A` pasa a `A \cup B \cup C`. No cambia el conjunto que describe la expresión.
 */
function tidy(e: SetAst): SetAst {
  if (e.k === 'comp') return { k: 'comp', a: tidy(e.a) };
  if (e.k === 'diff') return { k: 'diff', a: tidy(e.a), b: tidy(e.b) };
  if (e.k === 'cup' || e.k === 'cap' || e.k === 'sym') {
    const k = e.k;
    const flat: SetAst[] = [];
    const collect = (x: SetAst) => { if (x.k === k) { collect(x.a); collect(x.b); } else flat.push(tidy(x)); };
    collect(e);
    let ops = flat;
    if (k !== 'sym') { const seen = new Set<string>(); ops = flat.filter(x => { const t = setTex(x); if (seen.has(t)) return false; seen.add(t); return true; }); }
    ops.sort((x, y) => firstVar(x).localeCompare(firstVar(y)) || size(x) - size(y) || setTex(x).localeCompare(setTex(y)));
    return ops.slice(1).reduce<SetAst>((acc, x) => ({ k, a: acc, b: x } as SetAst), ops[0]);
  }
  return e;
}

/** Expresión del nivel con los nombres de los conjuntos permutados al azar. */
function pickTarget(r: Rng, d: Difficulty): SetAst {
  const vars = varsFor(d);
  const perm = r.shuffle(vars);
  return tidy(rename(parseSetExpr(r.pick(POOL[d])), Object.fromEntries(vars.map((v, i) => [v, perm[i]]))));
}

/** «solo en A ($A \cap B^c$)», en el orden de la tabla de pertenencia. */
function regionList(vars: string[], shade: boolean[]): string {
  return rows(vars).filter((_, i) => shade[i]).map(rw => `${regionLabel(vars, rw)} ($${regionTex(vars, rw)}$)`).join('; ');
}
const unionOfRegions = (vars: string[], shade: boolean[]) =>
  rows(vars).filter((_, i) => shade[i]).map(rw => (vars.length > 1 && shade.filter(Boolean).length > 1 ? `(${regionTex(vars, rw)})` : regionTex(vars, rw))).join(' \\cup ');

// ---------------------------------------------------------------- leer una región

export const vennRead: Generator = {
  id: 's-vread', topic: 'sets', title: 'Leer un diagrama de Venn',
  description: 'Escribe la expresión de conjuntos que representa la región sombreada.',
  generate(r, d, seed) {
    const vars = varsFor(d);
    const target = pickTarget(r, d);
    const shade = truthVector(target, vars);
    const k = shade.filter(Boolean).length;
    const steps: Step[] = [
      { text: `Se recorren las regiones del diagrama y se anotan las sombreadas, indicando para cada conjunto si la región está dentro o fuera: ${regionList(vars, shade)}.` },
    ];
    if (k > 1) steps.push({ text: 'La región sombreada es la unión de esas regiones:', math: unionOfRegions(vars, shade) });
    steps.push({
      text: k > 1 ? 'Agrupando las regiones se obtiene una expresión más breve, que describe exactamente las mismas regiones:' : 'Esa única región se describe así:',
      math: setTex(target),
      venn: [vennPlain(vars, shade)],
    });
    return {
      ...meta(this, seed, d),
      prompt: 'Escriba una expresión de conjuntos que represente la región sombreada del diagrama.',
      figure: vennPlain(vars, shade),
      answer: { kind: 'setExpr', vars, target, minimal: false },
      answerTex: setTex(target),
      hints: [
        'Para cada región sombreada, decida si está dentro o fuera de cada conjunto.',
        'La región dentro de $A$ y fuera de $B$ es $A \\cap B^{c} = A \\setminus B$; la que está en $A$ o en $B$ pero no en ambos, $A \\triangle B$.',
        k > 1 ? `Hay ${k} regiones sombreadas: puede escribir su unión y después agruparlas.` : 'Solo hay una región sombreada: es la intersección de los conjuntos (o sus complementos) que la contienen.',
      ],
      steps,
    };
  },
};

// ---------------------------------------------------------------- sombrear una expresión

export const vennShade: Generator = {
  id: 's-vshade', topic: 'sets', title: 'Sombrear un diagrama de Venn',
  description: 'Selecciona en el diagrama las regiones que forman una expresión de conjuntos.',
  generate(r, d, seed) {
    const vars = varsFor(d);
    let target = pickTarget(r, d);
    // En el nivel avanzado, la mitad de las veces una expresión aleatoria (más variada).
    if (d === 3 && r.bool(0.5)) {
      for (let i = 0; i < 40; i++) {
        const e = randExpr(r, vars, 3, ['cup', 'cap', 'diff', 'sym', 'comp']);
        const t = truthVector(e, vars);
        if (size(e) <= 9 && t.some(Boolean) && !t.every(Boolean) && vars.every(v => setTex(e).includes(v))) { target = tidy(e); break; }
      }
    }
    const shade = truthVector(target, vars);
    const subs = subexprs(target).filter(e => e.k !== 'set');
    const seen = new Set<string>();
    const cols = subs.filter(e => { const t = setTex(e); if (seen.has(t)) return false; seen.add(t); return true; }).sort((a, b) => size(a) - size(b));
    const steps: Step[] = [];
    if (cols.length > 1) {
      steps.push({
        text: 'Se calcula, para cada región (una fila por región: 1 = dentro del conjunto), si pertenece a cada parte de la expresión, de dentro hacia fuera:',
        math: membershipTableTex(cols, vars, [cols.length - 1]),
      });
    } else {
      steps.push({ text: 'Se decide, región por región, si pertenece a la expresión:', math: membershipTableTex([target], vars, [0]) });
    }
    steps.push({ text: `Pertenecen las filas con 1 en la última columna: ${regionList(vars, shade)}.`, venn: [vennPlain(vars, shade)] });
    return {
      ...meta(this, seed, d),
      prompt: 'Sombree en el diagrama todas las regiones que forman el conjunto:',
      display: setTex(target),
      answer: { kind: 'regions', vars, shade },
      answerTex: rows(vars).filter((_, i) => shade[i]).map(rw => regionTex(vars, rw)).join(', '),
      hints: [
        'Hay una región por cada combinación de «dentro» y «fuera» de los conjuntos; decida cada una por separado.',
        'Evalúe primero las partes interiores de la expresión (paréntesis, complementos) y después la operación principal.',
        `El conjunto ocupa ${shade.filter(Boolean).length} de las ${shade.length} regiones.`,
      ],
      steps,
    };
  },
};

// ---------------------------------------------------------------- contar por regiones

const UNKNOWN = ['x', 'y'];

export const vennCount: Generator = {
  id: 's-vcount', topic: 'sets', title: 'Contar con un diagrama de Venn',
  description: 'Completa las regiones desconocidas a partir de los totales y cuenta los elementos de una expresión.',
  generate(r, d, seed) {
    const vars = d === 3 ? ABC : AB;
    const rws = rows(vars);
    const counts = rws.map(() => r.int(2, d === 3 ? 12 : 15));
    const nUnknown = d === 1 ? 0 : d === 2 ? 1 : 2;
    const totals = [...vars.map(v => ({ name: v, regions: rws.map(rw => rw[v]) })), { name: 'U', regions: rws.map(() => true) }];

    // Incógnitas y un total que determine cada una, en orden: el de la primera no contiene a la segunda.
    let unknown: number[] = [], used: typeof totals = [];
    for (let attempt = 0; attempt < 50; attempt++) {
      unknown = r.sample(rws.map((_, i) => i), nUnknown);
      used = [];
      let ok = true;
      for (let j = 0; j < unknown.length; j++) {
        const later = unknown.slice(j + 1);
        const cands = totals.filter(t => t.regions[unknown[j]] && later.every(u => !t.regions[u]) && !used.includes(t));
        if (!cands.length) { ok = false; break; }
        used.push(r.pick(cands));
      }
      if (ok) break;
    }

    // Expresión cuyo cardinal se pide; con incógnitas, debe contener alguna y no ser uno de los totales dados.
    let target = pickTarget(r, d === 3 ? 2 : 1);
    for (let i = 0; i < 40; i++) {
      const e = pickTarget(r, d === 3 ? 2 : 1);
      const t = truthVector(e, vars);
      const usesUnknown = !nUnknown || unknown.some(u => t[u]);
      const isGiven = used.some(u => u.regions.every((b, k) => b === t[k]));
      const enough = t.filter(Boolean).length >= 2; // con una sola región bastaría leer un número
      if (usesUnknown && !isGiven && enough) { target = e; break; }
    }
    const shade = truthVector(target, vars);
    const answer = rws.reduce((s, _, i) => s + (shade[i] ? counts[i] : 0), 0);

    const labelOf = (i: number) => (unknown.includes(i) ? UNKNOWN[unknown.indexOf(i)] : String(counts[i]));
    const figure = { ...vennCounts(vars, rws.map(() => false), counts), labels: rws.map((_, i) => [labelOf(i)]) };
    const given = used.map(t => `$|${t.name}| = ${t.regions.reduce((s, b, k) => s + (b ? counts[k] : 0), 0)}$`);

    const steps: Step[] = [];
    used.forEach((t, j) => {
      const u = unknown[j];
      const terms = rws.map((_, k) => k).filter(k => t.regions[k]);
      const total = terms.reduce((s, k) => s + counts[k], 0);
      const known = terms.filter(k => k !== u);
      const shown = terms.map(k => (k === u ? UNKNOWN[j] : String(counts[k])));
      const rest = known.reduce((s, k) => s + counts[k], 0);
      steps.push({
        text: `${t.name === 'U' ? 'El universo' : `El conjunto $${t.name}$`} es la suma de sus regiones${j > 0 ? ` (con $${UNKNOWN[0]} = ${counts[unknown[0]]}$)` : ''}:`,
        math: `|${t.name}| = ${shown.join(' + ')} = ${total} \\;\\Rightarrow\\; ${UNKNOWN[j]} = ${total} - ${rest} = ${counts[u]}`,
      });
    });
    const inE = rws.map((_, i) => i).filter(i => shade[i]);
    steps.push({
      text: `Las regiones de $${setTex(target)}$ son: ${regionList(vars, shade)}. Se suman sus elementos:`,
      math: `|${setTex(target)}| = ${inE.length > 1 ? `${inE.map(i => counts[i]).join(' + ')} = ` : ''}${answer}`,
      venn: [vennCounts(vars, shade, counts)],
    });

    return {
      ...meta(this, seed, d),
      prompt: `El diagrama indica el número de elementos de cada región${nUnknown ? `; ${nUnknown === 1 ? 'la región marcada con $x$ es desconocida' : 'las regiones $x$ e $y$ son desconocidas'}` : ''}. ¿Cuántos elementos tiene $${setTex(target)}$?`,
      given: given.length ? given : undefined,
      figure,
      answer: { kind: 'integer', value: BigInt(answer) },
      answerTex: String(answer),
      hints: [
        nUnknown ? 'Cada total dado es la suma de las regiones que contiene: plantee una ecuación para cada incógnita.' : 'Identifique qué regiones forman el conjunto.',
        `Sombree mentalmente las regiones de $${setTex(target)}$ y sume sus elementos.`,
        `El conjunto ocupa ${inE.length} ${inE.length === 1 ? 'región' : 'regiones'}.`,
      ],
      steps,
    };
  },
};

export const vennGenerators: Generator[] = [vennRead, vennShade, vennCount];
