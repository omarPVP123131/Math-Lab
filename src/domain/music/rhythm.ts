// Figuras, compases y ritmo: equivalencias entre figuras (con puntillo, doble puntillo, ligaduras y grupos
// irregulares), clasificación de compases (binario/ternario/cuaternario, simple/compuesto, unidad de tiempo y
// de compás, como en la guía de ingreso de la UNAM) y completar un compás con la figura que falta.
import type { Dur, Generator, ProofPart, StaffCol, StaffSpec } from '../types';
import type { Rng } from '../rng';
import { Q } from '../../core/numbers/rational';
import { choice, musicGen, plural, step, txt, type Level } from './shared';

/** Duración en fusas (la negra vale 8). */
export const TICKS: Record<Dur, number> = { w: 32, h: 16, q: 8, '8': 4, '16': 2, '32': 1 };
const NAME: Record<Dur, [string, string]> = { w: ['redonda', 'redondas'], h: ['blanca', 'blancas'], q: ['negra', 'negras'], '8': ['corchea', 'corcheas'], '16': ['semicorchea', 'semicorcheas'], '32': ['fusa', 'fusas'] };
export interface Fig { d: Dur; dots: number; rest?: boolean }
export const ticks = (f: Fig) => TICKS[f.d] * [1, 1.5, 1.75][f.dots];
export const figName = (f: Fig, pl = false) => `${f.rest ? 'silencio de ' : ''}${NAME[f.d][pl && !f.rest ? 1 : 0]}${f.dots === 1 ? ' con puntillo' : f.dots === 2 ? ' con doble puntillo' : ''}`;
const ORDER: Dur[] = ['w', 'h', 'q', '8', '16', '32'];
const shorter = (d: Dur, k: number) => ORDER[ORDER.indexOf(d) + k];
const col = (f: Fig, extra: Partial<StaffCol> = {}): StaffCol => f.rest ? { rest: true, dur: f.d, ...(f.dots ? { dots: f.dots } : {}), ...extra } : { n: [{ p: 'B4' }], dur: f.d, ...(f.dots ? { dots: f.dots } : {}), ...extra };
const rhythmStaff = (cols: StaffCol[], time?: [number, number]): StaffSpec => ({ clefs: ['treble'], ...(time ? { time } : {}), cols });

const VALUE_EXPLAIN = 'Cada figura vale la mitad de la anterior: redonda = 2 blancas = 4 negras = 8 corcheas = 16 semicorcheas = 32 fusas. El puntillo suma la mitad del valor de la figura y el doble puntillo, además, la mitad de esa mitad.';

