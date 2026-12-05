// Medios geométricos y problemas: interpolar medios (con salto par, el signo de la razón lo fija el
// enunciado), interés compuesto y depreciación, tres números en progresión con producto y suma
// dados, y problemas mixtos de progresión aritmética y geométrica.
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, q } from './shared';
import { gterms, powTex, R, rootMath, signWord, sqrtQ } from './geo';

/** Término con signo: «+ 3\\, r», «- r», «- 4» (sin coeficiente 1 delante de una variable); el primero, sin «+». */
function sterm(c: Q, body: string, first = false): string {
  if (c.isZero()) return '';
  const one = c.abs().cmp(Q.ONE) === 0 && body !== '';
  const mag = one ? body : body ? `${c.abs().tex()}\\, ${body}` : c.abs().tex();
  return c.sign() < 0 ? (first ? `-${mag}` : `- ${mag}`) : first ? mag : `+ ${mag}`;
}

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const geoMeans: Generator = {
  id: 'pg-means', topic: 'sequences', title: 'Medios y problemas (geométrica)',
  description: 'Interpolar medios geométricos, interés compuesto y depreciación, tres números con producto y suma dados y problemas mixtos con progresiones aritméticas.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.6) ? interpolate(r, base, false) : compound(r, base);
    if (d === 2) return r.bool(0.5) ? interpolate(r, base, true) : annuity(r, base);
    return r.bool(0.5) ? productSum(r, base) : mixed(r, base);
  },
};

const MEANS_WORD = (k: number) => (k === 1 ? 'un medio geométrico' : `${k} medios geométricos`);

/**
 * Interpolar k medios entre a y b. Básico: k + 1 impar (razón real única, entera).
 * Intermedio: k + 1 par, razón fraccionaria; hay dos progresiones reales y el enunciado fija el signo.
 */
function interpolate(r: Rng, base: Base, hard: boolean): Exercise {
  const k = hard ? r.pick([1, 3, 3, 5]) : r.pick([2, 2, 4]);
  const g = k + 1;
  const ratio = hard
    ? R(r.pick(g === 2 ? ['3/2', '-3/2', '2/3', '-2/3', '5/2', '-4/3', '3', '-3'] : ['3/2', '-3/2', '2/3', '-2/3', '1/2', '-1/2', '2', '-2']))
    : q(r.pick(g === 3 ? [2, 3, -2, -3, 4, -4, 5, -5] : [2, -2, 3, -3]));
  const m = r.int(1, hard ? 6 : 12) * (r.bool(0.8) ? 1 : -1);
  const a = q(m).mul(q(ratio.d).pow(g));
  const xs = gterms(a, ratio, g + 1), b = xs[g], means = xs.slice(1, -1);
  const v = b.div(a), even = g % 2 === 0;
  const steps: Step[] = [
    { text: `Con los ${k} medios, la progresión tiene $${k} + 2 = ${g + 1}$ términos: $a_1 = ${a.tex()}$ y $a_{${g + 1}} = ${b.tex()}$.` },
    { text: `De $a_1$ a $a_{${g + 1}}$ se multiplica por $r$ un total de $${g}$ veces:`, math: `r^{${g}} = \\frac{${b.tex()}}{${a.tex()}} = ${v.tex()}` },
    { text: even ? `Exponente par: hay dos razones reales y el enunciado pide la ${signWord(ratio)}.` : 'Exponente impar: la razón real es única.', math: `${rootMath(g, v, ratio)}${even ? ` \\;\\Rightarrow\\; r = ${ratio.tex()}` : ''}` },
    { text: 'Multiplicamos sucesivamente por $r$:', math: listTex(xs, false) },
  ];
  const sign = even ? `, con razón ${signWord(ratio)}` : '';
  return {
    ...base,
    prompt: `Interpola ${MEANS_WORD(k)} entre $${a.tex()}$ y $${b.tex()}$${sign}, es decir, ${k === 1 ? 'un número que, colocado' : `${k} números que, colocados`} entre ambos, ${k === 1 ? 'forme' : 'formen'} con ellos una progresión geométrica. ${k === 1 ? 'Escríbelo.' : 'Escríbelos en orden.'}`,
    answer: { kind: 'sequence', values: means, label: k === 1 ? 'Medio geométrico' : 'Medios geométricos' },
    answerTex: listTex(means, false),
    hints: [`Contando los extremos hay $${g + 1}$ términos: entre $${a.tex()}$ y $${b.tex()}$ hay $${g}$ multiplicaciones por $r$.`, `$r^{${g}} = \\dfrac{${b.tex()}}{${a.tex()}}$${even ? '; elige la raíz con el signo que pide el enunciado' : ''}.`],
    steps,
  };
}

