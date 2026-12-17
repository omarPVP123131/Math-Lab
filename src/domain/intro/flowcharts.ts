// Diagramas de flujo (Introducción a la programación, Unidad 3, desde 0.57.0). Los diagramas salen del mismo
// árbol de sintaxis que el pseudocódigo y los cinco lenguajes (programming/flow.ts).
//  · fc-symbols: los símbolos. Básico: qué indica un símbolo (o cómo se llama su forma). Normal: tres símbolos a
//    la vez. Intermedio: qué símbolo está dibujado con la forma equivocada. Difícil: cuántas decisiones y cuántos
//    caminos distintos hay de Inicio a Fin (en serie se multiplican, en ramas se suman).
//  · fc-read: qué escribe el algoritmo de un diagrama con los datos dados (sin el código); la solución resalta el
//    camino y da el mismo algoritmo en pseudocódigo y en los cinco lenguajes.
//  · fc-convert: del diagrama al pseudocódigo. Básico: qué instrucción va en el símbolo vacío. Normal: qué va en
//    una rama del Si (Sí es Entonces, No es SiNo). Intermedio: el pseudocódigo tiene las ramas al revés, así que
//    la condición es la contraria. Difícil: dos huecos en un algoritmo con decisiones anidadas.
import type { Exercise, FlowNode, FlowSpec, Generator, ProofPart, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { bin, int, not, type Expr, type Stmt } from '../programming/lang';
import { emitPseudo, pseudoTexts } from '../programming/pseudo';
import { flowNodes, flowOf } from '../programming/flow';
import { choiceSpec, outputTex } from '../programming/shared';
import { c, counterSteps, evI, introChoice, introListing, outOf, texSafe, tf, typed, type Base } from './shared';
import { progs, type Prog } from './programs';
import { pathSteps } from './decisions';

type Kind = 'term' | 'io' | 'proc' | 'if';
const MEANING: Record<Kind, string> = {
  term: 'El inicio o el fin del algoritmo',
  io: 'Leer o escribir datos (entrada o salida)',
  proc: 'Un cálculo o una asignación (proceso)',
  if: 'Una pregunta con dos salidas, Sí y No (decisión)',
};
const SHAPE: Record<Kind, string> = { term: 'Óvalo', io: 'Paralelogramo', proc: 'Rectángulo', if: 'Rombo' };
const kindOf = (n: FlowNode): Kind => {
  if (n.k === 'switch' || n.k === 'loop') return 'if';
  if (n.k === 'ret') return 'term';
  if (n.k === 'call' || n.k === 'jump') return 'proc';
  return n.k;
};
const LETTERS = ['A', 'B', 'C', 'D'];
const lvlOf = (d: number) => (d + 1) as 1 | 2 | 3 | 4;

function multi(base: Base, o: { prompt: string; flow: FlowSpec; parts: ProofPart[]; hints: string[]; steps: Step[]; code?: Exercise['code']; given?: string[] }): Exercise {
  return {
    ...base, prompt: o.prompt, flow: o.flow, ...(o.code ? { code: o.code } : {}), ...(o.given ? { given: o.given } : {}),
    answer: { kind: 'proof', parts: o.parts, multi: true },
    answerTex: `\\begin{aligned}${o.parts.map(p => `&\\text{${texSafe(p.title)}: } ${p.answerTex}`).join(' \\\\ ')}\\end{aligned}`,
    hints: o.hints, steps: o.steps,
  };
}
const choicePart = (key: string, title: string, prompt: string, labels: string[], correct: string, keepOrder = false, r?: Rng): ProofPart => {
  const ls = keepOrder || !r ? labels : r.shuffle(labels);
  const ids = ['a', 'b', 'c', 'd'];
  return { key, title, prompt, spec: choiceSpec(ls.map((label, i) => ({ id: ids[i], label })), ids[ls.indexOf(correct)]), answerTex: `\\text{${texSafe(correct.replace(/`/g, ''))}}` };
};

// ── fc-symbols ─────────────────────────────────────────────────────────────────

/** Caminos distintos de Inicio a Fin en el dibujo, con la cuenta escrita. */
function paths(ns: FlowNode[]): { n: number; how: string } {
  const parts = ns.flatMap(n => {
    if (n.k === 'if') { const a = paths(n.yes), b = paths(n.no); return [{ n: a.n + b.n, how: `(${a.how} + ${b.how})` }]; }
    if (n.k === 'switch') { const cs = n.cases.map(cs => paths(cs.body)); return [{ n: cs.reduce((s, x) => s + x.n, 0), how: `(${cs.map(x => x.how).join(' + ')})` }]; }
    return [];
  });
  if (!parts.length) return { n: 1, how: '1' };
  if (parts.length === 1) return { n: parts[0].n, how: parts[0].how.replace(/^\((.*)\)$/, '$1') };
  return { n: parts.reduce((s, x) => s * x.n, 1), how: parts.map(x => x.how).join(' × ') };
}

function symbolsEx(r: Rng, base: Base, d: number): Exercise {
  if (d === 0) {
    const p = r.pick(progs(r, 1));
    const f = flowOf(p.body);
    const nodes = flowNodes(f.nodes);
    const kinds = [...new Set(nodes.map(kindOf))];
    const k = r.pick(kinds);
    const n = r.pick(nodes.filter(x => kindOf(x) === k));
    n.tag = 'A'; n.mark = true;
    const byShape = r.bool(0.4);
    const opts = (Object.keys(MEANING) as Kind[]).map(x => (byShape ? SHAPE[x] : MEANING[x]));
    return introChoice(r, base, {
      prompt: byShape ? '¿Cómo se llama la forma del símbolo marcado con **A** en este diagrama de flujo?' : '¿Qué indica el símbolo marcado con **A** en este diagrama de flujo?',
      flow: f, correct: byShape ? SHAPE[k] : MEANING[k], wrongs: opts,
      hints: ['Cada forma tiene un significado: el óvalo marca el inicio y el fin, el paralelogramo la entrada y la salida de datos, el rectángulo un proceso y el rombo una decisión.', `El símbolo marcado contiene ${c(n.text)}.`],
      steps: [{ text: `El símbolo marcado contiene ${c(n.text)}: es ${MEANING[k].toLowerCase()}, y se dibuja con un **${SHAPE[k].toLowerCase()}**.` }, symbolTable()],
    });
  }
  if (d === 1) {
    for (;;) {
      const p = r.pick([...progs(r, 1), ...progs(r, 2)]);
      const f = flowOf(p.body);
      const nodes = flowNodes(f.nodes);
      const kinds = r.shuffle([...new Set(nodes.map(kindOf))]).slice(0, 3);
      if (kinds.length < 3) continue;
      const tagged = kinds.map(k => r.pick(nodes.filter(x => kindOf(x) === k)));
      // Letras de arriba abajo.
      const order = nodes.filter(x => tagged.includes(x));
      order.forEach((x, i) => { x.tag = LETTERS[i]; });
      const labels = (Object.keys(MEANING) as Kind[]).map(k => MEANING[k]);
      return multi(base, {
        prompt: '¿Qué indica cada símbolo marcado en este diagrama de flujo?', flow: f,
        parts: order.map((x, i) => choicePart(LETTERS[i].toLowerCase(), `Símbolo ${LETTERS[i]}`, `El símbolo **${LETTERS[i]}** (${c(x.text)}) indica…`, labels, MEANING[kindOf(x)], true)),
        hints: ['El óvalo marca el inicio y el fin; el paralelogramo, la entrada y la salida de datos (Leer, Escribir); el rectángulo, un proceso (una asignación); el rombo, una decisión.', 'Fíjate en la forma, no solo en el texto: la forma dice qué clase de paso es.'],
        steps: [...order.map((x, i) => ({ text: `**${LETTERS[i]}** (${c(x.text)}): ${SHAPE[kindOf(x)].toLowerCase()}, ${MEANING[kindOf(x)].toLowerCase()}.` })), symbolTable()],
      });
    }
  }
  if (d === 2) {
    for (;;) {
      const p = r.pick([...progs(r, 2), ...progs(r, 3)]);
      const f = flowOf(p.body);
      const nodes = flowNodes(f.nodes).filter(x => x.k !== 'term');
      const swappable = nodes.filter(x => x.k === 'io' || x.k === 'proc');
      if (nodes.length < 4 || !swappable.length) continue;
      const bad = r.pick(swappable);
      const others = r.sample(nodes.filter(x => x !== bad), 3);
      const order = flowNodes(f.nodes).filter(x => x === bad || others.includes(x));
      const was = bad.k as 'io' | 'proc';
      order.forEach((x, i) => { x.tag = LETTERS[i]; });
      (bad as { k: string }).k = was === 'io' ? 'proc' : 'io';
      const L = LETTERS[order.indexOf(bad)];
      return introChoice(r, base, {
        prompt: '¿Qué símbolo de este diagrama de flujo está dibujado con la forma **equivocada**?', flow: f,
        correct: `**${L}**`, wrongs: LETTERS.filter(x => x !== L).map(x => `**${x}**`), keepOrder: true,
        hints: ['Revisa cada símbolo marcado: ¿lo que dice adentro corresponde a su forma?', 'Leer y Escribir van en paralelogramos; una asignación (<-) va en un rectángulo; una condición, en un rombo.'],
        steps: [
          { text: `**${L}** contiene ${c(bad.text)}, que es ${MEANING[was].toLowerCase()}: va en un **${SHAPE[was].toLowerCase()}**, pero está dibujado como ${SHAPE[was === 'io' ? 'proc' : 'io'].toLowerCase()}.` },
          { text: order.filter(x => x !== bad).map(x => `**${x.tag}** (${c(x.text)}) está bien: ${SHAPE[kindOf(x)].toLowerCase()}.`).join(' ') },
          symbolTable(),
        ],
      });
    }
  }
  const p = r.pick([...progs(r, 3), ...progs(r, 4)]);
  const f = flowOf(p.body);
  const rombos = flowNodes(f.nodes).filter(x => x.k === 'if' || x.k === 'switch').length;
  const pt = paths(f.nodes);
  const hasSwitch = flowNodes(f.nodes).some(x => x.k === 'switch');
  return multi(base, {
    prompt: 'En este diagrama de flujo, ¿cuántas decisiones (rombos) hay y cuántos caminos distintos se pueden recorrer de Inicio a Fin? (Se cuentan los caminos del dibujo, siguiendo las flechas, sin fijarse en los datos.)', flow: f,
    parts: [
      { key: 'r', title: 'Rombos', prompt: 'Número de decisiones (rombos)', spec: { kind: 'integer', value: BigInt(rombos), label: 'Rombos' }, answerTex: String(rombos) },
      { key: 'c', title: 'Caminos', prompt: 'Número de caminos de Inicio a Fin', spec: { kind: 'integer', value: BigInt(pt.n), label: 'Caminos' }, answerTex: String(pt.n) },
    ],
    hints: ['En cada rombo el camino se divide (en dos con Sí y No; en un Segun, en uno por caso) y abajo se vuelve a juntar.', 'Si dos decisiones van una después de otra, los caminos se multiplican; si una está dentro de una rama de otra, se suman los caminos de las ramas.'],
    steps: [
      { text: `Hay ${rombos} ${rombos === 1 ? 'rombo' : 'rombos'}${hasSwitch ? ' (el Segun es un rombo con una salida por caso)' : ''}.` },
      { text: `Caminos: cada rombo suma los caminos de sus ramas (una rama sin nada cuenta como 1 camino) y las decisiones en serie se multiplican: ${c(`${pt.how} = ${pt.n}`)}.` },
    ],
  });
}

function symbolTable(): Step {
  return { text: 'Los símbolos del diagrama de flujo:', table: { head: ['Forma', 'Indica'], rows: [
    ['Óvalo', 'Inicio o fin'], ['Paralelogramo', `Entrada o salida (${c('Leer')}, ${c('Escribir')})`], ['Rectángulo', `Proceso (${c('<-')})`], ['Rombo', 'Decisión (Sí o No)'],
  ] } };
}

export const fcSymbols: Generator = {
  id: 'fc-symbols',
  topic: 'flowcharts',
  title: 'Símbolos del diagrama de flujo',
  description: 'Qué indica cada símbolo de un diagrama de flujo (óvalo, paralelogramo, rectángulo y rombo), cuál está dibujado con la forma equivocada y, en Difícil, cuántas decisiones y cuántos caminos de Inicio a Fin tiene.',
  generate(r, d, seed) { return symbolsEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return symbolsEx(r, meta(this, seed, 1), 0); },
};

// ── fc-read ────────────────────────────────────────────────────────────────────

function readEx(r: Rng, base: Base, d: number): Exercise {
  for (;;) {
    const p = r.pick(progs(r, lvlOf(d)));
    const input = p.pick(r);
    const out = outOf(p.body, input);
    if (!out) continue;
    const code = introListing(p.body, p.name, input);
    return {
      ...base,
      prompt: `Este diagrama de flujo ${p.story}. Si ${typed(input)}, ¿qué escribe en la pantalla?`,
      flow: flowOf(p.body),
      answer: { kind: 'output', expected: out, label: 'Lo que escribe en pantalla' },
      answerTex: outputTex(out),
      hints: ['Empieza en Inicio y sigue las flechas. En cada rombo, sustituye los datos en la condición y sigue por Sí o por No.', 'Un paralelogramo con Leer guarda el dato que escribe el usuario; uno con Escribir lo muestra en la pantalla.'],
      steps: [...pathSteps(p, input), { text: `Así que escribe ${c(out.replace(/\n/g, '↵'))}${out.includes('\n') ? ' (↵ es un cambio de renglón)' : ''}.` }, { text: 'El mismo algoritmo en pseudocódigo y en los cinco lenguajes:', code }],
    };
  }
}

export const fcRead: Generator = {
  id: 'fc-read',
  topic: 'flowcharts',
  title: 'Leer un diagrama de flujo',
  description: 'Qué escribe en pantalla el algoritmo de un diagrama de flujo con los datos dados, siguiendo las flechas y decidiendo en cada rombo; la solución resalta el camino y da el mismo algoritmo en pseudocódigo y en los cinco lenguajes.',
  generate(r, d, seed) { return readEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return readEx(r, meta(this, seed, 1), 0); },
};

// ── fc-convert ─────────────────────────────────────────────────────────────────

const BLANK = '________';
const SENT = 987654;
/** Pseudocódigo del algoritmo con huecos: las instrucciones de `holes` se cambian por «________ (A)». */
function blanked(p: Prog, holes: { s: Stmt; label: string; cond?: boolean }[], swap?: Stmt): string[] {
  const repl = new Map<Stmt, Stmt>();
  holes.forEach((h, i) => {
    if (h.cond && h.s.k === 'if') repl.set(h.s, { ...h.s, c: bin('==', int(SENT + i), int(0)) });
    else repl.set(h.s, { k: 'print', parts: [`@@${i}@@`], nl: true });
  });
  const tr = (ss: Stmt[]): Stmt[] => ss.map(s => {
    let x = repl.get(s) ?? s;
    if (x.k === 'if') {
      x = { ...x, then: tr(x.then), ...(x.els ? { els: tr(x.els) } : {}) };
      if (s === swap && x.k === 'if') x = { ...x, then: x.els ?? [], els: x.then };
    }
    if (x.k === 'switch') x = { ...x, cases: x.cases.map(cs => ({ ...cs, body: tr(cs.body) })) };
    return x;
  });
  const lines = emitPseudo({ funcs: [], main: tr(p.body) }, true, p.name).split('\n');
  return lines.map(l => {
    let out = l;
    holes.forEach((h, i) => {
      const tag = holes.length > 1 ? ` (${h.label})` : '';
      out = out.replace(`${SENT + i} = 0`, BLANK + tag).replace(new RegExp(`Escribir "@@${i}@@"`), BLANK + tag);
    });
    return out;
  });
}
const numbered = (lines: string[]) => lines.map((l, i) => `**${i + 1}.** ${c(l)}`);

/** Instrucciones simples (no Definir) del algoritmo, con su texto en pseudocódigo. */
function simpleStmts(p: Prog): { s: Stmt; text: string; inBranch: boolean }[] {
  const tx = pseudoTexts(p.body), out: { s: Stmt; text: string; inBranch: boolean }[] = [];
  const walk = (ss: Stmt[], inBranch: boolean) => {
    for (const s of ss) {
      if (s.k === 'if') { walk(s.then, true); walk(s.els ?? [], true); }
      else if (s.k === 'switch') s.cases.forEach(cs => walk(cs.body.filter(b => b.k !== 'break'), true));
      else if (s.k !== 'decl' && s.k !== 'break') out.push({ s, text: tx.line(s), inBranch });
    }
  };
  walk(p.body, false);
  return out;
}
/** Negación de una condición escrita como la escribiría una persona (De Morgan, comparaciones al revés). */
function negate(e: Expr): Expr {
  const INV: Record<string, '<' | '<=' | '>' | '>=' | '==' | '!='> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '==': '!=', '!=': '==' };
  if (e.k === 'bin' && INV[e.op]) return { ...e, op: INV[e.op] };
  if (e.k === 'bin' && (e.op === '&&' || e.op === '||')) return { k: 'bin', op: e.op === '&&' ? '||' : '&&', a: negate(e.a), b: negate(e.b) };
  if (e.k === 'not') return e.a;
  return not(e);
}
/** La negación a medias: comparaciones al revés pero el mismo Y u O (el error típico con De Morgan). */
function halfNegate(e: Expr): Expr {
  if (e.k === 'bin' && (e.op === '&&' || e.op === '||')) return { ...e, a: negate(e.a), b: negate(e.b) };
  return e;
}
/** Correr el límite: < por <=, > por >= y al revés. */
function shift(e: Expr): Expr {
  const S: Record<string, '<' | '<=' | '>' | '>='> = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
  if (e.k === 'bin' && S[e.op]) return { ...e, op: S[e.op] };
  if (e.k === 'bin' && (e.op === '&&' || e.op === '||')) return { ...e, a: shift(e.a) };
  if (e.k === 'bin' && e.op === '==') return { ...e, op: '>=' };
  if (e.k === 'bin' && e.op === '!=') return { ...e, op: '<=' };
  return e;
}

function convertEx(r: Rng, base: Base, d: number): Exercise {
  if (d === 0) {
    for (;;) {
      const p = r.pick(progs(r, 1));
      const ss = simpleStmts(p);
      const target = r.pick(ss);
      const f = flowOf(p.body);
      const node = flowNodes(f.nodes).find(n => n.k !== 'if' && n.k !== 'switch' && n.text === target.text);
      if (!node) continue;
      node.text = '?'; node.mark = true;
      const wrongs = [...new Set(ss.map(x => x.text).filter(t => t !== target.text))];
      // Leer en lugar de Escribir (o al revés) y otros datos.
      const vName = p.vars[0];
      wrongs.push(target.text.startsWith('Leer') ? `Escribir ${vName}` : `Leer ${vName}`, `${vName} <- 0`);
      return introChoice(r, base, {
        prompt: `Este diagrama de flujo ${p.story}. ¿Qué instrucción va en el símbolo marcado con ${c('?')}? (Abajo está el mismo algoritmo en pseudocódigo.)`,
        flow: f, code: introListing(p.body, p.name), correct: c(target.text), wrongs: r.shuffle(wrongs).map(c),
        hints: ['El diagrama y el pseudocódigo van en el mismo orden: cuenta en qué lugar está el símbolo vacío.', 'Fíjate también en la forma: un paralelogramo es Leer o Escribir; un rectángulo, una asignación.'],
        steps: [
          { text: `El símbolo vacío es un ${node.k === 'io' ? 'paralelogramo: ahí va una entrada o salida de datos (Leer o Escribir)' : 'rectángulo: ahí va un proceso (una asignación con <-)'}.` },
          { text: `Contando en el mismo orden, está en el lugar de ${c(target.text)} en el pseudocódigo. El diagrama completo:`, flow: flowOf(p.body) },
        ],
      });
    }
  }
  if (d === 1) {
    for (;;) {
      const p = r.pick([...progs(r, 1), ...progs(r, 2)]);
      const top = p.body.find(s => s.k === 'if') as Extract<Stmt, { k: 'if' }> | undefined;
      if (!top || !top.els?.length || top.then.length !== 1 || top.els.length !== 1) continue;
      const tx = pseudoTexts(p.body);
      const inYes = r.bool();
      const hole = inYes ? top.then[0] : top.els[0], other = inYes ? top.els[0] : top.then[0];
      const ht = tx.line(hole), ot = tx.line(other);
      if (ht === ot) continue;
      const wrongs = [ot, ...simpleStmts(p).map(x => x.text).filter(t => t !== ht && t !== ot)];
      return introChoice(r, base, {
        prompt: `Este diagrama de flujo ${p.story}. En su pseudocódigo (en los datos) falta una instrucción. ¿Qué va en el hueco ${c(BLANK)}?`,
        flow: flowOf(p.body), given: numbered(blanked(p, [{ s: hole, label: 'A' }])), correct: c(ht), wrongs: wrongs.map(c),
        hints: ['En el pseudocódigo, lo que está entre Entonces y SiNo es la rama Sí del rombo; lo que está entre SiNo y FinSi es la rama No.', `El hueco está en la parte ${inYes ? 'Entonces' : 'SiNo'}.`],
        steps: [
          { text: `El hueco está en la parte ${inYes ? 'Entonces (entre Si y SiNo)' : 'SiNo (entre SiNo y FinSi)'}, que corresponde a la rama **${inYes ? 'Sí' : 'No'}** del rombo ${c(tx.expr(top.c))}: ahí el diagrama tiene ${c(ht)}.` },
          { text: `${c(ot)} no: está en la otra rama (${inYes ? 'No' : 'Sí'}). El algoritmo completo, en pseudocódigo y en los cinco lenguajes:`, code: introListing(p.body, p.name) },
        ],
      });
    }
  }
  if (d === 2) {
    for (;;) {
      const p = r.pick([...progs(r, 2), ...progs(r, 3)].filter(x => x.vars.length <= 2));
      const top = p.body.find(s => s.k === 'if') as Extract<Stmt, { k: 'if' }> | undefined;
      if (!top || !top.els?.length) continue;
      const tx = pseudoTexts(p.body);
      const ok = negate(top.c);
      const cands = [top.c, halfNegate(top.c), shift(ok), shift(top.c)];
      // Equivalencias en el dominio: la correcta es la contraria; cada equivocada falla con algún dato.
      const pts: Map<string, number>[] = [];
      const [d0, d1] = p.dom;
      for (let x = d0[0]; x <= d0[1]; x++) for (let y = d1 ? d1[0] : 0; y <= (d1 ? d1[1] : 0); y++) pts.push(new Map(d1 ? [[p.vars[0], x], [p.vars[1], y]] : [[p.vars[0], x]]));
      const truth = (e: Expr, m: Map<string, number>) => !!evI(e, m);
      const counter = (w: Expr) => pts.find(m => truth(w, m) !== truth(ok, m));
      const okText = tx.expr(ok);
      const wrongs = [...new Map(cands.map(w => [tx.expr(w), w])).values()].filter(w => tx.expr(w) !== okText && counter(w));
      if (wrongs.length < 2) continue;
      const rows = wrongs.map(w => {
        const m = counter(w)!;
        return [c(tx.expr(w)), `Con ${[...m].map(([n, x]) => c(`${n} = ${x}`)).join(' y ')} da ${tf(truth(w, m))}, y la condición del rombo da ${tf(truth(top.c, m))}: tendría que dar lo contrario que el rombo.`];
      });
      return introChoice(r, base, {
        prompt: `Este diagrama de flujo ${p.story}. En su pseudocódigo (en los datos) las dos ramas del Si están **al revés**: lo de la rama No del rombo va en Entonces. ¿Qué condición va en el hueco ${c(BLANK)}?`,
        flow: flowOf(p.body), given: numbered(blanked(p, [{ s: top, label: 'A', cond: true }], top)), correct: c(okText), wrongs: wrongs.map(w => c(tx.expr(w))),
        hints: ['Si las ramas se intercambian, la condición tiene que ser la contraria: verdadera justo cuando la del rombo es falsa.', 'Lo contrario de >= es <, lo contrario de = es <>, y al negar una condición con Y se vuelve O (y al revés).'],
        steps: [
          { text: `El rombo pregunta ${c(tx.expr(top.c))}. Como en el pseudocódigo la parte Entonces tiene lo de la rama **No**, la condición tiene que ser la contraria: ${c(okText)}.` },
          ...(top.c.k === 'bin' && (top.c.op === '&&' || top.c.op === '||') ? [{ text: `Al negar ${c(top.c.op === '&&' ? 'A Y B' : 'A O B')} queda ${c(top.c.op === '&&' ? 'NO A O NO B' : 'NO A Y NO B')} (ley de De Morgan): se niega cada parte y el ${c(top.c.op === '&&' ? 'Y' : 'O')} se vuelve ${c(top.c.op === '&&' ? 'O' : 'Y')}.` }] : []),
          ...counterSteps('Las otras opciones fallan con algún dato.', rows),
        ],
      });
    }
  }
  for (;;) {
    const p = r.pick([...progs(r, 3), ...progs(r, 4)].filter(x => x.shape === 'nested' || x.shape === 'chain'));
    const tx = pseudoTexts(p.body);
    const top = p.body.find(s => s.k === 'if') as Extract<Stmt, { k: 'if' }>;
    const inner = [...top.then, ...(top.els ?? [])].find(s => s.k === 'if') as Extract<Stmt, { k: 'if' }> | undefined;
    if (!inner) continue;
    const ss = simpleStmts(p).filter(x => x.inBranch);
    const hole = r.pick(ss);
    const condOk = tx.expr(inner.c);
    const condWrong = [tx.expr(negate(inner.c)), tx.expr(top.c), tx.expr(shift(inner.c))];
    const instWrong = ss.map(x => x.text).filter(t => t !== hole.text);
    if (new Set([condOk, ...condWrong]).size < 3 || new Set([hole.text, ...instWrong]).size < 3) continue;
    const condLabels = [...new Set([condOk, ...condWrong])].slice(0, 4).map(c), instLabels = [...new Set([hole.text, ...instWrong])].slice(0, 4).map(c);
    return multi(base, {
      prompt: `Este diagrama de flujo ${p.story}. En su pseudocódigo (en los datos) faltan dos cosas: la condición del Si de adentro (A) y una instrucción (B). ¿Qué va en cada hueco?`,
      flow: flowOf(p.body), given: numbered(blanked(p, [{ s: inner, label: 'A', cond: true }, { s: hole.s, label: 'B' }])),
      parts: [
        choicePart('a', 'Hueco A', `La condición del hueco ${c(`${BLANK} (A)`)}`, condLabels, c(condOk), false, r),
        choicePart('b', 'Hueco B', `La instrucción del hueco ${c(`${BLANK} (B)`)}`, instLabels, c(hole.text), false, r),
      ],
      hints: ['Un Si dentro de otro es un rombo dentro de una rama del primero: busca en el diagrama en qué rama (Sí o No) está el segundo rombo.', 'Entonces es la rama Sí y SiNo es la rama No; dentro de cada una, las instrucciones van en el mismo orden que en el diagrama.'],
      steps: [
        { text: `El Si de adentro corresponde al segundo rombo del diagrama, que pregunta ${c(condOk)}: va en el hueco A.` },
        { text: `El hueco B corresponde al símbolo ${c(hole.text)}, en la misma rama del diagrama.` },
        { text: 'El pseudocódigo completo, y el mismo algoritmo en los cinco lenguajes:', code: introListing(p.body, p.name) },
      ],
    });
  }
}

export const fcConvert: Generator = {
  id: 'fc-convert',
  topic: 'flowcharts',
  title: 'Del diagrama al pseudocódigo',
  description: 'Pasar de un diagrama de flujo a su pseudocódigo: qué va en un símbolo vacío, qué va en cada rama del Si (Sí es Entonces, No es SiNo), la condición contraria cuando las ramas están al revés (ley de De Morgan) y, en Difícil, dos huecos con decisiones anidadas.',
  generate(r, d, seed) { return convertEx(r, meta(this, seed, d), d); },
  generateBasic(r, seed) { return convertEx(r, meta(this, seed, 1), 0); },
};