const value: Generator = musicGen({
  id: 'mr-value', topic: 'rhythm', title: 'Valor de las figuras',
  description: 'Equivalencias entre figuras con puntillo, doble puntillo, ligaduras y grupos irregulares (tresillos, quintillos).',
  make(r, lv) {
    if (lv === 3 && r.bool(0.6)) {
      // Grupo irregular: n figuras en el tiempo de m de la misma clase.
      const [n, m, name] = r.pick([[3, 2, 'tresillo'], [3, 2, 'tresillo'], [5, 4, 'quintillo'], [6, 4, 'seisillo'], [2, 3, 'dosillo']] as [number, number, string][]);
      const base: Dur = name === 'dosillo' ? r.pick(['8', 'q'] as Dur[]) : r.pick(['8', '16', 'q'] as Dur[]);
      const unit: Dur = r.pick(ORDER.filter(d => TICKS[d] <= TICKS[base] * 2 && TICKS[d] >= TICKS[base] / 4));
      const each = Q.of(TICKS[base] * m, n * TICKS[unit]);
      const whole = r.bool(0.4);
      const val = whole ? Q.of(TICKS[base] * m, TICKS[unit]) : each;
      const fig = NAME[base][1];
      return {
        prompt: whole
          ? `Un ${name} de ${fig} (${n} ${fig} en el tiempo de ${m}) completo, ¿cuántas ${NAME[unit][1]} dura?`
          : `En un ${name} de ${fig} se tocan ${n} ${fig} en el tiempo de ${m}. ¿Cuántas ${NAME[unit][1]} dura cada nota del ${name}? (Puede ser una fracción.)`,
        staff: rhythmStaff(Array.from({ length: n }, (_, i) => col({ d: base, dots: 0 }, i === 0 ? { tuplet: n } : {}))),
        answer: { kind: 'number', value: val, label: `${NAME[unit][1]}`, traps: whole ? [] : [{ value: Q.of(TICKS[base], TICKS[unit]), message: 'Ese es el valor de la figura normal: en el grupo irregular cada nota dura otra cosa.' }].filter(t => !t.value.eq(val)) },
        answerTex: val.tex(),
        hints: [VALUE_EXPLAIN, `El ${name} completo dura lo mismo que ${m} ${fig} normales; ${whole ? 'pásalo a la figura que pide la pregunta' : `reparte ese tiempo entre las ${n} notas`}.`],
        steps: [
          step(`El ${name} completo dura ${m} ${fig}, es decir, ${m * TICKS[base]} fusas (la negra vale 8 fusas).`),
          ...(whole ? [] : [step(`Cada una de las ${n} notas dura $\\frac{${m * TICKS[base]}}{${n}}$ fusas.`)]),
          step(`En ${NAME[unit][1]} (${TICKS[unit]} ${TICKS[unit] === 1 ? 'fusa' : 'fusas'} cada una): $${val.tex()}$.`),
        ],
      };
    }
    // Figura (o figuras ligadas) medida en una figura más corta.
    let big: { d: Dur; dots: number }[];
    if (lv === 0) big = [{ d: r.pick(['w', 'h', 'q'] as Dur[]), dots: 0 }];
    else if (lv === 1) big = [{ d: r.pick(['w', 'h', 'q', '8'] as Dur[]), dots: r.bool(0.7) ? 1 : 0 }];
    else big = r.bool(0.5) ? [{ d: r.pick(['w', 'h', 'q'] as Dur[]), dots: 2 }] : [{ d: r.pick(['w', 'h'] as Dur[]), dots: r.int(0, 1) }, { d: r.pick(['q', '8'] as Dur[]), dots: r.int(0, 1) }];
    const total = big.reduce((s, f) => s + ticks(f), 0);
    const maxK = lv === 0 ? 2 : 4;
    const unitOk = ORDER.filter(d => TICKS[d] < TICKS[big[big.length - 1].d] || (big.length === 1 && TICKS[d] < TICKS[big[0].d])).filter(d => total % TICKS[d] === 0 && total / TICKS[d] <= (lv === 0 ? 8 : 64) && ORDER.indexOf(d) - ORDER.indexOf(big[0].d) <= maxK + 1);
    if (!unitOk.length) return null;
    const unit = r.pick(unitOk);
    const k = total / TICKS[unit];
    const desc = big.map(f => `una ${figName(f)}`).join(' ligada a ');
    const noDots = big.reduce((s, f) => s + TICKS[f.d], 0) / TICKS[unit];
    return {
      prompt: `¿Cuántas ${NAME[unit][1]} duran lo mismo que ${desc}?`,
      staff: rhythmStaff(big.map(f => col(f))),
      answer: { kind: 'integer', value: BigInt(k), label: NAME[unit][1] },
      answerTex: String(k),
      hints: [VALUE_EXPLAIN, `Cuenta todo en ${NAME[unit][1]}: ¿cuántas caben en la figura sin puntillo? Después suma lo que añade cada puntillo.`],
      steps: [
        ...big.map(f => {
          const b = TICKS[f.d] / TICKS[unit];
          return step(`Una ${NAME[f.d][0]} vale ${plural(b, NAME[unit][0], NAME[unit][1])}${f.dots ? `; el puntillo suma la mitad (${b / 2})${f.dots === 2 ? ` y el segundo puntillo la mitad de esa mitad (${b / 4})` : ''}: ${ticks(f) / TICKS[unit]} en total` : ''}.`);
        }),
        step(`${big.length > 1 ? 'La ligadura suma las duraciones: ' : ''}en total, **${plural(k, NAME[unit][0], NAME[unit][1])}**${noDots !== k ? ` (sin los puntillos serían ${noDots})` : ''}.`),
      ],
    };
  },
});