/** Básico: interés compuesto o depreciación (términos de una progresión geométrica); resultado exacto. */
function compound(r: Rng, base: Base): Exercise {
  const grow = r.bool(0.6);
  const [pct, years] = grow ? r.pick([[5, 3], [10, 3], [10, 4], [20, 3], [20, 4], [25, 3], [4, 2], [8, 2]] as const) : r.pick([[10, 3], [20, 3], [20, 4], [25, 3], [15, 2], [30, 2]] as const);
  const ratio = grow ? Q.ONE.add(q(pct, 100)) : Q.ONE.sub(q(pct, 100));
  const C = q(r.int(1, 9)).mul(q(ratio.d).pow(years)).mul(q(r.pick([1, 2, 5, 10])));
  const F = C.mul(ratio.pow(years));
  const unit = grow ? 'pesos' : 'pesos';
  const traps: Trap<Q>[] = [
    { value: C.mul(Q.ONE.add(q(grow ? pct : -pct, 100).mul(q(years)))), message: grow ? 'Eso es interés **simple**: con interés compuesto, cada año se gana interés también sobre los intereses anteriores (se multiplica por $1 + i$ cada año).' : 'Cada año se pierde el porcentaje del valor **de ese año**, no del inicial: se multiplica por $1 - i$ cada año.' },
    { value: C.mul(ratio.pow(years - 1)), message: `Al cabo de ${years} años se ha multiplicado ${years} veces por $${ratio.tex()}$, no ${years - 1}.` },
    { value: C.mul(ratio.pow(years + 1)), message: `El capital inicial es $a_0 = ${C.tex()}$: tras ${years} años se ha multiplicado ${years} veces, no ${years + 1}.` },
  ];
  const steps: Step[] = [
    { text: grow ? `Cada año el capital se multiplica por $1 + \\frac{${pct}}{100} = ${ratio.tex()}$: los capitales forman una progresión geométrica de razón $${ratio.tex()}$.` : `Cada año el valor se multiplica por $1 - \\frac{${pct}}{100} = ${ratio.tex()}$: los valores forman una progresión geométrica de razón $${ratio.tex()}$.`, math: `C_t = C_0\\cdot ${powTex(ratio, 't')}` },
    { text: `Al cabo de ${years} años:`, math: `C_{${years}} = ${C.tex()}\\cdot ${powTex(ratio, years)} = ${C.tex()}\\cdot ${ratio.pow(years).tex()} = ${F.tex()}` },
  ];
  const prompt = grow
    ? `Se invierten $${C.tex()}$ ${unit} a un interés compuesto del $${pct}\\,\\%$ anual (los intereses se suman al capital al final de cada año). ¿Cuánto dinero hay al cabo de ${years} años?`
    : `Una máquina cuesta $${C.tex()}$ ${unit} y pierde cada año el $${pct}\\,\\%$ del valor que tenía al empezar ese año. ¿Cuánto vale al cabo de ${years} años?`;
  return {
    ...base,
    prompt: `${prompt} Da el valor exacto.`,
    answer: { kind: 'number', value: F, label: 'Valor final', traps: distinctTraps(F, traps) },
    answerTex: F.tex(),
    hints: [grow ? `Cada año el capital se multiplica por $1 + 0.${String(pct).padStart(2, '0')}$.` : `Cada año el valor se multiplica por $1 - 0.${String(pct).padStart(2, '0')}$.`, `Valor final $= C_0\\cdot r^{${years}}$.`],
    steps,
  };
}

/**
 * Intermedio: ahorro periódico. Se deposita la misma cantidad al principio de cada año con interés
 * compuesto; el saldo final es la suma de una progresión geométrica.
 */
