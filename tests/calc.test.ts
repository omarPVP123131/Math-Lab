// Calculadora y formulario (0.51.0): resultados exactos de la calculadora (fracciones, radicales, complejos,
// trigonometría en grados y radianes, vectores, variables), mensajes de error, herramientas por materia y
// fórmulas del formulario (LaTeX válido, todos los temas, nombres de notas bien escritos).
import katex from 'katex';
import { evaluateLine, type AngleMode, type CalcEnv } from '../src/core/calc/eval';
import { formatVal } from '../src/core/calc/format';
import { TOOLS, runTool, type ToolOut } from '../src/core/calc/tools';
import { CalcError, type Val } from '../src/core/calc/value';
import { FORMULAS } from '../src/domain/formulas';
import { TOPIC_ORDER } from '../src/domain/types';
import { localizeRich } from '../src/core/music/theory';

let fails = 0, checks = 0;
const fail = (...m: unknown[]) => { fails++; console.log('FALLO', ...m); };
const ok = (cond: boolean, ...m: unknown[]) => { checks++; if (!cond) fail(...m); };

function calc(src: string, angle: AngleMode = 'rad', vars = new Map<string, Val>()) {
  const env: CalcEnv = { angle, vars };
  const r = evaluateLine(src, env);
  if (r.assign) vars.set(r.assign, r.value);
  return { ...formatVal(r.value, angle), notes: r.notes };
}
const tryCalc = (src: string, angle: AngleMode = 'rad') => { try { return calc(src, angle); } catch (e) { return { error: (e as Error).message }; } };

// ── 1. Expresiones: [entrada, modo, texto plano esperado] ──
const CASES: [string, AngleMode | 'both', string][] = [
  ['1/3+1/6', 'both', '1/2'], ['sqrt(8)', 'both', '2sqrt(2)'], ['1/(1+sqrt(2))', 'both', '-1 + sqrt(2)'],
  ['(1+sqrt(3))^2', 'both', '4 + 2sqrt(3)'], ['sqrt(3+2sqrt(2))', 'both', '1 + sqrt(2)'], ['0.1+0.2', 'both', '3/10'],
  ['2^0.5', 'both', 'sqrt(2)'], ['(-8)^(1/3)', 'both', '-2'], ['2^100', 'both', '1267650600228229401496703205376'],
  ['sen 30°', 'both', '1/2'], ['sin(30)', 'deg', '1/2'], ['tan(15)', 'deg', '2 - sqrt(3)'],
  ['asin(1/2)', 'deg', '30'], ['asin(1/2)', 'rad', 'pi/6'], ['acos(-sqrt(2)/2)', 'deg', '135'], ['acos(-sqrt(2)/2)', 'rad', '3pi/4'],
  ['cos(pi/6)', 'rad', 'sqrt(3)/2'], ['sen^2(30)+cos^2(30)', 'both', '1'], ['radianes(60)', 'both', 'pi/3'], ['grados(pi/3)', 'both', '60'],
  ['sqrt(-4)', 'both', '2i'], ['(2+3i)(1-i)', 'both', '5 + i'], ['(1+i)/(1-i)', 'both', 'i'], ['|3-4i|', 'both', '5'], ['(1+i)^8', 'both', '16'],
  ['log(1000)', 'both', '3'], ['log(4,8)', 'both', '3/2'], ['mod(-7,3)', 'both', '2'], ['redondear(2.345,2)', 'both', '47/20'], ['piso(-2.5)', 'both', '-3'],
  ['(1,2,3)·(4,5,6)', 'both', '32'], ['(1,2,3)x(4,5,6)', 'both', '(-3, 6, -3)'], ['angulo((1,0),(1,1))', 'deg', '45'], ['angulo((1,0),(1,1))', 'rad', 'pi/4'],
  ['medio((1,2),(3,8))', 'both', '(2, 5)'], ['sqrt(10^400)', 'both', '1' + '0'.repeat(200)], ['root(2^900, 3)', 'both', String(2n ** 300n)], ['nCr(10,3)', 'both', '120'], ['5!', 'both', '120'],
];
for (const [src, mode, want] of CASES) {
  for (const m of mode === 'both' ? (['deg', 'rad'] as const) : [mode]) {
    const r = tryCalc(src, m);
    ok('plain' in r && r.plain === want, `${src} [${m}]`, 'error' in r ? r.error : r.plain, '≠', want);
  }
}
// Decimales con nota cuando el modo parece equivocado
{
  const a = calc('cos(pi/6)', 'deg'); ok(a.plain.startsWith('0.99995') && a.notes.length > 0, 'cos(pi/6) en DEG', a.plain, a.notes);
  const b = calc('sin(30)', 'rad'); ok(b.plain.startsWith('-0.98803') && b.notes.length > 0, 'sin(30) en RAD', b.plain, b.notes);
  const c = calc('100!'); ok(!!c.longInt && c.longInt.length === 158 && c.longInt.startsWith('93326215'), '100! exacto', c.longInt?.slice(0, 12));
  const d = calc('sqrt(-4)'); ok(d.notes.length > 0 && !!d.polarTex, 'sqrt(-4) nota y polar', d.notes, d.polarTex);
  const e = calc('pi^2'); ok(!e.exact && e.plain.startsWith('9.869604'), 'pi^2 decimal', e.plain);
}
// Variables y ans
{
  const vars = new Map<string, Val>();
  calc('a = 2/3', 'rad', vars);
  ok(calc('3a', 'rad', vars).plain === '2', 'variable a');
  const env: CalcEnv = { angle: 'rad', vars };
  const first = evaluateLine('2+3', env);
  ok(formatVal(evaluateLine('ans*2', { ...env, ans: first.value }).value, 'rad').plain === '10', 'ans');
}
// Errores con mensaje útil
const ERRORS: [string, RegExp][] = [
  ['1,5', /punto/], ['sin', /Falta el argumento/], ['1/0', /cero/], ['x+1', /no está definida/], ['1e5', /10\^5/], ['ans', /resultado anterior/],
  ['(1+2', /paréntesis|cierra|falta/i], ['', /./],
];
for (const [src, re] of ERRORS) {
  const r = tryCalc(src);
  ok('error' in r && re.test(r.error), `error de «${src}»`, 'error' in r ? r.error : `sin error: ${(r as { plain: string }).plain}`);
}

