// Programación 2, Unidad 7 (0.73.0): escribir una clase hija. El código inicial trae la clase base completa (atributos
// protegidos y, en C++, el método que se redefine con virtual) y la hija con la herencia ya escrita, sus atributos y las
// firmas de su constructor y de sus métodos; el alumno escribe los cuerpos en C++, Java o Python: el constructor llama al
// de la base y el método redefinido casi siempre usa la versión de la base. Se califica con pruebas que crean objetos y,
// sobre todo, los usan con variables del tipo de la base (Cuenta *p = &b; en C++, Cuenta p = b; en Java, p = b en
// Python), con las que cada llamada debe usar la versión de la hija.
//
// pv-write: con las jerarquías de Herencia (inheritance.ts): un gerente con bono, un contador que avanza de varios en
// varios o una cuenta de cheques con comisión (básico); además un contador con tope y un becario con tope de horas, y
// las pruebas usan también un objeto de la base (normal); una cuenta de ahorro con límite de retiros y un método nuevo,
// con dos objetos de la hija (intermedio); y la base con un método que llama al redefinido (difícil). C no tiene clases
// y Rust no tiene herencia: sus pestañas lo explican.
import type { ClassOp, CodeClass, CodeListing, CodeMethod, CodeSpec, CodeTest, Exercise, Generator, Step } from '../types';
import type { Rng } from '../rng';
import { meta } from '../shared';
import { listingOf, oself, osuper, type Expr, type Func, type StructDef } from '../programming/lang';
import { c, type Base } from '../programming/shared';
import { classMain, opsText, runClassTest } from '../programming/harness';
import { kidStarter } from '../programming/class-text';
import { dropC } from './classes';
import { HIERS, HOW, kidDef, OVER, OWN, PROT, type Hier, type Kid, type Variant } from './inheritance';

const NO_C_W = 'C no tiene clases ni herencia: no hay constructores, métodos que se redefinan ni protected. Este ejercicio se escribe en C++, Java o Python.';

/** Lo que hace cada hija, en palabras: su constructor, cada método que se escribe y una pista. */
interface Say { ctor: string; methods: Record<string, string>; hint: string }
const SAY: Record<string, Say> = {
  Ahorro: {
    ctor: `llama al constructor de ${c('Cuenta')} con ${c('saldo')}, guarda ${c('limite')} en ${c('limite')} y pone ${c('retiros')} en 0`,
    methods: {
      retira: `si ya se hicieron ${c('limite')} retiros, regresa 0 sin hacer nada; si no, usa el ${c('retira')} de ${c('Cuenta')}, suma a ${c('retiros')} lo que ese regresa (1 si se pudo, 0 si no) y lo regresa`,
      intereses: `deposita, con el ${c('deposita')} heredado, el ${c('p')} % del saldo (${c('saldo * p / 100')})`,
    },
    hint: `En retira, guarda en una variable lo que regresa la versión de Cuenta (Cuenta::retira(m), super.retira(m), super().retira(m)): ese valor se suma a retiros y se regresa.`,
  },
  Cheques: {
    ctor: `llama al constructor de ${c('Cuenta')} con ${c('saldo')} y guarda ${c('comision')} en ${c('comision')}`,
    methods: { retira: `usa el ${c('retira')} de ${c('Cuenta')} con ${c('m + comision')} y regresa lo que ese regresa (así el retiro solo se hace si alcanza para los dos)` },
    hint: `retira es una sola línea: regresa lo que regresa la versión de Cuenta con m + comision.`,
  },
  Gerente: {
    ctor: `llama al constructor de ${c('Empleado')} con ${c('tarifa')} y guarda ${c('bono')} en ${c('bono')}`,
    methods: { pago: `regresa el pago de ${c('Empleado')} (horas por tarifa) más el bono` },
    hint: `pago no repite la cuenta de Empleado: llama a su versión (Empleado::pago(), super.pago(), super().pago()) y le suma el bono.`,
  },
  Becario: {
    ctor: `llama al constructor de ${c('Empleado')} con ${c('tarifa')} y guarda ${c('tope')} en ${c('tope')}`,
    methods: { trabaja: `usa el ${c('trabaja')} de ${c('Empleado')} y, si las horas pasan del tope, las deja en el tope` },
    hint: `horas es un atributo protegido de Empleado: los métodos de Becario lo usan directamente (en Python, self._horas).`,
  },
  ContadorTope: {
    ctor: `llama al constructor de ${c('Contador')} con ${c('inicio')} y guarda ${c('tope')} en ${c('tope')}`,
    methods: { avanza: `solo si ${c('valor')} es menor que el tope, usa el ${c('avanza')} de ${c('Contador')} (si no, no hace nada)` },
    hint: `valor es un atributo protegido de Contador: avanza lo compara con el tope directamente (en Python, self._valor). suma no se escribe: ContadorTope la hereda tal cual.`,
  },
  ContadorPaso: {
    ctor: `llama al constructor de ${c('Contador')} con ${c('inicio')} y guarda ${c('paso')} en ${c('paso')}`,
    methods: { avanza: `le suma ${c('paso')} a ${c('valor')} (sin usar el ${c('avanza')} de ${c('Contador')})` },
    hint: `valor es un atributo protegido de Contador: avanza lo cambia directamente (en Python, self._valor).`,
  },
};

