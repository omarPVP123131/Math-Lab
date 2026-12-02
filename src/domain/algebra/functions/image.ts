import { Q } from '../../../core/numbers/rational';
import { closed, intersection, iv, normalize, toTex as realsTex, type Interval, type RealSet } from '../../../core/sets/intervals';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { affine, evalAt, fnTex, image, imageOfPiece, monotonePieces, naturalDomain, plusFracTex, preimage, quad, rat, shiftTex, sqrtQ, type RealFn } from './real';
import {
  arrowSpec, FN_NAMES, imageOf, imageSet, imageSteps, imagesTex, literal, preimageSet, randomFinFn, setTex, shapeStep, signature, qt, type FinFn,
} from './shared';
import { formulaFn } from './range';

const PRE_NOTE = '$f^{-1}(T)$ es la **preimagen** de $T$: los elementos del dominio cuya imagen está en $T$. Se define para cualquier función, tenga o no inversa.';

function finiteImage(g: Generator, r: Rng, d: 1 | 2, seed: number): Exercise {
  let fn: FinFn;
  let given: string[] = [];
  let display: string | undefined;
  if (d === 1) {
    fn = randomFinFn(r, r.int(3, 5), r.int(3, 4));
  } else {
    const made = formulaFn(r, { size: [5, 7], extra: r.int(1, 2) });
    fn = made.fn;
    display = `${signature(fn)},\\quad ${fn.name}(x) = ${made.formula}`;
    given = [`$${fn.A.name} = ${setTex(fn.A.items)}$`, `$${fn.B.name} = ${setTex(fn.B.items)}$`];
  }
  const askPre = r.bool();
  const F = fn.name;
  let prompt: string, ans: string[], steps: Step[];
  const hints: string[] = [];
  if (!askPre) {
    const S = r.sample(fn.A.items.map((_, i) => i), r.int(2, Math.min(3, fn.A.items.length))).sort((a, b) => a - b);
    const Stex = setTex(S.map(i => fn.A.items[i]));
    ans = imageSet(fn, S);
    prompt = `Calcule la **imagen** $${F}(S)$ del conjunto $S = ${Stex}$.`;
    hints.push(`$${F}(S)$ es el conjunto de las imágenes de los elementos de $S$.`, 'Calcule la imagen de cada elemento de $S$ y reúnalas sin repetir.');
    steps = [
      { text: `Imagen de cada elemento de $S = ${Stex}$:`, math: imagesTex(fn, S) },
      { text: 'Se reúnen sin repetir:', math: `${F}(S) = ${setTex(ans)}`, ...(d === 1 ? { arrows: arrowSpec(fn, { from: S, to: S.map(i => fn.map[i]), caption: 'En azul, S y su imagen.' }) } : {}) },
    ];
  } else {
    // T con 1 o 2 elementos del codominio; a veces alguno fuera del rango
    const T = r.sample(fn.B.items.map((_, j) => j), r.int(1, 2)).sort((a, b) => a - b);
    const Ttex = setTex(T.map(j => fn.B.items[j]));
    ans = preimageSet(fn, T);
    prompt = `Calcule la **preimagen** $${F}^{-1}(T)$ del conjunto $T = ${Ttex}$. (Escriba $\\varnothing$ si es vacía.)`;
    hints.push(PRE_NOTE.replace(/f\^/g, `${F}^`), 'Recorra el dominio y quédese con los elementos cuya imagen pertenece a $T$.');
    const hit = fn.A.items.map((_, i) => i).filter(i => T.includes(fn.map[i]));
    steps = [
      { text: `Se busca cada $x$ del dominio con $${F}(x) \\in T = ${Ttex}$. Imágenes:`, math: imagesTex(fn) },
      hit.length
        ? { text: `Tienen su imagen en $T$: ${hit.map(i => `$${fn.A.items[i]}$ (porque $${F}(${fn.A.items[i]}) = ${imageOf(fn, i)}$)`).join(', ')}.`, math: `${F}^{-1}(T) = ${setTex(ans)}`, ...(d === 1 ? { arrows: arrowSpec(fn, { from: hit, to: T, caption: 'En azul, T y su preimagen.' }) } : {}) }
        : { text: `Ningún elemento del dominio tiene su imagen en $T$: los elementos de $T$ no están en el rango.`, math: `${F}^{-1}(T) = \\varnothing` },
    ];
  }
  return {
    ...meta(g, seed, d),
    prompt: d === 1 ? `Para la función $${signature(fn)}$ del diagrama: ${prompt.charAt(0).toLowerCase()}${prompt.slice(1)}` : prompt,
    given, display,
    ...(d === 1 ? { arrows: arrowSpec(fn) } : {}),
    answer: { kind: 'setLiteral', canon: literal(ans) },
    answerTex: setTex(ans), hints, steps,
  };
}

