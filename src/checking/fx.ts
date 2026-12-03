// Calificación de funciones reales (derivadas y primitivas): comparación numérica en puntos del
// dominio, con un contraejemplo concreto si no coinciden (véase docs/verificacion.md).
import type { AnswerSpec } from '../domain/types';
import { evalFx, fxClose, FX_SAMPLE, parseFx, sameFx } from '../core/real/fx';
import type { CheckResult } from './check';

type FxSpec = Extract<AnswerSpec, { kind: 'fx' }>;

/** Puntos «bonitos» para mostrar un contraejemplo. */
const NICE = [1, 2, 0, -1, 3, 0.5, -2, 1.5, 4, 2.5, -0.5, 5];
const show = (y: number) => {
  if (Number.isInteger(y)) return String(y);
  return y.toFixed(4).replace(/0+$/, '');
};
const fmtX = (x: number) => String(x);

export function checkFx(spec: FxSpec, input: string): CheckResult {
  const v = spec.variable;
  const got = parseFx(input, v, spec.upToConstant);
  const want = parseFx(spec.target, v);
  const pts = spec.at ?? FX_SAMPLE;
  const same = sameFx(got, want, pts, spec.upToConstant);
  if (same) return { status: 'correct', message: spec.upToConstant ? '¡Correcto! (Cualquier constante de integración vale.)' : '¡Correcto!', exact: false };
  const trap = spec.traps?.find(t => sameFx(got, parseFx(t.value, v), pts, spec.upToConstant));
  if (trap) return { status: 'wrong', message: `No es correcto. ${trap.message}`, exact: false };
  const name = spec.name ?? `f(${v})`;
  const usable = pts.filter(x => Number.isFinite(evalFx(want, x)));
  const undef = usable.find(x => !Number.isFinite(evalFx(got, x)));
  if (undef !== undefined) return { status: 'wrong', message: `No es correcto: tu expresión no está definida en $${v} = ${fmtX(undef)}$, donde $${name}$ sí lo está.`, exact: false };
  if (spec.upToConstant) return { status: 'wrong', message: 'No es correcto: tu función no difiere de una primitiva en una constante. Deriva tu resultado para comprobarlo.', exact: false };
  // Contraejemplo en un punto sencillo del dominio si lo hay; si no, en uno de la muestra.
  // Con puntos propios del ejercicio (dentro del dominio) se buscan entre ellos, primero los enteros.
  const candidates = spec.at ? [...usable].sort((a, b) => Number(!Number.isInteger(a)) - Number(!Number.isInteger(b)) || Math.abs(a) - Math.abs(b)) : [...NICE.filter(x => Number.isFinite(evalFx(want, x))), ...usable];
  const x = candidates.find(t => Number.isFinite(evalFx(got, t)) && !fxClose(evalFx(got, t), evalFx(want, t)));
  if (x === undefined) return { status: 'wrong', message: 'No es correcto. Revisa tus operaciones.', exact: false };
  return { status: 'wrong', message: `No es correcto: en $${v} = ${fmtX(x)}$ tu expresión vale $${show(evalFx(got, x))}$, pero $${name.replace(new RegExp(`\\(${v}\\)`), `(${fmtX(x)})`)} = ${show(evalFx(want, x))}$.`, exact: false };
}
