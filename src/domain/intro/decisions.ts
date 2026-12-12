// Decisiones (Introducción a la programación, Unidad 3, desde 0.57.0).
//  · id-output: qué escribe un algoritmo con decisiones con los datos dados. Básico: un Si. Normal: Si … SiNo
//    con condición compuesta o dos datos. Intermedio: anidadas, en cadena, varios Si seguidos y Segun. Difícil:
//    varias a la vez (triángulos, año bisiesto, mayor de tres, calculadora, reloj de 12 horas). La solución
//    explica cada decisión con los valores y resalta el camino en el diagrama de flujo.
//  · id-branch: qué datos llegan a una rama. Básico, Normal y Difícil: con cuál de cuatro datos se escribe un
//    mensaje. Intermedio: para qué valores se escribe (la condición equivalente), donde una cadena de SiNo Si
//    esconde la negación de las condiciones anteriores.
//  · id-cond: completar la condición de un Si para que haga lo que se pide; cada opción equivocada se refuta
//    con un contraejemplo.
import type { Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, decl, int, not, read, v, type Expr, type Stmt } from '../programming/lang';
import { c, counterSteps, decisionText, evI, followExercise, introChoice, introListing, list, outOf, pathOf, tf, typed, type Base } from './shared';
import { flowOf } from '../programming/flow';
import { emitPseudo, pseudoTexts } from '../programming/pseudo';
import { progs, say, si, type Prog } from './programs';

type Lvl = 1 | 2 | 3 | 4;
const lvlOf = (d: number) => (d + 1) as Lvl;

/** El cuerpo con una instrucción cambiada por otra (copia; el original no se toca). */
function replaceStmt(body: Stmt[], target: Stmt, repl: Stmt): Stmt[] {
  return body.map(s => {
    if (s === target) return repl;
    if (s.k === 'if') return { ...s, then: replaceStmt(s.then, target, repl), ...(s.els ? { els: replaceStmt(s.els, target, repl) } : {}) };
    if (s.k === 'switch') return { ...s, cases: s.cases.map(cs => ({ ...cs, body: replaceStmt(cs.body, target, repl) })) };
    return s;
  });
}
const dataText = (p: Prog, input: number[]) => p.vars.map((n, i) => `${n} = ${input[i]}`).join(', ');
const reaches = (p: Prog, input: number[], msg: string) => (outOf(p.body, input) ?? '').split('\n').includes(msg);

/** Pasos con el camino: cada decisión y el diagrama de flujo con el camino resaltado. */
export function pathSteps(p: Prog, input: number[]): Step[] {
  const path = pathOf(p.body, input);
  return [
    ...path.decisions.map(d => ({ text: decisionText(d) })),
    { text: 'El camino que sigue el algoritmo, resaltado en su diagrama de flujo:', flow: flowOf(p.body, undefined, path.executed) },
  ];
}

const HINT_SHAPE: Record<Prog['shape'], string> = {
  one: 'Sustituye los datos en la condición: si es verdadera se ejecuta lo que está entre Entonces y SiNo; si es falsa, lo que está entre SiNo y FinSi (y si no hay SiNo, no se hace nada).',
  seq: 'Cada Si se revisa por separado, uno después de otro: pueden escribirse varios mensajes, uno o ninguno.',
  chain: 'En una cadena de SiNo Si, las condiciones se revisan en orden y solo se ejecuta la primera que sea verdadera; las de abajo ya no se revisan.',
  nested: 'Un Si dentro de otro solo se revisa si se llegó a esa rama del Si de afuera.',
  switch: 'Segun compara el valor con cada caso, en orden; si ninguno coincide, se ejecuta De Otro Modo.',
};

// ── id-output ──────────────────────────────────────────────────────────────────

function outputEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  for (let t = 0; t < 50; t++) {
    const p = r.pick(progs(r, lvl));
    const input = p.pick(r);
    const out = outOf(p.body, input);
    if (!out) continue;
    const path = pathOf(p.body, input);
    const traps: { expected: string; message: string }[] = [];
    // La otra rama de la primera decisión.
    const first = path.decisions.find(x => x.s.k === 'if');
    if (first) {
      const s = first.s as Extract<Stmt, { k: 'if' }>;
      const o = outOf(replaceStmt(p.body, s, { ...s, c: not(s.c) }), input);
      if (o && o !== out) traps.push({ expected: o, message: `Revisa la condición ${first.cond}: con estos datos es ${tf(!!first.value).toLowerCase()}, así que se sigue por ${first.value ? 'Sí (Entonces)' : 'No (SiNo)'}.` });
    }
    if (p.shape === 'seq' && out.includes('\n')) traps.push({ expected: out.split('\n')[0], message: 'Los Si están uno después de otro, no dentro de un SiNo: se revisan todos y cada uno puede escribir su mensaje.' });
    if (p.shape === 'chain' || p.shape === 'switch') {
      // Escribir también lo de las ramas siguientes (como si no hubiera SiNo o faltara el fin del caso).
      const all = p.msgs.slice(p.msgs.indexOf(out));
      if (p.msgs.includes(out) && all.length > 1) traps.push({ expected: all.join('\n'), message: 'Solo se ejecuta una rama: en cuanto una condición (o un caso) se cumple, se escribe su mensaje y se salta al final.' });
    }
    return followExercise(base, {
      prompt: `El algoritmo ${p.story}. Si ${typed(input)}, ¿qué escribe en la pantalla?`,
      body: p.body, name: p.name, input, traps,
      hints: [HINT_SHAPE.one, HINT_SHAPE[p.shape === 'one' ? (lvl >= 2 ? 'chain' : 'one') : p.shape]].filter((h, i, a) => a.indexOf(h) === i).concat(lvl === 1 ? ['El Si pregunta por los datos que ya se leyeron: primero sustituye su valor y después compara.'] : []).slice(0, 3),
      steps: () => [...pathSteps(p, input), { text: `Así que escribe ${c(out.replace(/\n/g, '↵'))}${out.includes('\n') ? ' (↵ es un cambio de renglón)' : ''}.` }],
    });
  }
  throw new Error('id-output: sin algoritmo');
}

export const idOutput: Generator = {
  id: 'id-output',
  topic: 'decisions',
  title: '¿Qué escribe? Decisiones',
  description: 'Qué escribe un algoritmo con decisiones (Si, SiNo, anidadas, en cadena, Segun) con los datos dados; la solución explica cada condición con los valores y resalta el camino en el diagrama de flujo.',
  generate(r, d, seed) { return outputEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return outputEx(r, meta(this, seed, 1), 0); },
};

// ── id-branch ──────────────────────────────────────────────────────────────────

/** Opciones «con cuál de estos datos se escribe…»: exactamente uno llega. */
function valuesBranch(r: Rng, base: Base, lvl: Lvl): Exercise {
  const bank = lvl === 4 ? [...progs(r, 4), ...progs(r, 3)] : progs(r, lvl);
  for (let t = 0; t < 80; t++) {
    const p = r.pick(bank.filter(x => x.msgs.length));
    const msg = r.pick(p.msgs);
    // Candidatos: los datos interesantes del algoritmo y algunos al azar.
    const seen = new Set<string>(), yes: number[][] = [], no: number[][] = [];
    for (let i = 0; i < 120; i++) {
      const x = i % 3 ? p.pick(r) : p.dom.map(([lo, hi]) => r.int(lo, hi));
      const k = x.join(','); if (seen.has(k) || outOf(p.body, x) === null) continue; seen.add(k);
      (reaches(p, x, msg) ? yes : no).push(x);
    }
    if (!yes.length || no.length < 3) continue;
    const ok = r.pick(yes), bad = r.sample(no, 3);
    const label = (x: number[]) => c(dataText(p, x));
    const rows = [ok, ...bad].map(x => {
      const out = outOf(p.body, x)!;
      const ds = pathOf(p.body, x).decisions.map(dd => `${c(`${dd.value === null ? `Segun ${dd.cond}` : dd.cond}`)} → ${dd.value === null ? `caso ${dd.caseLabel}` : dd.value ? 'Sí' : 'No'}`);
      return [label(x), ds.join('; '), c(out.replace(/\n/g, '↵'))];
    });
    return introChoice(r, base, {
      prompt: `El algoritmo ${p.story}. ¿Con cuál de estos datos escribe ${c(msg)}?`,
      code: introListing(p.body, p.name),
      correct: label(ok), wrongs: bad.map(label),
      hints: [HINT_SHAPE[p.shape], 'Prueba cada opción: sustituye los datos en las condiciones, en orden, y sigue el camino hasta ver qué se escribe.'],
      steps: [
        { text: `Con ${label(ok)} se llega a ${c(msg)}. Cada opción, decisión por decisión:`, table: { head: ['Datos', 'Decisiones', 'Escribe'], rows } },
        ...pathSteps(p, ok).slice(-1),
      ],
    });
  }
  throw new Error('id-branch: sin opciones');
}

