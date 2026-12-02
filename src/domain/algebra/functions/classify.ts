import { Q } from '../../../core/numbers/rational';
import { difference, equals, iv, normalize, REALS, toTex as realsTex, type RealSet } from '../../../core/sets/intervals';
import type { Rng } from '../../rng';
import type { Exercise, Generator, Step } from '../../types';
import { meta } from '../../shared';
import { affine, evalAt, fnTex, image, injectiveOn, polyTex, preimage, quad, rat, shiftTex, type RealFn } from './real';
import {
  arrowSpec, CLASS_OPTIONS, CLASS_TEXT, classifySteps, classOf, FN_NAMES, imageSteps, isInjective, isSurjective, pairsTex,
  randomFinFn, samplePoint, setTex, signature, qt, type ClassId, type FinFn,
} from './shared';
import { formulaFn, INT_FORMULAS } from './range';

const HINTS = [
  '**Inyectiva**: elementos distintos del dominio tienen imágenes distintas. **Sobreyectiva**: el rango es todo el codominio. **Biyectiva**: las dos cosas.',
  'Para descartar la inyectividad basta un par $x_1 \\neq x_2$ con la misma imagen; para descartar la sobreyectividad, un elemento del codominio que no sea imagen de nadie.',
];

/** Tamaños |A|, |B| compatibles con la clase pedida. */
function sizesFor(r: Rng, c: ClassId): [number, number] {
  if (c === 'bij') { const n = r.int(3, 4); return [n, n]; }
  if (c === 'iny') { const n = r.int(2, 4); return [n, n + r.int(1, 2)]; }
  if (c === 'sob') { const m = r.int(2, 3); return [m + r.int(1, 2), m]; }
  const n = r.int(3, 5); return [n, r.pick([n, n - 1, n + 1].filter(m => m >= 3))];
}

function finiteClass(g: Generator, r: Rng, d: 1 | 2, seed: number): Exercise {
  const target = r.pick(['bij', 'iny', 'sob', 'nin'] as ClassId[]);
  let fn: FinFn;
  let display: string | undefined;
  let given: string[] = [];
  let how: string;
  if (d === 1) {
    const [n, m] = sizesFor(r, target);
    fn = randomFinFn(r, n, m, target === 'iny' ? 'inj' : target === 'sob' ? 'sur' : target === 'bij' ? 'bij' : 'neither');
    how = 'el diagrama sagital';
  } else if (r.bool()) {
    // por fórmula: la inyectividad depende de la fórmula y del dominio; la sobreyectividad, del codominio
    const sur = target === 'bij' || target === 'sob';
    const wantInj = target === 'bij' || target === 'iny';
    let made;
    for (let k = 0; ; k++) {
      made = formulaFn(r, { size: [4, 6], extra: sur ? 0 : r.int(1, 2), formula: r.pick(INT_FORMULAS) });
      if (isInjective(made.fn) === wantInj || k > 200) break;
    }
    fn = made.fn;
    display = `${signature(fn)},\\quad ${fn.name}(x) = ${made.formula}`;
    given = [`$${fn.A.name} = ${setTex(fn.A.items)}$`, `$${fn.B.name} = ${setTex(fn.B.items)}$`];
    how = 'la fórmula';
  } else {
    const [n, m] = sizesFor(r, target);
    fn = randomFinFn(r, n, m, target === 'iny' ? 'inj' : target === 'sob' ? 'sur' : target === 'bij' ? 'bij' : 'neither');
    display = pairsTex(fn);
    given = [`$${fn.A.name} = ${setTex(fn.A.items)}$`, `$${fn.B.name} = ${setTex(fn.B.items)}$`];
    how = 'su conjunto de pares ordenados';
  }
  const inj = isInjective(fn), sur = isSurjective(fn);
  const c = classOf(inj, sur);
  const steps: Step[] = [];
  if (how === 'la fórmula') steps.push({ text: 'Imagen de cada elemento del dominio:', math: fn.A.items.map((a, i) => `${fn.name}(${a}) = ${fn.B.items[fn.map[i]]}`).join(',\\quad ') });
  steps.push(...classifySteps(fn));
  if (d === 1) steps[steps.length - 1].arrows = arrowSpec(fn, { to: fn.B.items.map((_, j) => j).filter(j => fn.map.includes(j)), caption: 'En azul, el rango.' });
  steps.push({ text: `Conclusión: $${fn.name}$ ${CLASS_TEXT[c]}.` });
  if (fn.A.items.length !== fn.B.items.length) steps.push({ text: `Observe que $|${fn.A.name}| = ${fn.A.items.length}$ y $|${fn.B.name}| = ${fn.B.items.length}$: ${fn.A.items.length > fn.B.items.length ? 'con más elementos en el dominio que en el codominio ninguna función puede ser inyectiva' : 'con menos elementos en el dominio que en el codominio ninguna función puede ser sobreyectiva'}.` });
  return {
    ...meta(g, seed, d),
    prompt: `La función $${signature(fn)}$ está dada por ${how}. ¿Cómo se clasifica?`,
    given, display,
    ...(d === 1 ? { arrows: arrowSpec(fn) } : {}),
    answer: { kind: 'choice', options: CLASS_OPTIONS, correct: c },
    answerTex: `\\text{${CLASS_OPTIONS.find(o => o.id === c)!.label}}`,
    hints: HINTS, steps,
  };
}