// ── Nivel avanzado: imagen y preimagen de intervalos ───────────────────────────

/** Intervalo con extremos dados y tipo de cierre aleatorio; a veces no acotado. */
function randomInterval(r: Rng, a: number, b: number, allowUnbounded = true): Interval {
  const u = allowUnbounded ? r.int(0, 5) : 1;
  if (u === 0) return iv(Q.of(a), r.bool(), null, false);
  if (u === 1 && allowUnbounded && r.bool(0.2)) return iv(null, false, Q.of(b), r.bool());
  return iv(Q.of(a), r.bool(0.6), Q.of(b), r.bool(0.6));
}

function realImage(g: Generator, r: Rng, seed: number): Exercise {
  const F = r.pick(FN_NAMES);
  const kind = r.pick(['affine', 'quad', 'quad', 'rat'] as const);
  const askPre = r.bool();
  let f: RealFn;
  let S: RealSet = [];
  let J: RealSet = [];
  if (kind === 'affine') {
    f = affine(r.pick([1, 2, 3, -1, -2, -3]), r.int(-5, 5));
    if (askPre) { const y1 = r.int(-6, 4); J = [randomInterval(r, y1, y1 + r.int(2, 8))]; }
    else { const x1 = r.int(-4, 2); S = [randomInterval(r, x1, x1 + r.int(2, 6))]; }
  } else if (kind === 'quad') {
    const a = r.pick([1, 1, -1, 2, -2]), h = r.int(-3, 3), c = r.int(-5, 5);
    f = quad(a, h, c);
    if (askPre) {
      // extremos c + a·t² con t entero: preimágenes enteras
      const t1 = r.int(0, 2), t2 = t1 + r.int(1, 2);
      const v1 = c + a * t1 * t1, v2 = c + a * t2 * t2;
      const [lo, hi] = [Math.min(v1, v2), Math.max(v1, v2)];
      const shape = r.int(0, 3);
      // [hi, ∞) o (−∞, hi] si abre hacia arriba; (−∞, lo] o [lo, ∞) si abre hacia abajo
      if (shape === 0) J = a > 0 ? [iv(Q.of(hi), r.bool(), null, false)] : [iv(null, false, Q.of(lo), r.bool())];
      else if (shape === 1) J = a > 0 ? [iv(null, false, Q.of(hi), r.bool())] : [iv(Q.of(lo), r.bool(), null, false)];
      else J = [iv(Q.of(lo), r.bool(0.6), Q.of(hi), r.bool(0.6))];
    } else {
      const x1 = h - r.int(0, 3), x2 = h + r.int(-1, 3);
      const [lo, hi] = x1 < x2 ? [x1, x2] : [x2 - 1, x2 + 2];
      S = [iv(Q.of(lo), r.bool(0.6), Q.of(hi), r.bool(0.6))];
    }
  } else {
    const n = r.pick([1, 2, 3, 4, 6, -1, -2, -3, -4, -6]), p = r.int(-3, 3), q = r.int(-3, 3);
    f = rat(n, p, q);
    if (askPre) {
      // extremos f(x) para x enteros cercanos a la asíntota, del mismo lado o de lados distintos
      const side = r.pick([1, -1]);
      const xa = p + side * r.pick([1, 2]), xb = p + side * r.pick([3, 4, 6]);
      const ya = evalAt(f, Q.of(xa)), yb = evalAt(f, Q.of(xb));
      const [lo, hi] = ya.cmp(yb) < 0 ? [ya, yb] : [yb, ya];
      J = r.bool(0.3) ? [iv(Q.of(q), false, null, false)] : [iv(lo, r.bool(0.6), hi, r.bool(0.6))];
    } else {
      const side = r.pick([1, -1]);
      const near = p + side * r.pick([1, 2]);
      S = side > 0
        ? [r.bool(0.5) ? iv(Q.of(near), r.bool(0.7), null, false) : iv(Q.of(near), r.bool(0.7), Q.of(near + r.int(2, 4)), r.bool(0.7))]
        : [r.bool(0.5) ? iv(null, false, Q.of(near), r.bool(0.7)) : iv(Q.of(near - r.int(2, 4)), r.bool(0.7), Q.of(near), r.bool(0.7))];
    }
  }
  S = normalize(S); J = normalize(J);
  const hints: string[] = [];
  let prompt: string, target: RealSet;
  const steps: Step[] = [];
  if (!askPre) {
    target = image(f, S);
    prompt = `Calcule la **imagen** $${F}(I)$ del intervalo $I = ${realsTex(S)}$. Escríbala con intervalos.`;
    hints.push('Estudie dónde crece y dónde decrece la función dentro de $I$: en cada tramo monótono, la imagen va de un extremo al otro.', 'Si el vértice (o el extremo de un tramo) está en $I$, su valor puede ser el mínimo o el máximo. Fíjese en qué extremos se incluyen.');
    steps.push(...imageSteps(F, f, S));
    steps.push({ text: 'Resultado:', math: `${F}(I) = ${realsTex(target)}` });
  } else {
    target = preimage(f, J);
    prompt = `Calcule la **preimagen** $${F}^{-1}(J)$ del intervalo $J = ${realsTex(J)}$, es decir, los $x$ del dominio con $${F}(x) \\in J$. Escríbala con intervalos.`;
    hints.push(PRE_NOTE.replace('f^{-1}(T)', `${F}^{-1}(J)`).replace('de $T$', 'de $J$').replace('en $T$', 'en $J$'), 'Plantee la condición $f(x) \\in J$ como desigualdades y resuélvalas. Ojo con el sentido de la desigualdad al multiplicar o dividir por un negativo.'.replace('f(x)', `${F}(x)`));
    steps.push(...preimageSteps(F, f, J, target));
  }
  return {
    ...meta(g, seed, 3),
    prompt,
    display: `${F}(x) = ${fnTex(f)}`,
    answer: { kind: 'interval', target }, answerTex: realsTex(target), hints, steps,
  };
}