interface BranchCond { msg: string; ok: Expr; wrong: Expr[]; note: string }
/** Condiciones equivalentes a llegar a cada rama (Intermedio): en las cadenas, la negación de las de arriba. */
function branchConds(p: Prog): BranchCond[] {
  const x = v(p.vars[0]);
  const ge = (a: Expr, b: number) => bin('>=', a, int(b)), gt = (a: Expr, b: number) => bin('>', a, int(b)), lt = (a: Expr, b: number) => bin('<', a, int(b)), le = (a: Expr, b: number) => bin('<=', a, int(b));
  const eq = (a: Expr, b: number) => bin('==', a, int(b)), ne = (a: Expr, b: number) => bin('!=', a, int(b));
  const Y = (a: Expr, b: Expr) => bin('&&', a, b), O = (a: Expr, b: Expr) => bin('||', a, b);
  const chain = 'En una cadena de SiNo Si, a una rama solo se llega si todas las condiciones de arriba fueron falsas.';
  if (p.name === 'Nivel') {
    // Los cortes se leen del algoritmo: cal >= a, cal >= b, cal >= c.
    const cuts: number[] = [];
    const walk = (ss: Stmt[]) => { for (const s of ss) if (s.k === 'if') { const cc = s.c as Extract<Expr, { k: 'bin' }>; cuts.push(Number((cc.b as Extract<Expr, { k: 'lit' }>).v.n)); walk(s.els ?? []); } };
    walk(p.body);
    const [a, b, cc] = cuts;
    return [
      { msg: p.msgs[0], ok: ge(x, a), wrong: [gt(x, a), eq(x, a), ge(x, b), le(x, a)], note: 'Es la primera condición: se cumple con ese valor o más.' },
      { msg: p.msgs[1], ok: Y(ge(x, b), lt(x, a)), wrong: [ge(x, b), Y(gt(x, b), lt(x, a)), Y(ge(x, b), le(x, a))], note: chain },
      { msg: p.msgs[2], ok: Y(ge(x, cc), lt(x, b)), wrong: [ge(x, cc), Y(ge(x, cc), le(x, b)), Y(gt(x, cc), lt(x, b))], note: chain },
      { msg: p.msgs[3], ok: lt(x, cc), wrong: [le(x, cc), lt(x, b), gt(x, cc)], note: 'Es la última rama (SiNo): se llega cuando ninguna condición se cumplió, es decir, con menos del último corte.' },
    ];
  }
  if (p.name === 'Signo') return [
    { msg: 'Positivo', ok: gt(x, 0), wrong: [ge(x, 0), ne(x, 0), lt(x, 0)], note: 'Es la primera condición.' },
    { msg: 'Negativo', ok: lt(x, 0), wrong: [le(x, 0), ne(x, 0), gt(x, 0)], note: 'Se llega con la primera condición falsa (n <= 0) y la segunda verdadera (n < 0): juntas, n < 0.' },
    { msg: 'Cero', ok: eq(x, 0), wrong: [le(x, 0), ge(x, 0), ne(x, 0)], note: 'Se llega con las dos condiciones falsas: n no es mayor que 0 ni menor que 0, así que es 0.' },
  ];
  if (p.name === 'Semana') return [
    { msg: 'Escuela', ok: Y(ge(x, 1), le(x, 5)), wrong: [le(x, 5), lt(x, 5), O(ge(x, 1), le(x, 5))], note: 'El caso 1, 2, 3, 4, 5: de 1 a 5, incluidos (0 no es ningún caso y va a De Otro Modo).' },
    { msg: 'Descanso', ok: O(eq(x, 6), eq(x, 7)), wrong: [ge(x, 6), Y(eq(x, 6), eq(x, 7)), gt(x, 6)], note: 'El caso 6, 7: d vale 6 o vale 7 (8 y 9 van a De Otro Modo).' },
    { msg: 'No existe', ok: O(lt(x, 1), gt(x, 7)), wrong: [gt(x, 7), Y(lt(x, 1), gt(x, 7)), ge(x, 7)], note: 'De Otro Modo: ningún caso coincide, es decir, d es menor que 1 o mayor que 7.' },
  ];
  if (p.name === 'Menu') return [
    { msg: p.msgs[1], ok: eq(x, 2), wrong: [ge(x, 2), le(x, 2), ne(x, 2)], note: 'El caso 2: solo cuando op vale exactamente 2.' },
    { msg: p.msgs[3], ok: O(lt(x, 1), gt(x, 3)), wrong: [gt(x, 3), Y(lt(x, 1), gt(x, 3)), ge(x, 3)], note: 'De Otro Modo: ningún caso coincide, es decir, op es menor que 1 o mayor que 3.' },
  ];
  return [];
}

