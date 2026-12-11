// Respuestas cortas de texto (0.55.0, Introducción a la programación): un orden de líneas («C A D B») o un
// número escrito en otra base («1011», «3F»). El orden acepta cualquiera de los órdenes válidos que calculó el
// generador (todos los que hacen lo que pide el problema); el número se compara sin ceros a la izquierda, sin
// distinguir mayúsculas y aceptando el prefijo de la base (0b, 0o, 0x).
import type { AnswerSpec } from '../domain/types';
import type { CheckResult } from './check';

type TokenSpec = Extract<AnswerSpec, { kind: 'token' }>;

import { BASE_NAME } from '../domain/answer-fields';
export { BASE_NAME };
const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PREFIX: Record<number, RegExp> = { 2: /^0B/, 8: /^0O/, 16: /^0X/ };

/** Lo escrito, limpio: letras en mayúsculas sin separadores (orden) o dígitos sin prefijo ni ceros a la izquierda (base). */
export function normalizeToken(spec: TokenSpec, text: string): string {
  const t = text.toUpperCase().replace(/[\s,;_.\-→>]+/g, '');
  if (spec.form === 'order') return t;
  const b = spec.base ?? 2;
  let d = PREFIX[b] ? t.replace(PREFIX[b], '') : t;
  // Subíndice de la base al final, como 1011₂ o 1011(2).
  d = d.replace(/\((\d+)\)$/, (m, x) => (Number(x) === b ? '' : m)).replace(/[₀-₉]+$/, '');
  return d.replace(/^0+(?=.)/, '');
}

/** null si lo escrito se puede calificar; si no, por qué. */
export function tokenProblem(spec: TokenSpec, text: string): string | null {
  const t = normalizeToken(spec, text);
  if (!t) return spec.form === 'order' ? 'Escribe las letras de las líneas en orden, por ejemplo: C A D B.' : 'Escribe el número.';
  if (spec.form === 'order') {
    const letters = spec.letters ?? '';
    const bad = [...t].find(ch => !letters.includes(ch));
    if (bad) return `«${bad}» no es una de las líneas: usa solo ${[...letters].join(', ')}.`;
    const rep = [...t].find((ch, i) => t.indexOf(ch) !== i);
    if (rep) return `La línea ${rep} aparece más de una vez: cada línea va exactamente una vez.`;
    const miss = [...letters].filter(ch => !t.includes(ch));
    if (miss.length) return `Falta${miss.length > 1 ? 'n' : ''} la${miss.length > 1 ? 's' : ''} línea${miss.length > 1 ? 's' : ''} ${miss.join(', ')}: cada línea va exactamente una vez.`;
    return null;
  }
  const b = spec.base ?? 2, ok = DIGITS.slice(0, b);
  const bad = [...t].find(ch => !ok.includes(ch));
  if (bad) return b === 2 ? `En binario solo hay dos dígitos, 0 y 1 («${bad}» no es uno).` : b === 16 ? `En hexadecimal los dígitos son 0–9 y A–F («${bad}» no es uno).` : `En base ${b} los dígitos son ${b <= 10 ? `0–${b - 1}` : `0–9 y A–${DIGITS[b - 1]}`} («${bad}» no es uno).`;
  return null;
}

export function checkToken(spec: TokenSpec, text: string): CheckResult {
  const problem = tokenProblem(spec, text);
  if (problem) return { status: 'error', message: problem };
  const got = normalizeToken(spec, text);
  if (spec.accept.some(a => normalizeToken(spec, a) === got)) return { status: 'correct', message: '¡Correcto!' };
  const trap = spec.traps?.find(t => normalizeToken(spec, t.value) === got);
  if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}` };
  if (spec.form === 'order') {
    // La primera regla de orden que no se cumple (una línea antes de otra que necesita).
    const pos = (ch: string) => got.indexOf(ch);
    const broken = (spec.deps ?? []).filter(dp => pos(dp.letter) < pos(dp.after)).sort((x, y) => pos(x.letter) - pos(y.letter))[0];
    if (broken) return { status: 'wrong', message: `No es correcto: la línea ${broken.letter} debe ir después de la ${broken.after}. ${broken.why}` };
    // La primera posición en la que no coincide con ningún orden válido.
    const at = Math.max(...spec.accept.map(a => { const n = normalizeToken(spec, a); let k = 0; while (k < n.length && n[k] === got[k]) k++; return k; }));
    return { status: 'wrong', message: `No es correcto: con ese orden el algoritmo no hace lo que pide el problema.${at > 0 ? ` ${at === 1 ? 'La primera línea está bien' : `Las primeras ${at} líneas están bien`}; revisa la ${at + 1}.ª.` : ' Revisa cuál debe ir primero.'}` };
  }
  return { status: 'wrong', message: 'No es correcto.' };
}
