// Casos de entrada típicos de MathLive y su calificación esperada.
import { check, normalizeInput } from '../src/checking';
import { CS } from '../src/core/complex/complex';
import { Q } from '../src/core/numbers/rational';
import { Surd } from '../src/core/numbers/surd';
import { parseSetExpr } from '../src/core/parsing';
import type { AnswerSpec } from '../src/domain/types';
let failed = 0;
const t = (name: string, r: any, want: string) => {
  if (r.status !== want) { failed++; console.log('FAIL', name, '→', r.status, 'esperado', want, '·', r.message); }
};
const z = CS.of(Q.of(32, 25), Q.of(24, 25));
t('frac', check({ kind: 'complex', target: z, form: 'binomial' }, { main: '\\frac{32}{25}+\\frac{24}{25}i' }), 'correct');
t('frac i num', check({ kind: 'complex', target: z, form: 'binomial' }, { main: '\\frac{32}{25}+\\frac{24i}{25}' }), 'correct');
t('single combined frac', check({ kind: 'complex', target: z, form: 'binomial' }, { main: '\\frac{32+24i}{25}' }), 'partial');
t('decimal', check({ kind: 'complex', target: z, form: 'binomial' }, { main: '1.28+0.96i' }), 'correct');
t('unsimplified', check({ kind: 'complex', target: CS.of(-3, 4), form: 'binomial' }, { main: '\\left(1+2i\\right)^2' }), 'partial');
t('wrong', check({ kind: 'complex', target: CS.of(-3, 4), form: 'binomial' }, { main: '3+4i' }), 'wrong');
t('i first', check({ kind: 'complex', target: CS.of(-3, 4), form: 'binomial' }, { main: '4i-3' }), 'correct');
t('cdot', check({ kind: 'complex', target: CS.of(-3, 4), form: 'binomial' }, { main: '-3+4\\cdot i' }), 'correct');
const w = new CS(Surd.sqrtInt(3n), Surd.rat(1));
t('sqrt', check({ kind: 'complex', target: w, form: 'binomial' }, { main: '\\sqrt{3}+i' }), 'correct');
t('sqrt12/2', check({ kind: 'complex', target: w, form: 'binomial' }, { main: '\\frac{\\sqrt{12}}{2}+i' }), 'correct');
t('polar unevaluated', check({ kind: 'complex', target: w, form: 'binomial' }, { main: '2\\left(\\cos\\frac{\\pi}{6}+i\\sin\\frac{\\pi}{6}\\right)' }), 'partial');
t('exp form any', check({ kind: 'complex', target: w, form: 'any' }, { main: '2e^{i\\frac{\\pi}{6}}' }), 'correct');
t('degrees', check({ kind: 'complex', target: w, form: 'any' }, { main: '2\\operatorname{cis}\\left(30^{\\circ}\\right)' }), 'correct');
t('list pm', check({ kind: 'complexList', targets: [CS.of(2, 3), CS.of(2, -3)], form: 'binomial' }, { main: 'z=2\\pm3i' }), 'correct');
t('list comma', check({ kind: 'complexList', targets: [CS.of(2, 3), CS.of(2, -3)], form: 'binomial' }, { main: 'z_1=2+3i,\\,z_2=2-3i' }), 'correct');
t('list partial', check({ kind: 'complexList', targets: [CS.of(2, 3), CS.of(2, -3)], form: 'binomial' }, { main: '2+3i' }), 'partial');
t('polar ok', check({ kind: 'polar', r: Surd.rat(2), t: Q.of(-1, 3) }, { r: '2', t: '\\frac{5\\pi}{3}' }), 'correct');
t('polar deg', check({ kind: 'polar', r: Surd.rat(2), t: Q.of(-1, 3) }, { r: '\\sqrt{4}', t: '-60^{\\circ}' }), 'correct');
t('polar badarg', check({ kind: 'polar', r: Surd.rat(2), t: Q.of(-1, 3) }, { r: '2', t: '\\frac{\\pi}{3}' }), 'partial');
t('roots', check({ kind: 'roots', r: Surd.rat(2), ts: [Q.of(1, 6), Q.of(5, 6), Q.of(3, 2)] }, { r: '2', t: '\\frac{\\pi}{6},\\frac{5\\pi}{6},-\\frac{\\pi}{2}' }), 'correct');
t('roots missing', check({ kind: 'roots', r: Surd.rat(2), ts: [Q.of(1, 6), Q.of(5, 6), Q.of(3, 2)] }, { r: '2', t: '\\frac{\\pi}{6},\\frac{5\\pi}{6}' }), 'partial');
t('set', check({ kind: 'setLiteral', canon: '{1,3,5}' }, { main: '\\left\\lbrace5,1,3\\right\\rbrace' }), 'correct');
t('set \\{', check({ kind: 'setLiteral', canon: '{1,3,5}' }, { main: '\\{1,3,5,5\\}' }), 'correct');
t('set empty', check({ kind: 'setLiteral', canon: '{}' }, { main: '\\varnothing' }), 'correct');
t('set wrong', check({ kind: 'setLiteral', canon: '{1,3,5}' }, { main: '\\{1,3\\}' }), 'wrong');
t('pairs', check({ kind: 'setLiteral', canon: '{(1,a),(2,a)}' }, { main: '\\left\\lbrace\\left(2,a\\right),\\left(1,a\\right)\\right\\rbrace' }), 'correct');
t('powerset', check({ kind: 'setLiteral', canon: '{{},{1},{2},{1,2}}' }, { main: '\\lbrace\\varnothing,\\lbrace1\\rbrace,\\lbrace2\\rbrace,\\lbrace2,1\\rbrace\\rbrace' }), 'correct');
const tgt = parseSetExpr('A \\setminus B');
t('setexpr diff', check({ kind: 'setExpr', vars: ['A', 'B'], target: tgt }, { main: 'A\\cap B^{c}' }), 'correct');
t('setexpr overline', check({ kind: 'setExpr', vars: ['A', 'B'], target: tgt }, { main: 'A\\cap\\overline{B}' }), 'correct');
t('setexpr prime', check({ kind: 'setExpr', vars: ['A', 'B'], target: tgt }, { main: "A\\cap B'" }), 'correct');
t('setexpr long', check({ kind: 'setExpr', vars: ['A', 'B'], target: tgt }, { main: 'A\\cap\\left(A\\cap B^{c}\\right)' }), 'partial');
t('setexpr wrong', check({ kind: 'setExpr', vars: ['A', 'B'], target: tgt }, { main: 'B\\setminus A' }), 'wrong');
t('integer', check({ kind: 'integer', value: 17n }, { main: '17' }), 'correct');
t('garbage', check({ kind: 'complex', target: z, form: 'binomial' }, { main: '\\frac{3}{' }), 'error');

