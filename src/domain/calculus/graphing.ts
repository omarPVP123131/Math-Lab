// Cálculo con respuesta graficada (desde 0.42.0): esbozar f′ a partir de f (alturas en abscisas fijas), trazar la
// recta tangente o la normal en un punto (dos puntos de la recta) y marcar los extremos locales y la inflexión.
// Todo con polinomios de coeficientes racionales (o √ y k/x en la tangente), elegidos para que lo que se coloca
// caiga en la cuadrícula.
import type { Difficulty, Exercise, Generator, GraphAnswerSpec, GraphTarget, PlotItem, PlotSpec, Step } from '../types';
import type { Rng } from '../rng';
import { Q } from '../../core/numbers/rational';
import { comb, par, pt, sn } from '../geometry/shared';

type Base = Pick<Exercise, 'type' | 'seed' | 'difficulty'>;
const q = (n: number, d = 1) => Q.of(n, d);
/** Polinomio: coeficientes de menor a mayor grado. */
type Poly = Q[];
const trim = (p: Poly) => { const o = [...p]; while (o.length > 1 && o[o.length - 1].isZero()) o.pop(); return o; };
const evalQ = (p: Poly, x: Q) => p.reduceRight((acc, c) => acc.mul(x).add(c), q(0));
const evalN = (p: Poly, x: number) => p.reduceRight((acc, c) => acc * x + c.toNumber(), 0);
const der = (p: Poly): Poly => trim(p.length > 1 ? p.slice(1).map((c, i) => c.mul(q(i + 1))) : [q(0)]);
const integ = (p: Poly, c0: Q): Poly => trim([c0, ...p.map((c, i) => c.div(q(i + 1)))]);
const mul = (a: Poly, b: Poly): Poly => { const o = Array.from({ length: a.length + b.length - 1 }, () => q(0)); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] = o[i + j].add(x.mul(y)); })); return trim(o); };
const fromRoots = (a: Q, roots: number[]): Poly => roots.reduce<Poly>((acc, r) => mul(acc, [q(-r), q(1)]), [a]);
const pTex = (p: Poly) => comb(p.map((c, i): [Q, string] => [c, i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`]).reverse());
/** Número para la graficadora: decimal si es exacto, si no «(n/d)». */
const nSrc = (c: Q) => { const d = Number(c.d); let k = d; while (k % 2 === 0) k /= 2; while (k % 5 === 0) k /= 5; return k === 1 ? sn(c.toNumber()) : `(${c.toString()})`; };
const pSrc = (p: Poly) => {
  const out: string[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i];
    if (c.isZero()) continue;
    const a = c.abs(), m = i === 0 ? '' : i === 1 ? 'x' : `x^${i}`;
    const body = m && a.isOne() ? m : `${nSrc(a)}${m}`;
    out.push(out.length ? `${c.sign() < 0 ? ' - ' : ' + '}${body}` : `${c.sign() < 0 ? '-' : ''}${body}`);
  }
  return out.join('') || '0';
};
const onGrid = (v: Q, s: number) => v.mul(q(1 / s)).isInt();
const snapOf = (vs: Q[]) => (vs.every(v => v.isInt()) ? 1 : 0.5);
/** Curva y = f(x) muestreada, partida donde sale mucho de la ventana. */
const fnPath = (f: (x: number) => number, box: number[], o: { mark?: boolean; dash?: boolean; label?: string; src?: string } = {}): PlotItem[] => {
  const pts: number[][] = [];
  const out: PlotItem[] = [];
  const [x0, x1, y0, y1] = box, span = y1 - y0;
  const flush = () => { if (pts.length > 1) out.push({ t: 'path', pts: [...pts], ...o }); pts.length = 0; };
  for (let i = 0; i <= 240; i++) {
    const x = x0 + ((x1 - x0) * i) / 240, y = f(x);
    if (!Number.isFinite(y) || y < y0 - span || y > y1 + span) { flush(); continue; }
    pts.push([x, y]);
  }
  flush();
  // Solo el primer trozo lleva la ecuación (para abrirla en la graficadora) y la etiqueta.
  return out.map((it, i) => (i === 0 ? it : { ...it, src: '', label: undefined }));
};
const plot = (box: number[], items: PlotItem[], caption: string): PlotSpec => ({ dim: 2, box, items, caption, minor: 1 });
const ptTex = (x: Q | number, y: Q | number) => pt(x, y);
/** «y − 2», «y + 2» o «y». */
const shiftTex = (v: string, c: number) => (c === 0 ? v : `${v} ${c > 0 ? '-' : '+'} ${Math.abs(c)}`);
const sub = (n: string) => n.replace(/_(\d+)$/, '_{$1}');

// ——— Esbozar f′ ———

export const calcDerivSketch: Generator = {
  id: 'cg-deriv', topic: 'derivatives', title: 'Esboza la derivada',
  description: 'Esbozar la gráfica de f′ a partir de la de f: colocar la altura f′(x) en varias abscisas (la pendiente de la tangente), con polinomios de grado 2 a 4 y un producto que se deriva con la regla del producto.',
  generate(r, t, seed) { return buildDeriv(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildDeriv(r, 1, seed); },
};

function buildDeriv(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-deriv', seed, difficulty: d };
  const xs = [-2, -1, 0, 1, 2];
  let f: Poly = [], shown = '', fp: Poly = [];
  for (let tries = 0; tries < 400; tries++) {
    if (d === 1) {
      f = trim([q(r.int(-2, 2)), q(r.int(-2, 2)), r.pick([q(1), q(-1), q(1, 2), q(-1, 2)])]);
      shown = pTex(f);
    } else if (d === 2 || d === 3) {
      const roots = r.sample([-2, -1, 0, 1, 2], d === 2 ? 2 : 3);
      const a = d === 2 ? r.pick([q(1), q(-1), q(1, 2), q(-1, 2)]) : r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4), q(1), q(-1)]);
      f = integ(fromRoots(a, roots), q(r.int(-2, 2)));
      shown = pTex(f);
    } else {
      const [p, s] = r.sample([-2, -1, 0, 1, 2], 2);
      const a = r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4)]);
      f = mul([a], mul([q(-p), q(1)], mul([q(-s), q(1)], [q(-s), q(1)])));
      shown = `${a.sign() < 0 ? '-' : ''}${a.abs().tex()}${p === 0 ? 'x' : `\\left(x ${p > 0 ? '-' : '+'} ${Math.abs(p)}\\right)`}${s === 0 ? 'x^{2}' : `\\left(x ${s > 0 ? '-' : '+'} ${Math.abs(s)}\\right)^{2}`}`;
    }
    fp = der(f);
    const ys = xs.map(x => evalQ(fp, q(x)));
    if (ys.every(y => Math.abs(y.toNumber()) <= 6 && onGrid(y, 0.5)) && ys.some(y => !y.isZero())) break;
  }
  const ys = xs.map(x => evalQ(fp, q(x)));
  const snap = snapOf(ys);
  const names = xs.map((_, i) => `P_${i + 1}`);
  const box = [-5, 5, -7, 7];
  const target: GraphTarget = { t: 'values', names, xs, ys: ys.map(y => y.toNumber()), tol: 0, what: 'la gráfica de f′' };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets: [target], given: [`f(x) = ${pSrc(f)}`], label: 'Gráfica de f′' };
  const table = xs.map((x, i) => `f'(${x}) = ${ys[i].tex()}`).join(',\\quad ');
  const fpTex = pTex(fp);
  const derStep: Step = d === 4
    ? { text: 'Regla del producto, con $u = $ el primer factor y $v = $ el cuadrado (su derivada, por la regla de la cadena); simplificando:', math: `f'(x) = ${fpTex}` }
    : { text: 'Derivamos término a término (regla de la potencia):', math: `f'(x) = ${fpTex}` };
  return {
    ...base,
    prompt: `Esboza la gráfica de la derivada de $f(x) = ${shown}$ (dibujada en gris): sube o baja cada punto $P_1, \\ldots, P_5$ (en $x = -2, -1, 0, 1, 2$) hasta la altura $f'(x)$.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: `\\begin{gathered} f'(x) = ${fpTex} \\\\ ${table} \\end{gathered}`,
    hints: [
      'La altura de $f\'$ en cada $x$ es la pendiente de la recta tangente a $f$ ahí: donde $f$ sube, $f\' > 0$; donde baja, $f\' < 0$; en sus máximos y mínimos, $f\' = 0$.',
      d === 4 ? 'Deriva con la regla del producto: $(uv)\' = u\'v + uv\'$; o desarrolla el producto y deriva término a término.' : 'Deriva con la regla de la potencia, $(x^n)\' = nx^{n-1}$, y evalúa en cada $x$.',
    ],
    steps: [
      derStep,
      { text: 'Evaluamos en las abscisas de los puntos:', math: table },
      { text: 'Gráfica: $f$ en línea punteada y $f\'$ resaltada. Fíjate en que $f\'$ cruza el eje $x$ justo donde $f$ tiene un máximo o un mínimo.', plot: plot(box, [...fnPath(x => evalN(f, x), box, { dash: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), ...fnPath(x => evalN(fp, x), box, { mark: true, label: "f′", src: `g(x) = ${pSrc(fp)}` }), ...xs.map((x, i): PlotItem => ({ t: 'pt', p: [x, ys[i].toNumber()], label: `P${'₁₂₃₄₅'[i]}` }))], `Gráfica de f y de su derivada.`) },
    ],
  };
}

// ——— Recta tangente y normal ———

export const calcTangentGraph: Generator = {
  id: 'cg-tan', topic: 'applications', title: 'Traza la recta tangente',
  description: 'Trazar la recta tangente (o la normal) a la gráfica de una función en un punto: se calcula la pendiente con la derivada y se colocan dos puntos de la recta. Polinomios, raíz cuadrada y k/x.',
  generate(r, t, seed) { return buildTangent(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildTangent(r, 1, seed); },
};

function buildTangent(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-tan', seed, difficulty: d };
  const box = [-6, 6, -6, 6];
  const inBox = (p: number[]) => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6;
  let fTex = '', fSrc = '', fNum: (x: number) => number = () => 0, x0 = 0, y0 = q(0), m = q(0), fpTex = '', mStep = '';
  const normal = d === 4;
  for (let tries = 0; tries < 400; tries++) {
    if (d === 3) {
      if (r.bool()) {
        const c = r.int(-3, 3), u = r.pick([1, 4]);
        x0 = u - c; y0 = q(Math.sqrt(u)); m = q(1, 2 * Math.sqrt(u));
        const inner = c === 0 ? 'x' : `x ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
        fTex = `\\sqrt{${inner}}`; fSrc = `sqrt(${inner})`; fNum = x => Math.sqrt(x + c);
        fpTex = `f'(x) = \\frac{1}{2\\sqrt{${inner}}}`; mStep = `f'(${x0}) = \\frac{1}{2\\sqrt{${u}}} = ${m.tex()}`;
      } else {
        const k = r.pick([2, 4, -2, -4]); x0 = r.pick([1, 2, -1, -2].filter(v => k % v === 0));
        y0 = q(k, x0); m = q(-k, x0 * x0);
        fTex = `\\frac{${k}}{x}`; fSrc = `${k} / x`; fNum = x => k / x;
        fpTex = `f'(x) = -\\frac{${k}}{x^{2}}`.replace('--', ''); mStep = `f'(${x0}) = ${q(-k).tex()} \\cdot \\frac{1}{${par(x0)}^{2}} = ${m.tex()}`;
      }
    } else {
      const f: Poly = d === 1 || (d === 4 && r.bool())
        ? trim([q(r.int(-3, 3)), q(r.int(-3, 3)), r.pick([q(1), q(-1)])])
        : trim([q(r.int(-2, 2)), q(r.int(-3, 3)), q(r.int(-1, 1)), r.pick([q(1), q(-1)])]);
      x0 = r.int(-2, 2);
      y0 = evalQ(f, q(x0)); m = evalQ(der(f), q(x0));
      fTex = pTex(f); fSrc = pSrc(f); fNum = x => evalN(f, x);
      fpTex = `f'(x) = ${pTex(der(f))}`; mStep = `f'(${x0}) = ${m.tex()}`;
    }
    const slope = normal ? (m.isZero() ? null : q(-1).div(m)) : m;
    if (!slope) continue;
    // Segundo punto en la cuadrícula: avanzar el denominador de la pendiente en x.
    const dx = Number(slope.d), dy = Number(slope.n);
    const P2 = [x0 + dx, y0.toNumber() + dy];
    if (!y0.isInt() || !inBox([x0, y0.toNumber()]) || !(inBox(P2) || inBox([x0 - dx, y0.toNumber() - dy])) || Math.abs(slope.toNumber()) > 5) continue;
    if (normal && m.isZero()) continue;
    break;
  }
  const slope = normal ? q(-1).div(m) : m;
  const y0n = y0.toNumber();
  // Recta y − y0 = s(x − x0) → s·x − y = s·x0 − y0 (en enteros: n·x − d·y = n·x0 − d·y0).
  const n = Number(slope.n), dd = Number(slope.d);
  const abc = [n, -dd, n * x0 - dd * y0n];
  const what = normal ? 'la recta normal' : 'la recta tangente';
  const target: GraphTarget = { t: 'line', names: ['P', 'Q'], abc, what };
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap: 1, targets: [target], given: [`f(x) = ${fSrc}`, `T = (${x0}, ${y0n})`], label: normal ? 'Recta normal' : 'Recta tangente' };
  const lineTex = `y = ${comb([[slope, 'x'], [y0.sub(slope.mul(q(x0))), '']])}`;
  const second = [x0 + dd, y0n + n];
  const sItem = (A: number, B: number, C: number): PlotItem[] => {
    // recorte simple a la ventana
    const pts: number[][] = [];
    for (const x of [box[0], box[1]]) { const y = (C - A * x) / B; if (y >= box[2] && y <= box[3]) pts.push([x, y]); }
    for (const y of [box[2], box[3]]) { const x = (C - B * y) / A; if (A && x >= box[0] && x <= box[1]) pts.push([x, y]); }
    pts.sort((a, b) => a[0] - b[0]);
    return pts.length >= 2 ? [{ t: 'path', pts: [pts[0], pts[pts.length - 1]], mark: true, label: normal ? 'normal' : 'tangente', src: `${comb([[A, 'x'], [B, 'y']]).replace(/[{}]/g, '')} = ${C}` }] : [];
  };
  return {
    ...base,
    prompt: `Traza ${what} a la gráfica de $f(x) = ${fTex}$ en el punto $T$ de abscisa $x = ${x0}$: coloca $P$ y $Q$ en dos puntos de la recta.`,
    answer, answerTex: lineTex,
    hints: [
      'La pendiente de la tangente en $x_0$ es $f\'(x_0)$; la recta pasa por $T = (x_0, f(x_0))$.',
      normal ? 'La normal es perpendicular a la tangente: su pendiente es $-\\frac{1}{f\'(x_0)}$.' : 'Desde $T$, avanza según la pendiente (el denominador en $x$ y el numerador en $y$) para obtener otro punto.',
    ],
    steps: [
      { text: 'Punto de tangencia:', math: `T = ${ptTex(x0, y0)},\\qquad f(${x0}) = ${y0.tex()}` },
      { text: 'Derivada y pendiente de la tangente:', math: `${fpTex},\\qquad m = ${mStep}` },
      ...(normal ? [{ text: 'La normal es perpendicular a la tangente:', math: `m_N = -\\frac{1}{m} = ${slope.tex()}` }] : []),
      { text: `Recta por $T$ con pendiente $${slope.tex()}$; desde $T$ avanzamos $${dd}$ en $x$ y $${n}$ en $y$:`, math: `${shiftTex('y', y0n)} = ${slope.tex()}\\left(${shiftTex('x', x0)}\\right) \\;\\Rightarrow\\; ${lineTex},\\qquad ${pt(...second)}` },
      { text: 'Gráfica:', plot: plot(box, [...fnPath(fNum, box, { dash: true, label: 'f', src: `f(x) = ${fSrc}` }), ...sItem(abc[0], abc[1], abc[2]), { t: 'pt', p: [x0, y0n], label: 'T' }], `${normal ? 'Normal' : 'Tangente'} a f en T.`) },
    ],
  };
}

// ——— Extremos e inflexión ———

export const calcExtremaGraph: Generator = {
  id: 'cg-ext', topic: 'applications', title: 'Marca los extremos en la gráfica',
  description: 'Colocar en la gráfica los máximos y mínimos locales (y el punto de inflexión) de un polinomio: puntos críticos con f′ = 0, criterio de la segunda derivada y valores de f.',
  generate(r, t, seed) { return buildExtrema(r, (t + 1) as Difficulty, seed); },
  generateBasic(r, seed) { return buildExtrema(r, 1, seed); },
};

function buildExtrema(r: Rng, d: Difficulty, seed: number): Exercise {
  const base: Base = { type: 'cg-ext', seed, difficulty: d };
  const box = [-6, 6, -7, 7];
  let f: Poly = [], crit: number[] = [], a = q(1), infl: Q | null = null;
  for (let tries = 0; tries < 600; tries++) {
    if (d === 1) {
      a = r.pick([q(1), q(-1), q(1, 2), q(-1, 2), q(2), q(-2)]);
      const h = r.int(-3, 3), k = r.int(-4, 4);
      f = trim([a.mul(q(h * h)).add(q(k)), a.mul(q(-2 * h)), a]);
      crit = [h];
    } else if (d === 2 || d === 3) {
      a = r.pick([q(1, 2), q(-1, 2), q(1, 4), q(-1, 4), q(1), q(-1), q(1, 6), q(-1, 6), q(1, 3), q(-1, 3)]);
      const [p, s] = r.sample([-3, -2, -1, 0, 1, 2, 3], 2).sort((x, y) => x - y);
      if (d === 3 && (p + s) % 2 !== 0 && r.bool(0.5)) continue;
      f = integ(fromRoots(a.mul(q(3)), [p, s]), q(r.int(-3, 3)));
      crit = [p, s];
      infl = q(p + s, 2);
    } else {
      a = r.pick([q(1, 4), q(-1, 4), q(1, 8), q(-1, 8), q(1, 2), q(-1, 2), q(1, 12), q(-1, 12)]);
      if (tries < 300) {
        crit = r.sample([-3, -2, -1, 0, 1, 2, 3], 3).sort((x, y) => x - y);
        f = integ(fromRoots(a.mul(q(4)), crit), q(r.int(-3, 3)));
      } else {
        // Simétrica respecto de x = c: f = a((x − c)⁴ − 2s²(x − c)²) + e (siempre cae en la cuadrícula).
        const c = r.int(-2, 2), s0 = r.pick([1, 2]);
        a = s0 === 2 ? r.pick([q(1, 4), q(-1, 4)]) : r.pick([q(1, 2), q(-1, 2), q(1), q(-1), q(2), q(-2)]);
        crit = [c - s0, c, c + s0];
        f = integ(fromRoots(a.mul(q(4)), crit), q(0));
        f = trim([f[0].sub(evalQ(f, q(c))).add(q(r.int(-2, 2))), ...f.slice(1)]);
      }
    }
    const pts = [...crit.map(c => [q(c), evalQ(f, q(c))]), ...(d === 3 && infl ? [[infl, evalQ(f, infl)]] : [])];
    if (pts.every(([x, y]) => onGrid(x, 0.5) && onGrid(y, 0.5) && Math.abs(y.toNumber()) <= 6) && (d === 1 || d === 4 || new Set(pts.map(([, y]) => y.toString())).size === pts.length)) break;
  }
  const fp = der(f), fpp = der(fp);
  const vals = crit.map(c => evalQ(f, q(c)));
  const kinds = crit.map(c => (evalQ(fpp, q(c)).sign() < 0 ? 'max' : 'min'));
  const targets: GraphTarget[] = [];
  const ptsAll: { name: string; x: Q; y: Q; what: string }[] = [];
  if (d === 1) ptsAll.push({ name: 'V', x: q(crit[0]), y: vals[0], what: `el vértice (${kinds[0] === 'max' ? 'el máximo' : 'el mínimo'} de f)` });
  else if (d === 2 || d === 3) {
    crit.forEach((c, i) => ptsAll.push({ name: kinds[i] === 'max' ? 'A' : 'B', x: q(c), y: vals[i], what: kinds[i] === 'max' ? 'el máximo local' : 'el mínimo local' }));
    if (d === 3) ptsAll.push({ name: 'I', x: infl!, y: evalQ(f, infl!), what: 'el punto de inflexión' });
    ptsAll.sort((u, v) => u.name.localeCompare(v.name));
  } else {
    const lone = kinds[1]; // el del medio es distinto a los de los extremos
    ptsAll.push({ name: 'A', x: q(crit[1]), y: vals[1], what: lone === 'max' ? 'el máximo local' : 'el mínimo local' });
    ptsAll.push({ name: 'B', x: q(crit[0]), y: vals[0], what: `el ${kinds[0] === 'max' ? 'máximo' : 'mínimo'} de la izquierda` });
    ptsAll.push({ name: 'C', x: q(crit[2]), y: vals[2], what: `el ${kinds[2] === 'max' ? 'máximo' : 'mínimo'} de la derecha` });
  }
  for (const p of ptsAll) targets.push({ t: 'point', names: [p.name], p: [p.x.toNumber(), p.y.toNumber()], what: p.what });
  const snap = snapOf(ptsAll.flatMap(p => [p.x, p.y]));
  const answer: GraphAnswerSpec = { kind: 'graph', box, snap, targets, given: [`f(x) = ${pSrc(f)}`], label: 'Puntos en la gráfica' };
  const role = ptsAll.map(p => `$${sub(p.name)}$ en ${p.what}`);
  const list = role.length === 1 ? role[0] : `${role.slice(0, -1).join(', ')} y ${role[role.length - 1]}`;
  const critTex = crit.map(c => `x = ${c}`).join(',\\quad ');
  const fpFactored = d === 1 ? pTex(fp) : `${a.mul(q(d === 4 ? 4 : 3)).tex().replace(/^1$/, '').replace(/^-1$/, '-')}${crit.map(c => (c === 0 ? 'x' : `\\left(x ${c > 0 ? '-' : '+'} ${Math.abs(c)}\\right)`)).join('')}`;
  const testTex = crit.map((c, i) => `f''(${c}) = ${evalQ(fpp, q(c)).tex()} ${kinds[i] === 'max' ? '< 0 \\Rightarrow \\text{máximo}' : '> 0 \\Rightarrow \\text{mínimo}'}`).join(' \\\\ ');
  return {
    ...base,
    prompt: `En la gráfica de $f(x) = ${pTex(f)}$, coloca ${list}.${snap === 0.5 ? ' La cuadrícula es de media unidad.' : ''}`,
    answer, answerTex: ptsAll.map(p => `${sub(p.name)} = ${ptTex(p.x, p.y)}`).join(',\\quad '),
    hints: [
      'Los extremos locales están donde $f\'(x) = 0$: deriva, iguala a cero y resuelve.',
      d === 3 ? 'El punto de inflexión está donde $f\'\'(x) = 0$ (cambia la concavidad).' : 'Con la segunda derivada: si $f\'\'(x_0) < 0$ hay un máximo; si $f\'\'(x_0) > 0$, un mínimo. La altura es $f(x_0)$.',
    ],
    steps: [
      { text: 'Derivada (factorizada) e igualada a cero:', math: `\\begin{aligned} f'(x) &= ${pTex(fp)}${d === 1 ? '' : ` \\\\ &= ${fpFactored}`} \\\\ f'(x) = 0 \\;&\\Rightarrow\\; ${critTex} \\end{aligned}` },
      { text: 'Criterio de la segunda derivada:', math: `\\begin{gathered} f''(x) = ${pTex(fpp)} \\\\ ${testTex} \\end{gathered}` },
      ...(d === 3 ? [{ text: 'Inflexión: $f\'\'(x) = 0$:', math: `${pTex(fpp)} = 0 \\;\\Rightarrow\\; x = ${infl!.tex()}` }] : []),
      { text: 'Alturas (se evalúa $f$):', math: ptsAll.map(p => `${sub(p.name)} = ${ptTex(p.x, p.y)}`).join(',\\quad ') },
      { text: 'Gráfica:', plot: plot(box, [...fnPath(x => evalN(f, x), box, { mark: true, label: 'f', src: `f(x) = ${pSrc(f)}` }), ...ptsAll.map((p): PlotItem => ({ t: 'pt', p: [p.x.toNumber(), p.y.toNumber()], label: p.name }))], 'Extremos de f.') },
    ],
  };
}