function condsBranch(r: Rng, base: Base): Exercise {
  for (let t = 0; t < 40; t++) {
    const p = r.pick(progs(r, 3).filter(x => x.vars.length === 1 && branchConds(x).length));
    const bc = r.pick(branchConds(p));
    const n = p.vars[0], [lo, hi] = p.dom[0];
    const pts = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const truth = (e: Expr, x: number) => !!evI(e, new Map([[n, x]]));
    // La correcta coincide con el algoritmo en todo el dominio; cada equivocada falla en algún valor.
    if (pts.some(x => truth(bc.ok, x) !== reaches(p, [x], bc.msg))) throw new Error(`id-branch: ${p.name} ${bc.msg}: la condición no coincide`);
    const tx = pseudoTexts(p.body);
    const rows: string[][] = [];
    const wrongs: Expr[] = [];
    for (const w of bc.wrong) {
      const x = [...pts].sort((u, w2) => Math.abs(u - 5) - Math.abs(w2 - 5)).find(y => truth(w, y) !== truth(bc.ok, y));
      if (x === undefined || wrongs.length === 3) continue; // equivalente en el dominio: no sirve como distractor
      wrongs.push(w);
      rows.push([c(tx.expr(w)), `Con ${c(`${n} = ${x}`)} da ${tf(truth(w, x))}, pero el algoritmo escribe ${c((outOf(p.body, [x]) ?? '').replace(/\n/g, '↵'))}.`]);
    }
    if (wrongs.length < 3) throw new Error(`id-branch: opción equivalente en ${p.name}`);
    return introChoice(r, base, {
      prompt: `El algoritmo ${p.story}. ¿Para qué valores de ${c(n)} escribe ${c(bc.msg)}? (${c(n)} es un entero)`,
      code: introListing(p.body, p.name),
      correct: c(tx.expr(bc.ok)), wrongs: wrongs.map(w => c(tx.expr(w))),
      hints: [HINT_SHAPE[p.shape], 'Para llegar a una rama de abajo, las condiciones de arriba tuvieron que ser falsas: júntalas con Y.'],
      steps: [
        { text: `${bc.note} La condición es ${c(tx.expr(bc.ok))}.` },
        ...counterSteps('Las otras opciones no coinciden con el algoritmo en algún valor.', rows),
      ],
    });
  }
  throw new Error('id-branch: sin condición');
}

export const idBranch: Generator = {
  id: 'id-branch',
  topic: 'decisions',
  title: '¿Qué datos llegan a cada rama?',
  description: 'Con cuál de cuatro datos un algoritmo con decisiones escribe un mensaje y, en Intermedio, para qué valores llega a una rama (en una cadena de SiNo Si, las condiciones de arriba tuvieron que ser falsas).',
  generate(r, d, seed) { const base = meta(this, seed, d); return d === 2 ? condsBranch(r, base) : valuesBranch(r, base, lvlOf(d)); },
  generateBasic(r, seed) { return valuesBranch(r, meta(this, seed, 1), 1); },
};

// ── id-cond ────────────────────────────────────────────────────────────────────

interface CondItem { name: string; story: string; vars: string[]; dom: [number, number]; doms?: [number, number][]; yes: string; no?: string; ok: Expr; wrong: Expr[]; note: string }

