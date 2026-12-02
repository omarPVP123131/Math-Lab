// Suma infinita de una progresión geométrica con |r| < 1: la suma de la serie, decimales
// periódicos como fracción, series con Σ, la pelota que rebota y problemas inversos (r a partir
// de S∞ y otro dato).
import { Q } from '../../../core/numbers/rational';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step, Trap } from '../../types';
import { meta } from '../../shared';
import { distinctTraps, listTex, par, q } from './shared';
import { gterms, niceStart, powTex, R, ratioMath, scaledPow } from './geo';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;

export const geoInfinite: Generator = {
  id: 'pg-infinite', topic: 'sequences', title: 'Suma infinita',
  description: 'Suma de infinitos términos de una progresión geométrica con |r| < 1, decimales periódicos, series con Σ y problemas de aplicación.',
  generate(r, d, seed) {
    const base = { ...meta(this, seed, d) };
    if (d === 1) return r.bool(0.6) ? infiniteSum(r, base) : inverse(r, base);
    if (d === 2) return r.bool(0.5) ? repeating(r, base) : sigma(r, base);
    const k = r.int(0, 2);
    return k === 0 ? bounce(r, base) : k === 1 ? squares(r, base) : ratioFromSum(r, base);
  },
};

const S_INF = 'S_\\infty = \\frac{a_1}{1 - r}';
const SMALL = ['1/2', '-1/2', '1/3', '-1/3', '2/3', '-2/3', '3/4', '-3/4', '1/4', '2/5', '-2/5', '3/5', '1/5'];
const sInf = (a1: Q, r: Q) => a1.div(Q.ONE.sub(r));
const sInfMath = (a1: Q, r: Q) => `S_\\infty = \\frac{a_1}{1 - r} = \\frac{${a1.tex()}}{1 ${r.sign() < 0 ? '+' : '-'} ${r.abs().tex()}} = \\frac{${a1.tex()}}{${Q.ONE.sub(r).tex()}} = ${sInf(a1, r).tex()}`;

/** Básico: suma de todos los términos a partir de los primeros. */
function infiniteSum(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(SMALL)), a1 = niceStart(r, ratio, 4, [1, 9]);
  const xs = gterms(a1, ratio, 4), S = sInf(a1, ratio);
  const traps: Trap<Q>[] = [
    { value: a1.div(Q.ONE.add(ratio)), message: 'Revisa el signo: el denominador es $1 - r$; con $r$ negativa, $1 - r$ es mayor que $1$.' },
    { value: sInf(a1, ratio).sub(a1), message: 'Esa es la suma desde el segundo término: falta sumar $a_1$.' },
    { value: a1.div(ratio.sub(Q.ONE)), message: 'El denominador es $1 - r$, no $r - 1$ (con $|r| < 1$ y $a_1 > 0$ la suma es positiva).' },
    { value: a1.div(Q.ONE.sub(ratio.inv())), message: 'La razón está invertida: $r = \\dfrac{a_2}{a_1}$.' },
  ];
  const steps: Step[] = [
    { text: 'Razón:', math: ratioMath(xs[0], xs[1], ratio) },
    { text: `Como $|r| = ${ratio.abs().tex()} < 1$, las potencias $r^n$ se acercan a $0$ y $S_n = \\dfrac{a_1(1 - r^n)}{1 - r}$ se acerca a $\\dfrac{a_1}{1 - r}$: la suma de infinitos términos es finita.`, math: sInfMath(a1, ratio) },
  ];
  return {
    ...base,
    prompt: `Calcula la suma de todos los términos (infinitos) de la progresión geométrica $${listTex(xs)}$`,
    answer: { kind: 'number', value: S, label: '$S_\\infty$', traps: distinctTraps(S, traps) },
    answerTex: S.tex(),
    hints: ['Calcula $r$ y comprueba que $|r| < 1$.', `Usa $${S_INF}$.`],
    steps,
  };
}

