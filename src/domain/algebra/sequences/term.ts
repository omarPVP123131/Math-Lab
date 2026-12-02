// Término general de una progresión aritmética: un término concreto, la posición de un valor,
// la fórmula de a_n y el primer término que supera una cota.
import { Poly } from '../../../core/numbers/poly';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { diff, diffMath, generalTerm, generalTermMath, listTex, nth, nthMath, par, q, terms, minus, distinctTraps } from './shared';
import type { Q } from '../../../core/numbers/rational';

const SKIPS = 'entre $a_1$ y $a_n$ hay $n - 1$ saltos de $d$, no $n$';

export const arithTerm: Generator = {
  id: 'pa-term', topic: 'sequences', title: 'Término general',
  description: 'Términos, posiciones y la fórmula a_n = a_1 + (n − 1)d de una progresión aritmética.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.6) ? nthTerm(r, base) : position(r, base);
    if (d === 2) return r.bool(0.5) ? formula(r, base, false) : fromTwo(r, base);
    return r.bool(0.5) ? formula(r, base, true) : firstAbove(r, base);
  },
};

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

/** Básico: a_n a partir de los primeros términos. */
function nthTerm(r: Rng, base: Base): Exercise {
  const a1 = q(r.int(-15, 30)), dd = diff(r, 9), n = r.int(12, 60);
  const xs = terms(a1, dd, 4), an = nth(a1, dd, n);
  const traps: Trap<Q>[] = [
    { value: a1.add(dd.mul(q(n))), message: `Parece que usaste $a_1 + n\\,d$: ${SKIPS}.` },
    { value: a1.sub(dd.mul(q(n - 1))), message: 'Revisa el signo de la diferencia: $d = a_2 - a_1$.' },
  ].filter(t => !t.value.eq(an));
  const steps: Step[] = [
    { text: 'La diferencia es lo que se suma para pasar de un término al siguiente:', math: diffMath(xs[0], xs[1], dd) },
    { text: `Para llegar de $a_1$ a $a_{${n}}$ hay que sumar $d$ exactamente $${n} - 1 = ${n - 1}$ veces:`, math: nthMath(a1, dd, n) },
  ];
  return {
    ...base,
    prompt: `Halla el término $a_{${n}}$ de la progresión aritmética $${listTex(xs)}$`,
    answer: { kind: 'number', value: an, label: `$a_{${n}}$`, traps: distinctTraps(an, traps) },
    answerTex: an.tex(),
    hints: ['Calcula primero la diferencia $d = a_2 - a_1$.', `Usa $a_n = a_1 + (n - 1)\\,d$ con $n = ${n}$.`],
    steps,
  };
}

/** Básico: qué lugar ocupa un valor. */
function position(r: Rng, base: Base): Exercise {
  const a1 = q(r.int(-20, 25)), dd = diff(r, 8), n = r.int(15, 80);
  const xs = terms(a1, dd, 4), x = nth(a1, dd, n);
  const traps: Trap<Q>[] = [{ value: q(n - 1), message: 'Casi: $\\dfrac{a_n - a_1}{d}$ cuenta los saltos; la posición es uno más.' }];
  const steps: Step[] = [
    { text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) },
    { text: `Buscamos $n$ tal que $a_n = ${x.tex()}$:`, math: `${a1.tex()} + (n - 1)\\cdot ${par(dd)} = ${x.tex()}` },
    { text: 'Despejamos $n - 1$ y después $n$:', math: `n - 1 = \\frac{${x.tex()} ${minus(a1)}}{${dd.tex()}} = ${n - 1} \\;\\Rightarrow\\; n = ${n}` },
    { text: `Por tanto, $${x.tex()}$ es el término $a_{${n}}$: ocupa el lugar ${n}.` },
  ];
  return {
    ...base,
    prompt: `En la progresión aritmética $${listTex(xs)}$, ¿qué lugar ocupa el término $${x.tex()}$?`,
    answer: { kind: 'number', value: q(n), label: 'Lugar $n$', traps: distinctTraps(q(n), traps) },
    answerTex: `n = ${n}`,
    hints: ['Plantea $a_1 + (n - 1)\\,d = ' + x.tex() + '$.', 'Despeja $n - 1$ dividiendo entre $d$ y suma 1.'],
    steps,
  };
}