function condItems(r: Rng, lvl: Lvl): CondItem[] {
  const ge = (a: Expr, b: Expr) => bin('>=', a, b), gt = (a: Expr, b: Expr) => bin('>', a, b), lt = (a: Expr, b: Expr) => bin('<', a, b), le = (a: Expr, b: Expr) => bin('<=', a, b);
  const eq = (a: Expr, b: Expr) => bin('==', a, b), ne = (a: Expr, b: Expr) => bin('!=', a, b);
  const Y = (a: Expr, b: Expr) => bin('&&', a, b), O = (a: Expr, b: Expr) => bin('||', a, b), md = (a: Expr, k: number) => bin('%', a, int(k));
  const k = (x: number) => int(x);
  if (lvl === 1) {
    const age = r.pick([16, 18, 21]), hot = r.pick([25, 30, 35]), pass = r.pick([6, 7, 70]), e = v('edad'), t = v('t'), s = v('saldo'), cal = v('cal');
    return [
      { name: 'Edad', story: `escribe ${c('"Puede entrar"')} si la persona tiene ${age} años o más`, vars: ['edad'], dom: [0, 90], yes: 'Puede entrar', no: 'No puede', ok: ge(e, k(age)), wrong: [gt(e, k(age)), le(e, k(age)), lt(e, k(age))], note: `«${age} o más» incluye el ${age}: se usa ${c('>=')}.` },
      { name: 'Calor', story: `escribe ${c('"Hace calor"')} si la temperatura es **mayor que** ${hot}`, vars: ['t'], dom: [-5, 50], yes: 'Hace calor', ok: gt(t, k(hot)), wrong: [ge(t, k(hot)), lt(t, k(hot)), le(t, k(hot))], note: `«Mayor que ${hot}» no incluye el ${hot}: se usa ${c('>')}.` },
      { name: 'Saldo', story: `escribe ${c('"Debes dinero"')} si el saldo es negativo`, vars: ['saldo'], dom: [-50, 50], yes: 'Debes dinero', no: 'Todo bien', ok: lt(s, k(0)), wrong: [le(s, k(0)), gt(s, k(0)), ge(s, k(0))], note: `Negativo es menor que 0 (el 0 no es negativo): ${c('saldo < 0')}.` },
      { name: 'Examen', story: `escribe ${c('"Aprobado"')} si la calificación es de ${pass} o más`, vars: ['cal'], dom: [0, pass > 10 ? 100 : 10], yes: 'Aprobado', no: 'Reprobado', ok: ge(cal, k(pass)), wrong: [gt(cal, k(pass)), eq(cal, k(pass)), lt(cal, k(pass))], note: `«${pass} o más» incluye el ${pass}: ${c('>=')}.` },
    ];
  }
  if (lvl === 2) {
    const n = v('n'), m = r.pick([3, 4, 5, 6, 7]), dg = r.pick([3, 5, 7]), [p1, p2] = r.pick([[2, 3], [3, 5], [2, 5], [3, 4]]);
    return [
      { name: 'Par', story: `escribe ${c('"Par"')} si el número es par`, vars: ['n'], dom: [0, 60], yes: 'Par', no: 'Impar', ok: eq(md(n, 2), k(0)), wrong: [eq(md(n, 2), k(1)), eq(bin('/', n, k(2)), k(0)), eq(md(n, 2), k(2))], note: `Un número es par si al dividirlo entre 2 el residuo es 0: ${c('n MOD 2 = 0')}.` },
      { name: 'Impar', story: `escribe ${c('"Impar"')} si el número es impar`, vars: ['n'], dom: [0, 60], yes: 'Impar', no: 'Par', ok: eq(md(n, 2), k(1)), wrong: [eq(md(n, 2), k(0)), eq(bin('/', n, k(2)), k(1)), eq(md(n, 1), k(0))], note: `Impar: el residuo entre 2 es 1, ${c('n MOD 2 = 1')}.` },
      { name: 'Multiplo', story: `escribe ${c(`"Multiplo de ${m}"`)} si el número es múltiplo de ${m}`, vars: ['n'], dom: [1, 100], yes: `Multiplo de ${m}`, ok: eq(md(n, m), k(0)), wrong: [eq(bin('/', n, k(m)), k(0)), eq(bin('%', k(m), n), k(0)), ne(md(n, m), k(0))], note: `Múltiplo de ${m}: el residuo de dividir entre ${m} es 0, ${c(`n MOD ${m} = 0`)} (el número va a la izquierda de MOD).` },
      { name: 'Termina', story: `escribe ${c(`"Termina en ${dg}"`)} si la última cifra del número es ${dg}`, vars: ['n'], dom: [0, 120], yes: `Termina en ${dg}`, ok: eq(md(n, 10), k(dg)), wrong: [eq(md(n, dg), k(0)), eq(bin('/', n, k(10)), k(dg)), eq(md(n, dg), k(dg))], note: `La última cifra es el residuo entre 10: ${c(`n MOD 10 = ${dg}`)}.` },
      { name: 'Ambos', story: `escribe ${c(`"Multiplo de ${p1} y de ${p2}"`)} si el número es múltiplo de ${p1} y también de ${p2}`, vars: ['n'], dom: [1, 100], yes: `Multiplo de ${p1} y de ${p2}`, ok: bin('&&', eq(md(n, p1), k(0)), eq(md(n, p2), k(0))), wrong: [bin('||', eq(md(n, p1), k(0)), eq(md(n, p2), k(0))), eq(md(n, p1 + p2), k(0)), bin('&&', eq(md(n, p1), k(0)), ne(md(n, p2), k(0)))], note: `Las dos cosas a la vez, con ${c('Y')}: residuo 0 entre ${p1} **y** residuo 0 entre ${p2}.` },
    ];
  }
  if (lvl === 3) {
    const x = v('x'), e = v('edad'), cal = v('cal'), lo = r.int(1, 10), hi = lo + r.int(5, 15), kid = r.pick([10, 12]), old = r.pick([60, 65]);
    return [
      { name: 'Rango', story: `escribe ${c('"Dentro"')} si el número está entre ${lo} y ${hi} (incluidos)`, vars: ['x'], dom: [-5, 40], yes: 'Dentro', no: 'Fuera', ok: Y(ge(x, k(lo)), le(x, k(hi))), wrong: [O(ge(x, k(lo)), le(x, k(hi))), Y(gt(x, k(lo)), lt(x, k(hi))), Y(le(x, k(lo)), ge(x, k(hi)))], note: `Las dos cosas a la vez (${c('Y')}): al menos ${lo} **y** a lo más ${hi}.` },
      { name: 'FueraDeRango', story: `escribe ${c('"Fuera"')} si el número **no** está entre ${lo} y ${hi}`, vars: ['x'], dom: [-5, 40], yes: 'Fuera', no: 'Dentro', ok: O(lt(x, k(lo)), gt(x, k(hi))), wrong: [Y(lt(x, k(lo)), gt(x, k(hi))), O(le(x, k(lo)), ge(x, k(hi))), Y(ge(x, k(lo)), le(x, k(hi)))], note: `Fuera del rango es menor que ${lo} **o** mayor que ${hi}; con ${c('Y')} nunca se cumpliría (ningún número es las dos cosas).` },
      { name: 'Boleto', story: `escribe ${c('"Medio boleto"')} si la persona tiene menos de ${kid} años o ${old} o más`, vars: ['edad'], dom: [0, 99], yes: 'Medio boleto', no: 'Entero', ok: O(lt(e, k(kid)), ge(e, k(old))), wrong: [Y(lt(e, k(kid)), ge(e, k(old))), O(le(e, k(kid)), gt(e, k(old))), O(gt(e, k(kid)), le(e, k(old)))], note: `Basta con una de las dos (${c('O')}); «menos de ${kid}» no incluye el ${kid} y «${old} o más» sí incluye el ${old}.` },
      { name: 'Validar', story: `escribe ${c('"Calificacion invalida"')} si la calificación no está entre 0 y 10`, vars: ['cal'], dom: [-5, 15], yes: 'Calificacion invalida', ok: O(lt(cal, k(0)), gt(cal, k(10))), wrong: [Y(lt(cal, k(0)), gt(cal, k(10))), O(le(cal, k(0)), ge(cal, k(10))), Y(ge(cal, k(0)), le(cal, k(10)))], note: 'Inválida es menor que 0 **o** mayor que 10 (0 y 10 sí son válidas).' },
    ];
  }
  const a = v('a'), b = v('b'), cc = v('c'), age = r.pick([60, 65]), buy = r.pick([100, 200, 500]), ed = v('edad'), st = v('est'), mo = v('monto');
  return [
    { name: 'Descuento', story: `escribe ${c('"Descuento"')} si la persona es estudiante (${c('est = 1')}), o si tiene ${age} años o más y compra más de ${buy} pesos`, vars: ['est', 'edad', 'monto'], dom: [0, 1], doms: [[0, 1], [age - 2, age + 2], [buy - 2, buy + 2]], yes: 'Descuento', no: 'Sin descuento',
      ok: O(eq(st, k(1)), Y(ge(ed, k(age)), gt(mo, k(buy)))), wrong: [Y(eq(st, k(1)), Y(ge(ed, k(age)), gt(mo, k(buy)))), O(O(eq(st, k(1)), ge(ed, k(age))), gt(mo, k(buy))), O(eq(st, k(1)), Y(gt(ed, k(age)), ge(mo, k(buy))))],
      note: `Una cosa (ser estudiante) **o** las otras dos juntas: ${c('est = 1 O (edad >= ' + age + ' Y monto > ' + buy + ')')}. Como ${c('Y')} va antes que ${c('O')}, los paréntesis son opcionales, pero ayudan a leer.` },
    { name: 'ElMayor', story: `escribe ${c('"a es el mayor"')} si ${c('a')} es mayor o igual que ${c('b')} y también que ${c('c')}`, vars: ['a', 'b', 'c'], dom: [0, 5], yes: 'a es el mayor',
      ok: Y(ge(a, b), ge(a, cc)), wrong: [O(ge(a, b), ge(a, cc)), Y(gt(a, b), gt(a, cc)), ge(a, bin('+', b, cc))],
      note: `Se compara ${c('a')} con cada uno por separado y se piden las dos cosas (${c('Y')}). Con ${c('>')} fallaría cuando hay empate.` },
    { name: 'SoloUno', story: `escribe ${c('"Solo uno es positivo"')} si exactamente uno de los dos números es mayor que 0`, vars: ['a', 'b'], dom: [-3, 3], yes: 'Solo uno es positivo',
      ok: O(Y(gt(a, k(0)), le(b, k(0))), Y(le(a, k(0)), gt(b, k(0)))), wrong: [O(gt(a, k(0)), gt(b, k(0))), Y(gt(a, k(0)), gt(b, k(0))), O(Y(gt(a, k(0)), lt(b, k(0))), Y(lt(a, k(0)), gt(b, k(0))))],
      note: `Hay dos casos: ${c('a')} positivo y ${c('b')} no, **o** ${c('b')} positivo y ${c('a')} no. «No es positivo» es ${c('<= 0')} (el 0 tampoco es positivo).` },
    { name: 'Bisiesto', story: `escribe ${c('"Bisiesto"')} si el año es bisiesto: múltiplo de 4 pero no de 100, o múltiplo de 400`, vars: ['a'], dom: [1880, 2120], yes: 'Bisiesto', no: 'No bisiesto',
      ok: O(Y(eq(md(a, 4), k(0)), ne(md(a, 100), k(0))), eq(md(a, 400), k(0))), wrong: [eq(md(a, 4), k(0)), Y(eq(md(a, 4), k(0)), ne(md(a, 100), k(0))), Y(eq(md(a, 4), k(0)), O(ne(md(a, 100), k(0)), eq(md(a, 4), k(0))))],
      note: `Se traduce la regla tal cual: (${c('a MOD 4 = 0 Y a MOD 100 <> 0')}) ${c('O')} ${c('a MOD 400 = 0')}. ${c('Y')} va antes que ${c('O')}, así que no hacen falta paréntesis.` },
    { name: 'Triangulo', story: `escribe ${c('"Si forman triangulo"')} si los tres lados pueden formar un triángulo: cada lado es menor que la suma de los otros dos`, vars: ['a', 'b', 'c'], dom: [1, 8], yes: 'Si forman triangulo', no: 'No forman triangulo',
      ok: Y(Y(lt(a, bin('+', b, cc)), lt(b, bin('+', a, cc))), lt(cc, bin('+', a, b))), wrong: [lt(a, bin('+', b, cc)), Y(Y(le(a, bin('+', b, cc)), le(b, bin('+', a, cc))), le(cc, bin('+', a, b))), O(O(lt(a, bin('+', b, cc)), lt(b, bin('+', a, cc))), lt(cc, bin('+', a, b)))],
      note: 'Hay que revisar los tres lados y que se cumplan los tres (Y), con «menor que» estricto: con 1, 2 y 3 los lados quedan acostados y no hay triángulo.' },
    { name: 'Distintos', story: `escribe ${c('"Todos distintos"')} si los tres números son distintos entre sí`, vars: ['a', 'b', 'c'], dom: [0, 4], yes: 'Todos distintos',
      ok: Y(Y(ne(a, b), ne(b, cc)), ne(a, cc)), wrong: [Y(ne(a, b), ne(b, cc)), O(O(ne(a, b), ne(b, cc)), ne(a, cc)), not(Y(eq(a, b), eq(b, cc)))],
      note: `Hay tres pares que comparar (a con b, b con c y a con c) y los tres deben ser distintos. ${c('NO (a = b Y b = c)')} solo dice que no son los tres iguales.` },
    { name: 'SinCeros', story: `escribe ${c('"Ninguno es cero"')} si ni ${c('a')} ni ${c('b')} valen 0`, vars: ['a', 'b'], dom: [-4, 4], yes: 'Ninguno es cero', no: 'Hay un cero',
      ok: Y(ne(a, k(0)), ne(b, k(0))), wrong: [O(ne(a, k(0)), ne(b, k(0))), not(Y(eq(a, k(0)), eq(b, k(0)))), gt(bin('*', a, b), k(0))],
      note: `Los dos distintos de 0, con ${c('Y')}. Equivale a ${c('NO (a = 0 O b = 0)')}: al negar, el ${c('O')} se vuelve ${c('Y')} (ley de De Morgan).` },
  ];
}