// ── Compases ────────────────────────────────────────────────────────────────

const BEATS = ['', '', 'binario', 'ternario', 'cuaternario'];
interface Meter { n: number; d: number }
const compound = (m: Meter) => m.n % 3 === 0 && m.n > 3;
const beatCount = (m: Meter) => compound(m) ? m.n / 3 : m.n;
const durOf = (d: number): Dur => ({ 1: 'w', 2: 'h', 4: 'q', 8: '8', 16: '16', 32: '32' } as Record<number, Dur>)[d];
/** Figura (con puntillo si hace falta) que dura `t` fusas, si existe una sola. */
function figOf(t: number): Fig | null {
  for (const d of ORDER) for (const dots of [0, 1]) if (TICKS[d] * [1, 1.5][dots] === t) return { d, dots };
  return null;
}
const beatFig = (m: Meter): Fig => compound(m) ? { d: durOf(m.d / 2), dots: 1 } : { d: durOf(m.d), dots: 0 };
/** Compás de ejemplo: figuras que llenan el compás (tiempo por tiempo). */
function sampleBar(r: Rng, m: Meter, lv: Level): StaffCol[] {
  const out: StaffCol[] = [];
  const beat = beatFig(m);
  for (let b = 0; b < beatCount(m); b++) {
    const t = ticks(beat);
    const opts: Fig[][] = [[beat]];
    if (compound(m)) { const e: Fig = { d: durOf(m.d), dots: 0 }; opts.push([e, e, e], [{ d: durOf(m.d / 2), dots: 0 }, e]); }
    else if (TICKS[beat.d] >= 2) { const h: Fig = { d: shorter(beat.d, 1), dots: 0 }; opts.push([h, h]); if (lv >= 2 && TICKS[beat.d] >= 4) opts.push([{ d: h.d, dots: 1 }, { d: shorter(beat.d, 2), dots: 0 }]); }
    const pick = r.pick(opts);
    if (pick.reduce((s, f) => s + ticks(f), 0) !== t) continue;
    pick.forEach(f => out.push(col(f)));
  }
  return out;
}