/** Los métodos de la base que solo leen (los que se muestran en las pruebas). */
const READS: Record<string, string[]> = { Cuenta: ['getSaldo', 'getMovs'], Empleado: ['pago', 'getHoras'], Contador: ['getValor'] };

const num = (e: Expr): number => { if (e.k !== 'lit') throw new Error('pv-write: argumento no literal'); return Number(e.v.n); };
const kidOf = (st: string): [Hier, Kid] => { for (const H of HIERS) for (const K of H.kids) if (K.st === st) return [H, K]; throw new Error(`pv-write: ${st}`); };

interface Task { H: Hier; K: Kid; disp: boolean }
/** Cómo son las pruebas: con un objeto de la base, con dos de la hija, con la variable que cambia de objeto. */
interface Plan { base: boolean; two: boolean; ref: boolean; move: boolean }

function testOps(r: Rng, T: Task, pl: Plan, cls: CodeClass): ClassOp[] {
  const { H, K } = T;
  const rets = new Set<string>([...cls.methods.filter(m => m.ret === 'int').map(m => m.name), ...(H.def({ disp: T.disp }).methods ?? []).filter(m => m.ret === 'int').map(m => m.name)]);
  const reads = READS[H.base];
  const ops: ClassOp[] = [];
  const [a0, a1] = K.args(r);
  ops.push({ o: 'b', args: [a0, a1] });
  if (pl.two) { const [x, y] = K.args(r); ops.push({ o: 'c', args: [x, y] }); }
  if (pl.base) ops.push({ o: 'a', c: H.base, args: [H.args(r)] });
  // Una llamada: con la variable de la base, solo métodos de la base; con un objeto de la hija, también los suyos.
  const call = (o: string, viaBase: boolean) => {
    const op = viaBase ? H.ops(r) : K.ops(r);
    ops.push({ o, m: op.m, args: op.args.map(num), ...(rets.has(op.m) ? { show: true } : {}) });
  };
  const read = (o: string) => ops.push({ o, m: r.pick(reads), args: [], show: true });
  const disp = (o: string) => ops.push({ o, m: T.disp ? H.disp.m : r.pick(reads), args: T.disp ? H.disp.call(r).map(num) : [], show: true });
  const kidObjs = pl.two ? ['b', 'c'] : ['b'];
  if (pl.ref) {
    const to = r.pick(kidObjs);
    ops.push({ o: 'p', c: H.base, ref: to, args: [] });
    const n = r.int(2, 3);
    for (let i = 0; i < n; i++) { call('p', true); if (r.bool(0.4)) read('p'); }
    if (T.disp) disp('p');
    if (pl.move) {
      const to2 = pl.base ? 'a' : kidObjs.find(x => x !== to) ?? 'a';
      if (to2 === 'a' && !pl.base) ops.push({ o: 'a', c: H.base, args: [H.args(r)] });
      ops.push({ o: 'p', ref: to2, args: [] });
      call('p', true); call('p', true);
      if (T.disp) disp('p');
      read('p');
    }
  }
  const n = r.int(1, 3);
  for (let i = 0; i < n; i++) call(r.pick(kidObjs), false);
  if (pl.base && !pl.ref) { call('a', true); call('a', true); }
  // Al final, lo que guarda cada objeto.
  const objs = [...kidObjs, ...(ops.some(op => op.o === 'a' && op.m === undefined && op.ref === undefined) ? ['a'] : [])];
  for (const o of objs) for (const m of reads) ops.push({ o, m, args: [], show: true });
  return ops;
}

