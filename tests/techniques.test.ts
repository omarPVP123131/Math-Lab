// Técnicas de integración: comprobación independiente, rehaciendo cada ejercicio desde el enunciado.
//  · Primitivas (sustitución, partes, trigonométricas): se lee el integrando del enunciado y la
//    primitiva de la respuesta, y la derivada numérica de la primitiva (diferencias centradas de orden 4)
//    debe coincidir con el integrando en todos los puntos de comprobación.
//  · Integrales definidas: el valor exacto comparado con la regla de Simpson sobre el integrando.
//  · Sustitución definida: los nuevos límites son u(a) y u(b), evaluando la u de la respuesta.
//  · Elección del método: la opción correcta existe y las etiquetas no se repiten.
//  · Cada trampa, escrita como respuesta, recibe su propio mensaje; ninguna se acepta.
//  · Ejercicios 3, 5, 6, 7 y 9 del examen: salen tal cual con una semilla y se aceptan las respuestas
//    escritas como en el examen (con otras formas equivalentes y otra constante).
import { makeExercise } from '../src/domain/registry';
import type { AnswerSpec, Difficulty, ProofPart } from '../src/domain/types';
import { evalFx, parseFx } from '../src/core/real/fx';
import { realValue } from '../src/core/real/reals';
import { check } from '../src/checking/check';

type Ast = ReturnType<typeof parseFx>;
let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };
const N = Number(process.env.N ?? 150);
const close = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const LEVELS: Difficulty[] = [1, 2, 3];
const IDS = ['tec-sub', 'tec-parts', 'tec-trig'];