function annuity(r: Rng, base: Base): Exercise {
  const [pct, years] = r.pick([[10, 3], [10, 4], [20, 3], [20, 4], [25, 3], [50, 3], [5, 3], [100, 4]] as const);
  const ratio = Q.ONE.add(q(pct, 100));
  const C = q(r.int(1, 9) * r.pick([1, 2, 5, 10])).mul(q(ratio.d).pow(years));
  const values = Array.from({ length: years }, (_, i) => C.mul(ratio.pow(years - i)));
  const F = values.reduce((s, v) => s.add(v), Q.ZERO);
  const K = C.mul(ratio).div(ratio.sub(Q.ONE));
  const traps: Trap<Q>[] = [
    { value: F.div(ratio), message: 'Cada depósito se hace al **principio** del año, así que también el último gana un año de intereses.' },
    { value: C.mul(q(years)), message: 'Eso es lo depositado, sin intereses.' },
    { value: C.mul(q(years)).mul(ratio.pow(years)), message: 'No todos los depósitos están el mismo tiempo: el primero gana intereses durante todos los años y el último solo uno.' },
  ];
  const steps: Step[] = [
    { text: `Cada depósito se multiplica por $${ratio.tex()}$ por cada año que pasa en la cuenta. El primero está ${years} años; el último, uno:`, math: values.map((_, i) => `${C.tex()}\\cdot ${powTex(ratio, years - i)}`).join(' + ') },
    { text: `Es la suma de ${years} términos de una progresión geométrica de razón $${ratio.tex()}$ (leída de derecha a izquierda, con $a_1 = ${C.mul(ratio).tex()}$):`, math: `S_{${years}} = \\frac{${C.mul(ratio).tex()}\\left(${powTex(ratio, years)} - 1\\right)}{${ratio.sub(Q.ONE).tex()}} = ${K.tex()}\\cdot ${ratio.pow(years).sub(Q.ONE).tex()} = ${F.tex()}` },
    { text: 'Comprobación sumando los valores de cada depósito:', math: `${values.map(v => v.tex()).join(' + ')} = ${F.tex()}` },
  ];
  return {
    ...base,
    prompt: `Al principio de cada año se depositan $${C.tex()}$ pesos en una cuenta con un interés compuesto del $${pct}\\,\\%$ anual. ¿Cuánto dinero hay en la cuenta al final del año ${years}, justo después de abonar los intereses? Da el valor exacto.`,
    answer: { kind: 'number', value: F, label: 'Saldo final', traps: distinctTraps(F, traps) },
    answerTex: F.tex(),
    hints: [`El primer depósito se multiplica ${years} veces por $${ratio.tex()}$, el segundo ${years - 1} veces, …, el último una vez.`, 'Esos valores forman una progresión geométrica: usa la fórmula de $S_n$.'],
    steps,
  };
}

/** Avanzado: tres números en progresión geométrica con producto y suma dados. */
function productSum(r: Rng, base: Base): Exercise {
  for (;;) {
    const ratio = R(r.pick(['2', '3', '-2', '-3', '3/2', '4', '-1/2', '2/3', '5', '-4']));
    const a1 = q(r.int(1, 4) * (r.bool(0.75) ? 1 : -1)).mul(q(ratio.d).pow(2));
    const xs = gterms(a1, ratio, 3), m = xs[1];
    const P = xs[0].mul(xs[1]).mul(xs[2]), S = xs[0].add(xs[1]).add(xs[2]);
    if (S.isZero() || m.abs().cmp(q(40)) > 0) continue;
    const sorted = [...xs].sort((u, v) => u.cmp(v));
    // m/r + m + m r = S  ⇔  m r² + (m − S) r + m = 0, con soluciones r y 1/r
    const B = m.sub(S);
    const disc = B.mul(B).sub(q(4).mul(m).mul(m));
    if (!sqrtQ(disc)) continue;
    const steps: Step[] = [
      { text: 'Llamamos a los tres números $\\frac{x}{r},\\ x,\\ x\\,r$; así el producto solo depende de $x$:', math: `\\frac{x}{r}\\cdot x\\cdot x\\,r = x^3 = ${P.tex()} \\;\\Rightarrow\\; x = \\sqrt[3]{${P.tex()}} = ${m.tex()}` },
      { text: 'Con la suma obtenemos una ecuación para $r$ (multiplicando por $r$):', math: `${m.sign() < 0 ? '-' : ''}\\frac{${m.abs().tex()}}{r} ${sterm(m, '')} ${sterm(m, 'r')} = ${S.tex()} \\;\\Rightarrow\\; ${sterm(m, 'r^2', true)} ${sterm(B, 'r')} ${sterm(m, '')} = 0`.replace(/\s+/g, ' ') },
      { text: 'Sus soluciones son inversas entre sí ($r$ y $\\frac{1}{r}$) y dan los mismos tres números en orden contrario:', math: `r = ${ratio.tex()} \\ \\text{o}\\ r = ${ratio.inv().tex()}` },
      { text: 'Los números, de menor a mayor:', math: listTex(sorted, false) },
    ];
    return {
      ...base,
      prompt: `Tres números están en progresión geométrica. Su producto es $${P.tex()}$ y su suma es $${S.tex()}$. Halla los tres números y escríbelos de menor a mayor.`,
      answer: { kind: 'sequence', values: sorted, label: 'Los tres números' },
      answerTex: listTex(sorted, false),
      hints: ['Escribe los números como $\\dfrac{x}{r},\\ x,\\ x\\,r$: el producto es $x^3$.', 'Con $x$ conocido, la suma da una ecuación de segundo grado en $r$.'],
      steps,
    };
  }
}

