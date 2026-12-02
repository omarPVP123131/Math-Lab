import { rows } from '../../../core/sets/sets';
import type { Generator, Step } from '../../types';
import { meta } from '../../shared';
import { vennCounts } from './shared';

// ===================== 4. Cardinalidad (inclusión–exclusión) =====================
const CONTEXTS = [
  { who: 'estudiantes', what: 'estudian', items: ['Inglés', 'Francés', 'Alemán'] },
  { who: 'personas', what: 'toman', items: ['café', 'té', 'chocolate'] },
  { who: 'usuarios', what: 'pagan', items: ['Netflix', 'Spotify', 'Disney+'] },
  { who: 'alumnos', what: 'aprobaron', items: ['Álgebra', 'Cálculo', 'Física'] },
  { who: 'turistas', what: 'visitaron', items: ['Oaxaca', 'Yucatán', 'Chiapas'] },
];
export const cardinality: Generator = {
  id: 's-card', topic: 'sets', title: 'Cardinalidad e inclusión–exclusión',
  description: 'Problemas de encuestas con diagramas de Venn.',
  generate(r, d, seed) {
    const ctx = r.pick(CONTEXTS);
    const three = d >= 2;
    const vars = three ? ['A', 'B', 'C'] : ['A', 'B'];
    const names = ctx.items.slice(0, vars.length);
    // regiones por fila de la tabla (11..1 → 00..0)
    const rws = rows(vars);
    const reg = rws.map((rw) => (Object.values(rw).every(x => !x) ? r.int(2, 15) : Object.values(rw).filter(Boolean).length === 3 ? r.int(2, 8) : r.int(3, 25)));
    const total = reg.reduce((a, b) => a + b, 0);
    const card = (pred: (rw: Record<string, boolean>) => boolean) => rws.reduce((s, rw, i) => s + (pred(rw) ? reg[i] : 0), 0);
    const nA = (vs: string[]) => card(rw => vs.every(v => rw[v]));
    const L = (v: string) => names[vars.indexOf(v)];
    const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
    const facts: string[] = [];
    facts.push(`${cap(ctx.who)} encuestad${ctx.who === 'personas' ? 'as' : 'os'}: $${total}$`);
    for (const v of vars) facts.push(`${cap(ctx.what)} ${L(v)}: $${nA([v])}$`);
    const pairs = three ? [['A', 'B'], ['A', 'C'], ['B', 'C']] : [['A', 'B']];
    for (const p of pairs) facts.push(`${cap(ctx.what)} ${L(p[0])} y ${L(p[1])}: $${nA(p)}$`);
    if (three) facts.push(`${cap(ctx.what)} las tres: $${nA(vars)}$`);
    // pregunta
    type Qs = { text: string; pred: (rw: Record<string, boolean>) => boolean };
    const qs: Qs[] = three ? [
      { text: `¿Cuántos ${ctx.what} **sólo** ${L('A')}?`, pred: rw => rw.A && !rw.B && !rw.C },
      { text: `¿Cuántos no ${ctx.what} **ninguna** de las tres?`, pred: rw => !rw.A && !rw.B && !rw.C },
      { text: `¿Cuántos ${ctx.what} **exactamente una** de las tres?`, pred: rw => +rw.A + +rw.B + +rw.C === 1 },
      { text: `¿Cuántos ${ctx.what} **exactamente dos** de las tres?`, pred: rw => +rw.A + +rw.B + +rw.C === 2 },
      { text: `¿Cuántos ${ctx.what} ${L('B')} o ${L('C')} pero **no** ${L('A')}?`, pred: rw => (rw.B || rw.C) && !rw.A },
      { text: `¿Cuántos ${ctx.what} **al menos una** de las tres?`, pred: rw => rw.A || rw.B || rw.C },
    ] : [
      { text: `¿Cuántos ${ctx.what} **sólo** ${L('A')}?`, pred: rw => rw.A && !rw.B },
      { text: `¿Cuántos no ${ctx.what} **ninguna** de las dos?`, pred: rw => !rw.A && !rw.B },
      { text: `¿Cuántos ${ctx.what} ${L('A')} **o** ${L('B')}?`, pred: rw => rw.A || rw.B },
      { text: `¿Cuántos ${ctx.what} **exactamente una** de las dos?`, pred: rw => rw.A !== rw.B },
    ];
    const pool = d === 3 ? qs.slice(1) : qs;
    const q = r.pick(pool);
    const ans = card(q.pred);
    const steps: Step[] = [];
    const legend = vars.map((v, i) => `$${v}$: ${names[i]}`).join(', ');
    steps.push({ text: `Sean ${legend}. Llenamos el diagrama de Venn **de adentro hacia afuera**.` });
    if (three) {
      const abc = nA(vars);
      steps.push({ text: 'Centro (las tres):', math: `|A\\cap B\\cap C| = ${abc}` });
      for (const p of pairs) {
        const only = nA(p) - abc;
        steps.push({ text: `Sólo ${L(p[0])} y ${L(p[1])} (sin la tercera):`, math: `|${p[0]}\\cap ${p[1]}| - |A\\cap B\\cap C| = ${nA(p)} - ${abc} = ${only}` });
      }
      for (const v of vars) {
        const others = vars.filter(x => x !== v);
        const o1 = nA([v, others[0]]) - abc, o2 = nA([v, others[1]]) - abc;
        steps.push({ text: `Sólo ${L(v)}:`, math: `${nA([v])} - ${o1} - ${o2} - ${abc} = ${nA([v]) - o1 - o2 - abc}` });
      }
      const union = nA(['A']) + nA(['B']) + nA(['C']) - nA(['A', 'B']) - nA(['A', 'C']) - nA(['B', 'C']) + abc;
      steps.push({ text: 'Por inclusión–exclusión:', math: `|A\\cup B\\cup C| = ${nA(['A'])} + ${nA(['B'])} + ${nA(['C'])} - ${nA(['A', 'B'])} - ${nA(['A', 'C'])} - ${nA(['B', 'C'])} + ${abc} = ${union}` });
      steps.push({ text: 'Fuera de los tres conjuntos:', math: `${total} - ${union} = ${total - union}` });
    } else {
      const ab = nA(['A', 'B']);
      steps.push({ text: 'Intersección:', math: `|A\\cap B| = ${ab}` });
      steps.push({ text: `Sólo ${L('A')} y sólo ${L('B')}:`, math: `${nA(['A'])} - ${ab} = ${nA(['A']) - ab}, \\qquad ${nA(['B'])} - ${ab} = ${nA(['B']) - ab}` });
      const union = nA(['A']) + nA(['B']) - ab;
      steps.push({ text: 'Inclusión–exclusión:', math: `|A\\cup B| = ${nA(['A'])} + ${nA(['B'])} - ${ab} = ${union}` });
      steps.push({ text: 'Fuera de ambos:', math: `${total} - ${union} = ${total - union}` });
    }
    steps.push({ text: 'Diagrama con el número de elementos en cada región (sombreada la región que se pregunta):', venn: [vennCounts(vars, rws.map(q.pred), reg)] });
    if (rws.filter(q.pred).length > 1) steps.push({ text: 'Sumando las regiones sombreadas:', math: `${rws.map((rw, i) => (q.pred(rw) ? reg[i] : null)).filter(x => x !== null).join(' + ')} = ${ans}` });
    return {
      ...meta(this, seed, d),
      given: facts,
      prompt: q.text,
      answer: { kind: 'integer', value: BigInt(ans) },
      answerTex: String(ans),
      hints: ['Empieza por la región central (la intersección de todos) y avanza hacia afuera.', '$|A\\cup B| = |A| + |B| - |A\\cap B|$.'],
      steps,
    };
  },
};
