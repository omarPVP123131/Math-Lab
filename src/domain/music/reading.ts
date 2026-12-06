// Lectura en claves: nombrar notas escritas, ubicar una nota en el pentagrama, cambio de clave e índices
// acústicos. Básico: clave de sol, sin líneas adicionales ni alteraciones. Normal: sol y fa, con líneas
// adicionales. Intermedio: también la clave de do en tercera, con alteraciones. Difícil: las ocho claves
// (sol en 1.ª y 2.ª; fa en 3.ª y 4.ª; do en 1.ª a 4.ª), con la octava de cada nota.
import type { Clef, Generator } from '../types';
import type { Rng } from '../rng';
import { ACC_WORD, LETTERS, N, dia, type FullPitch } from '../../core/music/theory';
import { CLEF_LINE, CLEF_NAME, RANGE, atPos, choice, clefFull, enPos, musicGen, notesAnswer, notesTex, plural, posName, staffOf, staffPos, step, txt, type Level } from './shared';

export const CLEFS_AT: Record<Level, Clef[]> = {
  0: ['treble'], 1: ['treble', 'bass'], 2: ['treble', 'bass', 'alto'],
  3: ['treble', 'bass', 'alto', 'tenor', 'soprano', 'mezzo', 'baritone', 'french'],
};
const pickClef = (r: Rng, lv: Level) => lv === 3 && r.bool(0.35) ? r.pick(CLEFS_AT[1]) : r.pick(CLEFS_AT[lv]);

/** Alteración al azar según el nivel (Intermedio: ♯ y ♭; Difícil: también dobles). */
function randAlt(r: Rng, lv: Level): number {
  if (lv < 2 || r.bool(0.55)) return 0;
  if (lv === 3 && r.bool(0.15)) return r.pick([2, -2]);
  return r.pick([1, -1]);
}
/** Cómo se encuentra la nota de la clave y cómo contar desde ella. */
export const clefHint = (c: Clef) => `La ${clefFull(c)} indica que la ${['primera', 'segunda', 'tercera', 'cuarta'][CLEF_LINE[c].line - 1]} línea es ${N(CLEF_LINE[c].note)}. Desde ahí, cada línea o espacio hacia arriba es la nota siguiente (Do, Re, Mi, Fa, Sol, La, Si) y hacia abajo la anterior.`;
/** Explicación de la posición de una nota contando desde la línea de la clave. */
function fromClef(p: FullPitch, c: Clef): string {
  const ref = dia(atPos((CLEF_LINE[c].line - 1) * 2, c));
  const k = dia(p) - ref;
  const where = enPos(staffPos(p, c));
  if (k === 0) return `está ${where}, la línea de la clave: es ${N({ ...p, alt: 0 })}`;
  return `está ${where}, ${plural(Math.abs(k), 'posición', 'posiciones')} ${k > 0 ? 'arriba' : 'abajo'} de la línea de la clave: es ${N({ ...p, alt: 0 })}`;
}
const accNote = (p: FullPitch) => p.alt ? `; con el ${ACC_WORD[p.alt]} queda ${N(p)}` : '';

const name: Generator = musicGen({
  id: 'ml-name', topic: 'reading', title: 'Nombrar notas en el pentagrama',
  description: 'Leer las notas escritas en clave de sol, de fa o de do (con líneas adicionales y alteraciones).',
  make(r, lv) {
    const clef = pickClef(r, lv);
    const n = [1, 3, 4, 4][lv];
    const [lo, hi] = RANGE[lv];
    const ps: FullPitch[] = [];
    while (ps.length < n) {
      const p = atPos(r.int(lo, hi), clef, randAlt(r, lv));
      if (ps.length && dia(ps[ps.length - 1]) === dia(p)) continue;
      ps.push(p);
    }
    return {
      prompt: `¿Qué ${n === 1 ? 'nota está escrita' : 'notas están escritas'} en este pentagrama, en ${CLEF_NAME[clef]}?${n > 1 ? ' Escríbelas en orden, de izquierda a derecha.' : ''} Indica también la octava de cada una (índice científico: el do central es Do4).`,
      staff: staffOf(clef, ps),
      answer: notesAnswer(ps, 'seq', true),
      answerTex: notesTex(ps),
      hints: [
        clefHint(clef),
        'La octava cambia en cada Do: Si3 y Do4 son vecinas, y el do central es Do4 (en clave de sol, la primera línea adicional inferior; en clave de fa, la primera adicional superior).',
        lv >= 1 ? 'Las líneas adicionales continúan el pentagrama: cuenta igual que dentro de él, alternando línea y espacio.' : 'Cuenta las líneas de abajo hacia arriba: la de abajo es la primera.',
        ...(lv >= 2 ? ['Una alteración escrita junto a la nota cambia su nombre: ♯ sube medio tono (sostenido) y ♭ lo baja (bemol).'] : []),
      ],
      steps: [
        step(clefHint(clef)),
        ...ps.map((p, i) => step(`${n > 1 ? `La ${i + 1}.ª nota` : 'La nota'} ${fromClef(p, clef)}${accNote(p)} (octava ${p.oct}).`)),
        step(`Las ${n === 1 ? 'nota' : 'notas'}, con su nombre:`, { staff: staffOf(clef, ps, { labels: ps.map(p => N(p)) }) }),
      ],
    };
  },
});

