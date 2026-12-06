// Forma y análisis: transformaciones de un motivo (transposición, inversión, retrogradación, retrogradación
// de la inversión, aumentación y disminución), formas (binaria, ternaria, rondó, variaciones, binaria
// redondeada), frase y periodo, y procedimientos (repetición, secuencia, ostinato y nota pedal).
import type { Dur, Generator, StaffCol, StaffSpec } from '../types';
import type { Rng } from '../rng';
import { N, intervalBetween, intervalName, keyOfFifths, keyName, midi, pcode, transpose, type FullPitch, type Interval, type Key, type Pitch } from '../../core/music/theory';
import { degreeChord, keyScale } from '../../core/music/harmony';
import { choice, musicGen, notesAnswer, notesList, notesTex, step, txt, type Level } from './shared';
import { CADENCE_NAME } from './harmony';

const dia = (p: FullPitch) => p.oct * 7 + p.step;
function moveIn(sc: Pitch[], p: FullPitch, steps: number): FullPitch {
  const d = dia(p) + steps, st = ((d % 7) + 7) % 7;
  return { step: st, alt: sc.find(x => x.step === st)!.alt, oct: Math.floor(d / 7) };
}
const I = (s: string): Interval => ({ num: Number(s.slice(0, -1)), q: s.slice(-1) as Interval['q'] });

/** Motivo de 3 a 5 notas por la escala, con algún salto, entre ⟪E4⟫ y ⟪D5⟫ aproximadamente. */
function motif(r: Rng, sc: Pitch[], n: number): FullPitch[] {
  const start = moveIn(sc, { step: sc[0].step, alt: sc[0].alt, oct: 4 }, r.int(1, 4));
  const out = [start];
  // El ámbito (Re4–Fa5) siempre deja un paso válido; el tope es solo una salvaguarda.
  for (let guard = 0; out.length < n && guard < 500; guard++) {
    const mv = r.pick([-2, -1, -1, 1, 1, 2, 3, -3]);
    const q = moveIn(sc, out[out.length - 1], mv);
    if (midi(q) < 62 || midi(q) > 77 || out.some(p => midi(p) === midi(q) && out.length < 2)) continue;
    out.push(q);
  }
  return out;
}
const fits = (ps: FullPitch[]) => ps.every(p => midi(p) >= 57 && midi(p) <= 84 && Math.abs(p.alt) <= 1);
const same = (a: FullPitch[], b: FullPitch[]) => a.length === b.length && a.every((p, i) => midi(p) === midi(b[i]) && p.step === b[i].step);

type Tr = 'trans' | 'inv' | 'retro' | 'retinv' | 'aug' | 'dim';
const TR_NAME: Record<Tr, string> = { trans: 'transposición', inv: 'inversión', retro: 'retrogradación', retinv: 'retrogradación de la inversión', aug: 'aumentación', dim: 'disminución' };
const TR_EXPLAIN: Record<Tr, string> = {
  trans: 'las mismas distancias entre notas, empezando en otra altura',
  inv: 'cada intervalo cambia de dirección (lo que subía, baja), como en un espejo horizontal',
  retro: 'las mismas notas leídas de atrás hacia adelante',
  retinv: 'la inversión leída de atrás hacia adelante',
  aug: 'las mismas notas con figuras del doble de duración',
  dim: 'las mismas notas con figuras de la mitad de duración',
};
const TR_ID: Record<Level, Tr[]> = { 0: ['trans', 'retro', 'inv'], 1: ['trans', 'inv', 'retro', 'aug'], 2: ['trans', 'inv', 'retro', 'retinv', 'aug', 'dim'], 3: ['trans', 'inv', 'retro', 'retinv', 'aug', 'dim'] };