/** Básico: problema inverso; con la suma infinita y un dato (a₁ o r) se halla el otro. */
function inverse(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(SMALL)), a1 = q(r.int(1, 12) * (r.bool(0.85) ? 1 : -1)).mul(q(ratio.d));
  const S = sInf(a1, ratio), askR = r.bool(0.5);
  if (askR) {
    const traps: Trap<Q>[] = [{ value: Q.ONE.sub(S.div(a1)), message: 'Despeja con cuidado: de $1 - r = \\dfrac{a_1}{S_\\infty}$ se obtiene $r = 1 - \\dfrac{a_1}{S_\\infty}$.' }, { value: a1.div(S), message: `Eso es $1 - r$; la razón es $1 - ${a1.div(S).tex()}$.` }];
    return {
      ...base,
      prompt: `La suma de todos los términos de una progresión geométrica es $${S.tex()}$ y su primer término es $${a1.tex()}$. Halla la razón $r$.`,
      answer: { kind: 'number', value: ratio, label: '$r$', traps: distinctTraps(ratio, traps) },
      answerTex: ratio.tex(),
      hints: [`Plantea $${S_INF}$ con los datos.`, 'Despeja primero $1 - r$ y después $r$.'],
      steps: [
        { text: 'Sustituimos los datos en la fórmula de la suma infinita:', math: `\\frac{${a1.tex()}}{1 - r} = ${S.tex()} \\;\\Rightarrow\\; 1 - r = \\frac{${a1.tex()}}{${S.tex()}} = ${a1.div(S).tex()}` },
        { text: 'Despejamos $r$ y comprobamos que $|r| < 1$ (si no, la suma no existiría):', math: `r = 1 - ${par(a1.div(S))} = ${ratio.tex()}` },
      ],
    };
  }
  const traps: Trap<Q>[] = [{ value: S.mul(Q.ONE.add(ratio)), message: 'Revisa el signo: $a_1 = S_\\infty\\,(1 - r)$.' }, { value: S.div(Q.ONE.sub(ratio)), message: 'Se multiplica por $1 - r$, no se divide: $a_1 = S_\\infty\\,(1 - r)$.' }];
  return {
    ...base,
    prompt: `La suma de todos los términos de una progresión geométrica de razón $${ratio.tex()}$ es $${S.tex()}$. Halla el primer término $a_1$.`,
    answer: { kind: 'number', value: a1, label: '$a_1$', traps: distinctTraps(a1, traps) },
    answerTex: a1.tex(),
    hints: [`Plantea $${S_INF}$ con los datos.`, 'Multiplica los dos miembros por $1 - r$.'],
    steps: [
      { text: 'De la fórmula de la suma infinita:', math: `a_1 = S_\\infty\\,(1 - r) = ${S.tex()}\\cdot ${par(Q.ONE.sub(ratio))} = ${a1.tex()}` },
      { text: 'Comprobación:', math: sInfMath(a1, ratio) },
    ],
  };
}

