// Verificación de la salida de un programa escrita por el alumno. Se compara línea por línea; no
// cuentan los espacios al final de cada línea, los saltos de línea del final ni la diferencia entre
// \r\n y \n. Los espacios al inicio y entre valores sí cuentan (forman parte de la salida), pero si
// solo fallan los espacios o los saltos de línea la respuesta se califica como parcial.
import type { AnswerSpec } from '../domain/types';
import type { CheckResult } from './check';

/** Salida normalizada: sin \r, sin espacios al final de cada línea ni líneas vacías al final. */
export function normalizeOutput(s: string): string {
  return s.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '');
}

const lines = (n: number) => `${n} ${n === 1 ? 'línea' : 'líneas'}`;

export function checkOutput(spec: Extract<AnswerSpec, { kind: 'output' }>, text: string): CheckResult {
  const got = normalizeOutput(text), want = normalizeOutput(spec.expected);
  if (!got.trim()) return { status: 'error', message: 'Escribe la salida del programa: cada línea en un renglón.' };
  if (got === want) return { status: 'correct', message: '¡Correcto!' };
  // Salidas de errores típicos (calculadas al generar el ejercicio), con su explicación.
  const trap = spec.traps?.find(t => normalizeOutput(t.expected) === got);
  if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}` };
  const g = got.split('\n'), w = want.split('\n');
  // Mismos caracteres visibles, en el mismo orden: solo fallan espacios o saltos de línea.
  if (got.replace(/\s+/g, '') === want.replace(/\s+/g, '')) {
    const why = g.length !== w.length
      ? `la salida tiene ${lines(w.length)} y la tuya ${lines(g.length)}: revisa dónde se imprime cada salto de línea`
      : 'revisa los espacios: cuentan los que se imprimen entre valores y al inicio de una línea';
    return { status: 'partial', message: `Los valores son correctos, pero ${why}.` };
  }
  const first = w.findIndex((l, i) => g[i] !== l);
  const at = first >= 0 ? first : w.length;
  const where = at < Math.min(g.length, w.length) ? `La línea ${at + 1} es la primera que no coincide.`
    : g.length < w.length ? `Faltan líneas: la salida tiene ${lines(w.length)} y la tuya ${lines(g.length)}.`
      : `Sobran líneas: la salida tiene ${lines(w.length)} y la tuya ${lines(g.length)}.`;
  const okLines = at > 0 ? ` Las primeras ${at === 1 ? 'línea es correcta' : `${at} líneas son correctas`}.`.replace('Las primeras línea', 'La primera línea') : '';
  return { status: 'wrong', message: `No es correcto. ${where}${okLines}` };
}