function simpson(f: (x: number) => number, a: number, b: number, n = 4000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Derivada numérica de orden 4. */
const deriv = (F: Ast, x: number, h = 1e-4) => (8 * (evalFx(F, x + h) - evalFx(F, x - h)) - (evalFx(F, x + 2 * h) - evalFx(F, x - 2 * h))) / (12 * h);

/** Contenido entre llaves desde s[i] = '{'. */
function braced(s: string, i: number): [string, number] {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  throw new Error('llaves sin cerrar: ' + s);
}
/** «\int_{a}^{b} f\,dx» → límites e integrando. */
function readIntegral(display: string): { lo?: string; hi?: string; f: string } {
  let rest = display.replace(/^\\int/, '');
  let lo: string | undefined, hi: string | undefined;
  if (rest.startsWith('_')) {
    const [a, i] = braced(rest, 1);
    const [b, k] = braced(rest, i + 1);
    lo = a; hi = b; rest = rest.slice(k);
  }
  return { lo, hi, f: rest.trim().replace(/\\,dx$/, '') };
}

function trapInput(spec: AnswerSpec, v: unknown): string {
  if (spec.kind === 'fx') return v as string;
  if (spec.kind === 'reals') return (v as string[]).join(', ');
  return '';
}
function trapsHaveMessages(spec: AnswerSpec, w: string) {
  const traps = (spec as { traps?: { value: unknown; message: string }[] }).traps ?? [];
  for (const t of traps) {
    const res = check(spec, { main: trapInput(spec, t.value) });
    ok(res.status !== 'correct' && res.message.includes(t.message.slice(0, 25)), `${w} trampa con mensaje propio`, [t.message, res]);
  }
}
const part = (ps: ProofPart[], k: string) => ps.find(p => p.key === k);

// ─── Todos los ejercicios ─────────────────────────────────────────────────────────────────────
const seen: Record<string, Set<string>> = {};
for (const id of IDS) for (const d of LEVELS) for (let s = 1; s <= N; s++) {
  const w = `${id} d${d} s${s}`;
  const ex = makeExercise(id, d, s);
  (seen[`${id}/${d}`] ??= new Set()).add(ex.display ?? '');
  if (ex.answer.kind !== 'proof') { ok(false, w + ' tipo'); continue; }
  const ps = ex.answer.parts;
  const { lo, hi, f } = readIntegral(ex.display!);
  let fa: Ast;
  try { fa = parseFx(f); } catch { ok(false, `${w} integrando legible`, f); continue; }
  // El método: la u de la sustitución (o sus límites) o una elección entre opciones.
  ok(ps.some(p => p.spec.kind === 'choice' || p.key === 'u' || p.key === 'ulim'), `${w} hay una parte de método`);
  ok(ex.steps.length >= 3 && ex.hints.length >= 2, `${w} pasos y pistas`);
  for (const p of ps) {
    const sp = p.spec;
    if (sp.kind === 'choice') {
      ok(sp.options.some(o => o.id === sp.correct) && new Set(sp.options.map(o => o.label)).size === sp.options.length && sp.options.length >= 3, `${w} opciones`);
      continue;
    }
    // La respuesta oficial se acepta.
    const official = sp.kind === 'fx' ? sp.target : sp.kind === 'reals' ? sp.targets.join(', ') : '';
    ok(check(sp, { main: official }).status === 'correct', `${w} ${p.key} respuesta oficial aceptada`, official);
    trapsHaveMessages(sp, `${w} ${p.key}`);
    if (sp.kind === 'fx' && p.key === 'F') {
      ok(!!sp.upToConstant && (sp.at?.length ?? 0) >= 6, `${w} primitiva salvo constante con puntos suficientes`);
      const F = parseFx(sp.target);
      for (const x of sp.at ?? []) {
        const y = evalFx(fa, x);
        ok(Number.isFinite(y) && close(deriv(F, x), y, 2e-6), `${w} F'(${x}) = f(${x})`, [sp.target, f, deriv(F, x), y]);
      }
      // Con otra constante también vale; la derivada del integrando, no.
      ok(check(sp, { main: `${sp.target} + 7` }).status === 'correct', `${w} otra constante`);
      ok(check(sp, { main: f }).status !== 'correct', `${w} el integrando no es primitiva`);
    }
    if (p.key === 'val' && sp.kind === 'reals') {
      const a = realValue(lo!), b = realValue(hi!);
      const v = realValue(sp.targets[0]);
      ok(close(v, simpson(x => evalFx(fa, x), a, b), 1e-8), `${w} valor = Simpson`, [sp.targets[0], v]);
      // Un decimal aproximado no basta (si el valor no es exactamente ese decimal).
      const approx = v.toPrecision(4);
      if (!close(Number(approx), v, 1e-6)) ok(check(sp, { main: approx }).status !== 'correct', `${w} el decimal no basta`, [sp.targets[0], approx]);
      ok(Math.abs(v) <= 500, `${w} valor de tamaño razonable`, sp.targets[0]);
    }
    if (p.key === 'ulim' && sp.kind === 'reals') {
      // u = g(x) se lee del enunciado del paso 1 de la respuesta (prompt de la parte).
      const g = p.prompt.match(/\$u = (.*?)\$/)![1];
      const ga = parseFx(g);
      const want = [evalFx(ga, realValue(lo!)), evalFx(ga, realValue(hi!))];
      const got = sp.targets.map(realValue);
      ok(got.length === 2 && close(got[0], want[0]) && close(got[1], want[1]), `${w} nuevos límites u(a), u(b)`, [got, want]);
    }
  }
}
// Variedad: muchos enunciados distintos en cada nivel.
for (const [k, set] of Object.entries(seen)) ok(set.size >= Math.min(N, 150) * 0.3, `${k}: variedad (${set.size} de ${N})`);

// ─── Casos del examen ─────────────────────────────────────────────────────────────────────────
{
  const exam = (id: string, display: string, answers: Record<string, string[]>) => {
    const [t, d, s] = id.split('/');
    const ex = makeExercise(t, Number(d) as Difficulty, Number(s));
    ok(ex.display === display, `examen ${id}: enunciado`, [ex.display, display]);
    if (ex.answer.kind !== 'proof') { ok(false, `examen ${id}: tipo`); return; }
    for (const [k, vs] of Object.entries(answers)) {
      const p = part(ex.answer.parts, k);
      if (!p) { ok(false, `examen ${id}: falta la parte ${k}`); continue; }
      for (const v of vs) {
        if (p.spec.kind === 'choice') { const sp = p.spec; ok(!!sp.options.find(o => o.id === sp.correct)?.label.includes(v), `examen ${id} ${k}`, [sp.options, v]); continue; }
        const res = check(p.spec, { main: v });
        ok(res.status === 'correct', `examen ${id} ${k} = ${v}`, res);
      }
    }
  };
  const R = String.raw;
  // 3. ∫x²/(2 + x³)³ dx = −1/(6(2 + x³)²) + C.
  exam('tec-sub/1/4746', R`\int \frac{x^{2}}{\left(2 + x^{3}\right)^{3}}\,dx`, {
    u: ['2+x^3', 'x^3+2'],
    F: [R`-\frac{1}{6(2+x^3)^2}+C`, R`-\frac{1}{6}(2+x^3)^{-2}`, R`\frac{-1}{6\left(x^3+2\right)^2} + 5`],
  });
  // 5. ∫x⁴e^{2x} dx = e^{2x}(x⁴/2 − x³ + 3x²/2 − 3x/2 + 3/4) + C.
  exam('tec-parts/3/131', R`\int x^{4}e^{2x}\,dx`, {
    u: [R`u = x^{4}`],
    F: [R`e^{2x}\left(\frac{x^4}{2}-x^3+\frac{3x^2}{2}-\frac{3x}{2}+\frac{3}{4}\right)+C`, R`\frac{1}{2}x^4e^{2x}-x^3e^{2x}+\frac{3}{2}x^2e^{2x}-\frac{3}{2}xe^{2x}+\frac{3}{4}e^{2x}`],
  });
  // 6. ∫tan⁴x dx = tan³x/3 − tan x + x + C.
  exam('tec-trig/2/56', R`\int \tan^{4}x\,dx`, {
    met: [R`\tan^{2}x = \sec^{2}x - 1`],
    F: [R`\frac{\tan^3x}{3}-\tan x+x+C`, R`\frac{1}{3}\tan^{3}x-\tan x+x`],
  });
  // 7. ∫₀² x√(5 + x²) dx = 9 − 5√5/3 (u de 5 a 9).
  exam('tec-sub/3/385', R`\int_{0}^{2} x\sqrt{5 + x^{2}}\,dx`, {
    ulim: ['5, 9'],
    val: [R`9-\frac{5\sqrt{5}}{3}`, R`\frac{27-5\sqrt5}{3}`, R`\frac{1}{3}\left(27-5\sqrt{5}\right)`],
  });
  // 9. ∫tan⁴x sec²x dx = tan⁵x/5 + C.
  exam('tec-trig/1/8', R`\int \tan^{4}x\sec^{2}x\,dx`, {
    met: [R`u = \tan x`],
    F: [R`\frac{\tan^5x}{5}+C`, R`\frac{1}{5}\tan^{5}x`],
  });
  // Valores de referencia, independientes.
  ok(close(simpson(x => x * Math.sqrt(5 + x * x), 0, 2), 9 - (5 * Math.sqrt(5)) / 3), 'examen: valor del ejercicio 7');
  const F5 = (x: number) => Math.exp(2 * x) * (x ** 4 / 2 - x ** 3 + (3 * x ** 2) / 2 - (3 * x) / 2 + 3 / 4);
  ok(close((F5(1.3) - F5(-0.4)), simpson(x => x ** 4 * Math.exp(2 * x), -0.4, 1.3)), 'examen: primitiva del ejercicio 5');
  const F6 = (x: number) => Math.tan(x) ** 3 / 3 - Math.tan(x) + x;
  ok(close(F6(0.7) - F6(-0.2), simpson(x => Math.tan(x) ** 4, -0.2, 0.7)), 'examen: primitiva del ejercicio 6');
  // Formas incorrectas típicas del examen, rechazadas.
  const sub = makeExercise('tec-sub', 1, 4746);
  if (sub.answer.kind === 'proof') {
    const F = part(sub.answer.parts, 'F')!.spec;
    ok(check(F, { main: R`-\frac{1}{2(2+x^3)^2}` }).status !== 'correct', 'examen 3: sin el factor 1/3 se rechaza');
    ok(check(F, { main: R`\frac{1}{6(2+x^3)^2}` }).status !== 'correct', 'examen 3: con el signo cambiado se rechaza');
  }
  const t6 = makeExercise('tec-trig', 2, 56);
  if (t6.answer.kind === 'proof') ok(check(part(t6.answer.parts, 'F')!.spec, { main: R`\frac{\tan^5 x}{5}` }).status !== 'correct', 'examen 6: tan⁵x/5 se rechaza');
}

console.log(fails ? `técnicas: ${fails} fallos de ${checks}` : `técnicas: ${checks} comprobaciones, todo bien`);
if (fails) process.exit(1);