// ── Nivel avanzado: funciones reales entre intervalos ─────────────────────────

/** Un codominio estrictamente mayor que la imagen (para que no sea sobreyectiva). */
function widen(r: Rng, img: RealSet): RealSet {
  const I = img[0];
  const opts: RealSet[] = [REALS];
  if (img.length === 1 && I.lo !== null) opts.push([iv(I.lo.sub(Q.of(r.int(1, 3))), true, I.hi, I.hiC)]);
  if (img.length === 1 && I.hi !== null) opts.push([iv(I.lo, I.loC, I.hi.add(Q.of(r.int(1, 3))), true)]);
  if (img.length === 1 && I.lo !== null && !I.loC) opts.push([iv(I.lo, true, I.hi, I.hiC)]);
  return normalize(r.pick(opts));
}

function realClass(g: Generator, r: Rng, seed: number): Exercise {
  const F = r.pick(FN_NAMES);
  const target = r.pick(['bij', 'iny', 'sob', 'nin'] as ClassId[]);
  const inj = target === 'bij' || target === 'iny';
  let f: RealFn, D: RealSet;
  if (!inj) {
    // cuadrática con el vértice en el interior del dominio
    const a = r.pick([1, -1, 2]), h = r.int(-3, 3), c = r.int(-4, 4);
    f = quad(a, h, c);
    const u = r.int(0, 2);
    D = u === 0 ? REALS : u === 1 ? [iv(Q.of(h - r.int(1, 3)), r.bool(0.7), Q.of(h + r.int(1, 3)), r.bool(0.7))] : [iv(Q.of(h - r.int(1, 3)), r.bool(), null, false)];
  } else {
    const kind = r.pick(['affine', 'quad', 'rat'] as const);
    if (kind === 'affine') {
      f = affine(r.pick([1, 2, 3, -1, -2, -3]), r.int(-5, 5));
      const x1 = r.int(-3, 2);
      D = r.bool(0.3) ? REALS : [r.bool(0.7) ? iv(Q.of(x1), r.bool(0.7), Q.of(x1 + r.int(2, 5)), r.bool(0.7)) : iv(Q.of(x1), r.bool(), null, false)];
    } else if (kind === 'quad') {
      const a = r.pick([1, -1, 2]), h = r.int(-3, 3), c = r.int(-4, 4);
      f = quad(a, h, c);
      D = r.bool() ? [iv(Q.of(h), true, r.bool() ? null : Q.of(h + r.int(2, 4)), r.bool())] : [iv(r.bool() ? null : Q.of(h - r.int(2, 4)), r.bool(), Q.of(h), true)];
    } else {
      const n = r.pick([1, 2, 3, -1, -2, -3]), p = r.int(-3, 3), q = r.int(-3, 3);
      f = rat(n, p, q);
      const opt = r.int(0, 2);
      D = opt === 0 ? preimage(f, REALS) : opt === 1 ? [iv(Q.of(p), false, null, false)] : [iv(null, false, Q.of(p), false)];
    }
  }
  D = normalize(D);
  const img = image(f, D);
  const sur = target === 'bij' || target === 'sob';
  const C = sur ? img : widen(r, img);
  const c = classOf(injectiveOn(f, D), equals(img, C));
  const steps: Step[] = [];
  // Inyectividad
  if (f.k === 'affine') steps.push({ text: `**Inyectividad.** Si $${F}(x_1) = ${F}(x_2)$, entonces $${polyTex([f.m, f.b], 'x_1')} = ${polyTex([f.m, f.b], 'x_2')}$, de donde $x_1 = x_2$ (se despeja restando y dividiendo entre la pendiente, que no es cero): es **inyectiva**.` });
  else if (f.k === 'rat') steps.push({ text: `**Inyectividad.** Si $${F}(x_1) = ${F}(x_2)$, ${f.q.isZero() ? 'se tiene' : `restando $${qt(f.q)}$ queda`} $\\frac{${qt(f.n)}}{${shiftTex('x_1', f.p)}} = \\frac{${qt(f.n)}}{${shiftTex('x_2', f.p)}}$; como los numeradores son iguales y no nulos, los denominadores también: $x_1 = x_2$: es **inyectiva**.` });
  else if (injectiveOn(f, D)) steps.push({ text: `**Inyectividad.** El vértice $x = ${qt(f.h)}$ está en un extremo del dominio, así que en todo $${realsTex(D)}$ la función es ${(D[0].lo !== null && D[0].lo.eq(f.h)) === (f.a.sign() > 0) ? 'creciente' : 'decreciente'}: valores distintos de $x$ dan imágenes distintas. Es **inyectiva**.` });
  else {
    // contraejemplo simétrico respecto al vértice
    let t = Q.ONE;
    const inside = (x: Q) => equals(difference([iv(x, true, x, true)], D), []);
    while (!(inside(f.h.sub(t)) && inside(f.h.add(t)))) t = t.div(Q.of(2));
    const x1 = f.h.sub(t), x2 = f.h.add(t);
    steps.push({ text: `**Inyectividad.** El vértice $x = ${qt(f.h)}$ está en el interior del dominio, y puntos simétricos respecto a él tienen la misma imagen:`, math: `${F}(${qt(x1)}) = ${F}(${qt(x2)}) = ${qt(evalAt(f, x1))}` });
    steps.push({ text: 'Dos elementos distintos con la misma imagen: **no es inyectiva**.' });
  }
  // Sobreyectividad
  steps.push({ text: `**Sobreyectividad.** Se calcula la imagen del dominio $${realsTex(D)}$ y se compara con el codominio $${realsTex(C)}$.` });
  steps.push(...imageSteps(F, f, D));
  if (equals(img, C)) steps.push({ text: 'La imagen coincide con el codominio: es **sobreyectiva**.', math: `${F}\\left(${realsTex(D)}\\right) = ${realsTex(img)}` });
  else {
    const y = samplePoint(difference(C, img));
    steps.push({ text: `La imagen no llena el codominio; por ejemplo, $${qt(y)}$ está en el codominio pero no es imagen de ningún $x$ del dominio. **No es sobreyectiva**.`, math: `${F}\\left(${realsTex(D)}\\right) = ${realsTex(img)} \\neq ${realsTex(C)}` });
  }
  steps.push({ text: `Conclusión: $${F}$ ${CLASS_TEXT[c]}.` });
  return {
    ...meta(g, seed, 3),
    prompt: `¿Cómo se clasifica la función $${F}$?`,
    display: `${F}\\colon ${realsTex(D)} \\to ${realsTex(C)},\\quad ${F}(x) = ${fnTex(f)}`,
    answer: { kind: 'choice', options: CLASS_OPTIONS, correct: c },
    answerTex: `\\text{${CLASS_OPTIONS.find(o => o.id === c)!.label}}`,
    hints: [HINTS[0], 'Calcule la imagen del dominio estudiando dónde crece y decrece la función; compárela con el codominio. Para la inyectividad, ¿está el vértice dentro del dominio?'],
    steps,
  };
}

export const fnClass: Generator = {
  id: 'f-class', topic: 'functions', title: 'Inyectiva, sobreyectiva, biyectiva',
  description: 'Clasificar funciones dadas por diagramas sagitales, pares, fórmulas en conjuntos finitos y funciones reales entre intervalos.',
  generate(r, d, seed) { return d === 3 ? realClass(this, r, seed) : finiteClass(this, r, d, seed); },
};

