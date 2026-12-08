// Coordenadas cilíndricas y esféricas (Unidad 6 de la guía oficial, segunda parte): conversión de puntos entre
// cartesianas, cilíndricas (r, θ, z) y esféricas (ρ, θ, φ), con φ medido desde el eje z positivo, y conversión de
// ecuaciones de superficies (cilindros, conos, paraboloides, esferas y planos) en los dos sentidos; en Difícil,
// esferas que no están centradas en el origen (centro y radio a partir de la ecuación en esféricas o cilíndricas).
import type { AnswerSpec, ChoiceOption, Difficulty, Exercise, Generator, PlotItem, PlotSpec, Step } from '../../types';
import type { Rng } from '../../rng';
import { Surd } from '../../../core/numbers/surd';
import { type Base, multiExercise, q, pt, part, vecAns, realAns, dec, comb, sqrtTex, plot3, fit3, gcd } from '../shared';
import { angT, cosD, degT, nd, rad, sinD, toPolarSteps, mobileSteps } from '../polar';

const NICE = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
const PHI = [30, 45, 60, 90, 120, 135, 150];
const PS = (s: Surd) => (s.sign() < 0 ? `\\left(${s.tex()}\\right)` : s.tex());
const P = (v: number) => (v < 0 ? `\\left(${v}\\right)` : String(v));
const cf = (a: number) => (a === 1 ? '' : a === -1 ? '-' : String(a));
const CYL = 'x = r\\cos\\theta,\\quad y = r\\sin\\theta,\\quad z = z';
const SPH = 'x = \\rho\\sin\\varphi\\cos\\theta,\\quad y = \\rho\\sin\\varphi\\sin\\theta,\\quad z = \\rho\\cos\\varphi';
const THEN = ' \\;\\Rightarrow\\; ';

// ——— Dibujos en el espacio (alambre) ———

const ring = (c: number[], R: number, plane: 'xy' | 'xz' | 'yz' = 'xy'): number[][] => Array.from({ length: 73 }, (_, k) => {
  const t = (2 * Math.PI * k) / 72, a = R * Math.cos(t), b = R * Math.sin(t);
  return plane === 'xy' ? [c[0] + a, c[1] + b, c[2]] : plane === 'xz' ? [c[0] + a, c[1], c[2] + b] : [c[0], c[1] + a, c[2] + b];
});
const sphereWire = (c: number[], R: number): PlotItem[] => [
  { t: 'path', pts: ring(c, R, 'xy'), closed: true, mark: true }, { t: 'path', pts: ring(c, R, 'xz'), closed: true, mark: true }, { t: 'path', pts: ring(c, R, 'yz'), closed: true, mark: true },
  { t: 'path', pts: ring([c[0], c[1], c[2] + R / 2], (R * Math.sqrt(3)) / 2), closed: true, dash: true }, { t: 'path', pts: ring([c[0], c[1], c[2] - R / 2], (R * Math.sqrt(3)) / 2), closed: true, dash: true },
];
const cylWire = (cx: number, cy: number, R: number, h: number): PlotItem[] => [
  ...[-h, 0, h].map((z): PlotItem => ({ t: 'path', pts: ring([cx, cy, z], R), closed: true, mark: z !== 0, dash: z === 0 })),
  ...[0, 90, 180, 270].map((dg): PlotItem => ({ t: 'path', pts: [[cx + R * Math.cos(rad(dg)), cy + R * Math.sin(rad(dg)), -h], [cx + R * Math.cos(rad(dg)), cy + R * Math.sin(rad(dg)), h]] })),
];
const coneWire = (k: number, h: number): PlotItem[] => [
  ...[h / 2, h].map((z): PlotItem => ({ t: 'path', pts: ring([0, 0, z], z / k), closed: true, mark: z === h })),
  ...[0, 90, 180, 270].map((dg): PlotItem => ({ t: 'path', pts: [[0, 0, 0], [(h / k) * Math.cos(rad(dg)), (h / k) * Math.sin(rad(dg)), h]] })),
];
const parabWire = (k: number, R: number): PlotItem[] => [
  ...[R / 2, R].map((rr): PlotItem => ({ t: 'path', pts: ring([0, 0, k * rr * rr], rr), closed: true, mark: rr === R })),
  ...['xz', 'yz'].map((pl): PlotItem => ({ t: 'path', pts: Array.from({ length: 41 }, (_, i) => { const u = -R + (2 * R * i) / 40; return pl === 'xz' ? [u, 0, k * u * u] : [0, u, k * u * u]; }) })),
];
const planeWire = (a: number, s: number): PlotItem[] => [{ t: 'path', pts: [[-s, -s, a], [s, -s, a], [s, s, a], [-s, s, a]], closed: true, fill: true, mark: true }];
const fig3 = (items: PlotItem[], extra: number[][] = []): PlotSpec => {
  const all = [...items.flatMap(it => (it.t === 'path' ? it.pts : it.t === 'pt' ? [it.p] : [])), ...extra];
  return plot3(fit3(all), items);
};

// ===================== gcc-pt: puntos en cilíndricas y esféricas =====================

