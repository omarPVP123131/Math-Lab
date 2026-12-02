// División de polinomios: Ruffini, división larga entre cuadráticos, divisores no mónicos y
// coeficientes desconocidos para que la división sea exacta.
import type { Exercise, Generator } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Poly } from '../../../core/numbers/poly';
import { type Base, P, T, arg, q, ri, divTex, lin, longDivision, multiExercise, numPart, plus, polyPart, randPoly, ruffini, substTex, termsTex } from './shared';

const divDisplay = (p: Poly, d: Poly) => `\\left(${T(p)}\\right) \\div \\left(${T(d)}\\right)`;
/** «P(x) = (D)(Q) + R» para comprobar. */
const identity = (d: Poly, qt: Poly, r: Poly) => `\\left(${T(d)}\\right)\\left(${T(qt)}\\right)${r.degree < 0 ? '' : plus(T(r))}`;

/** Ruffini con un término que puede faltar. */
function ruffiniEx(r: Rng, base: Base): Exercise {
  const n = r.int(3, 4);
  const c = Array.from({ length: n + 1 }, (_, i) => (i === n ? r.nz(-3, 3) : r.int(-6, 6)));
  if (r.bool(0.65)) c[r.int(1, n - 1)] = 0;
  if (c[0] === 0 && r.bool()) c[0] = r.nz(-9, 9);
  const p = P(...c), gap = c.slice(0, n).some(x => x === 0);
  const a = ri(r, n === 4 ? -3 : -4, n === 4 ? 3 : 4, true);
  const { q: qt, r: rem, math } = ruffini(p, a);
  const flip = ruffini(p, a.neg());
  // Error típico: no escribir el 0 de las potencias que faltan (se divide otro polinomio).
  const packed = new Poly(p.c.filter(x => !x.isZero()));
  const skip = gap ? ruffini(packed, a) : null;
  const skipMsg = 'Falta un $0$ en la tabla por cada potencia de $x$ que no aparece en el dividendo.';
  return multiExercise(base, {
    prompt: 'Divide con la regla de Ruffini (división sintética) y escribe el cociente y el residuo:',
    display: divDisplay(p, lin(a)),
    parts: [
      polyPart('q', 'Cociente', 'El cociente $Q(x)$, desarrollado.', qt, [
        { value: flip.q, message: `Usaste $${a.neg().tex()}$ en la tabla: para dividir entre $${divTex(a)}$ se escribe $${a.tex()}$, el valor que anula el divisor.` },
        ...(skip ? [{ value: skip.q, message: skipMsg }] : []),
      ], 'Cociente $Q(x)$'),
      numPart('r', 'Residuo', 'El residuo $R$.', rem, [
        { value: flip.r, message: `Ese es $P(${a.neg().tex()})$; el divisor $${divTex(a)}$ se anula en $x = ${a.tex()}$.` },
        ...(skip ? [{ value: skip.r, message: skipMsg }] : []),
      ], 'Residuo $R$', `Compruébalo con el teorema del residuo: $R = P${arg(a)}$.`),
    ],
    hints: [
      'Ordena los coeficientes de mayor a menor grado y escribe un $0$ por cada potencia de $x$ que falte.',
      `Para dividir entre $x - a$ se pone $a$ a la izquierda de la tabla; aquí, $${a.tex()}$.`,
      'Baja el primer coeficiente, multiplícalo por ese número, súmalo al siguiente y repite. El último número es el residuo.',
    ],
    steps: [
      { text: `Escribimos los coeficientes del dividendo de mayor a menor grado${gap ? ', con un $0$ en lugar de cada potencia que falta' : ''}, y a la izquierda el valor que anula el divisor, $x = ${a.tex()}$. Bajamos el primer coeficiente; cada número de la última fila se multiplica por $${a.tex()}$, se escribe bajo el coeficiente siguiente y se suma:`, math },
      { text: `La última fila da los coeficientes del cociente, que tiene un grado menos (${n - 1}), y el último número es el residuo:`, math: `Q(x) = ${T(qt)}, \\qquad R = ${rem.tex()}` },
      { text: `Comprobación con el teorema del residuo, $R = P(${a.tex()})$:`, math: `P(${a.tex()}) = ${substTex(p, a)} = ${rem.tex()}` },
      { text: 'Por tanto:', math: `${T(p)} = ${identity(lin(a), qt, Poly.const(rem))}` },
    ],
  });
}