function points(vars: string[], dom: [number, number], doms?: [number, number][]): Map<string, number>[] {
  let out: number[][] = [[]];
  for (let i = 0; i < vars.length; i++) { const [lo, hi] = doms?.[i] ?? dom; out = out.flatMap(p => Array.from({ length: hi - lo + 1 }, (_, j) => [...p, lo + j])); }
  // Se prefieren valores chicos y positivos para el contraejemplo (o cercanos al centro de cada dominio).
  const mid = vars.map((_, i) => (doms?.[i] ? (doms[i][0] + doms[i][1]) / 2 : 3));
  out.sort((u, w) => u.reduce((s, x, i) => s + Math.abs(x - mid[i]), 0) - w.reduce((s, x, i) => s + Math.abs(x - mid[i]), 0));
  return out.map(p => new Map(vars.map((n, i) => [n, p[i]])));
}

function condEx(r: Rng, base: Base, d: number): Exercise {
  const lvl = lvlOf(d);
  const it = r.pick(condItems(r, lvl));
  const body: Stmt[] = [decl('int', ...it.vars.map(n => [n] as [string])), ...it.vars.map(n => read(n)), si(it.ok, [say(it.yes)], it.no ? [say(it.no)] : undefined)];
  if (!it.no) body.push(say('Listo'));
  const tx = pseudoTexts(body);
  const blank = '________';
  const lines = emitPseudo({ funcs: [], main: body }, true, it.name).split('\n');
  const okText = tx.expr(it.ok);
  const given = lines.map(l => (l.trim().startsWith('Si ') ? l.replace(okText, blank) : l));
  const pts = points(it.vars, it.dom, it.doms);
  const rows = it.wrong.map(w => {
    const env = pts.find(e => !!evI(w, e) !== !!evI(it.ok, e));
    if (!env) throw new Error(`id-cond: opción equivalente ${tx.expr(w)}`);
    const at = list(it.vars.map(n => c(`${n} = ${env.get(n)}`)));
    return [c(tx.expr(w)), `Con ${at} da ${tf(evI(w, env))}, pero debería ser ${tf(evI(it.ok, env)).toLowerCase()}.`];
  });
  return introChoice(r, base, {
    prompt: `Este algoritmo ${it.story}. ¿Qué condición va en el hueco ${c(blank)}?`,
    given: given.map((l, i) => `**${i + 1}.** ${c(l)}`),
    correct: c(okText), wrongs: it.wrong.map(w => c(tx.expr(w))),
    hints: [
      lvl === 1 ? 'Fíjate si el valor del límite se incluye («o más», «al menos»: >=) o no («mayor que», «más de»: >).' : lvl === 2 ? `${c('a MOD b')} es el residuo de dividir a entre b: es 0 cuando a es múltiplo de b.` : `${c('Y')} pide que se cumplan las dos partes; ${c('O')}, al menos una.`,
      'Prueba cada opción con un valor concreto (por ejemplo, el valor del límite) y compara con lo que pide el enunciado.',
    ],
    steps: [
      { text: `${it.note} La condición es ${c(okText)}.` },
      ...counterSteps('Cada opción equivocada falla con algún valor (un contraejemplo).', rows),
      { text: 'El algoritmo completo, en pseudocódigo y en los cinco lenguajes:', code: introListing(body, it.name) },
    ],
  });
}

export const idCond: Generator = {
  id: 'id-cond',
  topic: 'decisions',
  title: 'Completar la condición',
  description: 'La condición de un Si que hace lo que se pide: límites incluidos o no (>= contra >), MOD para par, múltiplo o última cifra, rangos con Y y O, y en Difícil año bisiesto, desigualdad del triángulo y la ley de De Morgan; cada opción equivocada se refuta con un contraejemplo.',
  generate(r, d, seed) { return condEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return condEx(r, meta(this, seed, 1), 0); },
};
