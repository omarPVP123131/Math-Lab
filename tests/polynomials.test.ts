// Verificación independiente del tema de polinomios: se lee el polinomio del enunciado y se
// comprueba cada respuesta sin usar las funciones de los generadores.
//  · División: dividendo = divisor · cociente + residuo, con grado(residuo) < grado(divisor).
//  · Residuos y parámetros: división larga propia (no la del núcleo) tras sustituir los parámetros.
//  · Raíces: evaluación exacta (radicales y complejos) y, para ver que no falta ni sobra ninguna,
//    todas las raíces numéricas con el método de Durand-Kerner.
//  · Cardano-Vieta: las expresiones se calculan con las raíces numéricas.
import { makeExercise } from '../src/domain/registry';
import { parsePoly, parseExprList } from '../src/core/parsing';
import { evaluate } from '../src/core/complex/evaluate';
import { Q } from '../src/core/numbers/rational';
import { Poly } from '../src/core/numbers/poly';
import { CS } from '../src/core/complex/complex';
import type { AnswerSpec, Difficulty, Exercise, ProofPart } from '../src/domain/types';

let fails = 0, checks = 0;
const ok = (c: boolean, msg: string, extra?: unknown) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FALLO', msg, extra ?? ''); } };

// ── Aritmética propia ──────────────────────────────────────────────────────────────────────────
/** Residuo de la división larga, con coeficientes racionales (de menor a mayor grado). */
function remainder(p: Poly, d: Poly): Poly {
  const r = [...p.c];
  const n = d.c.length - 1, lead = d.c[n];
  for (let k = r.length - 1; k >= n; k--) {
    const t = r[k].div(lead);
    for (let j = 0; j <= n; j++) r[k - n + j] = r[k - n + j].sub(t.mul(d.c[j]));
  }
  return new Poly(r.slice(0, n));
}
/** Evaluación exacta en un complejo con partes radicales (Horner). */
function evalC(p: Poly, z: CS): CS {
  let acc = CS.ZERO;
  for (let k = p.c.length - 1; k >= 0; k--) acc = acc.mul(z).add(CS.of(p.c[k]));
  return acc;
}
type C = [number, number];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const n = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
const cabs = (a: C) => Math.hypot(a[0], a[1]);
/** Todas las raíces numéricas (Durand-Kerner). */
function numRoots(p: Poly): C[] {
  const n = p.degree, lead = p.c[n].toNumber(), c = p.c.map(x => x.toNumber() / lead);
  const ev = (z: C) => { let a: C = [0, 0]; for (let k = n; k >= 0; k--) a = [cmul(a, z)[0] + c[k], cmul(a, z)[1]]; return a; };
  let z: C[] = Array.from({ length: n }, (_, k) => { let w: C = [1, 0]; for (let i = 0; i < k; i++) w = cmul(w, [0.4, 0.9]); return w; });
  for (let it = 0; it < 4000; it++) {
    let moved = 0;
    z = z.map((zi, i) => {
      let den: C = [1, 0];
      z.forEach((zj, j) => { if (j !== i) den = cmul(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
      if (cabs(den) < 1e-300) return zi; // dos aproximaciones coinciden (raíz múltiple): se deja igual
      const d = cdiv(ev(zi), den);
      moved = Math.max(moved, cabs(d));
      return [zi[0] - d[0], zi[1] - d[1]] as C;
    });
    if (moved < 1e-15) break;
  }
  return z;
}
const numOf = (z: CS): C => { const v = z.num(); return [v.re, v.im]; };
/** Las raíces dadas son exactamente las raíces distintas de p (exactas y sin que falte ninguna). */
function sameRoots(p: Poly, targets: CS[], w: string) {
  ok(targets.every(z => evalC(p, z).isZero()), `${w}: alguna respuesta no anula el polinomio`, targets.map(z => z.tex()));
  ok(targets.every((z, i) => targets.findIndex(y => y.eq(z)) === i), `${w}: raíces repetidas en la respuesta`);
  const num = numRoots(p);
  ok(num.every(r => targets.some(z => cabs([r[0] - numOf(z)[0], r[1] - numOf(z)[1]]) < 2e-3 * Math.max(1, cabs(r)))), `${w}: falta alguna raíz`, num);
}
const partOf = (ex: Exercise, key: string): ProofPart => (ex.answer as Extract<AnswerSpec, { kind: 'proof' }>).parts.find(p => p.key === key)!;
const numVal = (p: ProofPart) => (p.spec as { value: Q }).value;
const polyVal = (p: ProofPart | AnswerSpec): Poly => ('spec' in p ? (p.spec as { target: Poly }).target : (p as { target: Poly }).target);
/** Lector propio de polinomios dispersos con coeficientes enteros («2x^{57} - 3x^{4} + x - 5»): el analizador limita el grado a 12. */
function readSparse(src: string): Poly {
  const c: Q[] = [];
  const body = src.replace(/\s+/g, '');
  const re = /([+-]?)(\d*)(x(?:\^\{(\d+)\})?)?/g;
  let m: RegExpExecArray | null, seen = 0;
  while ((m = re.exec(body)) && m[0] !== '') {
    seen += m[0].length;
    const e = m[3] ? (m[4] ? Number(m[4]) : 1) : 0;
    const k = BigInt(m[2] || '1') * (m[1] === '-' ? -1n : 1n);
    while (c.length <= e) c.push(Q.ZERO);
    c[e] = c[e].add(Q.of(k));
  }
  if (seen !== body.length) throw new Error('polinomio no reconocido: ' + src);
  return new Poly(c);
}
const anyPoly = (s: string) => { try { return parsePoly(s, 'x'); } catch { return readSparse(s); } };
const DIV = /^\\left\((.*)\\right\) \\div \\left\((.*)\\right\)$/;
const readP = (s: string) => parsePoly(s.replace(/^P\(x\) = /, ''), 'x');
/** Sustituye parámetros (m, n, k) por su valor en el LaTeX de un polinomio. */
const subst = (s: string, vals: Record<string, Q>) => s.replace(/\b([mnk])(?=x|\s|$)/g, (_, v: string) => `\\left(${vals[v].tex()}\\right)`);
const exprVal = (s: string): CS => evaluate(parseExprList(s)[0]).ex as unknown as CS;

const N = Number(process.env.N ?? 400);
for (const d of [1, 2, 3] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  // ── po-div ──
  {
    const w = `po-div/${d}/${seed}`, ex = makeExercise('po-div', d, seed);
    const m = ex.display?.match(DIV);
    if (m) {
      const p = parsePoly(m[1], 'x'), dv = parsePoly(m[2], 'x');
      const qt = polyVal(partOf(ex, 'q')), rp = partOf(ex, 'r');
      const r = rp.spec.kind === 'number' ? Poly.const(numVal(rp)) : polyVal(rp);
      ok(dv.mul(qt).add(r).equals(p), `${w}: dividendo ≠ divisor·cociente + residuo`);
      ok(r.degree < dv.degree, `${w}: el residuo no tiene grado menor que el divisor`);
    } else {
      const P0 = ex.given![0].replace(/^\$P\(x\) = |\$$/g, ''), D0 = ex.given![1].replace(/^\$D\(x\) = |\$$/g, '');
      const p = parsePoly(subst(P0, { m: numVal(partOf(ex, 'm')), n: numVal(partOf(ex, 'n')) }), 'x');
      ok(remainder(p, parsePoly(D0, 'x')).degree < 0, `${w}: con m y n la división no es exacta`);
    }
  }
  // ── po-rem ──
  {
    const w = `po-rem/${d}/${seed}`, ex = makeExercise('po-rem', d, seed), a = ex.answer;
    const m = ex.display?.match(DIV);
    if (m) {
      const R = remainder(anyPoly(m[1]), parsePoly(m[2], 'x'));
      if (a.kind === 'number') ok(R.equals(Poly.const(a.value)), `${w}: residuo`, [R.tex('x'), a.value.tex()]);
      else ok(R.equals(polyVal(a)), `${w}: residuo de grado 1`, [R.tex('x')]);
    } else if (a.kind === 'number') {
      // k: «… $D$ sea un factor …» o «… entre $D$ sea $r$ …»
      const p = readP(subst(ex.display!, { k: a.value }));
      const fm = ex.prompt.match(/para que \$([^$]+)\$ sea un factor/), rm = ex.prompt.match(/entre \$([^$]+)\$ sea \$([^$]+)\$/);
      if (fm) ok(remainder(p, parsePoly(fm[1], 'x')).degree < 0, `${w}: con k no es factor`);
      else if (rm) ok(remainder(p, parsePoly(rm[1], 'x')).equals(Poly.const(Q.of(BigInt(rm[2])))), `${w}: con k el residuo no es el pedido`);
      else ok(false, `${w}: enunciado no reconocido`, ex.prompt);
    } else {
      const p = readP(subst(ex.display!, { m: numVal(partOf(ex, 'm')), n: numVal(partOf(ex, 'n')) }));
      const fm = ex.prompt.match(/que \$([^$]+)\$ es un factor/), rm = ex.prompt.match(/entre \$([^$]+)\$ es \$([^$]+)\$/);
      ok(!!fm && remainder(p, parsePoly(fm[1], 'x')).degree < 0, `${w}: no es factor`);
      ok(!!rm && remainder(p, parsePoly(rm![1], 'x')).equals(Poly.const(Q.of(BigInt(rm![2])))), `${w}: residuo pedido`);
    }
  }
  // ── po-roots ──
  {
    const w = `po-roots/${d}/${seed}`, ex = makeExercise('po-roots', d, seed), a = ex.answer;
    ok(a.kind === 'complexList', `${w}: tipo de respuesta`);
    if (a.kind === 'complexList') {
      const p = readP(ex.display!);
      sameRoots(p, a.targets, w);
      ok(p.c.every(c => c.isInt()), `${w}: coeficientes no enteros`);
      if (d === 1) ok(a.targets.every(z => z.im.isZero() && z.re.rational()?.isInt()), `${w}: el nivel básico promete raíces enteras`);
    }
  }
  // ── po-vieta ──
  {
    const w = `po-vieta/${d}/${seed}`, ex = makeExercise('po-vieta', d, seed), a = ex.answer;
    const disp = ex.display!;
    if (a.kind === 'proof' && a.parts.some(p => p.key === 'k')) {
      const k = numVal(partOf(ex, 'k')), p = readP(subst(disp, { k })), roots = (partOf(ex, 'roots').spec as { targets: CS[] }).targets;
      sameRoots(p, roots, w);
      // Aritmética: ordenadas por valor; geométrica: por valor absoluto (la razón puede ser negativa).
      const arith = ex.prompt.includes('aritmética');
      const v = roots.map(z => z.re.toNumber()).sort((x, y) => (arith ? x - y : Math.abs(x) - Math.abs(y)));
      const prog = arith ? Math.abs(v[1] - v[0] - (v[2] - v[1])) < 1e-9 : Math.abs(v[1] * v[1] - v[0] * v[2]) < 1e-9 && Math.abs(v[0]) !== Math.abs(v[1]);
      ok(roots.length === 3 && prog, `${w}: las raíces no están en la progresión pedida`, v);
    } else if (a.kind === 'proof') {
      const z = numRoots(readP(disp));
      const S = (f: (r: C[]) => C) => f(z);
      const sum = (xs: C[]) => xs.reduce((s, x) => [s[0] + x[0], s[1] + x[1]] as C, [0, 0] as C);
      const prod = (xs: C[]) => xs.reduce((s, x) => cmul(s, x), [1, 0] as C);
      const pairs = (xs: C[]) => { const o: C[] = []; xs.forEach((x, i) => xs.forEach((y, j) => { if (i < j) o.push(cmul(x, y)); })); return o; };
      const pw = (x: C, k: number) => prod(Array(k).fill(x));
      const exprs: Record<string, () => C> = {
        s1: () => sum(z), s2: () => sum(pairs(z)), s3: () => prod(z), s4: () => prod(z),
        sq: () => sum(z.map(x => pw(x, 2))), inv: () => sum(z.map(x => cdiv([1, 0], x))), invsq: () => sum(z.map(x => cdiv([1, 0], pw(x, 2)))),
        cube: () => sum(z.map(x => pw(x, 3))), shift: () => prod(z.map(x => [x[0] + 1, x[1]] as C)),
        mix: () => sum(z.flatMap((x, i) => z.filter((_, j) => j !== i).map(y => cmul(pw(x, 2), y)))),
      };
      for (const part of a.parts) {
        const f = exprs[part.key];
        ok(!!f, `${w}: parte desconocida ${part.key}`);
        if (!f) continue;
        const got = S(f), want = numVal(part).toNumber();
        ok(Math.abs(got[1]) < 1e-5 * Math.max(1, Math.abs(want)) && Math.abs(got[0] - want) < 1e-5 * Math.max(1, Math.abs(want)), `${w}: ${part.key}`, [got, want]);
      }
    } else if (a.kind === 'poly') {
      // Raíces transformadas: el polinomio pedido debe anularse en cada raíz transformada.
      const z = numRoots(readP(disp)), t = a.target;
      const sh = ex.prompt.match(/\\alpha ([+-]) (\d+),/), sc = ex.prompt.match(/\$(-?\d+)\\alpha,/);
      const tf = (x: C): C => sh ? [x[0] + (sh[1] === '+' ? 1 : -1) * Number(sh[2]), x[1]]
        : sc ? [x[0] * Number(sc[1]), x[1] * Number(sc[1])]
        : ex.prompt.includes('\\frac{1}{\\alpha}') ? cdiv([1, 0], x)
        : ex.prompt.includes('\\alpha^{2}') ? cmul(x, x) : [NaN, NaN];
      const tc = t.c.map(c => c.toNumber());
      const ev = (y: C) => { let s: C = [0, 0]; for (let k = tc.length - 1; k >= 0; k--) { s = cmul(s, y); s = [s[0] + tc[k], s[1]]; } return s; };
      ok(t.degree === 3 && t.lead.isOne(), `${w}: no es mónico de grado 3`);
      const scale = Math.max(1, ...tc.map(Math.abs));
      ok(z.every(x => cabs(ev(tf(x))) < 1e-6 * scale * Math.max(1, cabs(tf(x))) ** 3), `${w}: no se anula en las raíces transformadas`, [ex.prompt, t.tex('x')]);
    } else ok(false, `${w}: tipo de respuesta inesperado`);
  }
  // ── po-fta ──
  {
    const w = `po-fta/${d}/${seed}`, ex = makeExercise('po-fta', d, seed), a = ex.answer;
    if (a.kind === 'complexList') {
      const p = readP(ex.display!), z = exprVal(ex.prompt.match(/\$([^$]+)\$ es raíz/)![1]);
      sameRoots(p, a.targets, w);
      ok(a.targets.some(t => t.eq(z)), `${w}: la raíz dada no está en la respuesta`);
    } else if (a.kind === 'poly') {
      const given = ex.display!.split(',\\qquad ').map(exprVal), t = a.target;
      const double = ex.prompt.includes('**doble**');
      ok(t.lead.isOne(), `${w}: no es mónico`);
      ok(given.every(z => evalC(t, z).isZero()), `${w}: no se anula en las raíces dadas`);
      // Grado mínimo: cada raíz no racional exige su conjugada; la doble cuenta dos veces.
      const rational = (z: CS) => z.im.isZero() && z.re.isRational();
      const real = ex.prompt.includes('coeficientes reales');
      const extra = given.filter(z => real ? !z.im.isZero() : !rational(z)).length;
      ok(t.degree === given.length + extra + (double ? 1 : 0), `${w}: el grado no es el mínimo`, [t.degree, given.length, extra]);
      if (double) { const der = new Poly(t.c.slice(1).map((c, k) => c.mul(Q.of(k + 1)))); ok(evalC(der, given[0]).isZero(), `${w}: la raíz no es doble`); }
    } else if (a.kind === 'proof') {
      const m = numVal(partOf(ex, 'm')), n = numVal(partOf(ex, 'n')), x0 = numVal(partOf(ex, 'x'));
      const p = readP(subst(ex.display!, { m, n })), z = exprVal(ex.prompt.match(/la raíz \$([^$]+)\$/)![1]);
      ok(evalC(p, z).isZero(), `${w}: m y n no hacen raíz a la dada`);
      ok(p.eval(x0).isZero(), `${w}: la raíz real no anula el polinomio`);
    } else ok(false, `${w}: tipo de respuesta inesperado`);
  }
}
// Mensaje para un residuo incorrecto («compruébalo con R = P(a)»): P(a) es de verdad el residuo oficial.
for (const d of [1, 2, 3] as Difficulty[]) for (let seed = 1; seed <= N; seed++) {
  const ex = makeExercise('po-div', d, seed), w = `po-div/${d}/${seed}`;
  const r = ex.answer.kind === 'proof' ? ex.answer.parts.find(p => p.key === 'r') : undefined;
  if (r?.spec.kind !== 'number' || !r.spec.wrong) continue;
  const at = r.spec.wrong.match(/P\\left\((.+?)\\right\)|P\((.+?)\)/);
  const div = (ex.display ?? '').match(/^\\left\((.*)\\right\) \\div|^\((.*)\) \\div/);
  ok(!!at && !!div, `${w}: no se pudo leer el mensaje del residuo`, r.spec.wrong);
  if (!at || !div) continue;
  const x = exprVal(at[1] ?? at[2]);
  ok(evalC(readP(div[1] ?? div[2]), x).eq(CS.of(r.spec.value, Q.ZERO)), `${w}: el mensaje del residuo no da el residuo`, r.spec.wrong);
}
// Variedad: enunciados distintos (display y datos) en cada tipo y nivel.
for (const id of ['po-div', 'po-rem', 'po-roots', 'po-vieta', 'po-fta']) for (const d of [1, 2, 3] as Difficulty[]) {
  const seen = new Set<string>();
  for (let seed = 1; seed <= N; seed++) { const ex = makeExercise(id, d, seed); seen.add([ex.prompt, ex.display, ...(ex.given ?? [])].join('|')); }
  ok(seen.size > Math.min(N * 0.6, 180), `${id} d${d}: enunciados repetidos (${seen.size} distintos de ${N})`);
}
console.log(`polinomios: ${checks} comprobaciones, ${fails} fallos`);
if (fails) process.exit(1);