const dsteps = (ps: FullPitch[]) => ps.slice(1).map((p, i) => (p.oct * 7 + p.step) - (ps[i].oct * 7 + ps[i].step));
const eqn = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const DUR_V: Record<string, number> = { '8': 1, q: 2, h: 4 };
/**
 * Todas las lecturas posibles de la respuesta `t` del motivo `m`, comparando solo los pasos de la escala
 * (como lo haría quien analiza): si hay más de una, el ejercicio sería ambiguo.
 */
function readings(m: FullPitch[], t: FullPitch[], durs: [Dur, Dur]): Tr[] {
  if (durs[0] !== durs[1]) return same(m, t) ? [DUR_V[durs[1]] > DUR_V[durs[0]] ? 'aug' : 'dim'] : [];
  const mi = dsteps(m), ti = dsteps(t), rev = [...mi].reverse();
  const out: Tr[] = [];
  if (eqn(mi, ti) && !same(m, t)) out.push('trans');
  if (eqn(mi.map(x => -x), ti)) out.push('inv');
  if (eqn(rev.map(x => -x), ti)) out.push('retro');
  if (eqn(rev, ti)) out.push('retinv');
  return out;
}

/** Inversión diatónica (en la escala) o real (intervalos exactos) alrededor de la primera nota. */
function invert(ps: FullPitch[], sc: Pitch[], real: boolean): FullPitch[] | null {
  const f = ps[0];
  if (!real) return ps.map(p => moveIn(sc, f, dia(f) - dia(p)));
  const out: FullPitch[] = [];
  for (const p of ps) {
    if (midi(p) === midi(f) && p.step === f.step) { out.push(f); continue; }
    const up = midi(p) > midi(f);
    const iv = up ? intervalBetween(f, p) : intervalBetween(p, f);
    if (!iv) return null;
    out.push(transpose(f, iv, up) as FullPitch);
  }
  return out;
}