// Leer una región (minimal: false): cualquier expresión equivalente es correcta.
const anyForm: AnswerSpec = { kind: 'setExpr', vars: ['A', 'B'], target: tgt, minimal: false };
t('región: forma larga', check(anyForm, { main: 'A\\cap\\left(A\\cap B^{c}\\right)' }), 'correct');
t('región: distinta', check(anyForm, { main: 'A\\cap B' }), 'wrong');

// Regiones de un diagrama (A \ B con dos conjuntos: solo la región «10»).
const reg: AnswerSpec = { kind: 'regions', vars: ['A', 'B'], shade: [false, true, false, false] };
t('regiones: código', check(reg, { main: '10' }), 'correct');
t('regiones: intersección', check(reg, { main: 'A\\cap B^{c}' }), 'correct');
t('regiones: sobra una', check(reg, { main: '10, 11' }), 'wrong');
t('regiones: vacío', check(reg, { main: '' }), 'error');
t('regiones: código corto', check(reg, { main: '1' }), 'error');
t('regiones: expresión de varias regiones', check(reg, { main: 'A' }), 'error');
const reg3: AnswerSpec = { kind: 'regions', vars: ['A', 'B', 'C'], shade: [true, false, false, false, false, false, false, true] };
t('regiones: dentro y fuera de todos', check(reg3, { main: '111;000' }), 'correct');

// Diferencia escrita a mano en expresiones de conjuntos.
for (const txt of ['A \\ B', 'A\\B', 'A menos B', 'A - B', 'A ∖ B'])
  t(`diferencia «${txt}»`, check(anyForm, { main: normalizeInput(anyForm, 'main', txt) }), 'correct');

console.log(`parser: ${failed ? failed + ' fallos' : 'todo bien'}`);
if (failed) process.exit(1);