const where: Generator = musicGen({
  id: 'ml-pos', topic: 'reading', title: 'Ubicar una nota en el pentagrama',
  description: 'Decidir en qué línea o espacio se escribe una nota en una clave dada.',
  make(r, lv) {
    const clef = pickClef(r, lv);
    const [lo, hi] = RANGE[lv];
    const pos = r.int(lo, hi);
    const p = atPos(pos, clef);
    const wrong = [pos - 1, pos + 1, pos - 2, pos + 2, pos + 7, pos - 7].filter(x => x >= lo - 2 && x <= hi + 2).map(posName);
    // Error típico: ubicarla como si fuera otra clave (p. ej. leer la clave de fa como si fuera de sol).
    const other: Clef = clef === 'treble' ? 'bass' : 'treble';
    const confused = staffPos(p, other);
    if (confused !== pos && confused >= lo - 2 && confused <= hi + 2) wrong.unshift(posName(confused));
    const { answer, id } = choice(r, posName(pos), wrong, lv === 0 ? 3 : 5);
    return {
      prompt: `¿Dónde se escribe ${N(p)} en ${CLEF_NAME[clef]}?${lv >= 2 ? ' (El do central es Do4.)' : ''}`,
      staff: staffOf(clef, []),
      answer,
      answerTex: txt(`${id}) ${posName(pos)}`),
      hints: [clefHint(clef), `Cuenta desde la línea de la clave hasta ${N(p)}: cada paso es una línea o un espacio.`],
      steps: [
        step(clefHint(clef)),
        step(`${N(p)} ${fromClef(p, clef).replace(/: es .*$/, '')}.`),
        step(`En el pentagrama:`, { staff: staffOf(clef, [p], { labels: [N(p)] }) }),
      ],
    };
  },
});

const clefs: Generator = musicGen({
  id: 'ml-clefs', topic: 'reading', title: 'Cambio de clave',
  description: 'Leer la misma posición en otra clave, o escribir el mismo sonido en otra clave.',
  make(r, lv) {
    const pool = CLEFS_AT[Math.max(1, lv) as Level];
    const from = r.pick(pool);
    const to = r.pick(pool.filter(c => c !== from));
    const [lo, hi] = RANGE[Math.min(lv, 2) as Level];
    const n = [1, 1, 2, 3][lv];
    const poss: number[] = [];
    while (poss.length < n) { const x = r.int(Math.max(lo, -2), Math.min(hi, 10)); if (!poss.includes(x)) poss.push(x); }
    const src = poss.map(x => atPos(x, from));
    if (lv <= 1 || r.bool(0.5)) {
      // La misma posición leída en otra clave.
      const read = poss.map(x => atPos(x, to));
      return {
        prompt: `${n === 1 ? 'Esta nota está escrita' : 'Estas notas están escritas'} en ${CLEF_NAME[from]}. Si en el mismo lugar del pentagrama se pone la ${CLEF_NAME[to]}, ¿qué ${n === 1 ? 'nota se lee' : 'notas se leen'}? Indica la octava (do central = Do4).`,
        staff: staffOf(from, src),
        answer: notesAnswer(read, 'seq', true),
        answerTex: notesTex(read),
        hints: [`Las posiciones no cambian: ${n === 1 ? 'la nota sigue' : 'cada nota sigue'} en la misma línea o espacio. Solo cambia el nombre, que ahora da la ${CLEF_NAME[to]}.`, clefHint(to), 'La octava cambia en cada Do: Si3 y Do4 son vecinas, y el do central es Do4 (en clave de sol, la primera línea adicional inferior; en clave de fa, la primera adicional superior).'],
        steps: [
          step(`Posiciones: ${poss.map(x => posName(x)).join('; ')}.`),
          step(clefHint(to)),
          step(`En ${CLEF_NAME[to]}, esas posiciones son ${read.map(p => N(p)).join(', ')}.`, { staff: staffOf(to, read, { labels: read.map(p => N(p)) }) }),
        ],
      };
    }
    // El mismo sonido en otra clave: ¿dónde queda?
    const p = src[0];
    const pos = staffPos(p, to);
    const wrong = [poss[0], pos - 1, pos + 1, pos - 2, pos + 2].map(posName);
    const { answer, id } = choice(r, posName(pos), wrong);
    return {
      prompt: `Esta nota está escrita en ${CLEF_NAME[from]}. Para escribir el mismo sonido (la misma nota y octava) en ${CLEF_NAME[to]}, ¿dónde va?`,
      staff: staffOf(from, [p]),
      answer,
      answerTex: txt(`${id}) ${posName(pos)}`),
      hints: [`Primero lee la nota en ${CLEF_NAME[from]}; después busca dónde está esa misma nota en ${CLEF_NAME[to]}.`, clefHint(to)],
      steps: [
        step(`En ${CLEF_NAME[from]}, la nota ${fromClef(p, from)} (${N(p)}).`),
        step(clefHint(to)),
        step(`En ${CLEF_NAME[to]}, ${N(p)} va ${enPos(pos)}.`, { staff: staffOf(to, [p], { labels: [N(p)] }) }),
      ],
    };
  },
});