export const coordPoints: Generator = {
  id: 'gcc-pt', topic: 'coords3d', title: 'Puntos en cilíndricas y esféricas',
  description: 'Pasar puntos entre coordenadas cartesianas, cilíndricas $(r, \\theta, z)$ y esféricas $(\\rho, \\theta, \\varphi)$ (con $\\varphi$ medido desde el eje $z$ positivo): valores exactos con ángulos notables, de cilíndricas a esféricas y al revés, y con calculadora cuando los ángulos no son notables.',
  generate(r, t, seed) { return mobileSteps(buildPoints(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildPoints(r, 1, seed)); },
};

/** Punto con ángulos notables en esféricas y sus coordenadas exactas en las otras dos. */
function sphPoint(r: Rng, phis = PHI.filter(p => p !== 90)) {
  const rho = r.pick([2, 4, 6]), th = r.pick([...NICE, 0, 90, 180, 270]), ph = r.pick(phis);
  const R = Surd.rat(rho);
  const rc = R.mul(sinD(ph)), z = R.mul(cosD(ph));
  return { rho, th, ph, rc, z, x: rc.mul(cosD(th)), y: rc.mul(sinD(th)) };
}
const cylT = (rc: string, th: number, z: string) => `\\left(${rc},\\ ${angT(th)},\\ ${z}\\right)`;
const sphT = (rho: string | number, th: number, ph: number) => `\\left(${rho},\\ ${angT(th)},\\ ${angT(ph)}\\right)`;
const cylAns = (rc: string, th: number | string, z: string, label: string, approx?: number): AnswerSpec => ({ kind: 'vector', target: [rc, typeof th === 'number' ? angT(th) : th, z], label, noun: 'punto', coords: 'cyl', ...(approx ? { approx } : {}) });
const sphAns = (rho: string, th: number | string, ph: number | string, label: string, approx?: number): AnswerSpec => ({ kind: 'vector', target: [rho, typeof th === 'number' ? angT(th) : th, typeof ph === 'number' ? angT(ph) : ph], label, noun: 'punto', coords: 'sph', ...(approx ? { approx } : {}) });
const phiSteps = (zS: Surd, rho: number, ph: number): Step => {
  const c = zS.mul(Surd.rat(q(1, rho)));
  return { text: `Ángulo desde el eje $z$ positivo ($0 \\le \\varphi \\le \\pi$):`, math: `\\cos\\varphi = \\frac{z}{\\rho} = \\frac{${zS.tex()}}{${rho}} = ${c.tex()}${THEN}\\varphi = ${angT(ph)}` };
};

function buildPoints(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gcc-pt', seed, difficulty: d };
  const hint = `Cilíndricas: $${CYL}$. Esféricas: $${SPH}$, con $\\rho = \\sqrt{x^2 + y^2 + z^2}$ y $\\cos\\varphi = \\frac{z}{\\rho}$.`;
  if (d === 1) {
    // Cilíndricas → cartesianas y cartesianas → cilíndricas.
    const rA = r.int(1, 6), thA = r.pick(NICE), zA = r.int(-5, 5);
    const xA = Surd.rat(rA).mul(cosD(thA)), yA = Surd.rat(rA).mul(sinD(thA));
    const thB = r.pick([45, 135, 225, 315, 30, 150, 210, 330]), k = r.int(1, 3), zB = r.nz(-5, 5);
    const RB = thB % 45 === 0 && thB % 90 !== 0 ? Surd.sqrtInt(2n, q(k)) : Surd.rat(2 * k);
    const xB = RB.mul(cosD(thB)), yB = RB.mul(sinD(thB));
    const A = [xA.toNumber(), yA.toNumber(), zA], B = [xB.toNumber(), yB.toNumber(), zB];
    return multiExercise(base, {
      prompt: 'Da las coordenadas cartesianas del punto $A$, dado en cilíndricas $(r, \\theta, z)$, y unas coordenadas cilíndricas del punto $B$, dado en cartesianas (con $r \\ge 0$ y $0 \\le \\theta < 2\\pi$).',
      given: [`$A${cylT(String(rA), thA, String(zA))}$ en cilíndricas`, `$B${pt(xB.tex(), yB.tex(), zB)}$ en cartesianas`],
      parts: [
        part('a', 'Cartesianas de $A$', 'Coordenadas cartesianas de $A$', vecAns([xA.tex(), yA.tex(), String(zA)], 'Cartesianas de $A$', { noun: 'punto' }), pt(xA.tex(), yA.tex(), zA)),
        part('b', 'Cilíndricas de $B$', 'Coordenadas cilíndricas de $B$', cylAns(RB.tex(), thB, String(zB), 'Cilíndricas de $B$'), cylT(RB.tex(), thB, String(zB))),
      ],
      hints: [hint, 'Las cilíndricas son las polares del plano $xy$ más la altura $z$, que no cambia.'],
      steps: [
        { text: 'Las coordenadas cilíndricas son polares en el plano $xy$ más la altura:', math: CYL },
        { text: 'Para $A$:', math: `\\begin{aligned} x &= ${rA === 1 ? '' : rA}\\cos ${angT(thA)} = ${rA === 1 ? '' : `${rA}\\cdot `}${rA === 1 ? cosD(thA).tex() : PS(cosD(thA))} = ${xA.tex()} \\\\ y &= ${rA === 1 ? '' : rA}\\sin ${angT(thA)} = ${rA === 1 ? '' : `${rA}\\cdot `}${rA === 1 ? sinD(thA).tex() : PS(sinD(thA))} = ${yA.tex()} \\\\ z &= ${zA} \\end{aligned}` },
        ...toPolarSteps(xB, yB, RB, thB, 'B', 'Para $B$, la distancia al eje $z$ (solo cuentan $x$ y $y$):'),
        { text: 'La altura se queda igual:', math: `z = ${zB}${THEN}B = ${cylT(RB.tex(), thB, String(zB))}` },
        { text: 'Los dos puntos:', plot: fig3([{ t: 'pt', p: A, label: 'A', mark: true }, { t: 'path', pts: [[0, 0, 0], [A[0], A[1], 0], A], dash: true }, { t: 'pt', p: B, label: 'B', mark: true }, { t: 'path', pts: [[0, 0, 0], [B[0], B[1], 0], B], dash: true }]) },
      ],
    });
  }
  if (d === 2) {
    // Esféricas → cartesianas y cartesianas → esféricas.
    const S1 = sphPoint(r, PHI), S2 = sphPoint(r);
    const A = [S1.x.toNumber(), S1.y.toNumber(), S1.z.toNumber()], B = [S2.x.toNumber(), S2.y.toNumber(), S2.z.toNumber()];
    const xy2 = S2.x.mul(S2.x).add(S2.y.mul(S2.y));
    return multiExercise(base, {
      prompt: 'Da las coordenadas cartesianas del punto $A$, dado en esféricas $(\\rho, \\theta, \\varphi)$ con $\\varphi$ medido desde el eje $z$ positivo, y unas coordenadas esféricas del punto $B$, dado en cartesianas.',
      given: [`$A${sphT(S1.rho, S1.th, S1.ph)}$ en esféricas`, `$B${pt(S2.x.tex(), S2.y.tex(), S2.z.tex())}$ en cartesianas`],
      parts: [
        part('a', 'Cartesianas de $A$', 'Coordenadas cartesianas de $A$', vecAns([S1.x.tex(), S1.y.tex(), S1.z.tex()], 'Cartesianas de $A$', { noun: 'punto' }), pt(S1.x.tex(), S1.y.tex(), S1.z.tex())),
        part('b', 'Esféricas de $B$', 'Coordenadas esféricas de $B$', sphAns(String(S2.rho), S2.th, S2.ph, 'Esféricas de $B$'), sphT(S2.rho, S2.th, S2.ph)),
      ],
      hints: [hint, 'Primero $r = \\rho\\sin\\varphi$ (la distancia al eje $z$); después $x = r\\cos\\theta$, $y = r\\sin\\theta$.'],
      steps: [
        { text: 'Fórmulas de las esféricas:', math: SPH },
        { text: `Para $A$, conviene calcular primero $r = \\rho\\sin\\varphi$ y $z = \\rho\\cos\\varphi$:`, math: `\\begin{aligned} r &= ${S1.rho}\\sin ${angT(S1.ph)} = ${S1.rc.tex()} \\\\ z &= ${S1.rho}\\cos ${angT(S1.ph)} = ${S1.z.tex()} \\\\ x &= r\\cos\\theta = ${PS(S1.rc)}\\cdot ${PS(cosD(S1.th))} = ${S1.x.tex()} \\\\ y &= r\\sin\\theta = ${PS(S1.rc)}\\cdot ${PS(sinD(S1.th))} = ${S1.y.tex()} \\end{aligned}` },
        { text: 'Para $B$, la distancia al origen:', math: `\\begin{aligned} \\rho &= \\sqrt{x^2 + y^2 + z^2} \\\\ &= \\sqrt{${xy2.tex()} + ${S2.z.mul(S2.z).tex()}} = ${S2.rho} \\end{aligned}` },
        ...toPolarSteps(S2.x, S2.y, S2.rc, S2.th, 'B').slice(1),
        phiSteps(S2.z, S2.rho, S2.ph),
        { text: 'Los dos puntos:', plot: fig3([{ t: 'pt', p: A, label: 'A', mark: true }, { t: 'path', pts: [[0, 0, 0], A], dash: true }, { t: 'pt', p: B, label: 'B', mark: true }, { t: 'path', pts: [[0, 0, 0], B], dash: true }]) },
      ],
    });
  }
  if (d === 3) {
    // Cilíndricas ↔ esféricas.
    const S1 = sphPoint(r), S2 = sphPoint(r);
    const A = [S1.x.toNumber(), S1.y.toNumber(), S1.z.toNumber()], B = [S2.x.toNumber(), S2.y.toNumber(), S2.z.toNumber()];
    return multiExercise(base, {
      prompt: 'El punto $A$ está dado en cilíndricas $(r, \\theta, z)$ y el punto $B$ en esféricas $(\\rho, \\theta, \\varphi)$, con $\\varphi$ desde el eje $z$ positivo. Da $A$ en esféricas y $B$ en cilíndricas.',
      given: [`$A${cylT(S1.rc.tex(), S1.th, S1.z.tex())}$ en cilíndricas`, `$B${sphT(S2.rho, S2.th, S2.ph)}$ en esféricas`],
      parts: [
        part('a', 'Esféricas de $A$', 'Coordenadas esféricas de $A$', sphAns(String(S1.rho), S1.th, S1.ph, 'Esféricas de $A$'), sphT(S1.rho, S1.th, S1.ph)),
        part('b', 'Cilíndricas de $B$', 'Coordenadas cilíndricas de $B$', cylAns(S2.rc.tex(), S2.th, S2.z.tex(), 'Cilíndricas de $B$'), cylT(S2.rc.tex(), S2.th, S2.z.tex())),
      ],
      hints: ['Las dos usan el mismo $\\theta$. En el semiplano que contiene al eje $z$ y al punto, $r$ y $z$ son los catetos de un triángulo rectángulo con hipotenusa $\\rho$ y ángulo $\\varphi$ en el origen.', '$\\rho = \\sqrt{r^2 + z^2}$, $\\cos\\varphi = \\frac{z}{\\rho}$; y al revés, $r = \\rho\\sin\\varphi$, $z = \\rho\\cos\\varphi$.'],
      steps: [
        { text: 'El ángulo $\\theta$ es el mismo en los dos sistemas. Para $A$:', math: `\\rho = \\sqrt{r^2 + z^2} = \\sqrt{${S1.rc.mul(S1.rc).tex()} + ${S1.z.mul(S1.z).tex()}} = ${S1.rho}` },
        phiSteps(S1.z, S1.rho, S1.ph),
        { text: 'Para $B$:', math: `\\begin{aligned} r &= \\rho\\sin\\varphi = ${S2.rho}\\sin ${angT(S2.ph)} = ${S2.rc.tex()} \\\\ z &= \\rho\\cos\\varphi = ${S2.rho}\\cos ${angT(S2.ph)} = ${S2.z.tex()} \\end{aligned}` },
        { text: 'Los dos puntos:', plot: fig3([{ t: 'pt', p: A, label: 'A', mark: true }, { t: 'path', pts: [[0, 0, 0], A, [A[0], A[1], 0], [0, 0, 0]], dash: true }, { t: 'pt', p: B, label: 'B', mark: true }, { t: 'path', pts: [[0, 0, 0], B, [B[0], B[1], 0], [0, 0, 0]], dash: true }]) },
      ],
    });
  }
  // Difícil: cartesianas enteras → esféricas y cilíndricas con calculadora.
  let x = 0, y = 0, z = 0;
  do { x = r.nz(-5, 5); y = r.nz(-5, 5); z = r.nz(-5, 5); } while (Math.abs(x) === Math.abs(y) || gcd(gcd(x, y), z) > 1);
  const rho2 = x * x + y * y + z * z, r2 = x * x + y * y;
  const rhoT = sqrtTex(rho2), rT = sqrtTex(r2);
  let th = Math.atan2(y, x); if (th < 0) th += 2 * Math.PI;
  const ph = Math.acos(z / Math.sqrt(rho2));
  const thDeg = (th * 180) / Math.PI, phDeg = (ph * 180) / Math.PI;
  const quad = x > 0 && y > 0 ? '\\alpha' : x < 0 && y > 0 ? '\\pi - \\alpha' : x < 0 ? '\\pi + \\alpha' : '2\\pi - \\alpha';
  const alpha = Math.atan(Math.abs(y / x));
  const Pp = [x, y, z];
  return multiExercise(base, {
    prompt: 'Da las coordenadas esféricas y las cilíndricas del punto $P$ (ángulos en radianes o en grados, con dos decimales; $\\varphi$ desde el eje $z$ positivo).',
    given: [`$P${pt(x, y, z)}$`],
    parts: [
      part('s', 'Esféricas de $P$', 'Coordenadas esféricas de $P$', sphAns(rhoT, dec(th, 6), dec(ph, 6), 'Esféricas de $P$', 0.01), `\\left(${rhoT},\\ ${dec(th)},\\ ${dec(ph)}\\right)`),
      part('c', 'Cilíndricas de $P$', 'Coordenadas cilíndricas de $P$', cylAns(rT, dec(th, 6), String(z), 'Cilíndricas de $P$', 0.01), `\\left(${rT},\\ ${dec(th)},\\ ${z}\\right)`),
    ],
    hints: [hint, 'Para $\\theta$, ubica el cuadrante de $(x, y)$; para $\\varphi$ usa $\\cos^{-1}$, que ya da un ángulo entre $0$ y $\\pi$.'],
    steps: [
      { text: 'Distancias al origen y al eje $z$:', math: `\\begin{aligned} \\rho &= \\sqrt{${P(x)}^{2} + ${P(y)}^{2} + ${P(z)}^{2}} = ${rhoT} \\\\ r &= \\sqrt{${P(x)}^{2} + ${P(y)}^{2}} = ${rT} \\end{aligned}` },
      { text: `Ángulo $\\theta$: referencia $\\alpha = \\tan^{-1}\\left|\\frac{${y}}{${x}}\\right| \\approx ${dec(alpha, 4)}$; $(x, y)$ está en el ${x > 0 ? (y > 0 ? 'primer' : 'cuarto') : y > 0 ? 'segundo' : 'tercer'} cuadrante:`, math: `\\theta = ${quad} \\approx ${dec(th)}\\ (${dec(thDeg)}^{\\circ})` },
      { text: 'Ángulo $\\varphi$ desde el eje $z$:', math: `\\begin{aligned} \\varphi &= \\cos^{-1}\\frac{z}{\\rho} = \\cos^{-1}\\frac{${z}}{${rhoT}} \\\\ &\\approx ${dec(ph)}\\ (${dec(phDeg)}^{\\circ}) \\end{aligned}` },
      { text: 'Resultado:', math: `\\text{esféricas: } \\left(${rhoT},\\ ${dec(th)},\\ ${dec(ph)}\\right),\\qquad \\text{cilíndricas: } \\left(${rT},\\ ${dec(th)},\\ ${z}\\right)` },
      { text: 'El punto, su proyección en el plano $xy$ y su distancia al origen:', plot: fig3([{ t: 'pt', p: Pp, label: 'P', mark: true }, { t: 'path', pts: [[0, 0, 0], Pp], dash: true }, { t: 'path', pts: [[0, 0, 0], [x, y, 0], Pp], dash: true }]) },
    ],
  });
}

// ===================== gcc-eq: ecuaciones de superficies =====================

const SURF: ChoiceOption[] = [{ id: 'sph', label: 'Esfera' }, { id: 'cyl', label: 'Cilindro circular' }, { id: 'cone', label: 'Cono' }, { id: 'par', label: 'Paraboloide' }, { id: 'plane', label: 'Plano' }];
const surfName = (id: string) => SURF.find(o => o.id === id)!.label;
const US = [0.3, 1.1, 1.9, 2.7, 3.5, 4.3, 5.1, 5.9];
const VS = [-1.7, -0.6, 0.4, 1.3, 2.2];
/** Pares (u, v) de muestra. */
const UV = US.flatMap((u, i) => [[u, VS[i % VS.length]], [u, VS[(i + 2) % VS.length]]]);
const WS = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8];
const UW = US.flatMap((u, i) => [[u, WS[i % WS.length]], [u, WS[(i + 3) % WS.length]]]);