const motive: Generator = musicGen({
  id: 'mf-motif', topic: 'form', title: 'Transformaciones de un motivo',
  description: 'Reconocer y escribir la transposición, inversión, retrogradación, retrogradación de la inversión, aumentación y disminución de un motivo.',
  make(r, lv) {
    const k = lv === 0 ? 0 : r.int(-(lv + 1), lv + 1);
    const key = keyOfFifths(k, false);
    const sc = keyScale(key);
    const m = motif(r, sc, lv === 0 ? r.int(3, 4) : r.int(4, 5));
    const write = lv >= 1 && r.bool(0.5);
    if (!write) {
      const tr = r.pick(TR_ID[lv]);
      let t: FullPitch[] | null = m;
      let durs: [Dur, Dur] = ['q', 'q'];
      switch (tr) {
        case 'trans': { const sh = r.pick([-3, -2, 2, 3, 4]); t = m.map(p => moveIn(sc, p, sh)); break; }
        case 'inv': t = invert(m, sc, false); break;
        case 'retro': t = [...m].reverse(); break;
        case 'retinv': t = invert(m, sc, false)!.reverse(); break;
        case 'aug': durs = ['8', 'q']; if (lv >= 2) durs = ['q', 'h']; break;
        case 'dim': durs = ['q', '8']; break;
      }
      if (!t || !fits(t) || same(t, m) && tr !== 'aug' && tr !== 'dim') return null;
      // Sin ambigüedad: la respuesta solo puede leerse como la transformación pedida.
      const rd = readings(m, t, durs);
      if (rd.length !== 1 || rd[0] !== tr) return null;
      const cols: StaffCol[] = [...m.map(p => ({ n: [{ p: pcode(p) }], dur: durs[0] })), { bar: 'double' }, ...t.map(p => ({ n: [{ p: pcode(p) }], dur: durs[1] })), { bar: 'final' }];
      const staff: StaffSpec = { clefs: ['treble'], ...(k ? { key: k } : {}), cols, caption: 'Motivo y su transformación (después de la doble barra).' };
      const ch = choice(r, TR_NAME[tr], TR_ID[Math.max(lv, 1) as Level].filter(x => x !== tr).map(x => TR_NAME[x]), lv === 0 ? 3 : 5);
      return {
        prompt: '¿Qué transformación del motivo aparece después de la doble barra?',
        staff,
        answer: ch.answer, answerTex: txt(`${ch.id}) ${TR_NAME[tr]}`),
        hints: ['Compara la dirección de cada paso (sube o baja) y el orden de las notas.', 'Si solo cambian las figuras, es aumentación (más largas) o disminución (más cortas).'],
        steps: [
          step(`Motivo: ${notesList(m)}. Transformación: ${notesList(t)}.`),
          step(`Es una **${TR_NAME[tr]}**: ${TR_EXPLAIN[tr]}.`),
        ],
      };
    }
    // Escribir: transposición, retrogradación o inversión (diatónica o real).
    const kinds: ('retro' | 'transD' | 'transR' | 'invD' | 'invR' | 'retinv')[] = lv === 1 ? ['retro', 'transD'] : lv === 2 ? ['transD', 'invD', 'transR', 'retro'] : ['invR', 'transR', 'retinv', 'invD'];
    const kind = r.pick(kinds);
    let t: FullPitch[] | null, ask: string, how: string;
    switch (kind) {
      case 'retro': t = [...m].reverse(); ask = 'su **retrogradación**'; how = 'Se leen las notas de la última a la primera.'; break;
      case 'transD': { const s = r.pick([1, 2, -1, -2, 3]); t = m.map(p => moveIn(sc, p, s)); ask = `su **transposición tonal** ${Math.abs(s) + 1 === 2 ? 'una 2.ª' : Math.abs(s) + 1 === 3 ? 'una 3.ª' : 'una 4.ª'} ${s > 0 ? 'arriba' : 'abajo'} dentro de ${keyName(key)} (sin alteraciones nuevas)`; how = `Cada nota sube o baja ${Math.abs(s)} ${Math.abs(s) === 1 ? 'grado' : 'grados'} por la escala de ${keyName(key)}.`; break; }
      case 'transR': { const iv = r.pick(['2M', '3M', '3m', '4J', '5J', '2m']); const down = r.bool(0.4); t = m.map(p => transpose(p, I(iv), down) as FullPitch); ask = `su **transposición real** una ${intervalName(I(iv))} ${down ? 'abajo' : 'arriba'}`; how = `Cada nota se mueve exactamente una ${intervalName(I(iv))} ${down ? 'abajo' : 'arriba'} (con las alteraciones que haga falta).`; break; }
      case 'invD': t = invert(m, sc, false); ask = `su **inversión tonal** desde ${N(m[0])} (por grados de ${keyName(key)})`; how = 'Cada paso de la escala que subía, baja el mismo número de grados (y al revés), sin salir de la tonalidad.'; break;
      case 'invR': t = invert(m, sc, true); ask = `su **inversión real** desde ${N(m[0])} (intervalos exactos)`; how = 'Cada intervalo medido desde la primera nota se escribe hacia el otro lado, con la misma especie (una 3.ª mayor arriba pasa a ser una 3.ª mayor abajo).'; break;
      case 'retinv': { const iv = invert(m, sc, true); t = iv ? [...iv].reverse() : null; ask = `su **retrogradación de la inversión real** (la inversión desde ${N(m[0])}, leída al revés)`; how = 'Primero la inversión real desde la primera nota; después se lee de atrás hacia adelante.'; break; }
    }
    if (!t || !fits(t)) return null;
    if (kind.startsWith('inv') && same(t, [...m].reverse())) return null;
    return {
      prompt: `Escribe ${ask} del motivo, con la octava de cada nota.`,
      staff: { clefs: ['treble'], ...(k ? { key: k } : {}), cols: [...m.map(p => ({ n: [{ p: pcode(p) }], dur: 'q' as Dur })), { bar: 'final' }] },
      answer: notesAnswer(t, 'seq', true, { clef: 'treble', key: k }),
      answerTex: notesTex(t),
      hints: ['Escribe primero las notas del motivo con su octava; luego aplica la transformación nota por nota.', kind.startsWith('inv') || kind === 'retinv' ? 'En la inversión la primera nota no cambia: el resto se refleja alrededor de ella.' : 'Comprueba el resultado: las distancias entre notas consecutivas deben conservarse (o invertirse).'],
      steps: [step(`Motivo: ${notesList(m)}.`), step(how), step(`Resultado: **${notesList(t)}**.`, { staff: { clefs: ['treble'], ...(k ? { key: k } : {}), cols: [...t.map(p => ({ n: [{ p: pcode(p) }], dur: 'q' as Dur })), { bar: 'final' }] } })],
    };
  },
});