/**
 * Avanzado: tres números en progresión aritmética con suma conocida; al sumarles ciertas cantidades
 * quedan en progresión geométrica. La diferencia sale de una ecuación de segundo grado; el enunciado
 * dice si es positiva o negativa para que la solución sea única.
 */
function mixed(r: Rng, base: Base): Exercise {
  for (;;) {
    const m = r.int(3, 12), d = r.nz(-8, 8);
    const ap = [m - d, m, m + d];
    const p = r.int(-3, 6), t = r.int(0, 20), s = r.int(-3, 10);
    const gp = [ap[0] + p, ap[1] + s, ap[2] + t];
    if (gp.some(x => x === 0)) continue;
    if (gp[1] * gp[1] !== gp[0] * gp[2]) continue;
    if (gp[0] === gp[1]) continue; // razón 1: trivial
    // (m + s)² = (m − d + p)(m + d + t) ⇔ d² + (t − p) d + (m + s)² − (m + p)(m + t) = 0
    const B = t - p, C = (m + s) ** 2 - (m + p) * (m + t);
    const disc = B * B - 4 * C;
    const root = Math.sqrt(disc);
    if (disc <= 0 || !Number.isInteger(root)) continue;
    const ds = [(-B - root) / 2, (-B + root) / 2];
    if (ds.some(x => x === 0) || Math.sign(ds[0]) === Math.sign(ds[1])) continue; // el signo debe distinguirlas
    const other = ds.find(x => x !== d)!;
    const otherGp = [m - other + p, m + s, m + other + t];
    if (otherGp.some(x => x === 0)) continue;
    const parts = [p, s, t];
    if (parts.some(x => x < 0)) continue; // enunciado con sumas
    const sum = 3 * m, sign = d > 0 ? 'creciente' : 'decreciente';
    const names = ['al primero', 'al segundo', 'al tercero'];
    const adds = parts.map((x, i) => (x ? `$${x}$ ${names[i]}` : '')).filter(Boolean);
    if (adds.length < 2) continue;
    const addText = adds.length === 2 ? adds.join(' y ') : `${adds[0]}, ${adds[1]} y ${adds[2]}`;
    const vals = ap.map(x => q(x));
    const steps: Step[] = [
      { text: 'Escribimos los números de la progresión aritmética como $x - d,\\ x,\\ x + d$; la suma da $x$ directamente:', math: `(x - d) + x + (x + d) = 3x = ${sum} \\;\\Rightarrow\\; x = ${m}` },
      { text: 'Al sumar las cantidades se obtienen tres números en progresión geométrica; el cuadrado del central es el producto de los extremos:', math: `(${m} + ${s})^2 = (${m} - d + ${p})(${m} + d + ${t}) \\;\\Rightarrow\\; ${(m + s) ** 2} = (${m + p} - d)(${m + t} + d)` },
      { text: 'Desarrollamos:', math: `d^2 ${B < 0 ? `- ${B === -1 ? '' : -B}d` : B > 0 ? `+ ${B === 1 ? '' : B}d` : ''} ${C < 0 ? `- ${-C}` : C > 0 ? `+ ${C}` : ''} = 0 \\;\\Rightarrow\\; d = ${ds[0]} \\ \\text{o}\\ d = ${ds[1]}`.replace(/\s+/g, ' ') },
      { text: `La progresión es ${sign}, así que $d = ${d}$. Los números y los que se obtienen al sumarles las cantidades:`, math: `${ap.join(',\\ ')} \\qquad\\text{y}\\qquad ${gp.join(',\\ ')} \\quad \\left(r = ${q(gp[1], gp[0]).tex()}\\right)` },
      { text: `Con $d = ${other}$ saldría ${otherGp.join(', ')}, que también es geométrica, pero la progresión aritmética sería ${other > 0 ? 'creciente' : 'decreciente'}.` },
    ];
    return {
      ...base,
      prompt: `Tres números forman una progresión aritmética ${sign} y suman $${sum}$. Si se suma ${addText}, se obtienen tres números en progresión geométrica. Halla los tres números de la progresión aritmética, en orden.`,
      answer: { kind: 'sequence', values: vals, label: 'Progresión aritmética' },
      answerTex: listTex(vals, false),
      hints: ['Escribe los números como $x - d,\\ x,\\ x + d$: la suma da $x$.', 'En la progresión geométrica, el cuadrado del central es el producto de los extremos: sale una ecuación de segundo grado en $d$.'],
      steps,
    };
  }
}