interface Surface {
  kind: string; cyl?: string; sph?: string; cart: string;
  /** puntos en cada sistema */ ptsCyl?: number[][]; ptsSph?: number[][]; ptsCart: number[][];
  /** pasos: de cilíndricas o esféricas a cartesianas */ toCart: Step[];
  /** de cartesianas a cilíndricas o esféricas */ fromCart: { cyl?: string; sph?: string };
  wire: PlotItem[]; center?: number[]; radius?: string;
}
const cylToCart = (p: number[]) => [p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1]), p[2]];
const sphToCart = (p: number[]) => [p[0] * Math.sin(p[2]) * Math.cos(p[1]), p[0] * Math.sin(p[2]) * Math.sin(p[1]), p[0] * Math.cos(p[2])];

function surface(r: Rng, id: string): Surface {
  switch (id) {
    case 'cylR': {
      const a = r.int(1, 5);
      const ptsCyl = UV.map(([u, v]) => [a, u, v]);
      return { kind: 'cyl', cyl: `r = ${a}`, sph: `\\rho\\sin\\varphi = ${a}`, cart: `x^{2} + y^{2} = ${a * a}`, ptsCyl, ptsSph: UW.map(([u, w]) => [a / Math.sin(w), u, w]), ptsCart: ptsCyl.map(cylToCart),
        toCart: [{ text: 'Elevamos al cuadrado y usamos $r^2 = x^2 + y^2$; $z$ no aparece, así que puede valer cualquier cosa:', math: `r^{2} = ${a * a}${THEN}x^{2} + y^{2} = ${a * a}` }],
        fromCart: { cyl: `r^{2} = ${a * a}${THEN}r = ${a}`, sph: `\\rho^{2}\\sin^{2}\\varphi = ${a * a}${THEN}\\rho\\sin\\varphi = ${a}` }, wire: cylWire(0, 0, a, 3) };
    }
    case 'parab': {
      const k = r.pick([1, 1, 2, -1]);
      const ptsCyl = UV.map(([u, v]) => [Math.abs(v) + 0.3, u, k * (Math.abs(v) + 0.3) ** 2]);
      return { kind: 'par', cyl: `z = ${cf(k)}r^{2}`, cart: `z = ${k === 1 ? 'x^{2} + y^{2}' : `${cf(k)}\\left(x^{2} + y^{2}\\right)`}`, ptsCyl, ptsCart: ptsCyl.map(cylToCart),
        toCart: [{ text: 'Con $r^2 = x^2 + y^2$:', math: `z = ${k === 1 ? 'x^{2} + y^{2}' : `${cf(k)}\\left(x^{2} + y^{2}\\right)`}` }, { text: `Las secciones horizontales son circunferencias y las verticales parábolas que abren hacia ${k > 0 ? 'arriba' : 'abajo'}: un paraboloide circular.` }],
        fromCart: { cyl: `z = ${cf(k)}r^{2}` }, wire: parabWire(k, k === 2 ? 1.5 : 2) };
    }
    case 'cone': {
      const k = r.pick([1, 2, 3]);
      const ptsCyl = UV.map(([u, v]) => [Math.abs(v) + 0.3, u, k * (Math.abs(v) + 0.3)]);
      return { kind: 'cone', cyl: `z = ${cf(k)}r`, cart: `z^{2} = ${k === 1 ? 'x^{2} + y^{2}' : `${k * k}\\left(x^{2} + y^{2}\\right)`}`, ptsCyl, ptsCart: ptsCyl.map(cylToCart),
        toCart: [{ text: 'Elevamos al cuadrado ($z \\ge 0$, porque $r \\ge 0$) y usamos $r^2 = x^2 + y^2$:', math: `z^{2} = ${k * k === 1 ? '' : k * k}r^{2}${THEN}z^{2} = ${k === 1 ? 'x^{2} + y^{2}' : `${k * k}\\left(x^{2} + y^{2}\\right)`}` }, { text: 'Es la mitad superior de un cono con vértice en el origen.' }],
        fromCart: { cyl: `z = ${cf(k)}r` }, wire: coneWire(k, 3) };
    }
    case 'cylC': {
      const a = r.nz(-3, 3), f = r.pick(['cos', 'sin'] as const), v = f === 'cos' ? 'x' : 'y';
      const ptsCyl = UV.map(([u, w]) => [2 * a * (f === 'cos' ? Math.cos(u) : Math.sin(u)), u, w]);
      const cart = `x^{2} + y^{2} = ${comb([[2 * a, v]])}`;
      return { kind: 'cyl', cyl: `r = ${comb([[2 * a, `\\${f}\\theta`]])}`, cart, ptsCyl, ptsCart: ptsCyl.map(cylToCart),
        toCart: [{ text: 'Multiplicamos por $r$:', math: `r^{2} = ${comb([[2 * a, `r\\${f}\\theta`]])}${THEN}${cart}` }, { text: `En el plano $xy$ es la circunferencia de centro $${f === 'cos' ? pt(a, 0) : pt(0, a)}$ y radio $${Math.abs(a)}$; como $z$ es libre, en el espacio es un cilindro circular.` }],
        fromCart: { cyl: `r^{2} = ${comb([[2 * a, `r\\${f}\\theta`]])}${THEN}r = ${comb([[2 * a, `\\${f}\\theta`]])}` }, wire: cylWire(f === 'cos' ? a : 0, f === 'cos' ? 0 : a, Math.abs(a), 3) };
    }
    case 'sphR': {
      const a = r.int(1, 5);
      const ptsSph = UW.map(([u, w]) => [a, u, w]);
      return { kind: 'sph', sph: `\\rho = ${a}`, cyl: `r^{2} + z^{2} = ${a * a}`, cart: `x^{2} + y^{2} + z^{2} = ${a * a}`, ptsSph, ptsCyl: UV.map(([u, v]) => { const zz = (a * v) / 2.5; return [Math.sqrt(a * a - zz * zz), u, zz]; }), ptsCart: ptsSph.map(sphToCart),
        toCart: [{ text: 'Elevamos al cuadrado y usamos $\\rho^2 = x^2 + y^2 + z^2$:', math: `\\rho^{2} = ${a * a}${THEN}x^{2} + y^{2} + z^{2} = ${a * a}` }],
        fromCart: { sph: `\\rho^{2} = ${a * a}${THEN}\\rho = ${a}`, cyl: `r^{2} + z^{2} = ${a * a}` }, wire: sphereWire([0, 0, 0], a), center: [0, 0, 0], radius: String(a) };
    }
    case 'coneP': {
      const ph = r.pick([30, 45, 60]);
      const k2 = ph === 45 ? '' : ph === 30 ? '3' : '';
      const cart = ph === 60 ? '3z^{2} = x^{2} + y^{2}' : `z^{2} = ${k2 ? `${k2}\\left(x^{2} + y^{2}\\right)` : 'x^{2} + y^{2}'}`;
      const cot = ph === 45 ? 1 : ph === 30 ? Math.sqrt(3) : 1 / Math.sqrt(3);
      const ptsSph = UV.map(([u, v]) => [Math.abs(v) + 0.4, u, rad(ph)]);
      const cotT = ph === 45 ? '1' : ph === 30 ? '\\sqrt{3}' : '\\frac{\\sqrt{3}}{3}';
      return { kind: 'cone', sph: `\\varphi = ${angT(ph)}`, cart, ptsSph, ptsCart: ptsSph.map(sphToCart),
        toCart: [{ text: `Todos los puntos forman el mismo ángulo con el eje $z$: $\\tan\\varphi = \\frac{\\sqrt{x^2 + y^2}}{z}$, así que $z = \\sqrt{x^2 + y^2}\\cot\\varphi$ con $\\cot ${angT(ph)} = ${cotT}$:`, math: `z = ${cotT === '1' ? '' : cotT}\\sqrt{x^{2} + y^{2}}${THEN}${cart},\\ z \\ge 0` }, { text: 'Es la mitad superior de un cono con vértice en el origen.' }],
        fromCart: { sph: `\\rho\\cos\\varphi = ${cotT === '1' ? '' : cotT}\\rho\\sin\\varphi${THEN}\\tan\\varphi = ${ph === 45 ? '1' : ph === 30 ? '\\frac{\\sqrt{3}}{3}' : '\\sqrt{3}'}${THEN}\\varphi = ${angT(ph)}` }, wire: coneWire(cot, 3) };
    }
    case 'planeZ': {
      const a = r.nz(-4, 4);
      const ptsSph = UW.filter(([, w]) => Math.cos(w) * a > 0 && Math.abs(Math.cos(w)) > 0.25).map(([u, w]) => [a / Math.cos(w), u, w]);
      return { kind: 'plane', sph: r.bool() ? `\\rho\\cos\\varphi = ${a}` : `\\rho = ${cf(a)}\\sec\\varphi`, cart: `z = ${a}`, ptsSph, ptsCart: ptsSph.map(sphToCart),
        toCart: [{ text: 'Con $z = \\rho\\cos\\varphi$ (y $\\sec\\varphi = \\frac{1}{\\cos\\varphi}$):', math: `\\rho\\cos\\varphi = ${a}${THEN}z = ${a}` }],
        fromCart: { sph: `\\rho\\cos\\varphi = ${a}${THEN}\\rho = ${cf(a)}\\sec\\varphi` }, wire: planeWire(a, 3) };
    }
    case 'sph2': {
      const a = r.nz(-3, 3);
      const ptsSph = UW.map(([u, w]) => [2 * a * Math.cos(w), u, w]);
      const cart = `x^{2} + y^{2} + z^{2} = ${comb([[2 * a, 'z']])}`;
      return { kind: 'sph', sph: `\\rho = ${comb([[2 * a, '\\cos\\varphi']])}`, cart, ptsSph, ptsCart: ptsSph.map(sphToCart),
        toCart: [{ text: 'Multiplicamos por $\\rho$ para formar $\\rho^2$ y $\\rho\\cos\\varphi = z$:', math: `\\rho^{2} = ${comb([[2 * a, '\\rho\\cos\\varphi']])}${THEN}${cart}` }, { text: `Completando el cuadrado: $x^2 + y^2 + (z ${a > 0 ? '-' : '+'} ${Math.abs(a)})^2 = ${a * a}$, la esfera de centro $${pt(0, 0, a)}$ y radio $${Math.abs(a)}$, que pasa por el origen.` }],
        fromCart: { sph: `\\rho^{2} = ${comb([[2 * a, '\\rho\\cos\\varphi']])}${THEN}\\rho = ${comb([[2 * a, '\\cos\\varphi']])}` }, wire: sphereWire([0, 0, a], Math.abs(a)), center: [0, 0, a], radius: String(Math.abs(a)) };
    }
    default: { // cylS: ρ sen φ = a
      const a = r.int(1, 4);
      const ptsSph = UW.map(([u, w]) => [a / Math.sin(w), u, w]);
      return { kind: 'cyl', sph: `\\rho\\sin\\varphi = ${a}`, cyl: `r = ${a}`, cart: `x^{2} + y^{2} = ${a * a}`, ptsSph, ptsCyl: UV.map(([u, v]) => [a, u, v]), ptsCart: ptsSph.map(sphToCart),
        toCart: [{ text: '$\\rho\\sin\\varphi$ es la distancia al eje $z$, $r = \\sqrt{x^2 + y^2}$:', math: `\\rho^{2}\\sin^{2}\\varphi = ${a * a}${THEN}x^{2} + y^{2} = ${a * a}` }],
        fromCart: { sph: `\\rho^{2}\\sin^{2}\\varphi = ${a * a}${THEN}\\rho\\sin\\varphi = ${a}` }, wire: cylWire(0, 0, a, 3) };
    }
  }
}