/** División larga entre un cuadrático mónico. */
function longEx(r: Rng, base: Base): Exercise {
  const d = P(r.nz(-5, 5), r.int(-4, 4), 1);
  const qt = randPoly(r, r.int(2, 3), 5, 3);
  const rem = P(r.int(-9, 9), r.nz(-6, 6));
  const p = qt.mul(d).add(rem);
  const div = longDivision(p, d);
  return multiExercise(base, {
    prompt: 'Efectúa la división y escribe el cociente y el residuo:',
    display: divDisplay(p, d),
    parts: [
      polyPart('q', 'Cociente', 'El cociente $Q(x)$, desarrollado.', qt, [], 'Cociente $Q(x)$'),
      polyPart('r', 'Residuo', 'El residuo $R(x)$, de grado menor que el divisor.', rem, [
        { value: rem.neg(), message: 'Es el residuo con el signo cambiado: en cada paso se **resta** el producto del término del cociente por el divisor.' },
      ], 'Residuo $R(x)$'),
    ],
    hints: [
      'Divide el término de mayor grado del dividendo entre el del divisor: ese es el primer término del cociente.',
      'Multiplica ese término por todo el divisor y réstalo; repite con lo que queda.',
      'Te detienes cuando lo que queda tiene grado menor que el divisor (aquí, grado 1 o menos): eso es el residuo.',
    ],
    steps: [
      ...div.steps,
      { text: `Lo que queda tiene grado ${Math.max(div.r.degree, 0)}, menor que el del divisor (2): la división termina.`, math: `Q(x) = ${T(qt)}, \\qquad R(x) = ${T(rem)}` },
      { text: 'Comprobación: dividendo = divisor · cociente + residuo.', math: `${identity(d, qt, rem)} = ${T(p)}` },
    ],
  });
}

/** Divisor ax + b: Ruffini con x = −b/a y después se divide el cociente entre a. */
function nonMonicLin(r: Rng, base: Base): Exercise {
  const a = r.int(2, 3);
  let b = r.nz(-5, 5);
  while (b % a === 0) b = r.nz(-5, 5);
  const d = P(b, a), x0 = q(-b, a);
  const qt = randPoly(r, r.int(2, 3), 5, 3), rem = ri(r, -8, 8);
  const p = qt.mul(d).add(Poly.const(rem));
  const { q: big, math } = ruffini(p, x0);
  return multiExercise(base, {
    prompt: 'Divide y escribe el cociente y el residuo (el divisor no es mónico):',
    display: divDisplay(p, d),
    parts: [
      polyPart('q', 'Cociente', 'El cociente $Q(x)$, desarrollado.', qt, [
        { value: big, message: `Ese es el cociente de dividir entre $${divTex(x0)}$. Como $${T(d)} = ${a}\\left(${divTex(x0)}\\right)$, hay que dividir sus coeficientes entre $${a}$.` },
      ], 'Cociente $Q(x)$'),
      numPart('r', 'Residuo', 'El residuo $R$.', rem, [
        { value: rem.div(q(a)), message: `El residuo no se divide entre $${a}$: es el mismo para $${T(d)}$ y para $${divTex(x0)}$.` },
      ], 'Residuo $R$', `Compruébalo con el teorema del residuo: $R = P${arg(x0)}$, porque $${T(d)}$ se anula en $x = ${x0.tex()}$.`),
    ],
    hints: [
      `Saca factor común: $${T(d)} = ${a}\\left(${divTex(x0)}\\right)$.`,
      `Divide entre $${divTex(x0)}$ con Ruffini usando $x = ${x0.tex()}$.`,
      `El cociente que obtienes es ${a} veces el buscado; el residuo no cambia.`,
    ],
    steps: [
      { text: `El divisor se anula en $x = ${x0.tex()}$ y $${T(d)} = ${a}\\left(${divTex(x0)}\\right)$. Dividimos primero entre $${divTex(x0)}$ con Ruffini:`, math },
      { text: `Así $P(x) = \\left(${divTex(x0)}\\right)\\left(${T(big)}\\right) ${plus(rem.tex())}$. Pasamos el factor $${a}$ del cociente al divisor:`, math: `P(x) = ${a}\\left(${divTex(x0)}\\right)\\cdot\\frac{${T(big)}}{${a}} ${plus(rem.tex())} = \\left(${T(d)}\\right)\\left(${T(qt)}\\right) ${plus(rem.tex())}` },
      { text: 'El cociente se divide entre el coeficiente principal del divisor; el residuo no cambia:', math: `Q(x) = ${T(qt)}, \\qquad R = ${rem.tex()}` },
      { text: `Comprobación con el teorema del residuo, $R = P\\left(${x0.tex()}\\right)$:`, math: `P\\left(${x0.tex()}\\right) = ${substTex(p, x0)} = ${rem.tex()}` },
    ],
  });
}