const resultLine = (exp: string) => exp.split('\n').join(', ');

function writeEx(r: Rng, base: Base, T: Task, d: number): Exercise | null {
  const { H, K } = T;
  const own = OWN[K.st];
  const bd = H.def({ disp: T.disp }), kd = kidDef(H, K, own);
  const said = SAY[K.st];
  const mOf = (f: Func): CodeMethod => ({ name: f.name, ret: f.ret === 'void' ? 'void' : 'int', params: f.params.map(q => q.name), mut: true });
  const cls: CodeClass = {
    name: K.st, fields: own, ctor: [K.baseP, K.ownP], methods: (kd.methods ?? []).map(mOf),
    base: { name: H.base, fields: H.fields, ctor: [H.p], methods: (bd.methods ?? []).map(m => m.name), over: [K.over] },
  };
  const spec0 = { cls };
  const sol: StructDef[] = [bd, kd];
  // Las variantes equivocadas que las pruebas deben distinguir: sin redefinir, sin la versión de la base y la de C++
  // sin virtual (con la variable de la base se usaría la versión de la base).
  const wrong: { defs: StructDef[]; opts?: { staticSelf: boolean } }[] = [{ defs: [bd, kidDef(H, K, own, { v: 'drop' })] }, { defs: sol, opts: { staticSelf: true } }];
  if (K.body(oself(H.self), osuper(H.base), 'noSuper') !== null && K.noSuper) wrong.push({ defs: [bd, kidDef(H, K, own, { v: 'noSuper' as Variant })] });
  const caught = wrong.map(() => false);
  const plans: Plan[] = d === 0
    ? [{ base: false, two: false, ref: true, move: false }, { base: false, two: false, ref: false, move: false }, { base: false, two: false, ref: true, move: false }, { base: false, two: false, ref: true, move: false }, { base: false, two: false, ref: false, move: false }, { base: false, two: false, ref: true, move: false }]
    : d === 1
      ? [{ base: true, two: false, ref: true, move: true }, { base: false, two: false, ref: true, move: false }, { base: true, two: false, ref: false, move: false }, { base: false, two: false, ref: true, move: false }, { base: true, two: false, ref: true, move: true }, { base: false, two: false, ref: false, move: false }]
      : [{ base: false, two: true, ref: true, move: true }, { base: true, two: false, ref: true, move: true }, { base: false, two: false, ref: true, move: false }, { base: false, two: true, ref: false, move: false }, { base: true, two: true, ref: true, move: true }, { base: false, two: false, ref: true, move: false }, { base: true, two: false, ref: false, move: false }];
  const tests: CodeTest[] = [];
  const seen = new Set<string>();
  for (const pl of plans) {
    const ops = testOps(r, T, pl, cls);
    const tc: CodeTest = { args: [], expected: '', ops };
    let out: string;
    try { out = runClassTest(sol, spec0, tc, false).out; } catch { return null; }
    try { if (runClassTest(sol, spec0, tc, false, 'py').out !== out || runClassTest(sol, spec0, tc, false, 'java').out !== out) return null; } catch { return null; }
    tc.expected = out.replace(/\n+$/, '');
    const key = JSON.stringify(ops);
    if (seen.has(key)) continue;
    seen.add(key);
    tests.push(tc);
    wrong.forEach((w, i) => {
      if (caught[i]) return;
      let o: string | null;
      try { o = runClassTest(w.defs, spec0, tc, false, 'cpp', [], w.opts ?? {}).out.replace(/\n+$/, ''); } catch { o = null; }
      if (o !== tc.expected) caught[i] = true;
    });
  }
  if (tests.length < 5 || caught.some(x => !x)) return null;
  if (new Set(tests.map(x => x.expected)).size < 3) return null;
  // Los ejemplos: dos pruebas con la variable de la base (las que más valores distintos regresan).
  const variety = (tc: CodeTest) => new Set(tc.expected.split('\n')).size;
  const withRef = tests.filter(tc => tc.ops!.some(op => op.ref !== undefined));
  if (withRef.length < 2) return null;
  const exs = [...withRef].sort((x, y) => variety(y) - variety(x)).slice(0, 2);
  tests.splice(0, tests.length, ...exs, ...tests.filter(x => !exs.includes(x)));
  // Código inicial: la base completa (como la escribe el listado de la jerarquía) y la hija con los cuerpos vacíos.
  const full = listingOf({ funcs: [], main: [], structs: sol });
  const cut = (s: string, re: RegExp) => { const i = s.search(re); return i < 0 ? s : s.slice(0, i); };
  const baseCode = { cpp: cut(full.cpp, new RegExp(`class ${K.st}\\b`)), java: cut(full.java!, new RegExp(`class ${K.st}\\b`)), py: cut(full.py!, new RegExp(`class ${K.st}\\(`)) };
  const starter = kidStarter(cls, baseCode);
  const spec: CodeSpec = { kind: 'code', fn: cls.name, ret: 'void', params: [], mode: 'out', tests, starter, cls, label: `Tu clase ${cls.name}` };
  const ex0 = tests[0];
  const listing: CodeListing = dropC(listingOf({ funcs: [], main: classMain(spec0, ex0, 'cpp'), structs: sol }), NO_C_W);
  const sig = (m: CodeMethod) => `${m.name}(${m.params.join(', ')})`;
  const steps: Step[] = [
    { text: [K.idea, HOW(H, K), OVER(H, K), PROT(H)].join(' ') },
    { text: `Con una variable del tipo de la base (${c(`${H.base} *p = &b;`)} en C++, ${c(`${H.base} p = b;`)} en Java, ${c('p = b')} en Python), cada llamada usa la versión de la clase del objeto: con ${c('p')} refiriéndose a un ${c(K.st)}, ${c(`p->${K.over}(…)`)} es el ${c(K.over)} de ${c(K.st)}. En C++ eso pasa porque ${c(K.over)} es ${c('virtual')} en ${c(H.base)}.${T.disp ? ` Lo mismo dentro de ${c(H.disp.m)}, que es de ${c(H.base)}: su llamada a ${c(H.disp.calls)} también usa la versión de ${c(K.st)}.` : ''}` },
    { text: `Una solución, con un ${c('main')} que hace el primer ejemplo (imprime lo que regresa cada llamada que se muestra):`, code: listing },
    { text: `Las ${tests.length} pruebas con que se verifica (tu clase debe dar lo mismo en todas):`, table: { head: ['Pasos', 'Regresan'], rows: tests.map(tc => [c(opsText(spec0, tc.ops!)), c(resultLine(tc.expected))]) } },
  ];
  const kidMs = cls.methods;
  return {
    ...base,
    prompt: `Completa la clase ${c(K.st)}, hija de ${c(H.base)}: ${c(H.base)} ya está completa en el editor (no la cambies) y faltan los cuerpos del constructor de ${c(K.st)} y de ${kidMs.length === 1 ? `su método ${c(sig(kidMs[0]))}` : `sus métodos ${kidMs.map(m => c(sig(m))).join(' y ')}`}.`,
    given: [
      `La clase base: ${H.idea}${T.disp ? ` Además, ${c(H.disp.m)} llama a ${c(H.disp.calls)}.` : ''}`,
      `${c(K.st)} hereda de ${c(H.base)} y agrega ${own.length === 1 ? 'el atributo' : 'los atributos'} ${own.map(f => c(f)).join(' y ')} (${own.length === 1 ? 'privado y entero' : 'privados y enteros'}).`,
      `El constructor ${c(`${K.st}(${cls.ctor.join(', ')})`)} ${said.ctor}.`,
      ...kidMs.map(m => `${c(sig(m))} ${m.name === K.over ? `redefine el de ${c(H.base)}: ` : ''}${said.methods[m.name]}.`),
      `Las pruebas también usan variables del tipo de la base que se refieren a un ${c(K.st)}: ${c(`${H.base} *p = &b`)} y ${c(`p->${K.over}(…)`)} en C++, ${c(`${H.base} p = b`)} en Java, ${c('p = b')} en Python. Con ellas, cada llamada debe usar la versión de ${c(K.st)}.`,
      'La herencia y las firmas ya están escritas en el editor, en el lenguaje que elijas (C++, Java o Python; C no tiene clases y Rust no tiene herencia).',
      ...tests.slice(0, 2).map(tc => `Ejemplo: ${c(opsText(spec0, tc.ops!))} → regresan ${c(resultLine(tc.expected))}.`),
      `Además de los ejemplos, se prueba con otros casos (${tests.length} en total).`,
    ],
    answer: spec,
    answerTex: `\\begin{array}{l}${tests.map(tc => `\\texttt{${opsText(spec0, tc.ops!).replace(/[_{}#$%&]/g, x => `\\${x}`)}}\\;\\to\\;\\texttt{${resultLine(tc.expected)}}`).join(' \\\\[2pt] ')}\\end{array}`,
    hints: [
      `El constructor de ${K.st} primero llama al de ${H.base} con ${K.baseP}: en C++, en la lista de inicialización (${K.st}(int ${K.baseP}, int ${K.ownP}) : ${H.base}(${K.baseP}) { … }); en Java, super(${K.baseP}); como primera instrucción; en Python, super().__init__(${K.baseP}).`,
      said.hint,
    ],
    steps,
  };
}

const T0 = ['Gerente', 'ContadorPaso', 'Cheques'];
const T1 = ['Cheques', 'Gerente', 'ContadorTope', 'Becario'];
const T2 = ['Ahorro', 'Becario', 'ContadorTope'];
const T3 = ['Ahorro', 'Cheques', 'Gerente', 'Becario', 'ContadorTope', 'ContadorPaso'];

/** La hija del intento `i`: la primera según la semilla (las semillas seguidas recorren todas), después al azar. */
function pickTask(r: Rng, d: number, i: number, seed: number): Task {
  const T = d === 0 ? T0 : d === 1 ? T1 : d === 2 ? T2 : T3;
  const [H, K] = kidOf(i === 0 ? T[Math.abs(seed) % T.length] : r.pick(T));
  return { H, K, disp: d === 3 };
}

export const pvWrite: Generator = {
  id: 'pv-write',
  topic: 'polymorphism',
  title: 'Escribir una clase hija',
  description: 'Escribir el constructor y los métodos de una clase hija, a partir de su base completa y de sus firmas, en C++, Java o Python: el constructor llama al de la base y el método redefinido casi siempre usa la versión de la base. Se verifica con pruebas que usan variables del tipo de la base (con las que cada llamada debe usar la versión de la hija): un gerente con bono, un contador que avanza de varios en varios o una cuenta de cheques (básico); un contador con tope o un becario, también con objetos de la base (normal); una cuenta de ahorro con límite de retiros, con dos objetos de la hija (intermedio); y una base con un método que llama al redefinido (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (let i = 0; i < 200; i++) { const ex = writeEx(r, base, pickTask(r, d, i, seed), d); if (ex) return ex; }
    throw new Error('pv-write: ninguna tarea dio un ejercicio');
  },
  generateBasic(r, seed) {
    const base = meta(this, seed, 1);
    for (let i = 0; i < 200; i++) { const ex = writeEx(r, base, pickTask(r, 0, i, seed), 0); if (ex) return ex; }
    throw new Error('pv-write: ninguna tarea dio un ejercicio');
  },
};

// (exportado para pruebas)
export const _pwtest = { SAY, READS, T0, T1, T2, T3, kidOf, writeEx };