const eqIn = (sys: 'cyl' | 'sph' | 'cart', target: string, pts: number[][], label: string): AnswerSpec => ({ kind: 'eq', vars: sys === 'cyl' ? ['r', 't', 'z'] : sys === 'sph' ? ['p', 't', 's'] : ['x', 'y', 'z'], target, label, onPts: pts });

export const coordEquations: Generator = {
  id: 'gcc-eq', topic: 'coords3d', title: 'Superficies en cilíndricas y esféricas',
  description: 'Pasar ecuaciones de superficies de cilíndricas o esféricas a cartesianas e identificarlas (cilindros, conos, paraboloides, esferas y planos), escribirlas en cilíndricas o en esféricas a partir de la cartesiana, y en Difícil, el centro y el radio de esferas que no están centradas en el origen.',
  generate(r, t, seed) { return mobileSteps(buildEquations(r, (t + 1) as Difficulty, seed)); },
  generateBasic(r, seed) { return mobileSteps(buildEquations(r, 1, seed)); },
};

function buildEquations(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'gcc-eq', seed, difficulty: d };
  const hint = `Cilíndricas: $${CYL}$, $x^2 + y^2 = r^2$. Esféricas: $${SPH}$, $x^2 + y^2 + z^2 = \\rho^2$.`;
  if (d <= 2) {
    const S = surface(r, r.pick(d === 1 ? ['cylR', 'parab', 'cone', 'cylC'] : ['sphR', 'coneP', 'planeZ', 'sph2', 'cylS']));
    const given = d === 1 ? S.cyl! : S.sph!;
    return multiExercise(base, {
      prompt: `La ecuación está en coordenadas ${d === 1 ? 'cilíndricas $(r, \\theta, z)$' : 'esféricas $(\\rho, \\theta, \\varphi)$, con $\\varphi$ desde el eje $z$ positivo'}. Escríbela en cartesianas e identifica la superficie.`,
      display: given,
      parts: [
        part('e', 'Ecuación cartesiana', 'Ecuación cartesiana (en $x$, $y$, $z$)', eqIn('cart', S.cart, S.ptsCart, 'Ecuación cartesiana'), S.cart),
        part('k', 'Superficie', 'Tipo de superficie', { kind: 'choice', options: SURF, correct: S.kind }, `\\text{${surfName(S.kind)}}`),
      ],
      hints: [hint, d === 1 ? 'Si falta una variable (por ejemplo $z$), la superficie es un cilindro en la dirección de esa variable.' : 'A veces conviene multiplicar los dos lados por $\\rho$ para formar $\\rho^2$ o $\\rho\\cos\\varphi$.'],
      steps: [{ text: 'Fórmulas de cambio de coordenadas:', math: d === 1 ? CYL : SPH }, ...S.toCart, { text: `Es ${S.kind === 'sph' ? 'una esfera' : S.kind === 'cyl' ? 'un cilindro circular' : S.kind === 'cone' ? 'un cono (la mitad superior)' : S.kind === 'par' ? 'un paraboloide' : 'un plano'}:`, plot: fig3(S.wire) }],
    });
  }
  if (d === 3) {
    // Cartesianas → cilíndricas (1) y → esféricas (2).
    const A = surface(r, r.pick(['cylR', 'parab', 'cone', 'cylC'])), B = surface(r, r.pick(['sphR', 'coneP', 'planeZ', 'sph2', 'cylS']));
    const condA = A.kind === 'cone' ? ',\\ z \\ge 0' : '', condB = B.kind === 'cone' ? ',\\ z \\ge 0' : '';
    const ansA = A.fromCart.cyl!.split(THEN).pop()!, ansB = B.fromCart.sph!.split(THEN).pop()!;
    return multiExercise(base, {
      prompt: 'Escribe la superficie $(1)$ en coordenadas cilíndricas y la $(2)$ en esféricas ($\\varphi$ desde el eje $z$ positivo; los ángulos, en radianes). Despeja $r$, $\\rho$ o el ángulo cuando se pueda.',
      given: [`$(1)\\quad ${A.cart}${condA}$`, `$(2)\\quad ${B.cart}${condB}$`],
      parts: [
        part('c', 'En cilíndricas', 'Ecuación de $(1)$ en cilíndricas', eqIn('cyl', ansA, A.ptsCyl!, 'Ecuación en cilíndricas'), ansA),
        part('s', 'En esféricas', 'Ecuación de $(2)$ en esféricas', eqIn('sph', ansB, B.ptsSph!, 'Ecuación en esféricas'), ansB),
      ],
      hints: [hint, 'Busca las combinaciones $x^2 + y^2 = r^2 = \\rho^2\\sin^2\\varphi$, $x^2 + y^2 + z^2 = \\rho^2$ y $z = \\rho\\cos\\varphi$.'],
      steps: [
        { text: '$(1)$ en cilíndricas, con $x^2 + y^2 = r^2$, $x = r\\cos\\theta$, $y = r\\sin\\theta$:', math: A.fromCart.cyl! },
        { text: '$(2)$ en esféricas, con $x^2 + y^2 + z^2 = \\rho^2$, $z = \\rho\\cos\\varphi$, $\\sqrt{x^2 + y^2} = \\rho\\sin\\varphi$:', math: B.fromCart.sph! },
        { text: `$(1)$ es ${A.kind === 'cyl' ? 'un cilindro circular' : A.kind === 'cone' ? 'medio cono' : 'un paraboloide'}:`, plot: fig3(A.wire) },
        { text: `$(2)$ es ${B.kind === 'sph' ? 'una esfera' : B.kind === 'cyl' ? 'un cilindro circular' : B.kind === 'cone' ? 'medio cono' : 'un plano'}:`, plot: fig3(B.wire) },
      ],
    });
  }
  // Difícil: esfera fuera del origen dada en esféricas o cilíndricas → ecuación cartesiana, centro y radio.
  const form = r.pick(['sphZ', 'sphX', 'sphY', 'sphXZ', 'cylXZ'] as const);
  let a = r.nz(-3, 3), b = 0;
  if (form === 'sphXZ' || form === 'cylXZ') { do { b = r.nz(-3, 3); } while (Math.abs(b) === Math.abs(a) && r.bool(0.5)); }
  const c = form === 'sphZ' ? [0, 0, a] : form === 'sphX' ? [a, 0, 0] : form === 'sphY' ? [0, a, 0] : [a, 0, b];
  const R2 = c[0] ** 2 + c[1] ** 2 + c[2] ** 2;
  const given = form === 'sphZ' ? `\\rho = ${comb([[2 * a, '\\cos\\varphi']])}` : form === 'sphX' ? `\\rho = ${comb([[2 * a, '\\sin\\varphi\\cos\\theta']])}` : form === 'sphY' ? `\\rho = ${comb([[2 * a, '\\sin\\varphi\\sin\\theta']])}`
    : form === 'sphXZ' ? `\\rho = ${comb([[2 * a, '\\sin\\varphi\\cos\\theta'], [2 * b, '\\cos\\varphi']])}` : `r^{2} + z^{2} = ${comb([[2 * a, 'r\\cos\\theta'], [2 * b, 'z']])}`;
  const rhs = comb([[2 * c[0], 'x'], [2 * c[1], 'y'], [2 * c[2], 'z']]);
  const cart = `x^{2} + y^{2} + z^{2} = ${rhs}`;
  const radius = sqrtTex(R2);
  const ptsCart = UW.map(([u, w]) => [c[0] + Math.sqrt(R2) * Math.sin(w) * Math.cos(u), c[1] + Math.sqrt(R2) * Math.sin(w) * Math.sin(u), c[2] + Math.sqrt(R2) * Math.cos(w)]);
  const sq = (v: string, h: number) => (h === 0 ? `${v}^{2}` : `\\left(${v} ${h > 0 ? '-' : '+'} ${Math.abs(h)}\\right)^{2}`);
  const ordinary = `${sq('x', c[0])} + ${sq('y', c[1])} + ${sq('z', c[2])} = ${R2}`;
  const isCyl = form === 'cylXZ';
  return multiExercise(base, {
    prompt: `La ecuación, en coordenadas ${isCyl ? 'cilíndricas' : 'esféricas ($\\varphi$ desde el eje $z$ positivo)'}, describe una esfera. Escríbela en cartesianas y da su centro y su radio.`,
    display: given,
    parts: [
      part('e', 'Ecuación cartesiana', 'Ecuación cartesiana (en $x$, $y$, $z$)', eqIn('cart', cart, ptsCart, 'Ecuación cartesiana'), cart),
      part('c', 'Centro', 'Centro de la esfera', vecAns(c, 'Centro', { noun: 'punto' }), pt(...c)),
      part('r', 'Radio', 'Radio de la esfera', realAns(radius, 'Radio'), radius),
    ],
    hints: [hint, isCyl ? 'Sustituye $r^2 = x^2 + y^2$ y $r\\cos\\theta = x$; después completa cuadrados.' : 'Multiplica por $\\rho$: aparecen $\\rho^2 = x^2 + y^2 + z^2$, $\\rho\\sin\\varphi\\cos\\theta = x$, $\\rho\\sin\\varphi\\sin\\theta = y$ y $\\rho\\cos\\varphi = z$. Después completa cuadrados.'],
    steps: [
      isCyl
        ? { text: 'Con $r^2 = x^2 + y^2$ y $r\\cos\\theta = x$:', math: cart }
        : { text: 'Multiplicamos por $\\rho$ y sustituimos:', math: `\\rho^{2} = ${given.replace('\\rho = ', '').replace(/\\sin\\varphi\\cos\\theta/g, '\\rho\\sin\\varphi\\cos\\theta').replace(/\\sin\\varphi\\sin\\theta/g, '\\rho\\sin\\varphi\\sin\\theta').replace(/(\d|-|^)\\cos\\varphi/g, '$1\\rho\\cos\\varphi')}${THEN}${cart}` },
      { text: 'Completamos cuadrados:', math: ordinary },
      { text: `Centro $${pt(...c)}$ y radio $${radius}$; la esfera pasa por el origen (por eso la ecuación no tiene término constante):`, plot: fig3([...sphereWire(c, Math.sqrt(R2)), { t: 'pt', p: c, label: 'C', mark: true }]) },
    ],
  });
}

export const coords3dGenerators: Generator[] = [coordPoints, coordEquations];
void nd; void degT;