// Entradas al azar: o dan un resultado o un error de la calculadora (nunca una excepción de JavaScript ni un cuelgue)
{
  const TOK = ['1', '2', '0', '3.5', 'pi', 'e', 'i', 'x', 'a', 'ans', '+', '-', '*', '/', '^', '!', '(', ')', ',', '|', '°', '·', 'sqrt(', 'sen(', 'cos(', 'tan(', 'ln(', 'log(', 'asin(', 'nCr(', 'mod(', 'cruz(', '(1,2)', '(1,2,3)', '=', ' ', '√', '²', '1e5', '99999', '10^400'];
  let seed = Number(process.env.SEED ?? 12345); const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  let crashes = 0, slow = 0;
  for (let k = 0; k < Number(process.env.FUZZ ?? 6000); k++) {
    const src = Array.from({ length: 1 + Math.floor(rnd() * 9) }, () => TOK[Math.floor(rnd() * TOK.length)]).join('');
    const t0 = performance.now();
    for (const angle of ['deg', 'rad'] as const) {
      try { const r = evaluateLine(src, { angle, vars: new Map() }); formatVal(r.value, angle); }
      catch (e) { if (!(e instanceof CalcError)) { if (crashes++ < 8) fail('excepción no controlada', JSON.stringify(src), angle, (e as Error).message); } }
    }
    if (performance.now() - t0 > 200 && slow++ < 5) fail('demasiado lento', JSON.stringify(src), Math.round(performance.now() - t0), 'ms');
  }
  checks += Number(process.env.FUZZ ?? 6000);
  ok(crashes === 0, `${crashes} excepciones no controladas`);
}

