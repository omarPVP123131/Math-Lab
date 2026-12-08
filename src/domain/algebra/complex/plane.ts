// Plano complejo con respuesta graficada (desde 0.45.0): ubicar complejos en el plano de Argand (conjugado,
// opuesto, sumas, productos, la solución de una ecuación con z y z̄), ubicarlos en forma polar (productos,
// cocientes y potencias por De Moivre) y dibujar las n raíces de un complejo, que forman un polígono regular.
// Las dos últimas usan la cuadrícula polar (radios enteros y ángulos de 15°, o de 18° con n = 5), porque sus
// puntos casi nunca tienen coordenadas enteras.
import type { Difficulty, Exercise, Generator, GraphAnswerSpec, GraphTarget, PlotItem, PlotSpec, Step } from '../../types';
import type { Rng } from '../../rng';
import { CS, angleTex, fromPolar, norm02 } from '../../../core/complex/complex';
import { Q } from '../../../core/numbers/rational';
import { Surd } from '../../../core/numbers/surd';
import { comb, sn } from '../../geometry/shared';
import { coefTerm, expTex, polarTex, toPolarSteps } from './shared';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;
const q = (n: number, d = 1) => Q.of(n, d);
const AX: [string, string] = ['Re', 'Im'];
const xy = (z: CS) => [z.re.toNumber(), z.im.toNumber()];
const ptSrc = (z: CS) => `(${sn(z.re.toNumber())}, ${sn(z.im.toNumber())})`;
const ptTex = (z: CS) => `\\left(${z.re.tex()},\\ ${z.im.tex()}\\right)`;
/** Entero entre paréntesis si es negativo: «(−3)». */
const P = (v: number) => (v < 0 ? `(${v})` : String(v));
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subs = (k: number) => [...String(k)].map(c => SUB[Number(c)]).join('');
/** Ángulo en grados, en [0, 360). */
const nd = (d: number) => ((d % 360) + 360) % 360;
const degTex = (d: number) => `${d}^{\\circ}`;
/** Ángulo (en grados, múltiplo de 15) como fracción de π. */
const tOf = (deg: number) => q(deg, 180);
const polarPt = (r: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  const c = (v: number) => (Math.abs(v - Math.round(v)) < 1e-12 ? Math.round(v) : v);
  return [c(r * Math.cos(t)), c(r * Math.sin(t))];
};
const ringsTo = (m: number) => Array.from({ length: m }, (_, i) => i + 1);
/** «(a + bi)» para multiplicar, sin paréntesis si es un real positivo. */
const par = (z: CS) => (z.im.isZero() && z.re.sign() > 0 && !z.re.isCompound() ? z.tex() : `\\left(${z.tex()}\\right)`);

// ===================== c-plane: ubicar en el plano (cuadrícula cartesiana) =====================

