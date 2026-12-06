// Dominio natural de funciones reales: raíces cuadradas (radicando ≥ 0), denominadores (≠ 0) y
// logaritmos (argumento > 0), combinados. Las desigualdades con varios factores se resuelven con
// una tabla de signos exacta y el resultado se compara como conjunto (unión de intervalos).
import type { Exercise, Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { complement, contains, intersection, iv, point, toTex, type RealSet } from '../../../core/sets/intervals';
import { type Base, type Fac, P, T, lin, q, rootOf, signSet, prodTex } from './shared';

const D = (s: RealSet) => toTex(s);
const ge = (strict: boolean) => (strict ? '>' : '\\ge');
const NOT = (pts: Q[]) => complement(pts.map(point));

function domainExercise(base: Base, f: string, target: RealSet, hints: string[], steps: Step[]): Exercise {
  return {
    ...base,
    prompt: 'Determina el dominio natural de la función. Escríbelo como intervalo o unión de intervalos.',
    display: `f(x) = ${f}`,
    answer: { kind: 'interval', target },
    answerTex: `\\operatorname{Dom} f = ${D(target)}`,
    hints,
    steps,
  };
}

/** Resuelve p(x) ≥ 0 (o > 0) con p de grado 1, con el paso de despejar. */
function linearIneq(p: Poly, strict: boolean): { set: RealSet; step: Step } {
  const a = p.coef(1), b = p.coef(0), r = rootOf(p);
  const up = a.sign() > 0;
  const rel = up ? (strict ? '>' : '\\ge') : (strict ? '<' : '\\le');
  const set: RealSet = [up ? iv(r, !strict, null, false) : iv(null, false, r, !strict)];
  const flip = up ? '' : ' Al dividir entre un número negativo, la desigualdad cambia de sentido.';
  const isolate = a.isOne() ? '' : ` \\;\\Longrightarrow\\; ${a.neg().isOne() ? '-' : a.tex()}x ${strict ? '>' : '\\ge'} ${b.neg().tex()}`;
  return {
    set,
    step: { text: `Despejamos $x$.${flip}`, math: `${T(p)} ${ge(strict)} 0${isolate} \\;\\Longrightarrow\\; x ${rel} ${r.tex()} \\;\\Longrightarrow\\; ${D(set)}` },
  };
}

/** Nivel normal: √(ax + b) / (x − c) y (x − k) / √(b − ax). */
function sqrtLinear(r: Rng, base: Base): Exercise {
  const a = r.pick([1, 2, 3, -1, -2, 2, 3]);
  const p = P(r.int(-9, 9), a);
  const rad = rootOf(p);
  const over = r.bool(0.7);
  const strict = !over;
  const sol = linearIneq(p, strict);
  // c dentro del conjunto (lo más habitual) o fuera (entonces no hay que quitarlo).
  const inside = r.bool(0.8);
  let c = Number(rad.floor()) + (p.coef(1).sign() > 0 ? 1 : -1) * r.int(1, 5);
  if (!inside) c = Number(rad.floor()) - (p.coef(1).sign() > 0 ? 1 : -1) * r.int(1, 4);
  if (q(c).eq(rad)) c += p.coef(1).sign() > 0 ? 1 : -1;
  const cq = q(c);
  const lc = lin(cq);
  const k = r.int(-5, 5);
  const f = over ? `\\dfrac{\\sqrt{${T(p)}}}{${T(lc)}}` : `\\dfrac{${T(lin(q(k)))}}{\\sqrt{${T(p)}}}`;
  const target = over ? intersection(sol.set, NOT([cq])) : sol.set;
  const steps: Step[] = over
    ? [
      { text: 'Hay dos restricciones: el radicando de una raíz cuadrada no puede ser negativo y el denominador no puede ser cero.', math: `${T(p)} \\ge 0 \\quad\\text{y}\\quad ${T(lc)} \\ne 0` },
      sol.step,
      { text: `El denominador se anula en $x = ${c}$.${contains(sol.set, cq) ? ` Ese número cumple la primera condición, así que hay que quitarlo:` : ` Ese número ya no está en $${D(sol.set)}$, así que no hay nada más que quitar:`}`, math: `\\operatorname{Dom} f = ${D(sol.set)} \\setminus \\{${c}\\} = ${D(target)}` },
    ]
    : [
      { text: 'La raíz está en el denominador: el radicando no puede ser negativo y, además, la raíz no puede valer $0$. Por eso la desigualdad es estricta.', math: `${T(p)} > 0` },
      sol.step,
      { text: 'El numerador no impone ninguna restricción:', math: `\\operatorname{Dom} f = ${D(target)}` },
    ];
  return domainExercise(base, f, target, [
    'Escribe una condición por cada parte delicada: radicandos, denominadores y logaritmos.',
    over ? 'Radicando $\\ge 0$; denominador $\\ne 0$. El dominio cumple las dos a la vez (intersección).' : 'Si la raíz está en el denominador, el radicando debe ser **estrictamente** positivo.',
    'Al despejar, si divides entre un número negativo, cambia el sentido de la desigualdad.',
  ], steps);
}

/** Factores lineales mónicos (x − r) de raíces distintas. */
const facs = (rs: Q[]): Fac[] => rs.map(x => ({ p: lin(x), e: 1 }));
const expand = (fs: readonly Fac[]) => fs.reduce((acc, f) => acc.mul(f.p.pow(f.e)), Poly.const(Q.ONE));

/** Nivel intermedio: radicando cuadrático o denominador cuadrático; tabla de signos. */
function sqrtQuadratic(r: Rng, base: Base): Exercise {
  const kind = r.pick(['quadRad', 'quadDen', 'invQuad'] as const);
  const n1 = r.int(-6, 5);
  const r1 = q(n1), r2 = q(n1 + r.int(1, 6));
  if (kind === 'quadRad' || kind === 'invQuad') {
    const neg = r.bool(0.35);          // −(x − r1)(x − r2): la región es el intervalo entre las raíces
    const fs = facs([r1, r2]);
    const quadP = expand(fs).scale(q(neg ? -1 : 1));
    const strict = kind === 'invQuad';
    const { set, table } = signSet(neg ? [{ p: P(r1, -1), e: 1 }, fs[1]] : fs, [], strict);
    // P(r1, −1) = r1 − x = −(x − r1)
    let target = set, f: string, last: Step;
    if (kind === 'quadRad') {
      let c = r.int(-8, 8);
      for (let tries = 0; (q(c).eq(r1) || q(c).eq(r2) || (r.bool(0.85) && !contains(set, q(c)))) && tries < 40; tries++) c = r.int(-8, 8);
      if (q(c).eq(r1) || q(c).eq(r2)) c = Number(r2.n) + 1;
      const cq = q(c);
      target = intersection(set, NOT([cq]));
      f = `\\dfrac{\\sqrt{${T(quadP)}}}{${T(lin(cq))}}`;
      last = { text: `Por último quitamos el cero del denominador, $x = ${c}$${contains(set, cq) ? '' : ' (que de todos modos no estaba)'}:`, math: `\\operatorname{Dom} f = ${D(target)}` };
    } else {
      const k = r.nz(1, 9);
      f = `\\dfrac{${k}}{\\sqrt{${T(quadP)}}}`;
      last = { text: 'Los ceros del radicando quedan fuera porque la raíz está en el denominador:', math: `\\operatorname{Dom} f = ${D(target)}` };
    }
    const factored = `${neg ? '-' : ''}(${T(lin(r1))})(${T(lin(r2))})`;
    return domainExercise(base, f, target, [
      strict ? 'La raíz está en el denominador: el radicando debe ser **estrictamente** positivo.' : 'El radicando debe ser mayor o igual que cero y el denominador distinto de cero.',
      `Factoriza el radicando: sus raíces son los números donde puede cambiar de signo.`,
      'Haz una tabla de signos con un número de prueba en cada intervalo.',
    ], [
      { text: `Condición del radicando${strict ? ' (estricta, porque la raíz está en el denominador)' : ''}. Factorizamos:`, math: `${T(quadP)} = ${factored} ${ge(strict)} 0` },
      { text: `Tabla de signos (las raíces $${r1.tex()}$ y $${r2.tex()}$ dividen la recta en tres intervalos):`, math: table },
      { text: `El radicando es ${strict ? 'positivo' : 'positivo o cero'} en:`, math: D(set) },
      last,
    ]);
  }
  // √(ax + b) / ((x − r1)(x − r2)): ceros del denominador que estén en la región del radicando.
  const p = P(r.int(-8, 8), r.pick([1, 1, -1]));
  const sol = linearIneq(p, false);
  const den = expand(facs([r1, r2]));
  const target = intersection(sol.set, NOT([r1, r2]));
  const removed = [r1, r2].filter(x => contains(sol.set, x));
  return domainExercise(base, `\\dfrac{\\sqrt{${T(p)}}}{${T(den)}}`, target, [
    'Radicando $\\ge 0$ y denominador $\\ne 0$.',
    'Factoriza el denominador para encontrar dónde se anula.',
    'Quita del intervalo del radicando solo los ceros del denominador que estén dentro de él.',
  ], [
    { text: 'Restricciones: radicando no negativo y denominador distinto de cero.', math: `${T(p)} \\ge 0 \\quad\\text{y}\\quad ${T(den)} \\ne 0` },
    sol.step,
    { text: 'Factorizamos el denominador:', math: `${T(den)} = (${T(lin(r1))})(${T(lin(r2))}) = 0 \\;\\Longrightarrow\\; x = ${r1.tex()} \\ \\text{o}\\ x = ${r2.tex()}` },
    {
      text: removed.length === 2 ? 'Los dos ceros del denominador están en el intervalo: se quitan ambos.' : removed.length === 1 ? `Solo $x = ${removed[0].tex()}$ está en el intervalo; el otro ya estaba excluido.` : 'Ninguno de los dos está en el intervalo del radicando: no hay que quitar nada.',
      math: `\\operatorname{Dom} f = ${D(target)}`,
    },
  ]);
}

/** Nivel difícil: logaritmos y raíces de cocientes. */
function logs(r: Rng, base: Base): Exercise {
  const kind = r.pick(['lnSqrtSq', 'lnSqrtShift', 'lnRatio', 'sqrtRatio'] as const);
  if (kind === 'lnSqrtSq' || kind === 'lnSqrtShift') {
    // ln( √(x² + k) / (x − c)² )  o  ln( √(x − a) / (x − c)² )
    const c = q(r.nz(-5, 5));
    if (kind === 'lnSqrtSq') {
      const k = r.int(1, 9);
      const target = NOT([c]);
      return domainExercise(base, `\\ln\\left(\\dfrac{\\sqrt{x^{2} + ${k}}}{(${T(lin(c))})^{2}}\\right)`, target, [
        'El logaritmo solo está definido para argumentos **positivos**.',
        `¿Puede ser negativo $x^{2} + ${k}$? ¿Y $(${T(lin(c))})^{2}$?`,
        'Un cociente de dos cantidades positivas es positivo.',
      ], [
        { text: 'Condición del logaritmo: su argumento debe ser positivo.', math: `\\dfrac{\\sqrt{x^{2} + ${k}}}{(${T(lin(c))})^{2}} > 0` },
        { text: `El radicando $x^{2} + ${k} \\ge ${k} > 0$ para todo $x$, así que la raíz existe y es positiva siempre.` },
        { text: `El denominador es un cuadrado: $(${T(lin(c))})^{2} \\ge 0$, y vale $0$ solo en $x = ${c.tex()}$. Fuera de ese punto es positivo.` },
        { text: 'Entonces el cociente es positivo para todo $x \\ne ' + c.tex() + '$:', math: `\\operatorname{Dom} f = ${D(target)}` },
      ]);
    }
    const a = q(r.int(-6, 6));
    let cc = c;
    if (cc.cmp(a) <= 0 && r.bool(0.8)) cc = a.add(q(r.int(1, 5)));
    if (cc.eq(a)) cc = a.add(Q.ONE);
    const target = intersection([iv(a, false, null, false)], NOT([cc]));
    return domainExercise(base, `\\ln\\left(\\dfrac{\\sqrt{${T(lin(a))}}}{(${T(lin(cc))})^{2}}\\right)`, target, [
      'El argumento del logaritmo debe ser positivo; la raíz exige radicando $\\ge 0$.',
      'Si la raíz vale $0$, el argumento vale $0$ y el logaritmo no está definido.',
      'El cuadrado del denominador es positivo salvo donde se anula.',
    ], [
      { text: 'Condiciones: el radicando no negativo, el denominador distinto de cero y el argumento del logaritmo positivo.', math: `${T(lin(a))} \\ge 0, \\qquad (${T(lin(cc))})^{2} \\ne 0, \\qquad \\dfrac{\\sqrt{${T(lin(a))}}}{(${T(lin(cc))})^{2}} > 0` },
      { text: `El denominador es positivo para $x \\ne ${cc.tex()}$. Entonces el cociente es positivo exactamente cuando la raíz es positiva, es decir, cuando el radicando es **estrictamente** positivo:`, math: `${T(lin(a))} > 0 \\;\\Longrightarrow\\; x > ${a.tex()}` },
      { text: `Quitamos $x = ${cc.tex()}$${cc.cmp(a) > 0 ? '' : ' (ya estaba fuera)'}:`, math: `\\operatorname{Dom} f = (${a.tex()},\\ \\infty) \\setminus \\{${cc.tex()}\\} = ${D(target)}` },
    ]);
  }
  // Cociente de factores lineales: ln(N/D) (estricto) o √(N/D) (≥ 0, sin ceros del denominador).
  const strict = kind === 'lnRatio';
  const pts = r.sample([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 3).map(n => q(n));
  const nNum = r.bool() ? 1 : 2;
  const num = facs(pts.slice(0, nNum)), den = facs(pts.slice(nNum));
  // Un factor con coeficiente negativo (3 − x) invierte la tabla: error habitual.
  if (r.bool(0.4)) num[0] = { p: num[0].p.neg(), e: 1 };
  const { set, table } = signSet(num, den, strict);
  const N = expand(num), Dn = expand(den);
  const inner = `\\dfrac{${T(N)}}{${T(Dn)}}`;
  const f = strict ? `\\ln\\left(${inner}\\right)` : `\\sqrt{${inner}}`;
  const target = set;
  return domainExercise(base, f, target, [
    strict ? 'El argumento del logaritmo debe ser **estrictamente** positivo.' : 'El radicando debe ser $\\ge 0$, pero el denominador no puede anularse.',
    'Factoriza numerador y denominador y marca en la recta todos sus ceros.',
    'Tabla de signos: un número de prueba en cada intervalo. Cuidado con los factores de la forma $a - x$.',
  ], [
    { text: strict ? 'Condición del logaritmo:' : 'Condición de la raíz (el denominador además debe ser distinto de cero):', math: `${inner} = \\dfrac{${prodTex(num)}}{${prodTex(den)}} ${ge(strict)} 0` },
    { text: 'Tabla de signos con los ceros del numerador y del denominador:', math: table },
    {
      text: strict ? 'Nos quedamos con los intervalos donde el cociente es positivo; los ceros no sirven, porque $\\ln 0$ no existe.'
        : 'Nos quedamos con los intervalos positivos y los ceros del **numerador**; los del denominador se excluyen siempre.',
      math: `\\operatorname{Dom} f = ${D(target)}`,
    },
  ]);
}

export const limDomain: Generator = {
  id: 'lim-dom', topic: 'limits', title: 'Dominio de funciones',
  description: 'Raíces cuadradas, denominadores y logaritmos: desigualdades lineales, tablas de signos y uniones de intervalos.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return sqrtLinear(r, base);
    if (d === 2) return sqrtQuadratic(r, base);
    return logs(r, base);
  },
};