const meter: Generator = musicGen({
  id: 'mr-meter', topic: 'rhythm', title: 'Clasificar el compás',
  description: 'Compases binarios, ternarios y cuaternarios, simples y compuestos; unidad de tiempo y unidad de compás.',
  make(r, lv) {
    const POOL: Meter[][] = [
      [{ n: 2, d: 4 }, { n: 3, d: 4 }, { n: 4, d: 4 }],
      [{ n: 2, d: 4 }, { n: 3, d: 4 }, { n: 4, d: 4 }, { n: 2, d: 2 }, { n: 3, d: 8 }, { n: 6, d: 8 }, { n: 9, d: 8 }, { n: 12, d: 8 }],
      [{ n: 2, d: 2 }, { n: 3, d: 8 }, { n: 6, d: 8 }, { n: 9, d: 8 }, { n: 12, d: 8 }, { n: 3, d: 2 }, { n: 6, d: 4 }, { n: 4, d: 8 }],
      [{ n: 6, d: 4 }, { n: 9, d: 4 }, { n: 12, d: 4 }, { n: 6, d: 16 }, { n: 9, d: 16 }, { n: 12, d: 16 }, { n: 3, d: 2 }, { n: 4, d: 2 }, { n: 2, d: 8 }, { n: 3, d: 16 }],
    ];
    const m = r.pick(POOL[lv]);
    const bt = beatFig(m), bc = beatCount(m);
    const barFig = figOf(m.n * (32 / m.d));
    const all: Fig[] = ORDER.flatMap(d => [{ d, dots: 0 }, { d, dots: 1 }]).filter(f => f.d !== '32');
    const near = (f: Fig) => all.filter(g => g.d !== f.d || g.dots !== f.dots).sort((a, b) => Math.abs(Math.log2(ticks(a) / ticks(f))) - Math.abs(Math.log2(ticks(b) / ticks(f)))).slice(0, 5).map(g => figName(g));
    const parts: ProofPart[] = [];
    const add = (key: string, title: string, prompt: string, ok: string, wrong: string[]) => {
      const c = choice(r, ok, wrong, 5);
      parts.push({ key, title, prompt, spec: c.answer, answerTex: c.id });
    };
    add('beats', 'Tiempos', 'Por su número de tiempos, el compás es…', BEATS[bc], ['binario', 'ternario', 'cuaternario']);
    if (lv >= 1) add('sub', 'Subdivisión', 'Por la subdivisión de sus tiempos, es…', compound(m) ? 'compuesto' : 'simple', ['simple', 'compuesto']);
    add('unit', 'Unidad de tiempo', 'Su unidad de tiempo (la figura que dura un tiempo) es la…', figName(bt), near(bt));
    if (lv >= 2 && barFig) add('bar', 'Unidad de compás', 'Su unidad de compás (la figura que llena el compás) es la…', figName(barFig), near(barFig));
    const sub = compound(m) ? `se divide en tres ${NAME[durOf(m.d)][1]}` : `se divide en dos ${NAME[shorter(bt.d, 1)][1]}`;
    return {
      prompt: `Clasifica el compás de $${m.n}/${m.d}$.`,
      staff: rhythmStaff(sampleBar(r, m, lv), [m.n, m.d]),
      answer: { kind: 'proof', parts, multi: true },
      answerTex: `\\begin{aligned}${[
        `&${txt(`${BEATS[bc]}${lv >= 1 ? ` ${compound(m) ? 'compuesto' : 'simple'}` : ''}`)}`,
        `&${txt(`unidad de tiempo: ${figName(bt)}`)}`,
        ...(lv >= 2 && barFig ? [`&${txt(`unidad de compás: ${figName(barFig)}`)}`] : []),
      ].join(' \\\\ ')}\\end{aligned}`,
      hints: [
        'Si el numerador es 6, 9 o 12, el compás es compuesto: cada tiempo es una figura con puntillo que se divide en tres; se agrupan de tres en tres (6/8 tiene 2 tiempos). Si no, es simple y el denominador indica la figura de cada tiempo (4 = negra, 8 = corchea, 2 = blanca).',
        'La unidad de compás es la figura que, sola, dura el compás entero (en 3/4, la blanca con puntillo).',
      ],
      steps: [
        step(compound(m)
          ? `El numerador ${m.n} es múltiplo de 3 (mayor que 3): el compás es **compuesto**. Las ${NAME[durOf(m.d)][1]} (denominador ${m.d}) se agrupan de tres en tres: ${m.n} ÷ 3 = ${bc} tiempos, así que es **${BEATS[bc]}**.`
          : `El numerador ${m.n} indica ${bc} tiempos: es **${BEATS[bc]}**. Como cada tiempo se divide en dos, es **simple**.`),
        step(`Unidad de tiempo: la **${figName(bt)}**, que ${sub}.`),
        step(barFig ? `Unidad de compás: el compás dura ${m.n} ${NAME[durOf(m.d)][m.n === 1 ? 0 : 1]}, lo mismo que una **${figName(barFig)}**.` : `El compás dura ${m.n} ${NAME[durOf(m.d)][1]}; ninguna figura sola (ni con puntillo) dura eso, así que no tiene unidad de compás de una sola figura.`),
      ],
    };
  },
});

// ── Completar el compás ─────────────────────────────────────────────────────