export const complexPlane: Generator = {
  id: 'c-plane', topic: 'complex', title: 'Ubica en el plano complejo',
  description: 'Colocar complejos en el plano de Argand: z, su conjugado y su opuesto; la suma (regla del paralelogramo), la resta y el producto por i (un giro de 90°); productos y cuadrados; y la solución de una ecuación con z y su conjugado.',
  generate(r, t, seed) { return buildPlane(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildPlane(r, 1, seed); },
};

interface Place { name: string; tex: string; what: string; z: CS }

/** Pasos del producto (a + bi)(c + di) = (ac − bd) + (ad + bc)i con números, en renglones (para el celular). */
function mulTex(lhs: string, z: CS, w: CS): string {
  const [a, b] = xy(z), [c, d] = xy(w);
  return `\\begin{aligned} ${lhs} &= ${par(z)}${par(w)} \\\\ &= (${a * c} - ${P(b * d)}) + (${a * d} + ${P(b * c)})i \\\\ &= ${z.mul(w).tex()} \\end{aligned}`;
}

function buildPlane(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'c-plane', seed, difficulty: d };
  const box = [-6, 6, -6, 6];
  const fits = (zs: CS[]) => zs.every(z => xy(z).every(v => Math.abs(v) <= 6));
  const gnz = (m: number) => CS.of(r.nz(-m, m), r.nz(-m, m));
  let places: Place[] = [];
  let given: CS[] = [];
  let prompt = '', display: string | undefined;
  const steps: Step[] = [];
  let hints: string[] = [];
  const extra: PlotItem[] = [];
  let z = CS.ZERO, w = CS.ZERO;

  if (d === 1) {
    z = gnz(5);
    places = [
      { name: 'A', tex: 'z', what: 'z', z },
      { name: 'B', tex: '\\bar{z}', what: 'el conjugado z̄', z: z.conj() },
      { name: 'C', tex: '-z', what: 'el opuesto −z', z: z.neg() },
    ];
    prompt = `Ubica en el plano complejo $z = ${z.tex()}$ (punto $A$), su conjugado $\\bar{z}$ (punto $B$) y su opuesto $-z$ (punto $C$).`;
    hints = ['El complejo $a + bi$ es el punto $(a, b)$: la parte real se mide en el eje horizontal (Re) y la imaginaria en el vertical (Im).', 'El conjugado $\\bar{z} = a - bi$ cambia solo el signo de la parte imaginaria; el opuesto $-z = -a - bi$ cambia los dos.'];
    steps.push(
      { text: 'Cada complejo $a + bi$ es el punto $(a, b)$ del plano: parte real en el eje horizontal (Re) e imaginaria en el vertical (Im).', math: `z = ${z.tex()} \\quad\\text{punto } ${ptTex(z)}` },
      { text: 'El conjugado cambia el signo de la parte imaginaria: es el reflejo de $z$ en el eje real.', math: `\\bar{z} = ${z.conj().tex()} \\quad\\text{punto } ${ptTex(z.conj())}` },
      { text: 'El opuesto cambia los dos signos: es el simétrico de $z$ respecto al origen (un giro de 180°).', math: `-z = ${z.neg().tex()} \\quad\\text{punto } ${ptTex(z.neg())}` },
    );
    extra.push({ t: 'path', pts: [xy(z), xy(z.conj())], dash: true }, { t: 'path', pts: [xy(z), xy(z.neg())], dash: true });
  } else if (d === 2) {
    for (let k = 0; k < 400; k++) {
      z = gnz(4); w = gnz(4);
      const iz = CS.I.mul(z);
      if (fits([z.add(w), z.sub(w), iz]) && !z.eq(w) && !z.add(w).isZero() && !z.add(w).eq(iz) && !z.sub(w).eq(iz)) break;
    }
    const iz = CS.I.mul(z);
    places = [
      { name: 'A', tex: 'z + w', what: 'z + w', z: z.add(w) },
      { name: 'B', tex: 'z - w', what: 'z − w', z: z.sub(w) },
      { name: 'C', tex: 'iz', what: 'iz', z: iz },
    ];
    given = [z, w];
    prompt = `Con $z = ${z.tex()}$ y $w = ${w.tex()}$ (dibujados en gris), ubica $z + w$ (punto $A$), $z - w$ (punto $B$) e $iz$ (punto $C$).`;
    hints = ['Se suma (o se resta) parte real con parte real e imaginaria con imaginaria: geométricamente, $z + w$ es el cuarto vértice del paralelogramo con lados $z$ y $w$.', 'Multiplicar por $i$ gira el punto 90° en sentido antihorario alrededor del origen: $i(a + bi) = -b + ai$.'];
    const [a, b] = xy(z);
    steps.push(
      { text: 'La suma se hace por partes (regla del paralelogramo: $z + w$ es el vértice opuesto al origen):', math: `\\begin{aligned} z + w &= ${par(z)} + ${par(w)} \\\\ &= ${z.add(w).tex()} \\\\ &\\text{(el punto } ${ptTex(z.add(w))}\\text{)} \\end{aligned}` },
      { text: 'La resta, igual: $z - w = z + (-w)$.', math: `\\begin{aligned} z - w &= ${par(z)} - ${par(w)} \\\\ &= ${z.sub(w).tex()} \\\\ &\\text{(el punto } ${ptTex(z.sub(w))}\\text{)} \\end{aligned}` },
      { text: 'Multiplicar por $i$ gira 90° en sentido antihorario: $i(a + bi) = ai + bi^2 = -b + ai$.', math: `\\begin{aligned} iz &= i${par(z)} = ${P(-b)} + ${P(a)}i \\\\ &= ${iz.tex()} \\quad\\text{punto } ${ptTex(iz)} \\end{aligned}` },
    );
    extra.push({ t: 'vec', from: [0, 0], to: xy(z), label: 'z' }, { t: 'vec', from: [0, 0], to: xy(w), label: 'w' }, { t: 'path', pts: [xy(z), xy(z.add(w)), xy(w)], dash: true }, { t: 'vec', from: [0, 0], to: xy(iz) });
  } else if (d === 3) {
    let u = CS.ONE;
    for (let k = 0; k < 400; k++) {
      z = CS.of(r.nz(-2, 2), r.nz(-2, 2)); w = gnz(3); u = r.pick([CS.of(1, 1), CS.of(1, -1)]);
      if (fits([z.mul(w), z.mul(z), u.mul(z)]) && !z.mul(w).eq(z.mul(z))) break;
    }
    places = [
      { name: 'A', tex: 'zw', what: 'el producto zw', z: z.mul(w) },
      { name: 'B', tex: 'z^{2}', what: 'z²', z: z.mul(z) },
      { name: 'C', tex: `${par(u)}z`, what: `(${u.im.sign() > 0 ? '1+i' : '1−i'})z`, z: u.mul(z) },
    ];
    given = [z, w];
    prompt = `Con $z = ${z.tex()}$ y $w = ${w.tex()}$ (dibujados en gris), ubica el producto $zw$ (punto $A$), $z^{2}$ (punto $B$) y $${par(u)}z$ (punto $C$).`;
    hints = ['$(a + bi)(c + di) = (ac - bd) + (ad + bc)i$, porque $i^2 = -1$.', `Al multiplicar, los módulos se multiplican y los argumentos se suman: multiplicar por $${u.tex()}$ gira 45° ${u.im.sign() > 0 ? 'en sentido antihorario' : 'en sentido horario'} y estira por $\\sqrt{2}$.`];
    steps.push(
      { text: 'Producto: se distribuye y se usa $i^2 = -1$, es decir, $(a + bi)(c + di) = (ac - bd) + (ad + bc)i$.', math: mulTex('zw', z, w) },
      { text: 'El cuadrado es el producto de $z$ por sí mismo:', math: mulTex('z^{2}', z, z) },
      { text: `Igual con $${u.tex()}$ (geométricamente: gira $z$ 45° ${u.im.sign() > 0 ? 'en sentido antihorario' : 'en sentido horario'} y lo estira por $|${u.tex()}| = \\sqrt{2}$):`, math: mulTex(`${par(u)}z`, u, z) },
    );
    extra.push({ t: 'vec', from: [0, 0], to: xy(z), label: 'z' }, { t: 'vec', from: [0, 0], to: xy(w), label: 'w' }, { t: 'vec', from: [0, 0], to: xy(u.mul(z)) });
  } else {
    // α z + β z̄ = γ, con |α| ≠ |β| para que la solución sea única.
    let al = CS.ONE, be = CS.ONE, ga = CS.ZERO;
    for (let k = 0; k < 400; k++) {
      z = CS.of(r.int(-2, 2), r.int(-2, 2));
      al = CS.of(r.int(-3, 3), r.int(-3, 3));
      be = r.pick([CS.of(1), CS.of(-1), CS.of(0, 1), CS.of(0, -1), CS.of(2), CS.of(1, 1), CS.of(1, -1), CS.of(0, 2)]);
      const det = al.norm2().sub(be.norm2()).toNumber();
      const zz = z.mul(z);
      if (al.re.isZero() && al.im.isZero()) continue;
      if (det !== 0 && !z.re.isZero() && !z.im.isZero() && fits([zz]) && !zz.eq(z)) { ga = al.mul(z).add(be.mul(z.conj())); break; }
    }
    const zz = z.mul(z);
    places = [
      { name: 'A', tex: 'z', what: 'la solución z', z },
      { name: 'B', tex: 'z^{2}', what: 'z²', z: zz },
    ];
    display = `${coefTerm(al, 'z').replace(/^\+ /, '').replace(/^- /, '-')} ${coefTerm(be, '\\bar{z}')} = ${ga.tex()}`;
    prompt = 'Resuelve la ecuación y ubica su solución $z$ (punto $A$) y $z^{2}$ (punto $B$) en el plano complejo.';
    hints = ['Escribe $z = x + yi$ y $\\bar{z} = x - yi$, desarrolla e iguala las partes reales y las imaginarias: queda un sistema de dos ecuaciones con dos incógnitas reales.', 'El sistema tiene solución única porque los coeficientes de $z$ y de $\\bar{z}$ tienen módulos distintos (la diferencia de sus cuadrados es el determinante).'];
    const [a1, b1] = xy(al), [a2, b2] = xy(be), [gr, gi] = xy(ga);
    const A = a1 + a2, B = b2 - b1, C = b1 + b2, D = a1 - a2, det = A * D - B * C;
    const dx = gr * D - B * gi, dy = A * gi - C * gr;
    steps.push(
      { text: 'Escribimos $z = x + yi$, así $\\bar{z} = x - yi$, y sustituimos:', math: `\\begin{gathered} ${par(al)}(x + yi) + ${par(be)}(x - yi) \\\\ = ${ga.tex()} \\end{gathered}` },
      { text: 'Desarrollamos (con $i^2 = -1$) e igualamos la parte real y la imaginaria de cada lado:', math: `\\begin{cases} ${comb([[A, 'x'], [B, 'y']]) || '0'} = ${gr} \\\\ ${comb([[C, 'x'], [D, 'y']]) || '0'} = ${gi} \\end{cases}` },
      { text: `El determinante es $${P(A)}\\cdot${P(D)} - ${P(B)}\\cdot${P(C)} = ${det}$ (el cuadrado del módulo del coeficiente de $z$ menos el del coeficiente de $\\bar{z}$). Por la regla de Cramer:`, math: `x = \\dfrac{${dx}}{${det}} = ${xy(z)[0]}, \\qquad y = \\dfrac{${dy}}{${det}} = ${xy(z)[1]}` },
      { text: `Entonces $z = ${z.tex()}$, el punto $${ptTex(z)}$. Comprobamos en la ecuación:`, math: `\\begin{gathered} ${par(al)}${par(z)} + ${par(be)}${par(z.conj())} \\\\ = ${ga.tex()} \\end{gathered}` },
      { text: 'Y su cuadrado:', math: mulTex('z^{2}', z, z) },
    );
    extra.push({ t: 'vec', from: [0, 0], to: xy(z) }, { t: 'vec', from: [0, 0], to: xy(zz) });
  }

  const targets: GraphTarget[] = places.map(p => ({ t: 'point', names: [p.name], p: xy(p.z), what: p.what }));
  const answer: GraphAnswerSpec = {
    kind: 'graph', box, snap: 1, targets, axes: AX, label: 'Plano complejo',
    ...(given.length ? { given: given.map((g, i) => `${'UV'[i]} = ${ptSrc(g)}`), givenLabels: ['z', 'w'].slice(0, given.length) } : {}),
  };
  const lab = (p: Place) => p.tex.replace('\\bar{z}', 'z̄').replace('z^{2}', 'z²').replace(/\\left\(|\\right\)/g, m => (m === '\\left(' ? '(' : ')')).replace(/\\,|\{|\}/g, '');
  const plot: PlotSpec = {
    dim: 2, box, minor: 1, axes: AX, caption: 'Los puntos en el plano complejo.',
    items: [
      ...extra,
      ...given.map((g, i): PlotItem => ({ t: 'pt', p: xy(g), label: 'zw'[i] })),
      ...places.map((p): PlotItem => ({ t: 'pt', p: xy(p.z), label: `${p.name} = ${lab(p)}`, mark: true })),
    ],
  };
  steps.push({ text: 'En el plano:', plot });
  return {
    ...base, prompt, ...(display ? { display } : {}),
    answer,
    answerTex: `\\begin{gathered} ${places.map(p => `${p.tex} = ${p.z.tex()}`).join(' \\\\ ')} \\end{gathered}`,
    hints, steps,
  };
}