/** Intermedio y avanzado: fórmula del término general (con fracciones en el avanzado). */
function formula(r: Rng, base: Base, hard: boolean): Exercise {
  let a1: Q, dd: Q, given: string, steps: Step[];
  let checks: number[] = [1, 2];
  if (!hard) {
    a1 = q(r.int(-12, 20)); dd = diff(r, 9);
    const xs = terms(a1, dd, 4);
    given = `Halla el término general $a_n$ de la progresión aritmética $${listTex(xs)}$`;
    steps = [{ text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) }];
  } else {
    // Dos términos no consecutivos con diferencia fraccionaria.
    const den = r.pick([2, 3, 4]);
    let num = 0; while (num === 0 || num % den === 0) num = r.int(-9, 9);
    dd = q(num, den);
    const p = r.int(1, 4), k = p + den * r.int(1, 2);
    const ap0 = r.int(-10, 15);
    a1 = q(ap0).sub(dd.mul(q(p - 1)));
    const ap = nth(a1, dd, p), ak = nth(a1, dd, k);
    given = `En una progresión aritmética, $a_{${p}} = ${ap.tex()}$ y $a_{${k}} = ${ak.tex()}$. Halla su término general $a_n$.`;
    checks = [p, k];
    steps = [
      { text: `De $a_{${p}}$ a $a_{${k}}$ hay $${k} - ${p} = ${k - p}$ saltos de $d$:`, math: `d = \\frac{a_{${k}} - a_{${p}}}{${k - p}} = \\frac{${ak.tex()} ${minus(ap)}}{${k - p}} = ${dd.tex()}` },
    ];
    if (p > 1) steps.push({ text: `Retrocedemos ${p - 1 === 1 ? 'un salto' : `${p - 1} saltos`} desde $a_{${p}}$ para obtener $a_1$:`, math: `a_1 = a_{${p}} - ${p - 1 === 1 ? '' : `${p - 1}\\,`}d = ${ap.tex()} - ${p - 1 === 1 ? par(dd) : `${p - 1}\\cdot ${par(dd)}`} = ${a1.tex()}` });
  }
  const target = generalTerm(a1, dd);
  steps.push({ text: 'Sustituimos en $a_n = a_1 + (n - 1)\\,d$ y simplificamos:', math: generalTermMath(a1, dd) });
  steps.push({
    text: `Comprobación: con $n = ${checks[0]}$ y $n = ${checks[1]}$ se recuperan ${hard ? 'los datos' : 'los dos primeros términos'}.`,
    math: checks.map(c => `a_{${c}} = ${target.eval(q(c)).tex()}`).join(',\\quad '),
  });
  const traps: Trap<Poly>[] = [
    { value: new Poly([a1, dd]), message: `Parece que usaste $a_1 + n\\,d$: ${SKIPS}.` },
    { value: new Poly([dd, a1]), message: 'Intercambiaste los papeles de $a_1$ y $d$: el coeficiente de $n$ es la diferencia.' },
  ].filter(t => !t.value.equals(target));
  return {
    ...base,
    prompt: given,
    answer: { kind: 'poly', variable: 'n', target, label: '$a_n$', seq: 'a', traps: distinctTraps(target, traps) },
    answerTex: `a_n = ${target.tex()}`,
    hints: hard
      ? ['Entre dos términos $a_p$ y $a_k$ hay $k - p$ saltos de $d$.', 'Con $d$, retrocede hasta $a_1$ y usa $a_n = a_1 + (n - 1)\\,d$.']
      : ['Calcula la diferencia $d = a_2 - a_1$.', 'Sustituye en $a_n = a_1 + (n - 1)\\,d$ y simplifica.'],
    steps,
  };
}