/** Desigualdades de «y ∈ J» con la variable dada: «-1 \le y < 3». */
function memberTex(J: RealSet, y: string): string {
  const I = J[0];
  if (!I) return '';
  const lo = I.lo === null ? '' : `${qt(I.lo)} ${I.loC ? '\\le' : '<'} `;
  const hi = I.hi === null ? '' : ` ${I.hiC ? '\\le' : '<'} ${qt(I.hi)}`;
  return `${lo}${y}${hi}`;
}

/** «se resta 3», «se suma 2» (o nada si c = 0). */
const shiftWords = (c: Q) => (c.isZero() ? '' : c.sign() > 0 ? `se resta $${qt(c)}$` : `se suma $${qt(c.abs())}$`);

/** Desigualdades de «y ∈ I» para un intervalo: «1 < |x-3| \le 2». */
function boundTex(I: Interval, y: string): string {
  const lo = I.lo === null ? '' : `${qt(I.lo)} ${I.loC ? '\\le' : '<'} `;
  const hi = I.hi === null ? '' : ` ${I.hiC ? '\\le' : '<'} ${qt(I.hi)}`;
  return `${lo}${y}${hi}`;
}

function preimageSteps(F: string, f: RealFn, J: RealSet, target: RealSet): Step[] {
  const steps: Step[] = [];
  const fx = `${F}(x)`;
  steps.push({ text: `Se buscan los $x$ con $${fx} \\in J$:`, math: memberTex(J, fnTex(f)) });
  if (f.k === 'affine') {
    const flip = f.m.sign() < 0;
    const I = J[0];
    const solve = (y: Q) => y.sub(f.b).div(f.m);
    const ops = [shiftWords(f.b), f.m.isOne() ? '' : `se divide entre $${qt(f.m)}$${flip ? ', que es negativo: **las desigualdades cambian de sentido**' : ''}`].filter(Boolean).join(' y ');
    const lo = I.lo !== null ? `x ${flip ? (I.loC ? '\\le' : '<') : (I.loC ? '\\ge' : '>')} ${qt(solve(I.lo))}` : '';
    const hi = I.hi !== null ? `x ${flip ? (I.hiC ? '\\ge' : '>') : (I.hiC ? '\\le' : '<')} ${qt(solve(I.hi))}` : '';
    steps.push({ text: ops ? `Para despejar $x$, ${ops}:` : 'La condición ya está despejada:', math: [lo, hi].filter(Boolean).join(', \\qquad ') });
  } else if (f.k === 'quad') {
    steps.push(shapeStep(F, f));
    const T = J.map(I => {
      const lo = I.lo && I.lo.sub(f.c).div(f.a), hi = I.hi && I.hi.sub(f.c).div(f.a);
      return f.a.sign() > 0 ? iv(lo, I.loC, hi, I.hiC) : iv(hi, I.hiC, lo, I.loC);
    });
    const sq = `(${shiftTex('x', f.h)})^{2}`;
    const ops = [shiftWords(f.c), f.a.isOne() ? '' : `se divide entre $${qt(f.a)}$${f.a.sign() < 0 ? ' (negativo: **las desigualdades cambian de sentido**)' : ''}`].filter(Boolean).join(' y ');
    steps.push({ text: `Con la forma de vértice${ops ? `, ${ops},` : ''} queda una condición sobre $${sq}$:`, math: memberTex(T, sq) });
    const abs = `|${shiftTex('x', f.h)}|`;
    const Tpos = intersection(normalize(T), [iv(Q.ZERO, true, null, false)]);
    if (!Tpos.length) steps.push({ text: `Un cuadrado nunca es negativo, así que ningún $x$ cumple la condición.` });
    else {
      const roots = Tpos.map(I => iv(I.lo && sqrtQ(I.lo), I.loC, I.hi && sqrtQ(I.hi), I.hiC));
      const R = roots[0];
      const text = R.lo !== null && R.lo.isZero() && R.loC
        ? `Como $${sq} \\ge 0$ siempre, basta la cota superior. Sacando raíz cuadrada (la raíz de $${sq}$ es $${abs}$):`
        : `Sacando raíz cuadrada (la raíz de $${sq}$ es $${abs}$, la distancia de $x$ al vértice):`;
      const bound = R.lo !== null && R.lo.isZero() && R.loC ? iv(null, false, R.hi, R.hiC) : R;
      steps.push({ text, math: boundTex(bound, abs) });
      steps.push({ text: `Es decir, $x$ está a esa distancia de $${qt(f.h)}$, ${target.length > 1 ? 'a un lado o al otro del vértice' : 'alrededor del vértice'}:`, math: `x \\in ${realsTex(target)}` });
    }
  } else {
    steps.push(shapeStep(F, f));
    for (const P of naturalDomain(f).flatMap(I => monotonePieces(f, I))) {
      const img = imageOfPiece(f, P);
      const K = intersection(J, img);
      const side = P.hi !== null ? `$x < ${qt(f.p)}$` : `$x > ${qt(f.p)}$`;
      if (!K.length) { steps.push({ text: `Para ${side}, $${F}$ toma los valores $${realsTex(img)}$, y ninguno está en $J$.` }); continue; }
      const pre = preimage(f, K, [P]);
      steps.push({ text: `Para ${side}, $${F}$ toma los valores $${realsTex(img)}$; los que están en $J$ forman $${realsTex(K)}$. Despejando $x$ de $y = ${fx}$ (se obtiene $x = ${plusFracTex(f.p, f.n, shiftTex('y', f.q))}$) en los extremos finitos:`, math: `x \\in ${realsTex(pre)}` });
    }
  }
  const I = J[0];
  const checks: string[] = [];
  for (const y of [I?.lo, I?.hi]) if (y) { const pts = preimage(f, [closed(y, y)]); if (pts.length) checks.push(...pts.map(P => `${F}(${qt(P.lo!)}) = ${qt(y)}`)); }
  if (checks.length) steps.push({ text: 'Comprobación en los extremos:', math: checks.join(',\\quad ') });
  steps.push({ text: target.length ? 'Preimagen:' : `Ningún $x$ cumple la condición:`, math: `${F}^{-1}(J) = ${realsTex(target)}` });
  return steps;
}

export const fnImage: Generator = {
  id: 'f-img', topic: 'functions', title: 'Imagen y preimagen',
  description: 'Imagen de un subconjunto y preimagen de un conjunto, en funciones finitas y en funciones reales sobre intervalos.',
  generate(r, d, seed) { return d === 3 ? realImage(this, r, seed) : finiteImage(this, r, d, seed); },
};