// ── 2. Herramientas ──
const flat = (o: ToolOut) => [...o.rows.map(r => `${r.label}: ${r.tex ?? r.text ?? ''}`), ...(o.table ? o.table.rows.map(r => r.join(' | ')) : []), ...(o.notes ?? [])].join('\n');
const ctx = { angle: 'deg' as const, style: 'latin' as const };
// Todas con sus valores por omisión, sin errores y con LaTeX válido
for (const t of TOOLS) {
  const v = Object.fromEntries(t.fields.map(f => [f.id, f.value ?? '']));
  for (const angle of ['deg', 'rad'] as const) {
    try {
      const o = t.run(v, { angle, style: 'latin' });
      ok(o.rows.length > 0, `${t.id}: sin filas`);
      const texs = [...o.rows.flatMap(r => (r.tex ? [r.tex] : [])), ...(o.table ? o.table.rows.flatMap(r => r.filter((_, i) => o.table!.texCols?.includes(i))) : [])];
      for (const s of texs) { try { katex.renderToString(s, { throwOnError: true, strict: false }); } catch (e) { fail(`${t.id}: LaTeX inválido`, s, (e as Error).message.slice(0, 80)); } }
    } catch (e) { fail(`${t.id} [${angle}] falla con sus valores por omisión`, (e as Error).message); }
  }
  ok(!!t.title && !!t.help && t.fields.length > 0, `${t.id}: título, ayuda y campos`);
}
const TOOL_CASES: [string, Record<string, string>, (RegExp | string)[]][] = [
  ['comb', { n: '10', r: '3' }, ['3628800', '= 120', '= 720', '= 220', '= 1000']],
  ['poly', { p: 'x^3-2x^2-5x+6', a: '2' }, ['p(2) = -4', 'x^{2} - 5', /-2,.*1,.*3/]],
  ['poly', { p: '2x^3-3x^2-11x+6', a: '1/2' }, ['es factor', /\\frac\{1\}\{2\}/]],
  ['poly', { p: 'x^2+2x+5', a: '' }, [/-1 [+-] 2i|-1 \\pm 2i/]],
  ['poly', { p: 'x^5-x-1', a: '' }, ['1.167303978']],
  ['complex', { z: '-8', n: '3' }, [/1 \+ \\sqrt\{3\}i|1 \+ \\sqrt\{3\}\\,i/, '-2']],
  ['seq', { kind: 'pg', a1: '1', d: '1/2', n: '10' }, ['\\frac{1}{512}', '\\frac{1023}{512}', 'S_\\infty']],
  ['limit', { f: 'sin(x)/x', a: '0' }, ['parece ser 1']],
  ['limit', { f: '1/x', a: '0' }, ['-\\infty', '+\\infty', 'no existe']],
  ['limit', { f: '(1+1/x)^x', a: 'inf' }, ['2.718']],
  ['deriv', { f: 'x^3 - 3x', a: '2' }, ['y = 9x - 16']],
  ['integral', { f: 'sin(x)', a: '0', b: 'pi' }, ['\\int_{0}^{\\pi}', '\\approx 2']],
  ['integral', { f: 'sin(x)', a: '445', b: '1' }, ['-0.0922017']],
  ['integral', { f: 'sqrt(x)', a: '0', b: '4' }, ['5.333333333']],
  ['integral', { f: 'e^(-x^2)', a: '-5', b: '5' }, ['1.772453851']],
  ['points', { A: '(1, 2)', B: '(4, 6)' }, ['d(A, B) = 5', '4x - 3y + 2 = 0', 'y - 2 = \\frac{4}{3}']],
  ['points', { A: '(0,0)', B: '(-1,1)' }, ['y = -x', 'x + y = 0', '135']],
  ['points', { A: '(2,1)', B: '(2,5)' }, ['x = 2']],
  ['points', { A: '(1,2,3)', B: '(4,0,-1)' }, ['\\sqrt{29}']],
  ['vectors', { u: '(1, 2)', v: '(2, 4)' }, ['paralelos']],
  ['vectors', { u: '(1, 2, 2)', v: '(3, 0, 4)' }, ['= 11', '\\left(8,\\ 2,\\ -6\\right)', '2\\sqrt{26}']],
  ['system', { eqs: 'x + y + z = 6\n2x - y + z = 3\nx + 2y - z = 2' }, ['x = 1', 'y = 2', 'z = 3']],
  ['system', { eqs: 'x + y = 1\nx + y = 2' }, ['No tiene solución']],
  ['divmod', { a: '-7', b: '2' }, ['-3 | -1', 'a // b = -4 | 1']],
  ['bases', { n: '200', bits: '8' }, ['-56', 'se desborda']],
  ['bases', { n: '2147483647 + 1', bits: '32' }, ['-2147483648']],
  ['bases', { n: '-1', bits: '16' }, ['65535']],
  ['bits', { a: '-5', b: '2' }, [/a >> 2 \| -2/]],
  ['freq', { q: '445', a4: '440' }, ['La4', '+20']],
  ['freq', { q: 'Do4', a4: '440' }, ['261.63']],
  ['interval', { a: 'Sol4', b: 'Re4' }, ['4J', '5J']],
  ['interval', { a: 'Do4', b: 'Fa#5' }, ['11A', '18', 'compuesto']],
  ['tempo', { bpm: '90', meter: '6/8', bars: '16' }, ['0.667', '21.3', 'Andante', '270']],
  ['comb', { n: '3', r: '5' }, ['\\binom{3}{5} = 0', 'P(3, 5) = 0', '= 21', '= 243']],
];
for (const [id, v, wants] of TOOL_CASES) {
  try {
    const out = flat(runTool(id, v, ctx));
    for (const w of wants) ok(typeof w === 'string' ? out.includes(w) : w.test(out), `${id} ${JSON.stringify(v)} debería contener ${w}`, '\n' + out);
  } catch (e) { fail(`${id} ${JSON.stringify(v)}`, (e as Error).message); }
}
// Errores de las herramientas
for (const [id, v, re] of [
  ['integral', { f: '1/x', a: '0', b: '1' }, /no está definida/],
  ['poly', { p: '5', a: '' }, /grado 1 o mayor/],
  ['integral', { f: 'tan(x)', a: '0', b: '2' }, /asíntota/],
  ['integral', { f: '1/x', a: '-1', b: '2' }, /asíntota|no está definida/],
  ['bases', { n: '5', bits: '7' }, /8, 16, 32 o 64/],
  ['system', { eqs: 'x*y = 1\nx + y = 2' }, /no es lineal/],
] as [string, Record<string, string>, RegExp][]) {
  try { runTool(id, v, ctx); fail(`${id} ${JSON.stringify(v)} debería fallar`); } catch (e) { ok(re.test((e as Error).message), `${id}: mensaje`, (e as Error).message); }
}