/** Intermedio: un término a partir de otros dos. */
function fromTwo(r: Rng, base: Base): Exercise {
  const dd = diff(r, 7), p = r.int(2, 8), k = p + r.int(3, 9), n = k + r.int(5, 25);
  const a1 = q(r.int(-15, 20));
  const ap = nth(a1, dd, p), ak = nth(a1, dd, k), an = nth(a1, dd, n);
  const traps: Trap<Q>[] = [
    { value: ak.add(dd.mul(q(n - k + 1))), message: `De $a_{${k}}$ a $a_{${n}}$ hay $${n} - ${k}$ saltos de $d$, no uno más.` },
  ].filter(t => !t.value.eq(an));
  const steps: Step[] = [
    { text: `De $a_{${p}}$ a $a_{${k}}$ hay $${k - p}$ saltos de $d$:`, math: `d = \\frac{${ak.tex()} ${minus(ap)}}{${k} - ${p}} = \\frac{${ak.sub(ap).tex()}}{${k - p}} = ${dd.tex()}` },
    { text: `Avanzamos desde $a_{${k}}$ los $${n} - ${k} = ${n - k}$ saltos que faltan (no hace falta calcular $a_1$):`, math: `a_{${n}} = a_{${k}} + ${n - k}\\,d = ${ak.tex()} + ${n - k}\\cdot ${par(dd)} = ${an.tex()}` },
  ];
  return {
    ...base,
    prompt: `En una progresión aritmética, $a_{${p}} = ${ap.tex()}$ y $a_{${k}} = ${ak.tex()}$. Halla $a_{${n}}$.`,
    answer: { kind: 'number', value: an, label: `$a_{${n}}$`, traps: distinctTraps(an, traps) },
    answerTex: an.tex(),
    hints: [`Entre $a_{${p}}$ y $a_{${k}}$ hay $${k - p}$ saltos de $d$.`, `Con $d$, avanza desde $a_{${k}}$ hasta $a_{${n}}$.`],
    steps,
  };
}

/** Avanzado: lugar del primer término que supera (o queda por debajo de) una cota. */
function firstAbove(r: Rng, base: Base): Exercise {
  const up = r.bool();
  const a1 = q(up ? r.int(-20, 15) : r.int(150, 400));
  // |d| > 1: entre dos términos consecutivos siempre hay algún entero que no es término.
  let dd = q(0);
  while (dd.abs().cmp(q(1)) <= 0) dd = q(r.int(2, 9) * (up ? 1 : -1), r.pick([1, 1, 2, 3]));
  const xs = terms(a1, dd, 4);
  // Se elige la posición y después una cota entera estrictamente entre a_{n-1} y a_n
  // (no coincide con ningún término, así que la desigualdad estricta no deja dudas).
  let bound = 0, n = 0;
  for (let tries = 0; ; tries++) {
    if (tries > 200) throw new Error('firstAbove: sin cota');
    n = r.int(15, 120);
    const lo = nth(a1, dd, n - 1), hi = nth(a1, dd, n);
    const [a, b] = up ? [lo, hi] : [hi, lo];
    const first = a.floor() + 1n, last = b.isInt() ? b.n - 1n : b.floor();
    if (first > last) continue;
    bound = Number(first + BigInt(r.int(0, Number(last - first))));
    break;
  }
  const rel = up ? '>' : '<', word = up ? 'mayor' : 'menor';
  const t = q(bound).sub(a1).div(dd);
  const steps: Step[] = [
    { text: 'Diferencia:', math: diffMath(xs[0], xs[1], dd) },
    { text: `Buscamos el menor $n$ con $a_n ${rel} ${bound}$:`, math: `${a1.tex()} + (n - 1)\\cdot ${par(dd)} ${rel} ${bound}` },
    { text: up ? 'Despejamos (al dividir entre $d > 0$ la desigualdad se conserva):' : 'Despejamos (al dividir entre $d < 0$ la desigualdad cambia de sentido):', math: `n - 1 > \\frac{${bound} ${minus(a1)}}{${dd.tex()}} = ${t.tex()}${t.isInt() ? '' : ` \\approx ${t.toNumber().toFixed(2)}`}` },
    { text: `El menor entero $n - 1$ mayor que $${t.tex()}$ es $${n - 1}$, así que $n = ${n}$.`, math: `a_{${n - 1}} = ${nth(a1, dd, n - 1).tex()},\\quad a_{${n}} = ${nth(a1, dd, n).tex()}` },
  ];
  const traps: Trap<Q>[] = [
    { value: q(n - 1), message: `Ese término todavía no es ${word} que $${bound}$: comprueba $a_{${n - 1}}$.` },
    { value: q(n + 1), message: `Te pasaste: el término anterior ya es ${word} que $${bound}$.` },
  ];
  return {
    ...base,
    prompt: `En la progresión aritmética $${listTex(xs)}$, ¿qué lugar ocupa el primer término ${word} que $${bound}$?`,
    answer: { kind: 'number', value: q(n), label: 'Lugar $n$', traps: distinctTraps(q(n), traps) },
    answerTex: `n = ${n}`,
    hints: [`Plantea la desigualdad $a_1 + (n - 1)\\,d ${rel} ${bound}$.`, up ? 'Despeja $n$ y toma el menor entero que la cumpla.' : 'Al dividir entre un número negativo, la desigualdad cambia de sentido.'],
    steps,
  };
}
