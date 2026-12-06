// Integración por partes, ∫u dv = uv − ∫v du. Nivel normal: (ax + b)·e^{kx}, (ax + b)·sen(kx) o cos(kx) y
// c·xⁿ·ln x. Nivel intermedio: polinomios de grado 2 (dos veces por partes), p(x)·ln x y ∫ln x dx. Nivel difícil:
// grado 3 o 4 con el método tabular, como ∫x⁴e^{2x} dx; e^{ax}·sen(bx) y e^{ax}·cos(bx), donde la
// integral reaparece y se despeja; e integrales definidas en [0, 1] o en [1, e].
import type { Generator, ProofPart, Step, Trap } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { Q } from '../../../core/numbers/rational';
import { Poly } from '../../../core/numbers/poly';
import { evalFx, parseFx } from '../../../core/real/fx';
import { P, T, q, coef, joinTerms, antideriv, primPart, realPart, choicePart, multiExercise, Comb, CHECK_BY_DERIVING } from './shared';

const deriv = (p: Poly): Poly => new Poly(p.c.slice(1).map((c, k) => c.mul(Q.of(k + 1))));
/** p(x)/x para un polinomio sin término independiente. */
const divX = (p: Poly): Poly => new Poly(p.c.slice(1));

const gcdB = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcdB(b, a % b));
/** p = c·R con R de coeficientes enteros primos entre sí y coeficiente principal positivo. */
function splitContent(p: Poly): [Q, Poly] {
  let L = 1n;
  for (const c of p.c) L = (L / gcdB(L, c.d)) * c.d;
  const ints = p.c.map(c => c.mul(Q.of(Number(L))));
  let g = 0n;
  for (const c of ints) g = gcdB(g, c.n);
  if (g === 0n) return [Q.ZERO, p];
  const lead = ints[ints.length - 1].sign() < 0 ? -1 : 1;
  const c = Q.of(lead * Number(g), Number(L));
  return [c, p.scale(Q.ONE.div(c))];
}
const isZeroP = (p: Poly) => p.c.length === 0;
const isMono = (p: Poly) => p.c.filter(c => !c.isZero()).length === 1;
/** p(x)·cuerpo: «3x^{2}e^{x}», «\left(x + 1\right)\sin x», «-\frac{1}{2}\cos 2x». */
function polyTimes(p: Poly, body: string): string {
  if (isZeroP(p)) return '0';
  if (isMono(p)) { const k = p.degree; return coef(p.coef(k), `${k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`}${body}`); }
  return `\\left(${T(p)}\\right)${body}`;
}
/** a·b con paréntesis donde hace falta: «x\cdot \frac{1}{2}e^{2x}», «\left(x + 1\right)\cdot\left(-e^{-x}\right)». */
const par = (t: string) => (/ [-+] /.test(t) || t.startsWith('-') ? `\\left(${t}\\right)` : t);
const prod = (a: string, b: string) => `${par(a)}\\cdot ${par(b)}`;
/** e^{k x} */
const ekx = (k: number) => `e^{${k === 1 ? '' : k === -1 ? '-' : k}x}`;
const trigArg = (fn: 'sin' | 'cos', k: number) => `\\${fn} ${k === 1 ? 'x' : `${k}x`}`;
/** «\frac{1}{4}e^{2x}\left(2x^{4} - 4x^{3} + \ldots\right)», factorizando el contenido. */
function expTimes(Qp: Poly, k: number): string {
  if (isMono(Qp)) return polyTimes(Qp, ekx(k));
  const [c, R] = splitContent(Qp);
  return coef(c, `${ekx(k)}\\left(${T(R)}\\right)`);
}

// ─── Primitivas por la fórmula tabular ────────────────────────────────────────────────────────
/** ∫p(x)e^{kx} dx = e^{kx}·Σ (−1)ʲ p⁽ʲ⁾/k^{j+1}; `sign` = −1 da la variante sin alternar signos. */
function expAnti(p: Poly, k: Q, sign = -1): Poly {
  let out = new Poly([]), d = p, s = 1, kp = k;
  while (!isZeroP(d)) { out = out.add(d.scale(Q.of(s).div(kp))); d = deriv(d); s *= sign; kp = kp.mul(k); }
  return out;
}
/** ∫p(x)·trig(kx) dx = A(x)·sen(kx) + B(x)·cos(kx). `badSin`: ∫sen = +cos/k (error de signo). */
function trigAnti(p: Poly, fn: 'sin' | 'cos', k: Q, badSin = false): [Poly, Poly] {
  let A = new Poly([]), B = new Poly([]);
  // Función actual s·sen + c·cos (primitiva sucesiva de dv).
  let s = fn === 'sin' ? Q.ONE : Q.ZERO, c = fn === 'cos' ? Q.ONE : Q.ZERO;
  const integ = () => { const ns = c.div(k), nc = (badSin ? s : s.neg()).div(k); s = ns; c = nc; };
  let d = p, sg = 1;
  integ();
  while (!isZeroP(d)) {
    A = A.add(d.scale(s.mul(Q.of(sg)))); B = B.add(d.scale(c.mul(Q.of(sg))));
    d = deriv(d); sg = -sg; integ();
  }
  return [A, B];
}
function trigTex(A: Poly, B: Poly, k: number): string {
  const terms = [{ p: A, f: trigArg('sin', k) }, { p: B, f: trigArg('cos', k) }].filter(t => !isZeroP(t.p)).sort((a, b) => b.p.degree - a.p.degree);
  return joinTerms(terms.map(t => polyTimes(t.p, t.f)));
}

const POOL_X = [-2, -1.5, -1, -0.5, 0.25, 0.5, 1, 1.5, 2, 2.5];
const POOL_LN = [0.3, 0.5, 0.8, 1.5, 2, 2.5, 3, 4, 5];
const usable = (F: string, pool: number[]) => { const a = parseFx(F); return pool.filter(x => { const y = evalFx(a, x); return Number.isFinite(y) && Math.abs(y) < 1e7; }); };

/** Polinomio aleatorio de grado n con coeficiente principal no nulo (o monomio c·xⁿ). */
function randPoly(r: Rng, n: number, mono = false): Poly {
  if (mono) return new Poly([...Array(n).fill(Q.ZERO), q(r.pick([1, 1, 2, 3, -1, 4]))]);
  const c = Array.from({ length: n }, () => q(r.int(-4, 4)));
  return new Poly([...c, q(r.pick([1, 2, 1, 3, -1, -2]))]);
}

/** Tabla del método tabular: signos, derivadas de u y primitivas de dv. */
function tabular(p: Poly, dvs: string[]): string {
  const rows: string[] = [];
  let d = p, j = 0;
  while (!isZeroP(d) || j === 0) { rows.push(`${j % 2 === 0 ? '+' : '-'} & ${T(d)} & ${dvs[j]}`); d = deriv(d); j++; if (isZeroP(d)) { rows.push(`  & 0 & ${dvs[j]}`); break; } }
  return `\\begin{array}{c|c|c} \\pm & u & dv \\\\ \\hline ${rows.join(' \\\\[6pt] ').replace(/\\frac/g, '\\dfrac')} \\end{array}`;
}

interface Built { display: string; F: string; at: number[]; parts: ProofPart[]; steps: Step[]; hints: string[]; prompt: string }

function chooseU(r: Rng, uTex: string, dvTex: string): ProofPart {
  return choicePart(r, 'u', 'Elección de u', '¿Qué conviene tomar como $u$ (lo que se deriva) y qué como $dv$ (lo que se integra)?',
    `$u = ${uTex},\\quad dv = ${dvTex}$`,
    [`$u = ${dvTex.replace(/\\,?dx$/, '')},\\quad dv = ${uTex}\\,dx$`, 'No hace falta integrar por partes: basta con una sustitución.']);
}

// ─── p(x)·e^{kx} ──────────────────────────────────────────────────────────────────────────────
function expCase(r: Rng, p: Poly, k: number, definite = false): Built {
  const kq = q(k);
  const Qp = expAnti(p, kq);
  const F = expTimes(Qp, k);
  const f = `${polyTimes(p, ekx(k))}`;
  const pool = POOL_X.filter(x => Math.abs(k * x) <= 6);
  const traps: Trap<string>[] = [
    ...(p.degree >= 1 ? [{ value: expTimes(expAnti(p, kq, 1), k), message: 'Los signos se alternan: $+, -, +, -, \\ldots$ (cada paso resta $\\int v\\,du$).' }] : []),
    ...(p.degree >= 1 ? [{ value: polyTimes(p.scale(Q.ONE.div(kq)), ekx(k)), message: 'Eso es solo $uv$: falta restar $\\int v\\,du$.' }] : []),
    { value: `\\left(${T(antideriv(p))}\\right)\\left(${coef(Q.ONE.div(kq), ekx(k))}\\right)`, message: 'La integral de un producto no es el producto de las integrales: por eso se integra por partes.' },
    ...(Math.abs(k) !== 1 ? [{ value: expTimes(expAnti(p, Q.ONE).scale(Q.ONE), k), message: `Cada primitiva de $${ekx(k)}$ lleva el factor $\\frac{1}{${k}}$: $\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx}$.` }] : []),
  ];
  const dvs: string[] = []; let kp = Q.ONE;
  for (let j = 0; j <= p.degree + 1; j++) { dvs.push(coef(Q.ONE.div(kp), ekx(k))); kp = kp.mul(kq); }
  const steps: Step[] = [
    { text: 'Integramos por partes, $\\int u\\,dv = uv - \\int v\\,du$. Tomamos como $u$ el polinomio, que se simplifica al derivar, y $dv$ la exponencial:', math: `u = ${T(p)} \\;\\Rightarrow\\; du = ${T(deriv(p))}\\,dx,\\qquad dv = ${ekx(k)}\\,dx \\;\\Rightarrow\\; v = ${dvs[1]}` },
    { text: 'Primera integración por partes:', math: `\\int ${f}\\,dx = ${prod(T(p), dvs[1])} - \\int ${prod(T(deriv(p)), dvs[1])}\\,dx` },
    ...(p.degree >= 2 ? [{ text: `La integral que queda es del mismo tipo, con un polinomio de grado menor: hay que repetir hasta que el polinomio se anule (${p.degree} veces en total). El método tabular lo organiza: en una columna $u$ y sus derivadas, con signos alternos ($\\pm$), y en la otra las primitivas sucesivas de $dv$.`, math: tabular(p, dvs) }] : []),
    ...(isMono(Qp) || F === `${ekx(k)}\\left(${T(Qp)}\\right)`
      ? [{ text: p.degree >= 2 ? 'Sumamos los productos en diagonal (cada derivada por la primitiva de la fila siguiente, con su signo):' : 'Integramos la exponencial que queda:', math: `\\int ${f}\\,dx = ${F} + C` }]
      : [
        { text: p.degree >= 2 ? 'Sumamos los productos en diagonal (cada derivada por la primitiva de la fila siguiente, con su signo) y sacamos como factor común la exponencial:' : 'Integramos la exponencial que queda y sacamos factor común:', math: `\\int ${f}\\,dx = ${ekx(k)}\\left(${T(Qp)}\\right) + C` },
        { text: 'Sacando también el factor numérico común:', math: `\\int ${f}\\,dx = ${F} + C` },
      ]),
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: usable(F, pool), steps,
    parts: [chooseU(r, T(p), `${ekx(k)}\\,dx`), primPart('F', 'Una primitiva del integrando', F, traps, usable(F, pool))],
    hints: ['Toma como $u$ el polinomio (al derivarlo baja de grado) y como $dv$ la exponencial.', `Con grado ${p.degree} hay que integrar por partes ${p.degree} ${p.degree === 1 ? 'vez' : 'veces'}; el método tabular lo hace de una vez.`, CHECK_BY_DERIVING],
    prompt: definite ? '' : 'Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.',
  };
}

// ─── p(x)·sen(kx) o cos(kx) ───────────────────────────────────────────────────────────────────
function trigCase(r: Rng, p: Poly, fn: 'sin' | 'cos', k: number): Built {
  const kq = q(k);
  const [A, B] = trigAnti(p, fn, kq);
  const F = trigTex(A, B, k);
  const f = polyTimes(p, trigArg(fn, k));
  const [Ab, Bb] = trigAnti(p, fn, kq, true);
  const first = fn === 'sin' ? [new Poly([]), p.scale(Q.of(-1).div(kq))] : [p.scale(Q.ONE.div(kq)), new Poly([])];
  const P1 = antideriv(p);
  const traps: Trap<string>[] = [
    { value: trigTex(Ab, Bb, k), message: 'Revisa el signo de las primitivas: $\\int \\sin(kx)\\,dx = -\\frac{1}{k}\\cos(kx)$ y $\\int \\cos(kx)\\,dx = \\frac{1}{k}\\sin(kx)$.' },
    { value: trigTex(first[0], first[1], k), message: 'Eso es solo $uv$: falta restar $\\int v\\,du$.' },
    { value: `\\left(${T(P1)}\\right)\\left(${fn === 'sin' ? coef(Q.of(-1).div(kq), trigArg('cos', k)) : coef(Q.ONE.div(kq), trigArg('sin', k))}\\right)`, message: 'La integral de un producto no es el producto de las integrales: por eso se integra por partes.' },
    ...(k !== 1 ? (() => { const [Ak, Bk] = trigAnti(p, fn, Q.ONE); return [{ value: trigTex(Ak, Bk, k), message: `Falta el factor $\\frac{1}{${k}}$ en cada primitiva de $\\${fn}(${k}x)$.` }]; })() : []),
  ];
  // Primitivas sucesivas de dv para la tabla.
  const dvs: string[] = [];
  let s = fn === 'sin' ? Q.ONE : Q.ZERO, c = fn === 'cos' ? Q.ONE : Q.ZERO;
  for (let j = 0; j <= p.degree + 1; j++) {
    dvs.push(joinTerms([coef(s, trigArg('sin', k)), coef(c, trigArg('cos', k))]));
    const ns = c.div(kq), nc = s.neg().div(kq); s = ns; c = nc;
  }
  const steps: Step[] = [
    { text: 'Integramos por partes, $\\int u\\,dv = uv - \\int v\\,du$, con $u$ el polinomio y $dv$ la función trigonométrica:', math: `u = ${T(p)} \\;\\Rightarrow\\; du = ${T(deriv(p))}\\,dx,\\qquad dv = ${trigArg(fn, k)}\\,dx \\;\\Rightarrow\\; v = ${dvs[1]}` },
    ...(p.degree >= 2 ? [{ text: `Hay que repetir hasta que el polinomio se anule (${p.degree} veces). Método tabular: en una columna $u$ y sus derivadas, con signos alternos ($\\pm$), y en la otra las primitivas sucesivas de $dv$.`, math: tabular(p, dvs) }]
      : [{ text: 'Primera (y única) integración por partes:', math: `\\int ${f}\\,dx = ${prod(T(p), dvs[1])} - \\int ${prod(T(deriv(p)), dvs[1])}\\,dx` }]),
    { text: p.degree >= 2 ? 'Sumamos los productos en diagonal con su signo y agrupamos:' : 'Integramos lo que queda y agrupamos:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  const pool = POOL_X;
  return {
    display: `\\int ${f}\\,dx`, F, at: usable(F, pool), steps,
    parts: [chooseU(r, T(p), `${trigArg(fn, k)}\\,dx`), primPart('F', 'Una primitiva del integrando', F, traps, usable(F, pool))],
    hints: ['Toma como $u$ el polinomio y como $dv$ la función trigonométrica.', 'Cuidado con los signos: $\\int \\sin(kx)\\,dx = -\\frac{1}{k}\\cos(kx)$.', CHECK_BY_DERIVING],
    prompt: 'Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.',
  };
}

// ─── p(x)·ln x ────────────────────────────────────────────────────────────────────────────────
function lnParts(p: Poly) {
  const Pp = antideriv(p), R = antideriv(divX(Pp));
  const F = joinTerms([polyTimes(Pp, '\\ln x'), T(R.scale(Q.of(-1)))]);
  return { Pp, R, F };
}
function lnCase(r: Rng, p: Poly): Built {
  const { Pp, F } = lnParts(p);
  const f = p.degree === 0 && p.coef(0).isOne() ? '\\ln x' : polyTimes(p, '\\ln x');
  const traps: Trap<string>[] = [
    { value: joinTerms([polyTimes(Pp, '\\ln x'), T(Pp.scale(Q.of(-1)))]), message: `En $\\int v\\,du$ va $du = \\frac{1}{x}\\,dx$: hay que integrar $${T(Pp)}\\cdot\\frac{1}{x}$, no $${T(Pp)}$.` },
    { value: polyTimes(Pp, '\\ln x'), message: 'Eso es solo $uv$: falta restar $\\int v\\,du$.' },
    { value: `\\left(${T(Pp)}\\right)\\cdot\\frac{1}{x}`, message: 'Has derivado $\\ln x$ en lugar de integrar por partes: $\\int u\\,dv = uv - \\int v\\,du$.' },
  ];
  const PpX = divX(Pp);
  const steps: Step[] = [
    { text: 'No conocemos una primitiva de $\\ln x$, pero sí su derivada: tomamos $u = \\ln x$ y $dv$ el resto.', math: `u = \\ln x \\;\\Rightarrow\\; du = \\frac{1}{x}\\,dx,\\qquad dv = ${p.degree === 0 && p.coef(0).isOne() ? '' : isMono(p) ? `${T(p)}\\,` : `\\left(${T(p)}\\right)`}dx \\;\\Rightarrow\\; v = ${T(Pp)}` },
    { text: 'Por partes, $\\int u\\,dv = uv - \\int v\\,du$:', math: `\\int ${f}\\,dx = ${polyTimes(Pp, '\\ln x')} - \\int ${isMono(Pp) && Pp.degree > 0 ? T(Pp) : `\\left(${T(Pp)}\\right)`}\\cdot\\frac{1}{x}\\,dx = ${polyTimes(Pp, '\\ln x')} - \\int ${isMono(PpX) ? T(PpX) : `\\left(${T(PpX)}\\right)`}\\,dx` },
    { text: 'La integral que queda es de un polinomio:', math: `\\int ${f}\\,dx = ${F} + C` },
  ];
  return {
    display: `\\int ${f}\\,dx`, F, at: usable(F, POOL_LN), steps,
    parts: [choicePart(r, 'u', 'Elección de u', '¿Qué conviene tomar como $u$ (lo que se deriva) y qué como $dv$ (lo que se integra)?',
      `$u = \\ln x,\\quad dv = ${p.degree === 0 && p.coef(0).isOne() ? 'dx' : isMono(p) ? `${T(p)}\\,dx` : `\\left(${T(p)}\\right)dx`}$`,
      [p.degree === 0 && p.coef(0).isOne() ? '$u = 1,\\quad dv = \\ln x\\,dx$' : `$u = ${T(p)},\\quad dv = \\ln x\\,dx$`, 'No hace falta integrar por partes: basta con una sustitución.']),
      primPart('F', 'Una primitiva del integrando', F, traps, usable(F, POOL_LN))],
    hints: ['Con $\\ln x$, tómalo como $u$: su derivada $\\frac{1}{x}$ simplifica el polinomio.', 'Al final, $v\\,du$ es un polinomio por $\\frac{1}{x}$: divide antes de integrar.', CHECK_BY_DERIVING],
    prompt: 'Calcula la integral por partes. Elige $u$ y $dv$ y da una primitiva.',
  };
}

// ─── e^{ax}·sen(bx) y e^{ax}·cos(bx): la integral reaparece ───────────────────────────────────
function cyclicCase(r: Rng): Built {
  const a = r.pick([1, 2, -1, 3, 1, -2]), b = r.pick([1, 2, 3, 1, 2]);
  const fn: 'sin' | 'cos' = r.bool() ? 'sin' : 'cos';
  const D = a * a + b * b;
  const S = trigArg('sin', b), C = trigArg('cos', b);
  // Primero el término positivo: «\sin x - 2\cos x» mejor que «-2\cos x + \sin x».
  const inner = (sa: number, cb: number) => {
    const t = fn === 'sin' ? [{ c: sa, f: S }, { c: cb, f: C }] : [{ c: sa, f: C }, { c: cb, f: S }];
    if (t[0].c < 0 && t[1].c > 0) t.reverse();
    return joinTerms(t.map(x => coef(q(x.c), x.f)));
  };
  const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  // sen: e^{ax}(a sen − b cos)/D; cos: e^{ax}(a cos + b sen)/D, sacando el factor común (con a = b = 2: ¼(cos + sen)).
  const target = (den: number, sa: number, cb: number) => {
    const g = gcd(gcd(sa, cb), den);
    return coef(Q.of(1, den / g), `${ekx(a)}\\left(${inner(sa / g, cb / g)}\\right)`);
  };
  const sb = fn === 'sin' ? -b : b;
  const F = target(D, a, sb);
  const f = `${ekx(a)}${fn === 'sin' ? S : C}`;
  const traps: Trap<string>[] = [
    ...(a * a !== b * b ? [{ value: target(Math.abs(a * a - b * b), a * a > b * b ? a : -a, a * a > b * b ? sb : -sb), message: `Al despejar, la integral aparece con coeficiente $1 + \\frac{${b * b}}{${a * a}}$: el denominador es $a^{2} + b^{2} = ${D}$.` }] : []),
    { value: target(D, a, -sb), message: 'Revisa los signos de la segunda integración por partes.' },
    { value: `${ekx(a)}\\left(${inner(a, sb)}\\right)`, message: `Falta dividir: al pasar la integral al otro lado queda $${D}\\,I$ en lugar de $I$ (con el denominador común).` },
  ];
  const ia = Q.of(1, a), ba = Q.of(b, a), b2a2 = Q.of(b * b, a * a);
  const other = fn === 'sin' ? C : S;
  const steps: Step[] = [
    { text: `Llamamos $I$ a la integral. Por partes con $u = ${fn === 'sin' ? S : C}$ y $dv = ${ekx(a)}\\,dx$ (mantendremos la misma elección en la segunda vez):`, math: `I = ${joinTerms([coef(ia, `${ekx(a)}${fn === 'sin' ? S : C}`), coef(fn === 'sin' ? ba.neg() : ba, `\\int ${ekx(a)}${other}\\,dx`)])}` },
    { text: `Otra vez por partes, con $u = ${other}$ y $dv = ${ekx(a)}\\,dx$:`, math: `\\int ${ekx(a)}${other}\\,dx = ${joinTerms([coef(ia, `${ekx(a)}${other}`), coef(fn === 'sin' ? ba : ba.neg(), 'I')])}` },
    { text: 'Sustituimos: la integral original reaparece en el lado derecho.', math: `I = ${joinTerms([coef(ia, `${ekx(a)}${fn === 'sin' ? S : C}`), coef(Q.of(fn === 'sin' ? -b : b, a * a), `${ekx(a)}${other}`), coef(b2a2.neg(), 'I')])}` },
    { text: 'Pasamos el término con $I$ a la izquierda y despejamos:', math: `\\left(1 + ${b2a2.tex()}\\right)I = ${joinTerms([coef(ia, `${ekx(a)}${fn === 'sin' ? S : C}`), coef(Q.of(fn === 'sin' ? -b : b, a * a), `${ekx(a)}${other}`)])} \\quad\\Rightarrow\\quad I = ${F} + C` },
  ];
  const pool = POOL_X.filter(x => Math.abs(a * x) <= 6);
  return {
    display: `\\int ${f}\\,dx`, F, at: usable(F, pool), steps,
    parts: [choicePart(r, 'u', 'Qué ocurre', 'Al integrar por partes dos veces, tomando las dos veces $u$ como la función trigonométrica, ¿qué ocurre?',
      'Reaparece la integral original y se despeja de la ecuación.',
      ['El polinomio se anula y el proceso termina.', 'Se llega a una integral sin exponencial.', 'Queda la identidad $0 = 0$ y el método no sirve.']),
    primPart('F', 'Una primitiva del integrando', F, traps, usable(F, pool))],
    hints: ['Integra por partes dos veces, sin cambiar el tipo de función que eliges como $u$.', 'Llama $I$ a la integral: aparecerá en los dos lados. Despéjala como en una ecuación.', CHECK_BY_DERIVING],
    prompt: 'Calcula la integral por partes. Indica qué ocurre al aplicar el método dos veces y da una primitiva.',
  };
}

// ─── Nivel difícil: integrales definidas ────────────────────────────────────────────────────────────
/** Evalúa un polinomio en e como combinación de potencias de e. */
function polyAtE(p: Poly, times: Q): Comb {
  const out = new Comb();
  p.c.forEach((c, j) => { if (!c.isZero()) out.add(j === 0 ? '1' : j === 1 ? 'e' : `e^{${j}}`, c.mul(times), Math.E ** j); });
  return out;
}
function definiteCase(r: Rng): Built {
  const ln = r.bool(0.5);
  const p = randPoly(r, r.pick([1, 1, 2]), r.bool(0.4));
  if (ln) {
    // ∫₁ᵉ p(x) ln x dx = [P ln x − R]₁ᵉ = P(e) − R(e) + R(1).
    const b = lnCase(r, p);
    const { Pp, R } = lnParts(p);
    const val = new Comb().addComb(polyAtE(Pp, Q.ONE)).addComb(polyAtE(R, Q.of(-1))).add('1', R.eval(Q.ONE), 1);
    const Fb = new Comb().addComb(polyAtE(Pp, Q.ONE)).addComb(polyAtE(R, Q.of(-1)));
    return withValue(b, '1', 'e', val, Fb, 'Evaluamos con $\\ln e = 1$ y $\\ln 1 = 0$:');
  }
  // ∫₀¹ p(x)eˣ dx = e·Q(1) − Q(0).
  const b = expCase(r, p, 1, true);
  const Qp = expAnti(p, Q.ONE);
  const val = new Comb().add('e', Qp.eval(Q.ONE), Math.E).add('1', Qp.eval(Q.ZERO).neg(), 1);
  const Fb = new Comb().add('e', Qp.eval(Q.ONE), Math.E);
  return withValue(b, '0', '1', val, Fb, 'Evaluamos con $e^{0} = 1$:');
}
function withValue(b: Built, A: string, B: string, val: Comb, FbC: Comb, how: string): Built {
  const I = val.real(), Fb = FbC.real();
  const FaTex = new Comb().addComb(FbC).addComb(val, Q.of(-1)).tex() || '0';
  const par = (t: string) => (t.startsWith('-') || / [+-] /.test(t) ? `\\left(${t}\\right)` : t);
  const display = b.display.replace('\\int ', `\\int_{${A}}^{${B}} `);
  const parts: ProofPart[] = [
    ...b.parts,
    realPart('val', 'Valor de la integral', 'Valor exacto de la integral', I, [
      { value: [val.scale(Q.of(-1)).real()], message: 'Revisa el orden: es $F(b) - F(a)$.' },
      ...(Math.abs(Fb.v - I.v) > 1e-9 ? [{ value: [Fb], message: 'Falta restar el valor de la primitiva en el límite inferior (no es $0$).' }] : []),
    ], 'Valor de la integral'),
  ];
  const Fx = b.F;
  return {
    ...b, display, parts,
    steps: [...b.steps.map((s, i) => (i === b.steps.length - 1 ? { ...s, math: (s.math ?? '').replace(/\s*\+ C$/, '') } : s)), { text: how, math: `${display} = \\left[${Fx}\\right]_{${A}}^{${B}} = ${par(Fb.tex)} - ${par(FaTex)} = ${I.tex}` }],
    prompt: 'Calcula la integral definida por partes. Elige $u$ y $dv$, da una primitiva y el valor exacto.',
  };
}

export const tecParts: Generator = {
  id: 'tec-parts',
  topic: 'techniques',
  title: 'Integración por partes',
  description: 'Integrales por partes: polinomio por exponencial, seno o coseno (repitiendo el método o con el método tabular), polinomio por ln x, ∫ln x dx, e^{ax}·sen(bx) y e^{ax}·cos(bx), donde la integral reaparece, e integrales definidas.',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    let b: Built;
    for (;;) {
      if (d === 1) {
        const kind = r.pick(['exp', 'exp', 'trig', 'trig', 'ln']);
        if (kind === 'ln') b = lnCase(r, randPoly(r, r.int(1, 3), true));
        else if (kind === 'exp') b = expCase(r, randPoly(r, 1), r.pick([1, 2, 3, -1, -2]));
        else b = trigCase(r, randPoly(r, 1), r.bool() ? 'sin' : 'cos', r.pick([1, 2, 3, 1]));
      } else if (d === 2) {
        const kind = r.pick(['exp', 'exp', 'trig', 'trig', 'ln', 'lnx']);
        if (kind === 'lnx') b = lnCase(r, r.bool(0.5) ? P(1) : randPoly(r, 0, true));
        else if (kind === 'ln') b = lnCase(r, randPoly(r, r.pick([1, 2])));
        else if (kind === 'exp') b = expCase(r, randPoly(r, 2, r.bool(0.3)), r.pick([1, 2, -1, 3, -2]));
        else b = trigCase(r, randPoly(r, 2, r.bool(0.3)), r.bool() ? 'sin' : 'cos', r.pick([1, 2, 1, 3]));
      } else {
        const kind = r.pick(['exp', 'exp', 'trig', 'cyclic', 'def']);
        if (kind === 'cyclic') b = cyclicCase(r);
        else if (kind === 'def') b = definiteCase(r);
        else if (kind === 'exp') b = expCase(r, randPoly(r, r.pick([3, 4]), r.bool(0.6)), r.pick([1, 2, -1, 2, 3]));
        else b = trigCase(r, randPoly(r, 3, r.bool(0.5)), r.bool() ? 'sin' : 'cos', r.pick([1, 2]));
      }
      if (b.at.length >= 6) break;
    }
    return multiExercise(base, { prompt: b.prompt, display: b.display, parts: b.parts, hints: b.hints, steps: b.steps });
  },
};