// Herramientas con datos al azar: solo errores de la calculadora
{
  const VALS = ['', '0', '1', '-1', '2', '1/2', '-7', '3.5', 'pi', 'inf', '-inf', 'x', 'x^2', '1/x', 'sin(x)', 'sqrt(x)', 'x^3-2x+1', '(1,2)', '(1,2,3)', '(0,0,0)', '1+i', 'i', '0xFF', '0b101', '99999999999999999999', 'Do4', 'Fa#5', 'Sib3', 'La', '445', '1e5', '(', 'x*y = 1', 'x + y = 1\nx - y = 3', 'abc', '10^400'];
  let s2 = 777; const rnd = () => { s2 = (s2 + 0x6D2B79F5) | 0; let z = Math.imul(s2 ^ (s2 >>> 15), 1 | s2); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  let crashes = 0;
  for (const t of TOOLS) for (let k = 0; k < 400; k++) {
    const v = Object.fromEntries(t.fields.map(f => [f.id, f.options && rnd() < 0.7 ? f.options[Math.floor(rnd() * f.options.length)].value : VALS[Math.floor(rnd() * VALS.length)]]));
    const t0 = performance.now();
    try { t.run(v, { angle: rnd() < 0.5 ? 'deg' : 'rad', style: 'latin' }); }
    catch (e) { if (!(e instanceof CalcError) && crashes++ < 10) fail(`${t.id}: excepción no controlada`, JSON.stringify(v), (e as Error).message); }
    if (performance.now() - t0 > 500) fail(`${t.id}: demasiado lento`, JSON.stringify(v), Math.round(performance.now() - t0), 'ms');
    checks++;
  }
}

// ── 3. Formulario ──
let formulas = 0;
for (const t of TOPIC_ORDER) {
  const list = FORMULAS[t];
  ok(!!list && list.length >= 3, `formulario: el tema ${t} tiene pocas fórmulas`, list?.length);
  for (const fm of list ?? []) {
    formulas++;
    ok(!!(fm.tex || fm.code || fm.text), `${t}/${fm.name}: vacía`);
    const texts: string[] = [];
    if (fm.tex) texts.push(fm.tex);
    if (fm.text) for (const [i, p] of fm.text.split('$').entries()) if (i % 2) texts.push(p);
    if (fm.text) ok(fm.text.split('$').length % 2 === 1, `${t}/${fm.name}: $ sin cerrar`);
    for (const s of texts) {
      try { katex.renderToString(s, { throwOnError: true, strict: 'error', displayMode: true }); }
      catch (e) { fail(`${t}/${fm.name}: LaTeX inválido`, s.slice(0, 60), (e as Error).message.slice(0, 90)); }
    }
    // Las notas van con ⟪…⟫ para respetar Do/Re/Mi o C/D/E
    const raw = (fm.text ?? '') + (fm.tex ?? '');
    for (const m of raw.matchAll(/⟪([^⟫]*)⟫/g)) ok(/^[A-G](##|#|bb|b)?-?\d*$/.test(m[1]), `${t}/${fm.name}: nota mal escrita`, m[1]);
    if (raw.includes('⟪')) ok(!localizeRich(raw, 'letter').includes('⟪'), `${t}/${fm.name}: nota sin traducir`);
  }
}
const names = new Set<string>();
for (const t of TOPIC_ORDER) for (const fm of FORMULAS[t]) { const k = `${t}/${fm.name}`; ok(!names.has(k), 'nombre repetido', k); names.add(k); }

console.log(`Calculadora y formulario: ${checks} comprobaciones, ${TOOLS.length} herramientas, ${formulas} fórmulas en ${TOPIC_ORDER.length} temas.`);
if (fails) { console.log(`${fails} fallos`); process.exit(1); }
