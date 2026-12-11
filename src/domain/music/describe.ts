// Descripción en palabras de un pentagrama y de un fragmento de audio: para lectores de pantalla (web)
// y para el modo sin interfaz, que no puede mostrar imágenes ni reproducir sonido.
import type { AudioSpec, Dur, StaffSpec } from '../types';
import { CLEF_BOTTOM, CLEF_NAME, posName } from './shared';
import { N, P, keyAlt, type FullPitch } from '../../core/music/theory';

const dia = (p: FullPitch) => p.oct * 7 + p.step;

const ACC_TXT: Record<number, string> = { [-2]: 'doble bemol', [-1]: 'bemol', 0: 'becuadro', 1: 'sostenido', 2: 'doble sostenido' };
const FIG: Record<Dur, string> = { w: 'redonda', h: 'blanca', q: 'negra', '8': 'corchea', '16': 'semicorchea', '32': 'fusa' };
/** Descripción para lectores de pantalla: posiciones (no nombres, que a veces son la respuesta). */
/** `names`: con el nombre de cada nota (en la solución); si no, solo su posición (el nombre puede ser la respuesta). */
export function describeStaff(spec: StaffSpec, names = false): string {
  const parts = [`Pentagrama en ${spec.clefs.map(c => CLEF_NAME[c]).join(' y ')}`];
  if (spec.key) parts.push(`armadura de ${Math.abs(spec.key)} ${spec.key > 0 ? 'sostenido' : 'bemol'}${Math.abs(spec.key) > 1 ? (spec.key > 0 ? 's' : 'es') : ''}`);
  if (spec.time) parts.push(`compás de ${spec.time[0]} por ${spec.time[1]}`);
  const key = spec.key ?? 0;
  const items = spec.cols.filter(c => !c.bar).map(c => {
    if (c.rest) return `silencio de ${FIG[c.dur ?? 'w']}`;
    if (!c.n?.length) return c.label === '?' ? 'figura que falta' : '';
    const ns = c.n.map(n => { const p = P(n.p) as FullPitch; const pos = dia(p) - CLEF_BOTTOM[spec.clefs[n.s ?? 0]]; const a = p.alt !== keyAlt(key, p.step) ? ` con ${ACC_TXT[p.alt]}` : ''; return names ? `${N(p)} (${posName(pos)})` : `${posName(pos)}${a}`; });
    const fig = c.dur && c.dur !== 'w' || spec.time ? `${FIG[c.dur ?? 'w']}${c.dots ? ' con puntillo' : ''} en ` : '';
    const cif = c.fig ? `, cifrado ${c.fig.length ? c.fig.map(figWords).join(' sobre ') : 'sin números (5/3)'}` : '';
    return (ns.length > 1 ? `acorde: ${ns.join(', ')}` : `${fig}${ns[0]}`) + cif;
  }).filter(Boolean);
  if (items.length) parts.push(`${items.length > 1 ? 'De izquierda a derecha' : 'Una figura'}: ${items.join('; ')}`);
  if (spec.caption) parts.push(spec.caption.replace(/\.$/, ''));
  return parts.join('. ') + '.';
}

/** Una cifra en palabras: «♯6» → «6 con sostenido»; «♯» sola → «sostenido» (la 3.ª). */
const FIG_ACC: Record<string, string> = { '♯': 'sostenido', '♭': 'bemol', '♮': 'becuadro', '𝄪': 'doble sostenido', '𝄫': 'doble bemol' };
function figWords(s: string): string {
  const m = /^([𝄫♭♮♯𝄪]?)(\d*)$/u.exec(s);
  if (!m) return s;
  return m[2] ? `${m[2]}${m[1] ? ` con ${FIG_ACC[m[1]]}` : ''}` : FIG_ACC[m[1]];
}

/** Fragmento de audio en palabras (notas con su octava, en orden y agrupadas si suenan juntas). */
export function describeAudio(a: AudioSpec): string {
  const evs = a.events.map(e => e.p.length > 1 ? `[${e.p.join(' ')}]` : e.p[0]);
  return `${a.label ?? 'Fragmento'}: ${evs.join(', ')}.`;
}
