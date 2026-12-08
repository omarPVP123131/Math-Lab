// Calificación de listas de números reales exactos (puntos críticos, extremos, dimensiones óptimas):
// comparación numérica sin importar el orden, con mensajes de qué falta y qué sobra.
import type { AnswerSpec } from '../domain/types';
import { matchReals, parseReals, realValue, sameReals } from '../core/real/reals';
import type { CheckResult } from './check';

type RealsSpec = Extract<AnswerSpec, { kind: 'reals' }>;

const show = (y: number) => (Number.isInteger(y) ? String(y) : `${y.toFixed(4).replace(/0+$/, '')}\\ldots`);
const loose = (a: number, b: number) => Math.abs(a - b) <= 2e-3 * Math.max(1, Math.abs(a), Math.abs(b));

export function checkReals(spec: RealsSpec, input: string): CheckResult {
  const got = parseReals(input).map(g => g.value);
  const want = spec.targets.map(realValue);
  const [one, many] = spec.noun ?? ['valor', 'valores'];
  const noun = (n: number) => `${n} ${n === 1 ? one : many}`;
  if (spec.single && got.length !== 1) return { status: 'error', message: got.length ? 'Escribe un solo número.' : 'Escribe un número.' };
  if (sameReals(got, want)) return { status: 'correct', message: '¡Correcto!', exact: false };
  if (spec.approx !== undefined && got.length === want.length && !matchReals(got, want, (a, b) => Math.abs(a - b) <= spec.approx! + 1e-9).extra.length) return { status: 'correct', message: '¡Correcto!', exact: false };
  // Ángulos en radianes escritos en grados (90 en lugar de π/2).
  if (spec.radians && got.length === want.length && got.some(g => Math.abs(g) > 7) && !matchReals(got.map(g => (g * Math.PI) / 180), want, (a, b) => Math.abs(a - b) <= 1e-3).extra.length)
    return { status: 'wrong', message: 'Casi: escribiste los ángulos en grados, pero se piden en radianes ($90^{\\circ} = \\frac{\\pi}{2}$).', exact: false };
  const trap = spec.traps?.find(t => sameReals(got, t.value.map(realValue)));
  if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: false };
  // Una aproximación decimal del valor exacto.
  if (/\d\.\d/.test(input) && got.length === want.length && !matchReals(got, want, loose).extra.length)
    return { status: 'wrong', message: 'Casi: tus números son aproximaciones decimales. Escribe los valores exactos, con fracciones o raíces (p. ej. $\\sqrt{2}$ o $2\\sqrt[3]{25}$).', exact: false };
  if (spec.single) return { status: 'wrong', message: `No es correcto: tu número vale $${show(got[0])}$. Revisa tus operaciones.`, exact: false };
  if (!want.length) return { status: 'wrong', message: `No es correcto: ${got.length === 1 ? `$${show(got[0])}$ no es` : 'esos números no son'} ${got.length === 1 ? `un ${one}` : many}. Si no hay ninguno, escribe «ninguno».`, exact: false };
  if (!got.length) return { status: 'wrong', message: `No es correcto: sí hay ${many}.`, exact: false };
  const { extra, missing } = matchReals(got, want);
  const list = (ix: number[]) => ix.map(i => `$${show(got[i])}$`).join(', ');
  if (!extra.length) return { status: 'partial', message: `Vas bien, pero ${missing.length === 1 ? 'falta' : 'faltan'} ${noun(missing.length)}.`, exact: false };
  if (!missing.length) return { status: 'partial', message: `Vas bien, pero ${extra.length === 1 ? 'sobra' : 'sobran'} ${list(extra)}: ${extra.length === 1 ? `no es un ${one}` : `no son ${many}`}.`, exact: false };
  if (extra.length < got.length) return { status: 'partial', message: `Algunos son correctos, pero ${list(extra)} ${extra.length === 1 ? `no es un ${one}` : `no son ${many}`} y ${missing.length === 1 ? 'falta' : 'faltan'} ${noun(missing.length)}.`, exact: false };
  return { status: 'wrong', message: `No es correcto: ${extra.length === 1 ? `$${show(got[0])}$ no es un ${one}` : `ninguno de tus números es un ${one}`}.`, exact: false };
}