/** Respuesta en Helmholtz para KaTeX: las primas van como apóstrofos (KaTeX no acepta «′» dentro de \text). */
const helmTex = (id: string, h: string) => txt(`${id}) ${h.replace(/′/g, "'")}`);
/** Índice de Helmholtz (con letras): C₁, C, c, c′, c″… */
function helmholtz(p: FullPitch): string {
  const L = LETTERS[p.step];
  if (p.oct <= 2) return p.oct === 2 ? L : `${L}${'₁₂₃'[1 - p.oct] ?? ''}`;
  return L.toLowerCase() + '′'.repeat(p.oct - 3);
}

const index: Generator = musicGen({
  id: 'ml-index', topic: 'reading', title: 'Índices acústicos (octavas)',
  description: 'Decir en qué octava está una nota: índice científico, franco-belga y de Helmholtz.',
  make(r, lv) {
    const clef: Clef = lv === 0 ? 'treble' : r.pick(lv === 1 ? ['treble', 'bass'] as Clef[] : ['treble', 'bass', 'alto'] as Clef[]);
    const [lo, hi] = lv === 0 ? [-2, 10] as const : RANGE[Math.min(lv, 2) as Level];
    const p = atPos(r.int(lo, hi), clef);
    const sys = lv <= 1 ? 'sci' : lv === 2 ? r.pick(['sci', 'fb'] as const) : r.pick(['fb', 'helm'] as const);
    const intro = 'En el índice científico, cada octava empieza en Do y el do central del piano es Do4: Do4, Re4… Si4, y luego Do5.';
    if (sys === 'helm') {
      const ok = helmholtz(p);
      const wrong = [helmholtz({ ...p, oct: p.oct + 1 }), helmholtz({ ...p, oct: p.oct - 1 }), helmholtz({ ...p, oct: p.oct + 2 }), helmholtz({ ...p, oct: p.oct - 2 })];
      const { answer, id } = choice(r, ok, wrong, 4);
      return {
        prompt: `¿Cómo se escribe esta nota en el índice de Helmholtz (con letras: la octava del do central es c′)? Está en ${CLEF_NAME[clef]}.`,
        staff: staffOf(clef, [p]),
        answer, answerTex: helmTex(id, ok),
        hints: [intro, 'En el índice de Helmholtz, la octava 3 (científica) se escribe con minúsculas sin marcas (c, d, e…), la 4 con una prima (c′), la 5 con dos (c″); la octava 2 con mayúsculas (C) y la 1 con un subíndice (C₁).'],
        steps: [step(`La nota es ${N(p)} (índice científico, octava ${p.oct}).`), step(`En Helmholtz: ${ok}.`)],
      };
    }
    const value = sys === 'fb' ? p.oct - 1 : p.oct;
    return {
      prompt: `¿En qué octava está esta nota (${CLEF_NAME[clef]})? Responde con el ${sys === 'fb' ? 'índice franco-belga, en el que el do central es Do3' : 'índice científico, en el que el do central es Do4'}.`,
      staff: staffOf(clef, [p]),
      answer: { kind: 'integer', value: BigInt(value), label: 'Octava' },
      answerTex: String(value),
      hints: [intro, ...(sys === 'fb' ? ['El índice franco-belga numera una octava menos: el do central es Do3, así que se resta 1 al índice científico.'] : []), clefHint(clef)],
      steps: [
        step(`La nota ${fromClef(p, clef)}.`),
        step(`${intro} ${N({ step: p.step, alt: p.alt })} cae en la octava que empieza en ${N({ step: 0, alt: 0, oct: p.oct })}: índice científico ${p.oct}.${sys === 'fb' ? ` En el franco-belga es una menos: ${value}.` : ''}`),
      ],
    };
  },
});

export const readingGenerators: readonly Generator[] = [name, where, clefs, index];