/** Intermedio: decimal periódico (puro o mixto) como fracción irreducible mediante una serie geométrica. */
function repeating(r: Rng, base: Base): Exercise {
  for (;;) {
    const I = r.int(0, 3), pre = r.bool(0.5) ? '' : String(r.int(0, 9));
    const blen = r.int(1, 3);
    let block = ''; for (let i = 0; i < blen; i++) block += String(r.int(0, 9));
    if (/^(\d)\1*$/.test(block) && (block[0] === '0' || block[0] === '9')) continue;
    if (blen === 2 && block[0] === block[1]) continue;
    if (blen === 3 && block[0] === block[1] && block[1] === block[2]) continue;
    if (pre && pre === block[block.length - 1]) continue; // 0.1\overline{21} = 0.\overline{12}: se evita la forma no reducida
    const a = pre.length, b = blen;
    const B = Number(block), P = pre ? Number(pre) : 0;
    const head = q(I).add(q(P, 10 ** a)); // I.pre
    const first = q(B, 10 ** (a + b)), ratio = q(1, 10 ** b);
    const x = head.add(first.div(Q.ONE.sub(ratio)));
    const shown = `${I}.${pre}\\overline{${block}}`;
    const blk = (k: number) => `0.${'0'.repeat(a + (k - 1) * b)}${block}`;
    const traps: Trap<Q>[] = [
      { value: q(Number(`${I}${pre}${block}`), 10 ** (a + b)), message: `Esa fracción es el decimal exacto $${I}.${pre}${block}$; la barra indica que el bloque se repite indefinidamente.` },
      ...(b > 1 ? [{ value: head.add(first.div(q(9, 10))), message: `El bloque que se repite tiene ${b} cifras: cada bloque es el anterior multiplicado por $${ratio.tex()}$, no por $\\frac{1}{10}$.` }] : []),
    ];
    const steps: Step[] = [
      { text: 'Separamos la parte que no se repite y escribimos el resto como suma de bloques:', math: `${shown} = ${head.tex()} + ${blk(1)} + ${blk(2)} + ${blk(3)} + \\cdots` },
      { text: `Los bloques forman una progresión geométrica con $a_1 = ${first.tex()}$ y $r = ${ratio.tex()}$ ($|r| < 1$):`, math: `${blk(1)} + ${blk(2)} + \\cdots = \\frac{${first.tex()}}{1 - ${ratio.tex()}} = ${first.div(Q.ONE.sub(ratio)).tex()}` },
      { text: 'Sumamos y simplificamos:', math: `${shown} = ${head.tex()} + ${first.div(Q.ONE.sub(ratio)).tex()} = ${x.tex()}` },
    ];
    return {
      ...base,
      prompt: `Escribe como fracción irreducible el decimal periódico $${shown}$, usando la suma de una progresión geométrica.`,
      answer: { kind: 'number', value: x, label: 'Fracción', traps: distinctTraps(x, traps) },
      answerTex: x.tex(),
      hints: [`Los bloques $${blk(1)},\\ ${blk(2)},\\ \\dots$ forman una progresión geométrica.`, `Su razón es $${ratio.tex()}$; usa $S_\\infty = \\dfrac{a_1}{1 - r}$ y suma la parte no periódica.`],
      steps,
    };
  }
}

/** Intermedio: serie escrita con Σ (el primer término depende del índice inicial). */
function sigma(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(SMALL)), start = r.pick([0, 1, 1, 2]);
  const c = q(r.int(1, 9) * (r.bool(0.8) ? 1 : -1)).mul(q(ratio.d).pow(Math.max(0, -start)));
  const a1 = c.mul(ratio.pow(start)), S = sInf(a1, ratio);
  const term = scaledPow(c, ratio, 'k');
  const traps: Trap<Q>[] = [];
  if (start !== 0) traps.push({ value: sInf(c, ratio), message: `El primer término es el de $k = ${start}$: $a_1 = ${c.tex()}\\cdot ${powTex(ratio, start)} = ${a1.tex()}$, no $${c.tex()}$.` });
  if (start !== 1) traps.push({ value: sInf(c.mul(ratio), ratio), message: `La suma empieza en $k = ${start}$, así que el primer término es $${a1.tex()}$.` });
  traps.push({ value: a1.div(Q.ONE.add(ratio)), message: 'El denominador es $1 - r$.' });
  const steps: Step[] = [
    { text: 'Escribimos los primeros términos dando valores a $k$:', math: `${[0, 1, 2].map(i => c.mul(ratio.pow(start + i)).tex()).join(' + ').replace(/\+ -/g, '- ')} + \\cdots` },
    { text: `Es una progresión geométrica de razón $r = ${ratio.tex()}$ (la base de la potencia) y primer término el de $k = ${start}$:`, math: `a_1 = ${c.tex()}\\cdot ${powTex(ratio, start)} = ${a1.tex()}` },
    { text: 'Como $|r| < 1$, la serie converge:', math: sInfMath(a1, ratio) },
  ];
  return {
    ...base,
    prompt: 'Calcula la suma de la serie:',
    display: `\\sum_{k=${start}}^{\\infty} ${term}`,
    answer: { kind: 'number', value: S, label: 'Suma', traps: distinctTraps(S, traps) },
    answerTex: S.tex(),
    hints: [`Escribe los términos para $k = ${start}, ${start + 1}, ${start + 2}$: ¿cuál es la razón?`, `El primer término es el de $k = ${start}$; usa $${S_INF}$.`],
    steps,
  };
}