// ── Formas, frase y periodo, procedimientos ──────────────────────────────────

type FormKind = 'binaria' | 'ternaria' | 'rondó' | 'variaciones' | 'redondeada';
const FORM_NAME: Record<FormKind, string> = { binaria: 'binaria (A B)', ternaria: 'ternaria (A B A)', 'rondó': 'rondó (A B A C A)', variaciones: 'tema con variaciones', redondeada: 'binaria redondeada' };
const FORM_POOL: Record<Level, FormKind[]> = { 0: ['binaria', 'ternaria'], 1: ['binaria', 'ternaria', 'rondó', 'variaciones'], 2: ['binaria', 'ternaria', 'rondó', 'variaciones'], 3: ['binaria', 'ternaria', 'rondó', 'variaciones', 'redondeada'] };
type Device = 'repetición' | 'secuencia' | 'ostinato' | 'pedal';
const DEV_EXPLAIN: Record<Device, string> = {
  'repetición': 'el mismo fragmento se repite igual, a la misma altura',
  secuencia: 'el mismo motivo se repite varias veces, cada vez a otra altura (subiendo o bajando por grados)',
  ostinato: 'una figura breve se repite sin cambios, una y otra vez, mientras la otra voz cambia',
  pedal: 'una nota se mantiene (o se repite) en el bajo mientras las armonías de arriba cambian',
};

function relKey(key: Key, which: 'V' | 'rel' | 'IV'): Key {
  if (which === 'V') return { tonic: transpose(key.tonic, I('5J')), minor: key.minor };
  if (which === 'IV') return { tonic: transpose(key.tonic, I('4J')), minor: key.minor };
  return key.minor ? { tonic: transpose(key.tonic, I('3m')), minor: false } : { tonic: transpose(key.tonic, I('6M')), minor: true };
}