/** División larga entre un cuadrático no mónico: cociente y residuo con fracciones. */
function nonMonicQuad(r: Rng, base: Base): Exercise {
  const d = P(r.nz(-4, 4), r.int(-3, 3), r.int(2, 3));
  let p = randPoly(r, 4, 6, 4);
  while (p.divmod(d).r.degree < 1) p = randPoly(r, 4, 6, 4);
  const div = longDivision(p, d);
  return multiExercise(base, {
    prompt: 'Efectúa la división (los coeficientes del cociente pueden ser fracciones):',
    display: divDisplay(p, d),
    parts: [
      polyPart('q', 'Cociente', 'El cociente $Q(x)$, desarrollado.', div.q, [], 'Cociente $Q(x)$'),
      polyPart('r', 'Residuo', 'El residuo $R(x)$, de grado menor que 2.', div.r, [
        { value: div.r.neg(), message: 'Es el residuo con el signo cambiado: en cada paso se **resta** el producto por el divisor.' },
      ], 'Residuo $R(x)$'),
    ],
    hints: [
      `Cada término del cociente es el término principal de lo que queda dividido entre $${T(Poly.X.pow(2).scale(d.lead))}$.`,
      'Trabaja con fracciones exactas; no redondees.',
      'Comprueba al final que dividendo = divisor · cociente + residuo.',
    ],
    steps: [
      ...div.steps,
      { text: 'Lo que queda tiene grado menor que 2: la división termina.', math: `Q(x) = ${T(div.q)}, \\qquad R(x) = ${T(div.r)}` },
      { text: 'Comprobación:', math: `${identity(d, div.q, div.r)} = ${T(p)}` },
    ],
  });
}

/** m y n para que la división entre un cuadrático sea exacta. */
function exactParams(r: Rng, base: Base): Exercise {
  const d = P(r.nz(-4, 4), r.nz(-3, 3), 1);
  const c3 = r.int(-4, 4), c2 = r.int(-5, 5);
  const p0 = P(0, 0, c2, c3, 1);
  const div = longDivision(p0, d);
  const u = div.r.coef(1), v = div.r.coef(0);
  const m = u.neg(), n = v.neg();
  const sgn = 'Ese es el coeficiente del residuo sin el parámetro; para anularlo, el parámetro debe ser su opuesto (la suma tiene que dar $0$).';
  return multiExercise(base, {
    prompt: 'Halla $m$ y $n$ para que la división de $P(x)$ entre $D(x)$ sea exacta (residuo cero):',
    given: [`$P(x) = ${termsTex([[1, 4], [c3, 3], [c2, 2], ['m', 1], ['n', 0]])}$`, `$D(x) = ${T(d)}$`],
    parts: [
      numPart('m', 'Valor de m', 'El valor de $m$.', m, [{ value: u, message: sgn }], '$m$'),
      numPart('n', 'Valor de n', 'El valor de $n$.', n, [{ value: v, message: sgn }], '$n$'),
    ],
    hints: [
      'Divide $P(x)$ entre $D(x)$ dejando $m$ y $n$ como letras.',
      'Los términos $mx + n$ tienen grado menor que el divisor: solo se suman al residuo.',
      'La división es exacta si el residuo es el polinomio $0$: iguala a $0$ cada coeficiente.',
    ],
    steps: [
      { text: `Dividimos $${T(p0)}$ entre $${T(d)}$ (los términos $mx + n$ los añadimos al final):` },
      ...div.steps,
      { text: 'Como $mx + n$ tiene grado menor que el divisor, solo se suma al residuo:', math: `R(x) = \\left(${u.tex()} + m\\right)x + \\left(${v.tex()} + n\\right)` },
      { text: 'La división es exacta si $R(x) = 0$, es decir, si ambos coeficientes son cero:', math: `m = ${m.tex()}, \\qquad n = ${n.tex()}` },
      { text: 'Comprobación:', math: `${termsTex([[1, 4], [c3, 3], [c2, 2], [m, 1], [n, 0]])} = \\left(${T(d)}\\right)\\left(${T(div.q)}\\right)` },
    ],
  });
}

export const polyDivision: Generator = {
  id: 'po-div', topic: 'polynomials', title: 'División de polinomios',
  description: 'Regla de Ruffini, división larga entre cuadráticos, divisores no mónicos y coeficientes para que la división sea exacta.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    if (d === 1) return ruffiniEx(r, base);
    if (d === 2) return longEx(r, base);
    return r.pick([nonMonicLin, nonMonicQuad, exactParams])(r, base);
  },
};