const complete: Generator = musicGen({
  id: 'mr-complete', topic: 'rhythm', title: 'Completar el compás',
  description: 'Elegir la figura que falta para completar un compás simple o compuesto.',
  make(r, lv) {
    const meters: [number, number][][] = [[[4, 4], [3, 4], [2, 4]], [[4, 4], [3, 4], [2, 4], [3, 8], [2, 2]], [[6, 8], [9, 8], [12, 8], [3, 4], [4, 4]], [[6, 8], [9, 8], [12, 8], [5, 4], [7, 8], [3, 2], [6, 16]]];
    const [n, d] = r.pick(meters[lv]);
    const L = n * (32 / d);
    const answers: Fig[][] = [
      [{ d: 'h', dots: 0 }, { d: 'q', dots: 0 }],
      [{ d: 'h', dots: 0 }, { d: 'q', dots: 0 }, { d: '8', dots: 0 }, { d: 'q', dots: 1 }, { d: 'h', dots: 1 }],
      [{ d: 'q', dots: 1 }, { d: '8', dots: 0 }, { d: 'q', dots: 0 }, { d: 'h', dots: 1 }, { d: '16', dots: 0 }],
      [{ d: '8', dots: 1 }, { d: 'q', dots: 2 }, { d: '16', dots: 0 }, { d: 'h', dots: 2 }, { d: '8', dots: 0 }, { d: 'q', dots: 1 }],
    ];
    const fill: Fig[][] = [
      [{ d: 'h', dots: 0 }, { d: 'q', dots: 0 }],
      [{ d: 'h', dots: 0 }, { d: 'q', dots: 0 }, { d: '8', dots: 0 }],
      [{ d: 'q', dots: 1 }, { d: '8', dots: 0 }, { d: 'q', dots: 0 }, { d: 'q', dots: 1, rest: true }, { d: '8', dots: 0, rest: true }],
      [{ d: '8', dots: 0 }, { d: '16', dots: 0 }, { d: 'q', dots: 0 }, { d: '8', dots: 1 }, { d: 'q', dots: 1 }, { d: '8', dots: 0, rest: true }, { d: 'q', dots: 0, rest: true }],
    ];
    const ans = r.pick(answers[lv].filter(f => ticks(f) < L));
    if (!ans) return null;
    let rest = L - ticks(ans);
    const figs: Fig[] = [];
    for (let k = 0; rest > 0 && k < 30; k++) {
      const ok = fill[lv].filter(f => ticks(f) <= rest);
      if (!ok.length) return null;
      const f = r.pick(ok);
      figs.push(f); rest -= ticks(f);
    }
    if (rest !== 0 || figs.length < (lv === 0 ? 1 : 2) || figs.length > 8) return null;
    const pos = r.int(0, figs.length);
    const cols: StaffCol[] = figs.map(f => col(f));
    cols.splice(pos, 0, { n: [], label: '?' });
    const all: Fig[] = [...answers[3], ...answers[2], { d: 'w', dots: 0 }, { d: 'h', dots: 0 }];
    const wrong = all.filter(f => ticks(f) !== ticks(ans)).map(f => figName(f));
    const c = choice(r, figName(ans), wrong, lv === 0 ? 3 : 5);
    const unit = '8' as Dur;
    const inUnit = (t: number) => { const q = Q.of(t, TICKS[unit]); return q.d === 1n ? `${q.n}` : `$${q.tex()}$`; };
    return {
      prompt: `En este compás de $${n}/${d}$ falta una figura (el signo de interrogación). ¿Cuál es, si debe ser una sola nota?`,
      staff: rhythmStaff(cols, [n, d]),
      answer: c.answer,
      answerTex: txt(`${c.id}) ${figName(ans)}`),
      hints: [VALUE_EXPLAIN, `Un compás de $${n}/${d}$ dura ${n} ${NAME[durOf(d)][n === 1 ? 0 : 1]}. Suma lo que ya está escrito (los silencios también cuentan) y mira cuánto falta.`],
      steps: [
        step(`El compás dura ${n} ${NAME[durOf(d)][n === 1 ? 0 : 1]}, es decir, ${inUnit(L)} corcheas.`),
        step(`Lo escrito suma ${figs.map(f => `${figName(f)} (${inUnit(ticks(f))})`).join(' + ')} = ${inUnit(L - ticks(ans))} corcheas.`),
        step(`Faltan ${inUnit(ticks(ans))} corcheas: una **${figName(ans)}**.`),
      ],
    };
  },
});

export const rhythmGenerators: readonly Generator[] = [value, meter, complete];