// ===================== c-polarg: forma polar en el plano (cuadrícula polar) =====================

export const complexPolarPlot: Generator = {
  id: 'c-polarg', topic: 'complex', title: 'Ubica en forma polar',
  description: 'Colocar complejos dados en forma polar o exponencial (distancia al origen y ángulo) y, con la cuadrícula polar, productos y cocientes (se multiplican los módulos y se suman los argumentos), potencias por De Moivre y expresiones con varias potencias.',
  generate(r, t, seed) { return buildPolarPlot(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildPolarPlot(r, 1, seed); },
};

interface PPlace { name: string; tex: string; what: string; r: Surd; deg: number }
/** Bases con argumento múltiplo de 15° y módulo 1, √2 o 2. */
const s3 = Surd.sqrtInt(3n), h3 = Surd.sqrtInt(3n, q(1, 2)), h2 = Surd.sqrtInt(2n, q(1, 2));
const BASES: CS[] = [
  CS.of(1, 1), CS.of(1, -1), CS.of(-1, 1), CS.of(-1, -1),
  CS.of(s3, 1), CS.of(1, s3), CS.of(s3.neg(), 1), CS.of(1, s3.neg()), CS.of(-1, s3), CS.of(s3, -1),
  CS.of(h3, q(1, 2)), CS.of(q(1, 2), h3), CS.of(q(-1, 2), h3), CS.of(h2, h2), CS.of(h2, h2.neg()), CS.of(h3.neg(), q(-1, 2)),
];
const baseInfo = (z: CS) => { const p = toPolarSteps(z, 'u'); const deg = Math.round(p.t.toNumber() * 180); return { r: p.r, deg, L2: Math.round(2 * Math.log2(p.r.toNumber())) }; };
/** 2^(L2/2) exacto. */
const pow2 = (L2: number): Surd => {
  const k = Math.floor(L2 / 2), c = k >= 0 ? q(2 ** k) : q(1, 2 ** -k);
  return L2 % 2 === 0 ? Surd.rat(c) : Surd.sqrtInt(2n, c);
};
const rPow = (r: Surd, n: number) => (n === 1 ? r.tex() : r.isRational() ? `${r.tex()}^{${n}}` : `\\left(${r.tex()}\\right)^{${n}}`);
const bPow = (z: CS, n: number) => (n === 1 ? `\\left(${z.tex()}\\right)` : `\\left(${z.tex()}\\right)^{${n}}`);

function buildPolarPlot(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'c-polarg', seed, difficulty: d };
  const box = [-5, 5, -5, 5];
  const steps: Step[] = [];
  let places: PPlace[] = [];
  let prompt = '', display: string | undefined, hints: string[] = [];
  const nice = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  // La forma binómica solo si es corta (sin raíces anidadas como \\frac{\\sqrt{6} - \\sqrt{2}}{4}).
  const coordStep = (p: PPlace) => { const z = fromPolar(p.r, tOf(p.deg)); return z && !z.re.isCompound() && !z.im.isCompound() ? ` = ${z.tex()}` : ''; };

  if (d === 1) {
    const r1 = r.int(1, 4), r2 = r.int(1, 4);
    const t1 = r.pick(nice.filter(x => x !== 180)), t2 = r.pick(nice.filter(x => nd(x) !== nd(t1) || r1 !== r2));
    const t2s = t2 > 180 && r.bool() ? t2 - 360 : t2; // a veces con ángulo negativo
    const R1 = Surd.rat(r1), R2 = Surd.rat(r2);
    places = [
      { name: 'A', tex: 'z_{1}', what: 'z₁', r: R1, deg: t1 },
      { name: 'B', tex: 'z_{2}', what: 'z₂', r: R2, deg: nd(t2s) },
      { name: 'C', tex: '\\bar{z}_{1}', what: 'el conjugado de z₁', r: R1, deg: nd(-t1) },
    ];
    display = `\\begin{gathered} z_{1} = ${polarTex(R1, tOf(t1))} \\\\ z_{2} = ${expTex(R2, tOf(t2s))} \\end{gathered}`;
    prompt = 'Ubica $z_1$ (punto $A$), $z_2$ (punto $B$) y el conjugado $\\bar{z}_1$ (punto $C$) en el plano complejo. La cuadrícula es polar: circunferencias de radio 1, 2, 3… y rayos cada 15°.';
    hints = ['En $r(\\cos\\theta + i\\sin\\theta) = re^{i\\theta}$, $r$ es la distancia al origen y $\\theta$ el ángulo desde el eje real positivo, en sentido antihorario (si es negativo, en sentido horario).', 'Para pasar de radianes a grados multiplica por $\\frac{180^{\\circ}}{\\pi}$: $\\frac{\\pi}{6} = 30^{\\circ}$, $\\frac{\\pi}{4} = 45^{\\circ}$, $\\frac{\\pi}{3} = 60^{\\circ}$. El conjugado tiene el mismo módulo y el argumento con el signo cambiado.'];
    steps.push(
      { text: 'En forma polar, $r$ es la distancia al origen y $\\theta$ el ángulo medido desde el eje real positivo (antihorario; negativo, horario). Pasamos los ángulos a grados:', math: `\\begin{aligned} z_{1}&: \\ r = ${r1},\\ \\theta = ${angleTex(tOf(t1))} = ${degTex(t1)} \\\\ z_{2}&: \\ r = ${r2},\\ \\theta = ${angleTex(tOf(t2s))} = ${degTex(t2s)}${t2s < 0 ? ` \\ (\\text{o } ${degTex(nd(t2s))})` : ''} \\end{aligned}` },
      { text: 'El conjugado refleja $z_1$ en el eje real: mismo módulo, argumento opuesto.', math: `\\bar{z}_{1} = ${expTex(R1, tOf(-t1))}${t1 > 0 ? ` = ${expTex(R1, tOf(nd(-t1)))}` : ''}` },
      { text: 'En binómica (para comprobar con la cuadrícula cartesiana):', math: `\\begin{gathered} ${places.map(p => `${p.tex} = ${fromPolar(p.r, tOf(p.deg))!.tex()}`).join(' \\\\ ')} \\end{gathered}` },
    );
  } else if (d === 2) {
    const [r1, r2] = r.pick([[2, 1], [2, 2], [4, 1], [3, 1], [1, 1], [4, 2]]);
    let a = 30, b = 45;
    for (let k = 0; k < 100; k++) {
      a = r.pick(nice); b = r.pick(nice.filter(x => x !== a));
      if (nd(a + b) !== nd(a - b) && nd(2 * b) !== nd(a + b)) break;
    }
    const R1 = Surd.rat(r1), R2 = Surd.rat(r2);
    const big = r1 * r2 > 4;
    places = [
      big
        ? { name: 'A', tex: 'i z_{1}', what: 'iz₁', r: R1, deg: nd(a + 90) }
        : { name: 'A', tex: 'z_{1} z_{2}', what: 'el producto z₁z₂', r: Surd.rat(r1 * r2), deg: nd(a + b) },
      { name: 'B', tex: '\\dfrac{z_{1}}{z_{2}}', what: 'el cociente z₁/z₂', r: Surd.rat(r1 / r2), deg: nd(a - b) },
      { name: 'C', tex: 'z_{2}^{2}', what: 'z₂²', r: Surd.rat(r2 * r2), deg: nd(2 * b) },
    ];
    display = `\\begin{gathered} z_{1} = ${polarTex(R1, tOf(a))} \\\\ z_{2} = ${expTex(R2, tOf(b > 180 ? b - 360 : b))} \\end{gathered}`;
    prompt = `Sin pasar a binómica, ubica ${big ? '$iz_1$' : 'el producto $z_1 z_2$'} (punto $A$), el cociente $\\dfrac{z_1}{z_2}$ (punto $B$) y $z_2^{2}$ (punto $C$) en la cuadrícula polar.`;
    hints = ['Al multiplicar se multiplican los módulos y se suman los argumentos; al dividir se dividen los módulos y se restan los argumentos.', big ? 'Multiplicar por $i = e^{i\\pi/2}$ gira 90° en sentido antihorario sin cambiar el módulo.' : 'La potencia es un producto repetido: $(re^{i\\theta})^{2} = r^{2}e^{2i\\theta}$.'];
    const A = places[0], B = places[1], C = places[2];
    steps.push(
      { text: `Leemos módulo y argumento: $|z_1| = ${r1}$, $\\arg z_1 = ${angleTex(tOf(a))} = ${degTex(a)}$; $|z_2| = ${r2}$, $\\arg z_2 = ${degTex(b > 180 ? b - 360 : b)}$.` },
      big
        ? { text: 'Multiplicar por $i = e^{i\\pi/2}$ suma 90° al argumento sin cambiar el módulo:', math: `\\begin{gathered} iz_{1} = ${expTex(R1, norm02(tOf(a + 90)))} \\\\ r = ${r1},\\ \\theta = ${degTex(A.deg)} \\end{gathered}` }
        : { text: 'Producto: se multiplican los módulos y se suman los argumentos.', math: `\\begin{gathered} z_{1}z_{2} = ${r1}\\cdot${r2}\\, e^{i(${degTex(a)} + ${P(b > 180 ? b - 360 : b)}^{\\circ})} \\\\ r = ${r1 * r2},\\ \\theta = ${degTex(A.deg)} \\end{gathered}` },
      { text: 'Cociente: se dividen los módulos y se restan los argumentos (si sale negativo, sumamos 360°).', math: `\\begin{gathered} r = \\dfrac{${r1}}{${r2}} = ${r1 / r2} \\\\ \\theta = ${degTex(a)} - ${P(b > 180 ? b - 360 : b)}^{\\circ} = ${degTex(a - (b > 180 ? b - 360 : b))}${a - (b > 180 ? b - 360 : b) !== B.deg ? ` \\equiv ${degTex(B.deg)}` : ''} \\end{gathered}` },
      { text: 'Potencia (De Moivre): el módulo se eleva y el argumento se multiplica.', math: `\\begin{gathered} r = ${r2}^{2} = ${r2 * r2} \\\\ \\theta = 2\\cdot ${P(b > 180 ? b - 360 : b)}^{\\circ} = ${degTex(2 * (b > 180 ? b - 360 : b))}${2 * (b > 180 ? b - 360 : b) !== C.deg ? ` \\equiv ${degTex(C.deg)}` : ''} \\end{gathered}` },
      { text: 'En binómica:', math: `\\begin{gathered} ${places.map(p => `${p.tex.replace('\\dfrac', '\\frac')}${coordStep(p)}`).join(' \\\\ ')} \\end{gathered}` },
    );
  } else if (d === 3) {
    // Potencias por De Moivre: u^n y v^m con módulo 1, 2 o 4.
    const pickPow = (avoid?: CS) => {
      for (let k = 0; k < 200; k++) {
        const u = r.pick(BASES);
        if (avoid && u.eq(avoid)) continue;
        const info = baseInfo(u);
        const ns = info.L2 === 0 ? [3, 4, 5, 6, 7, 8, 9, 10] : info.L2 === 1 ? [2, 4] : [2];
        const n = r.pick(ns);
        if (nd(info.deg * n) % 90 === 0 && info.L2 === 0 && r.bool(0.6)) continue; // que no caiga siempre en un eje
        return { u, n, ...info };
      }
      return { u: CS.of(1, 1), n: 2, ...baseInfo(CS.of(1, 1)) };
    };
    const p1 = pickPow(), p2 = pickPow(p1.u);
    const sup = (k: number) => [...String(k)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
    const mk = (p: typeof p1, name: string, v: string): PPlace => ({ name, tex: `${v}^{${p.n}}`, what: `${v}${sup(p.n)}`, r: pow2(p.L2 * p.n), deg: nd(p.deg * p.n) });
    places = [mk(p1, 'A', 'u'), mk(p2, 'B', 'v')];
    display = `u = ${p1.u.tex()}, \\quad v = ${p2.u.tex()}`;
    prompt = `Con el teorema de De Moivre, ubica $u^{${p1.n}}$ (punto $A$) y $v^{${p2.n}}$ (punto $B$) en la cuadrícula polar.`;
    hints = ['Pasa cada número a forma polar: módulo $\\sqrt{a^2 + b^2}$ y argumento (cuidando el cuadrante).', 'De Moivre: $\\left(re^{i\\theta}\\right)^{n} = r^{n}e^{in\\theta}$; reduce el ángulo $n\\theta$ restando vueltas completas (360°).'];
    for (const [p, nm, pl] of [[p1, 'u', places[0]], [p2, 'v', places[1]]] as const) {
      const pol = toPolarSteps(p.u, nm);
      steps.push(...pol.steps);
      const raw = p.deg * p.n;
      steps.push({ text: `De Moivre: el módulo se eleva a la ${p.n} y el argumento se multiplica por ${p.n}${raw !== pl.deg ? ' (y le quitamos vueltas completas)' : ''}:`, math: `\\begin{gathered} ${nm}^{${p.n}} = ${rPow(p.r, p.n)}\\, e^{i\\cdot ${p.n}\\cdot ${P(p.deg)}^{\\circ}} \\\\ r = ${pl.r.tex()},\\ \\theta = ${degTex(raw)}${raw !== pl.deg ? ` \\equiv ${degTex(pl.deg)}` : ''}${coordStep(pl) ? ` \\\\ ${nm}^{${p.n}}${coordStep(pl)}` : ''} \\end{gathered}` });
    }
  } else {
    // w = u^a v^b / s^c con |w| ∈ {1, 2, 4}.
    let u = BASES[0], v = BASES[4], s = BASES[5], a = 2, b = 1, c = 1, L2 = 0, deg = 0;
    for (let k = 0; k < 500; k++) {
      [u, v, s] = r.sample(BASES, 3);
      a = r.int(2, 4); b = r.int(1, 3); c = r.int(1, 3);
      const iu = baseInfo(u), iv = baseInfo(v), is = baseInfo(s);
      L2 = iu.L2 * a + iv.L2 * b - is.L2 * c;
      deg = iu.deg * a + iv.deg * b - is.deg * c;
      if ([0, 2, 4].includes(L2) && nd(deg) % 90 !== 0) break;
    }
    const iu = baseInfo(u), iv = baseInfo(v), is = baseInfo(s);
    const R = pow2(L2), W = nd(deg);
    places = [
      { name: 'A', tex: 'w', what: 'w', r: R, deg: W },
      { name: 'B', tex: '\\bar{w}', what: 'el conjugado w̄', r: R, deg: nd(-W) },
    ];
    display = `w = \\dfrac{${bPow(u, a)}${bPow(v, b)}}{${bPow(s, c)}}`;
    prompt = 'Sin desarrollar las potencias, ubica $w$ (punto $A$) y su conjugado $\\bar{w}$ (punto $B$) en la cuadrícula polar.';
    hints = ['Pasa cada base a forma polar. Los módulos se multiplican (y se dividen en el denominador); los argumentos se suman (y se restan los del denominador), cada uno multiplicado por su exponente.', 'Reduce el argumento final a $[0^{\\circ}, 360^{\\circ})$ sumando o restando vueltas completas.'];
    const row = (z: CS, info: { r: Surd; deg: number }) => `${z.tex()}: \\\\ r = ${info.r.tex()},\\ \\theta = ${degTex(info.deg)}`;
    const sg = (k: number, dd: number, first = false) => `${first ? (dd < 0 ? '-' : '') : dd < 0 ? ' - ' : ' + '}${k}\\cdot ${degTex(Math.abs(dd))}`;
    steps.push(
      { text: 'Forma polar de cada base (módulo y argumento):', math: `\\begin{gathered} ${[row(u, iu), row(v, iv), row(s, is)].join(' \\\\[4pt] ')} \\end{gathered}` },
      { text: 'Módulo: los del numerador se multiplican y el del denominador divide, cada uno elevado a su exponente.', math: `|w| = \\dfrac{${rPow(iu.r, a)}\\cdot ${rPow(iv.r, b)}}{${rPow(is.r, c)}} = ${R.tex()}` },
      { text: 'Argumento: se suman los del numerador y se resta el del denominador, cada uno por su exponente.', math: `\\begin{gathered} \\arg w = ${sg(a, iu.deg, true)}${sg(b, iv.deg)} \\\\ ${sg(c, -is.deg)} = ${degTex(deg)}${deg !== W ? ` \\equiv ${degTex(W)}` : ''} \\end{gathered}` },
      { text: 'El conjugado tiene el mismo módulo y el argumento opuesto.', math: `\\begin{aligned} w &= ${expTex(R, norm02(tOf(W)))}${coordStep(places[0]).replace(' = ', ' \\\\ &= ')} \\\\ \\bar{w} &= ${expTex(R, norm02(tOf(-W)))}${coordStep(places[1]).replace(' = ', ' \\\\ &= ')} \\end{aligned}` },
    );
  }

  // Ventana a la medida: con módulos de a lo más 2 se ve más grande (y los rótulos no se enciman).
  const rmax = Math.max(...places.map(p => p.r.toNumber()));
  if (rmax <= 2) box.splice(0, 4, -3.5, 3.5, -3.5, 3.5);
  const pts = places.map(p => polarPt(p.r.toNumber(), p.deg));
  const targets: GraphTarget[] = places.map((p, i) => ({ t: 'point', names: [p.name], p: pts[i], what: p.what }));
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, polar: { dr: 1, deg: 15 }, axes: AX, targets, label: 'Plano complejo' };
  const lab = (p: PPlace) => p.what.replace(/^el (producto|cociente|conjugado) /, '');
  steps.push({
    text: 'En el plano (cada punto a distancia $r$ del origen y con ángulo $\\theta$):',
    plot: {
      dim: 2, box, axes: AX, rings: ringsTo(rmax <= 2 ? 3 : 4), caption: 'Los puntos en la cuadrícula polar.',
      items: places.flatMap((p, i): PlotItem[] => [{ t: 'vec', from: [0, 0], to: pts[i] }, { t: 'pt', p: pts[i], label: `${p.name} = ${lab(p)}`, mark: true }]),
    },
  });
  return {
    ...base, prompt, ...(display ? { display } : {}), answer,
    answerTex: `\\begin{gathered} ${places.map(p => `${p.tex}:\\ r = ${p.r.tex()},\\ \\theta = ${degTex(p.deg)}`).join(' \\\\ ')} \\end{gathered}`,
    hints, steps,
  };
}