/** Avanzado: pelota que rebota (distancia total recorrida hasta detenerse). */
function bounce(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['1/2', '2/3', '3/4', '3/5', '4/5', '1/3', '2/5']));
  const H = q(r.int(1, 12) * Number(ratio.d) * r.pick([1, 2, 3, 5]));
  const up = H.mul(ratio).div(Q.ONE.sub(ratio)); // alturas de los rebotes: H r + H r² + …
  const total = H.add(up.mul(q(2)));
  const traps: Trap<Q>[] = [
    { value: H.add(up), message: 'Cada rebote se recorre dos veces: al subir y al bajar.' },
    { value: H.div(Q.ONE.sub(ratio)).mul(q(2)), message: 'La caída inicial solo se recorre una vez (hacia abajo); los rebotes, dos.' },
    { value: H.div(Q.ONE.sub(ratio)), message: 'Esa es solo la suma de las caídas; faltan las subidas.' },
  ];
  const steps: Step[] = [
    { text: `Alturas de los rebotes: forman una progresión geométrica de razón $${ratio.tex()}$.`, math: `${H.mul(ratio).tex()},\\ ${H.mul(ratio.pow(2)).tex()},\\ ${H.mul(ratio.pow(3)).tex()},\\ \\dots` },
    { text: 'Su suma (infinitos rebotes, $|r| < 1$):', math: `\\frac{${H.mul(ratio).tex()}}{1 - ${ratio.tex()}} = ${up.tex()}` },
    { text: 'Distancia total: la caída inicial más cada rebote dos veces (subida y bajada).', math: `D = ${H.tex()} + 2\\cdot ${up.tex()} = ${total.tex()}` },
  ];
  return {
    ...base,
    prompt: `Se deja caer una pelota desde $${H.tex()}$ m de altura. Tras cada bote sube hasta $${ratio.tex()}$ de la altura desde la que cayó. Suponiendo que rebota indefinidamente, ¿qué distancia total (en metros) recorre?`,
    answer: { kind: 'number', value: total, label: 'Distancia (m)', traps: distinctTraps(total, traps) },
    answerTex: total.tex(),
    hints: ['Las alturas de los rebotes forman una progresión geométrica infinita.', 'Cuenta la caída inicial una vez y cada rebote dos veces.'],
    steps,
  };
}