const forms: Generator = musicGen({
  id: 'mf-form', topic: 'form', title: 'Forma, frase y procedimientos',
  description: 'Reconocer la forma (binaria, ternaria, rondó, variaciones, binaria redondeada), el tipo de periodo y procedimientos como la secuencia, el ostinato y la nota pedal.',
  make(r, lv) {
    const sub = lv === 0 ? r.pick(['form', 'device'] as const) : r.pick(['form', 'period', 'device'] as const);
    const k = r.int(-3, 3);
    const key = keyOfFifths(k, r.bool(lv >= 2 ? 0.3 : 0));
    if (sub === 'form') {
      const f = r.pick(FORM_POOL[lv]);
      const bars = r.pick([8, 8, 16]);
      const other = relKey(key, key.minor ? 'rel' : r.pick(['V', 'V', 'rel'] as const));
      const third = relKey(key, key.minor ? 'IV' : r.pick(['IV', 'rel'] as const));
      const sec = (l: string, kk: Key, b = bars, extra = '') => `${l} (${keyName(kk)}, ${b} compases${extra})`;
      let desc: string;
      switch (f) {
        case 'binaria': desc = `‖: ${sec('A', key, bars, `, termina en ${keyName(other)}`)} :‖: ${sec('B', other, bars, `, vuelve a ${keyName(key)} y cierra con material nuevo`)} :‖`; break;
        case 'ternaria': desc = `${sec('A', key)} – ${sec('B', other, bars, ', otro carácter')} – ${sec('A', key, bars, ', igual que al principio')}`; break;
        case 'rondó': desc = `${sec('A', key)} – ${sec('B', other)} – ${sec('A', key)} – ${sec('C', third)} – ${sec('A', key)}`; break;
        case 'variaciones': desc = `${sec('A (tema)', key)} – ${sec('A′ (adornada con corcheas)', key)} – ${sec('A″ (en el bajo)', key)} – ${sec('A‴ (en modo ' + (key.minor ? 'mayor' : 'menor') + ')', { tonic: key.tonic, minor: !key.minor })}`; break;
        case 'redondeada': desc = `‖: ${sec('A', key, bars, `, termina en ${keyName(other)}`)} :‖: ${sec('B', other, bars / 2)} – ${sec('A′', key, bars / 2, ', vuelve el comienzo de A')} :‖`; break;
      }
      const ch = choice(r, FORM_NAME[f], FORM_POOL[Math.max(lv, 1) as Level].concat(lv >= 2 ? ['redondeada'] : []).filter(x => x !== f).map(x => FORM_NAME[x as FormKind]), lv === 0 ? 3 : 5);
      const why: Record<FormKind, string> = {
        binaria: 'dos partes, cada una con repetición; A se aleja de la tónica y B regresa, sin repetir el comienzo de A',
        ternaria: 'tres secciones: la primera vuelve después de una sección contrastante, cerrada y completa',
        'rondó': 'un estribillo (A) que regresa en la tónica alternando con coplas o episodios distintos (B, C)',
        variaciones: 'un tema seguido de versiones que conservan su estructura y armonía, cambiando melodía, ritmo, textura o modo',
        redondeada: 'binaria en la que la segunda parte retoma al final el comienzo de A (pero no completo ni como sección independiente)',
      };
      return {
        prompt: `Esquema de una obra: ${desc}. ¿Qué forma tiene?`,
        answer: ch.answer, answerTex: txt(`${ch.id}) forma ${FORM_NAME[f]}`),
        hints: ['Fíjate en qué secciones regresan y cuántas veces.', '‖: … :‖ indica una repetición.'],
        steps: [step(`Secciones: ${desc}.`), step(`Forma **${FORM_NAME[f]}**: ${why[f]}.`)],
      };
    }
    if (sub === 'period') {
      type Per = 'paralelo' | 'contrastante' | 'dos frases' | 'doble';
      const pool: Per[] = lv === 1 ? ['paralelo', 'contrastante'] : lv === 2 ? ['paralelo', 'contrastante', 'dos frases'] : ['paralelo', 'contrastante', 'dos frases', 'doble'];
      const per = r.pick(pool);
      const len = r.pick([4, 4, 8]);
      const half = r.bool(0.75) ? 'half' : 'iac';
      const c1 = per === 'dos frases' ? 'pac' : half;
      const desc = per === 'doble'
        ? `cuatro frases de ${len} compases: la 1.ª termina en ${CADENCE_NAME.half}, la 2.ª en cadencia ${CADENCE_NAME.iac}, la 3.ª (que empieza como la 1.ª) en ${CADENCE_NAME.half} y la 4.ª en cadencia ${CADENCE_NAME.pac}`
        : `frase 1 (${len} compases), que termina en ${c1 === 'half' ? CADENCE_NAME.half : `cadencia ${CADENCE_NAME[c1]}`}; frase 2 (${len} compases), que ${per === 'contrastante' ? 'empieza con material distinto' : 'empieza igual que la frase 1'} y termina en cadencia ${CADENCE_NAME.pac}`;
      const NAME: Record<Per, string> = { paralelo: 'periodo paralelo', contrastante: 'periodo contrastante', 'dos frases': 'no es un periodo: dos frases independientes', doble: 'periodo doble' };
      const WHY: Record<Per, string> = {
        paralelo: 'la primera frase (antecedente) termina con una cadencia débil y la segunda (consecuente) empieza igual y cierra con una cadencia auténtica perfecta',
        contrastante: 'antecedente con cadencia débil y consecuente con material distinto que cierra con cadencia auténtica perfecta',
        'dos frases': 'la primera frase ya termina con una cadencia auténtica perfecta, así que no queda «abierta»: no hay relación de antecedente y consecuente',
        doble: 'dos pares de frases: el primer par actúa como un gran antecedente (sin cadencia perfecta) y el segundo como consecuente',
      };
      const ch = choice(r, NAME[per], pool.filter(x => x !== per).map(x => NAME[x]).concat(['frase sola (semifrase)']), lv === 1 ? 3 : 5);
      return {
        prompt: `Una melodía tiene ${desc}. ¿Qué estructura forma?`,
        answer: ch.answer, answerTex: txt(`${ch.id}) ${NAME[per]}`),
        hints: ['Un periodo son dos frases: un antecedente que termina abierto (semicadencia o cadencia imperfecta) y un consecuente que cierra con una cadencia auténtica perfecta.', 'Si el consecuente empieza como el antecedente, el periodo es paralelo; si no, contrastante.'],
        steps: [step(`Estructura: ${desc}.`), step(`Es un **${NAME[per]}**: ${WHY[per]}.`)],
      };
    }
    // Procedimientos en el pentagrama.
    const pool: Device[] = lv === 0 ? ['repetición', 'secuencia'] : ['repetición', 'secuencia', 'ostinato', 'pedal'];
    const dev = r.pick(pool);
    const sc = keyScale({ tonic: key.tonic, minor: false });
    const kM = keyOfFifths(k, false);
    let staff: StaffSpec;
    if (dev === 'repetición' || dev === 'secuencia') {
      const m = motif(r, sc, 3);
      const shift = dev === 'secuencia' ? r.pick([-1, 1]) : 0;
      const reps = dev === 'secuencia' ? 3 : 2;
      const cols: StaffCol[] = [];
      for (let i = 0; i < reps; i++) { if (i) cols.push({ bar: 'single' }); for (const p of m) cols.push({ n: [{ p: pcode(moveIn(sc, p, shift * i)) }], dur: 'q' }); cols.push({ n: [{ p: pcode(moveIn(sc, m[2], shift * i + r.pick([-1, 1]))) }], dur: 'q' }); }
      if (dev === 'repetición') { cols.push({ bar: 'single' }); for (const p of [moveIn(sc, m[0], 2), moveIn(sc, m[0], 1), m[0]]) cols.push({ n: [{ p: pcode(p) }], dur: 'q' }); cols.push({ n: [{ p: pcode(moveIn(sc, m[0], -1)) }], dur: 'q' }); }
      cols.push({ bar: 'final' });
      // La 4.ª nota de cada grupo se eligió al azar: exactPattern copia el primer grupo para que el patrón sea exacto.
      staff = { clefs: ['treble'], ...(k ? { key: k } : {}), time: [4, 4], cols: exactPattern(cols, sc, dev === 'secuencia' ? shift : 0, reps) };
    } else if (dev === 'ostinato') {
      const fig = [0, 4, 5, 4].map(sd => moveIn(sc, { step: sc[0].step, alt: sc[0].alt, oct: 3 }, sd));
      const cols: StaffCol[] = [];
      let prev: FullPitch = moveIn(sc, { step: sc[0].step, alt: sc[0].alt, oct: 4 }, 4);
      for (let b = 0; b < 3; b++) {
        if (b) cols.push({ bar: 'single' });
        for (let i = 0; i < 4; i++) { prev = moveIn(sc, prev, r.pick([-1, 1, 2, -2])); if (midi(prev) < 64) prev = moveIn(sc, prev, 2); if (midi(prev) > 79) prev = moveIn(sc, prev, -2); cols.push({ n: [{ p: pcode(prev) }, { p: pcode(fig[i]), s: 1 }], dur: 'q' }); }
      }
      cols.push({ bar: 'final' });
      staff = { clefs: ['treble', 'bass'], ...(k ? { key: k } : {}), time: [4, 4], cols };
    } else {
      const pedalNote: FullPitch = moveIn(sc, { step: sc[0].step, alt: sc[0].alt, oct: 2 }, r.pick([0, 4]));
      const chordsUp = [0, 3, 4, 0].map(d => degreeChord(kM, d)).map(c => c.map(p => { let q: FullPitch = { step: p.step, alt: p.alt, oct: 4 }; if (midi(q) > 72) q = { ...q, oct: 3 }; return q; }).sort((a, b) => midi(a) - midi(b)));
      const cols: StaffCol[] = [];
      chordsUp.forEach((c, i) => { if (i) cols.push({ bar: 'single' }); cols.push({ n: [...c.map(p => ({ p: pcode(p) })), { p: pcode(pedalNote), s: 1 }], dur: 'w' }); });
      cols.push({ bar: 'final' });
      staff = { clefs: ['treble', 'bass'], ...(k ? { key: k } : {}), cols };
    }
    const ch = choice(r, dev, [...pool.filter(x => x !== dev), lv === 0 ? 'ostinato' : 'imitación'], lv === 0 ? 3 : 5);
    return {
      prompt: '¿Qué procedimiento compositivo se usa en este fragmento?',
      staff,
      answer: ch.answer, answerTex: txt(`${ch.id}) ${dev}`),
      hints: ['Busca qué se repite: ¿un motivo en la melodía (a la misma altura o a otra) o una figura en el bajo?', 'Una nota mantenida o repetida en el bajo bajo armonías que cambian es una nota pedal.'],
      steps: [
        step(dev === 'pedal' ? 'El bajo mantiene la misma nota en todos los compases mientras los acordes de arriba cambian.' : dev === 'ostinato' ? 'El bajo repite la misma figura de cuatro notas en cada compás; la melodía de arriba cambia.' : dev === 'secuencia' ? 'El primer grupo de cuatro notas reaparece dos veces, cada vez un grado más ' + (staffShift(staff) > 0 ? 'arriba' : 'abajo') + '.' : 'El primer compás se repite igual en el segundo.'),
        step(`Procedimiento: **${dev}**. ${DEV_EXPLAIN[dev][0].toUpperCase() + DEV_EXPLAIN[dev].slice(1)}.`),
      ],
    };
  },
});