// ===================== c-rootsg: dibujar las raíces n-ésimas (cuadrícula polar) =====================

export const complexRootsPlot: Generator = {
  id: 'c-rootsg', topic: 'complex', title: 'Dibuja las raíces n-ésimas',
  description: 'Dibujar las n raíces de un complejo en la cuadrícula polar: todas tienen el mismo módulo y están separadas por 360°/n, así que son los vértices de un polígono regular. Incluye las raíces de la unidad y ecuaciones que hay que despejar.',
  generate(r, t, seed) { return buildRootsPlot(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildRootsPlot(r, 1, seed); },
};

function buildRootsPlot(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'c-rootsg', seed, difficulty: d };
  let n = 3, s = 1, phi = 0;
  const ok = (nn: number, ph: number, st: number) => (ph / nn) % st === 0 && (360 / nn) % st === 0;
  for (let k = 0; k < 400; k++) {
    if (d === 1) { n = r.pick([2, 3, 4]); s = r.pick([1, 2]); phi = r.pick([0, 90, 180, 270]); }
    else if (d === 2) { n = r.pick([3, 4, 6]); s = r.pick([1, 2]); phi = r.pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]); }
    else if (d === 3) { n = r.pick([3, 4, 6, 8]); s = n === 8 ? 1 : r.pick([1, 2]); phi = r.pick([0, 45, 60, 90, 120, 135, 180, 225, 240, 270, 300, 315]); }
    else { n = r.pick([5, 5, 6, 8]); s = n === 6 ? 2 : r.pick([1, 2]); phi = r.pick([0, 90, 180, 270, 120, 240]); }
    const st = n === 5 ? 18 : 15;
    if (!ok(n, phi, st)) continue;
    if (d === 2 && phi % 90 === 0 && r.bool(0.7)) continue; // en Normal, sobre todo fuera de los ejes
    if (d === 1 && n === 2 && phi === 0 && r.bool(0.7)) continue;
    break;
  }
  const deg = n === 5 ? 18 : 15;
  const R = Surd.rat(s ** n);
  const w = fromPolar(R, tOf(phi))!;
  const steps: Step[] = [];
  let display = `z^{${n}} = ${w.tex()}`;
  if (d >= 3) {
    const al = r.pick([CS.of(1, 1), CS.of(1, -1), CS.of(0, 2), CS.of(-1, 1), CS.of(2, 0), CS.of(0, -1)]);
    const be = al.mul(w);
    if (r.bool() && !be.re.isCompound() && !be.im.isCompound()) {
      display = `${al.re.isZero() || al.im.isZero() ? al.tex() : par(al)}\\,z^{${n}} = ${be.tex()}`;
      steps.push({ text: `Despejamos $z^{${n}}$ dividiendo entre $${al.tex()}$ (multiplicando por el conjugado):`, math: `\\begin{aligned} z^{${n}} &= \\dfrac{${be.tex()}}{${al.tex()}} \\\\ &= ${w.tex()} \\end{aligned}` });
    } else {
      display = `z^{${n}} ${coefTerm(w.neg(), '')} = 0`;
      steps.push({ text: 'Despejamos:', math: `z^{${n}} = ${w.tex()}` });
    }
  }
  const pol = toPolarSteps(w, 'w');
  steps.push(...pol.steps);
  const p0 = Math.round(pol.t.toNumber() * 180); // argumento principal, en grados
  const degs = Array.from({ length: n }, (_, k) => nd(p0 / n + (360 * k) / n));
  const ts = Array.from({ length: n }, (_, k) => norm02(pol.t.add(q(2 * k)).div(q(n))));
  steps.push({
    text: `Por De Moivre, las ${n} raíces tienen el mismo módulo $\\sqrt[${n}]{${R.tex()}} = ${s}$ y sus argumentos van de $\\frac{360^{\\circ}}{${n}} = ${degTex(360 / n)}$ en $${degTex(360 / n)}$ (con $k = 0, \\dots, ${n - 1}$):`,
    math: `\\begin{aligned} \\theta_k &= \\dfrac{${degTex(p0)} + k\\cdot 360^{\\circ}}{${n}} \\\\ &= ${degTex(p0 / n)} + k\\cdot ${degTex(360 / n)} \\end{aligned}`,
  });
  // La forma binómica solo si es corta (sin raíces anidadas como \\frac{\\sqrt{6} - \\sqrt{2}}{4}).
  const rows = degs.map((dg, k) => { const zk = fromPolar(Surd.rat(s), ts[k]); const short = zk && !zk.re.isCompound() && !zk.im.isCompound(); return `z_{${k}} &= ${expTex(Surd.rat(s), ts[k])}\\ (${degTex(dg)})${short ? ` = ${zk!.tex()}` : ''}`; });
  steps.push({ text: `Las raíces (con argumento en $[0^{\\circ}, 360^{\\circ})$)${n === 5 ? '; con $n = 5$ las coordenadas no son exactas con raíces cuadradas, por eso se quedan en forma exponencial' : ''}:`, math: `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}` });
  const pts = degs.map(dg => polarPt(s, dg));
  const names = degs.map((_, k) => `Z_${k}`);
  const target: GraphTarget = { t: 'pointset', names, ps: pts, what: `las ${n} raíces`, polygon: true };
  const box = [-3.5, 3.5, -3.5, 3.5];
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, polar: { dr: 1, deg }, axes: AX, targets: [target], label: 'Plano complejo' };
  const order = degs.map((dg, k) => [dg, k]).sort((a, b) => a[0] - b[0]);
  steps.push({
    text: `Son los vértices de un polígono regular de ${n} lados inscrito en la circunferencia de radio ${s}:`,
    plot: {
      dim: 2, box, axes: AX, rings: ringsTo(3), caption: `Las ${n} raíces: un polígono regular de ${n} lados.`,
      items: [
        { t: 'path', pts: order.map(([, k]) => pts[k]), closed: true, fill: true, mark: true },
        ...pts.map((p, k): PlotItem => ({ t: 'pt', p, label: `z${subs(k)}`, mark: true })),
      ],
    },
  });
  return {
    ...base,
    prompt: `Dibuja en la cuadrícula polar las ${n} raíces de la ecuación: coloca los puntos $Z_0, \\ldots, Z_{${n - 1}}$ (en cualquier orden). La cuadrícula tiene circunferencias de radio 1, 2, 3 y rayos cada ${deg}°.`,
    display,
    answer,
    answerTex: `\\begin{gathered} |z_k| = ${s} \\\\ \\theta_k = ${degTex(p0 / n < 0 ? nd(p0 / n) : p0 / n)} + k\\cdot ${degTex(360 / n)} \\end{gathered}`,
    hints: [
      'Escribe el lado derecho en forma polar $Re^{i\\varphi}$: las raíces tienen módulo $\\sqrt[n]{R}$.',
      `Una raíz tiene argumento $\\varphi/n$; las demás se obtienen sumando $360^{\\circ}/n$ cada vez: forman un polígono regular.`,
    ],
    steps,
  };
}