/** Avanzado: la suma de los términos y la de sus cuadrados determinan a₁ y r. */
function squares(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['1/2', '-1/2', '1/3', '2/3', '-1/3', '3/4', '1/4', '-2/3']));
  const a1 = q(r.int(1, 12) * (r.bool(0.8) ? 1 : -1)).mul(q(ratio.d));
  const S = sInf(a1, ratio), T = a1.mul(a1).div(Q.ONE.sub(ratio.mul(ratio)));
  const xs = gterms(a1, ratio, 3), k = T.div(S.mul(S));
  const steps: Step[] = [
    { text: 'Los cuadrados $a_1^2,\\ a_1^2 r^2,\\ a_1^2 r^4,\\ \\dots$ forman otra progresión geométrica, de razón $r^2$:', math: `\\frac{a_1}{1 - r} = ${S.tex()}, \\qquad \\frac{a_1^2}{1 - r^2} = ${T.tex()}` },
    { text: 'Dividimos la segunda entre el cuadrado de la primera (usando $1 - r^2 = (1 - r)(1 + r)$):', math: `\\frac{a_1^2}{(1 - r)(1 + r)}\\cdot \\frac{(1 - r)^2}{a_1^2} = \\frac{1 - r}{1 + r} = \\frac{${T.tex()}}{${par(S)}^2} = ${k.tex()}` },
    { text: 'Despejamos $r$:', math: `1 - r = ${k.tex()}\\,(1 + r) \\;\\Rightarrow\\; r = \\frac{1 - ${par(k)}}{1 + ${k.tex()}} = ${ratio.tex()}` },
    { text: 'Primer término y los tres primeros términos:', math: `a_1 = ${S.tex()}\\,(1 - r) = ${a1.tex()} \\;\\Rightarrow\\; ${listTex(xs, false)}` },
  ];
  return {
    ...base,
    prompt: `La suma de todos los términos de una progresión geométrica es $${S.tex()}$ y la suma de sus cuadrados es $${T.tex()}$. Halla los tres primeros términos, en orden.`,
    answer: { kind: 'sequence', values: xs, label: '$a_1,\\ a_2,\\ a_3$' },
    answerTex: listTex(xs, false),
    hints: ['Los cuadrados forman otra progresión geométrica de razón $r^2$: su suma es $\\dfrac{a_1^2}{1 - r^2}$.', 'Divide esa suma entre el cuadrado de la primera: queda $\\dfrac{1 - r}{1 + r}$.'],
    steps,
  };
}

/** Avanzado: S∞ y a₂ dados; r(1 − r) = a₂/S∞ tiene dos soluciones, r y 1 − r, ambas válidas. */
function ratioFromSum(r: Rng, base: Base): Exercise {
  const ratio = R(r.pick(['1/3', '1/4', '1/5', '2/5', '3/4', '2/3', '1/6', '3/8']));
  const other = Q.ONE.sub(ratio);
  const S = q(r.int(1, 9)).mul(q(ratio.d).pow(2));
  const a2 = S.mul(ratio).mul(other);
  const rs = [ratio, other].sort((u, v) => u.cmp(v));
  const steps: Step[] = [
    { text: 'Escribimos los dos datos en función de $a_1$ y $r$:', math: `\\frac{a_1}{1 - r} = ${S.tex()}, \\qquad a_1\\, r = ${a2.tex()}` },
    { text: 'De la primera, $a_1 = ' + S.tex() + '\\,(1 - r)$; sustituimos en la segunda:', math: `${S.tex()}\\, r\\,(1 - r) = ${a2.tex()} \\;\\Rightarrow\\; ${S.tex()}\\, r^2 - ${S.tex()}\\, r + ${a2.tex()} = 0` },
    { text: 'Resolvemos la ecuación de segundo grado:', math: `r = ${rs[0].tex()} \\ \\text{o}\\ r = ${rs[1].tex()}` },
    { text: 'Las dos cumplen $|r| < 1$, así que ambas son válidas:', math: rs.map(x => `r = ${x.tex()}: \\ a_1 = ${S.mul(Q.ONE.sub(x)).tex()}`).join(', \\qquad ') },
  ];
  return {
    ...base,
    prompt: `La suma de todos los términos de una progresión geométrica es $${S.tex()}$ y su segundo término es $${a2.tex()}$. Halla todas las razones posibles, de menor a mayor.`,
    answer: { kind: 'sequence', values: rs, label: 'Razones' },
    answerTex: rs.map(x => x.tex()).join(',\\ '),
    hints: ['Plantea $\\dfrac{a_1}{1 - r} = S_\\infty$ y $a_1 r = a_2$.', 'Elimina $a_1$: queda una ecuación de segundo grado en $r$; comprueba $|r| < 1$ en cada solución.'],
    steps,
  };
}