/** Dirección de la secuencia: compara la primera nota del 1.er y del 2.º grupo. */
function staffShift(st: StaffSpec): number { const ns = st.cols.filter(c => c.n); const a = ns[0].n![0].p, b = ns[4].n![0].p; const d = (c: string) => 'CDEFGAB'.indexOf(c[0]) + 7 * Number(c.match(/-?\d+$/)![0]); return d(b) - d(a); }

/** Rehace los grupos de 4 notas para que cada uno sea copia exacta (desplazada) del primero. */
function exactPattern(cols: StaffCol[], sc: Pitch[], shift: number, reps: number): StaffCol[] {
  const notes = cols.filter(c => c.n);
  const first = notes.slice(0, 4).map(c => c.n![0].p);
  const P = (code: string): FullPitch => ({ step: 'CDEFGAB'.indexOf(code[0]), alt: (code.match(/#/g)?.length ?? 0) - (code.slice(1).match(/b/g)?.length ?? 0), oct: Number(code.match(/-?\d+$/)![0]) });
  let gi = 0;
  return cols.map(c => {
    if (!c.n) return c;
    const g = Math.floor(gi / 4), i = gi % 4; gi++;
    if (g >= reps) return c;
    return { ...c, n: [{ p: pcode(moveIn(sc, P(first[i]), shift * g)) }] };
  });
}

export const formGenerators: readonly Generator[] = [motive, forms];
