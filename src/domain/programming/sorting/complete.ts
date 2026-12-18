// Completar el algoritmo: elegir la condición o la instrucción que falta para que el programa imprima la
// salida dada. Nivel normal: la comparación de la burbuja o de la selección (las opciones incorrectas ordenan al
// revés, comparan con a[i] en lugar de a[m] o se salen del arreglo). Nivel intermedio: la condición del while de la
// inserción (j > 0 nunca compara con a[0]; a[j] > t && j >= 0 lee a[-1]). Nivel difícil: una línea de la búsqueda
// binaria (lo = mid no avanza y el ciclo no termina; lo < hi no revisa el último elemento).
// Cada opción se ejecuta con el intérprete; la tabla de la solución dice qué imprime cada una.
import type { Generator, Step } from '../../types';
import type { Rng } from '../../rng';
import { meta } from '../../shared';
import { arr, at, bin, call, code, decl, listingOf, print, run, set, v, type Expr, type Program, type RunOptions, type Stmt, LANGS } from '../lang';
import { BLANK, PY_NEGATIVE, langOptions, langStep, otherVersions, pyProse, withOther, type ResultLang } from '../blanks';
import { c, outputTex, stmtCode, type Base } from '../shared';
import {
  BIN_COND, BIN_HI, BIN_LO, BUBBLE_CMP, HI, I, INSERTION_COND, J, LO, MID, N, SELECTION_CMP, binaria, bubble, forI, insertion, k, muestra, selection, show, sortedDistinct, values, type BinParts,
} from './lib';

type Piece = { kind: 'cond'; e: Expr } | { kind: 'stmt'; s: Stmt };
interface Variant { prog: (p: Piece) => Program; correct: Piece; wrong: Piece[]; explain: string; hint: string }

const pieceText = (p: Piece) => (p.kind === 'cond' ? code(p.e, 'c') : stmtCode(p.s).trim());
const cond = (e: Expr): Piece => ({ kind: 'cond', e });
const stmt = (s: Stmt): Piece => ({ kind: 'stmt', s });
const asCond = (p: Piece) => (p as { e: Expr }).e;
const asStmt = (p: Piece) => (p as { s: Stmt }).s;
const sortPasses = (a: number[], body: Stmt): Program => ({ funcs: [muestra], main: [arr('a', a), decl('int', ['n', k(a.length)]), show(), body] });

function variant(r: Rng, d: number): Variant {
  const a = values(r, d === 1 ? 5 : 6, 1, 40, true);
  if (d === 1) {
    if (r.bool()) {
      return {
        prog: p => sortPasses(a, bubble({ passes: true, cmp: asCond(p) })),
        correct: cond(BUBBLE_CMP),
        wrong: [cond(bin('<', at('a', J), at('a', bin('+', J, k(1))))), cond(bin('>', at('a', J), at('a', bin('-', J, k(1))))), cond(bin('>', at('a', bin('+', J, k(1))), at('a', J))), cond(bin('>', at('a', I), at('a', bin('+', J, k(1)))))],
        explain: `En la burbuja se intercambian dos vecinos cuando están en desorden: ${c('a[j] > a[j + 1]')} para ordenar de menor a mayor. Con ${c('<')} el arreglo queda de mayor a menor, y ${c('a[j - 1]')} se sale del arreglo cuando ${c('j')} vale 0.`,
        hint: 'Mira la primera pasada: ¿qué vecinos se intercambiaron?',
      };
    }
    return {
      prog: p => sortPasses(a, selection({ passes: true, cmp: asCond(p) })),
      correct: cond(SELECTION_CMP),
      wrong: [cond(bin('>', at('a', J), at('a', v('m')))), cond(bin('<', at('a', J), at('a', I))), cond(bin('<', at('a', v('m')), at('a', J))), cond(bin('<', at('a', J), at('a', bin('+', J, k(1)))))],
      explain: `La selección busca en cada pasada la posición ${c('m')} del menor de lo que falta: un ${c('a[j]')} reemplaza al candidato si es menor que el menor visto hasta ahora, ${c('a[m]')}. Comparar con ${c('a[i]')} se queda con el último que es menor que ${c('a[i]')}, no con el menor; con ${c('>')} se busca el mayor y el orden queda al revés.`,
      hint: 'Mira la primera pasada: ¿qué elemento llegó a la posición 0?',
    };
  }
  if (d === 2) {
    const t = v('t');
    return {
      prog: p => sortPasses(a, insertion({ passes: true, cond: asCond(p) })),
      correct: cond(INSERTION_COND),
      wrong: [
        cond(bin('&&', bin('>', J, k(0)), bin('>', at('a', J), t))),
        cond(bin('&&', bin('>', at('a', J), t), bin('>=', J, k(0)))),
        cond(bin('&&', bin('>=', J, k(0)), bin('<', at('a', J), t))),
        cond(bin('&&', bin('>=', J, k(1)), bin('>', at('a', bin('-', J, k(1))), t))),
      ],
      explain: `El while recorre a la derecha los elementos mayores que ${c('t')}, y puede llegar hasta ${c('j = -1')} (cuando ${c('t')} es el menor de todos). Por eso ${c('j >= 0')} va primero: si es falsa, el cortocircuito de ${c('&&')} ya no evalúa ${c('a[j]')}. Al revés (${c('a[j] > t && j >= 0')}) se lee ${c('a[-1]')}; con ${c('j > 0')} nunca se compara con ${c('a[0]')}, y con ${c('<')} el orden queda al revés.`,
      hint: 'Piensa qué pasa cuando t es menor que todos los de su izquierda: j llega a −1.',
    };
  }
  // Nivel difícil: búsqueda binaria de varios valores.
  const n = r.int(8, 11);
  const s = sortedDistinct((lo, hi) => r.int(lo, hi), n, 60);
  const qs = r.shuffle([s[0], s[n - 1], s[r.int(1, n - 2)], s[r.int(1, n - 2)] + 1].filter((x, q, all) => all.indexOf(x) === q && (q < 3 || !s.includes(x))));
  const mk = (parts: BinParts): Program => ({ funcs: [binaria(parts)], main: [
    arr('a', s), decl('int', ['n', k(n)]), arr('q', qs),
    forI(k(0), '<', k(qs.length), [print(true, at('q', I), ': ', call('binaria', v('a'), N, at('q', I)))]),
  ] });
  const which = r.int(0, 2);
  if (which === 0) {
    return {
      prog: p => mk({ cond: asCond(p) }),
      correct: cond(BIN_COND),
      wrong: [cond(bin('<', LO, HI)), cond(bin('!=', LO, HI)), cond(bin('<', LO, bin('-', HI, k(1))))],
      explain: `El ciclo debe seguir mientras el intervalo ${c('lo … hi')} tenga al menos un elemento, es decir, mientras ${c('lo <= hi')}. Con ${c('lo < hi')} (o ${c('lo != hi')}) termina cuando queda un solo elemento sin revisarlo: los valores que solo se alcanzan en ese último paso, como los de los extremos, dan −1.`,
      hint: 'Prueba la búsqueda del primer elemento del arreglo: el intervalo se reduce hasta lo == hi.',
    };
  }
  if (which === 1) {
    return {
      prog: p => mk({ lo: asStmt(p) }),
      correct: stmt(BIN_LO),
      wrong: [stmt(set('lo', MID)), stmt(set('lo', bin('-', MID, k(1)))), stmt(set('hi', bin('+', MID, k(1))))],
      explain: `Si ${c('a[mid] < x')}, ${c('x')} solo puede estar a la derecha de ${c('mid')}, y ${c('mid')} ya se revisó: el nuevo inicio es ${c('mid + 1')}. Con ${c('lo = mid')}, cuando ${c('hi = lo + 1')} el centro vuelve a ser ${c('lo')} y el ciclo no avanza nunca.`,
      hint: 'a[mid] ya se comparó: el siguiente intervalo no debe incluirlo.',
    };
  }
  return {
    prog: p => mk({ hi: asStmt(p) }),
    correct: stmt(BIN_HI),
    wrong: [stmt(set('hi', MID)), stmt(set('hi', bin('+', MID, k(1)))), stmt(set('lo', bin('-', MID, k(1))))],
    explain: `Si ${c('a[mid] > x')}, ${c('x')} solo puede estar a la izquierda de ${c('mid')}, y ${c('mid')} ya se revisó: el nuevo final es ${c('mid - 1')}. Con ${c('hi = mid')}, cuando ${c('lo == hi')} y ${c('x')} no está, el intervalo nunca queda vacío y el ciclo no termina.`,
    hint: 'a[mid] ya se comparó: el siguiente intervalo no debe incluirlo.',
  };
}

/** Salida de un programa, o la razón por la que no termina bien. */
function outcome(p: Program, lang: ResultLang = 'c', opts: RunOptions = {}): { out: string | null; why?: string } {
  try { return { out: run(p, { maxSteps: 3000, ...opts }).out.replace(/\n+$/, '') }; } catch (e) {
    const m = (e as Error).message;
    const outside = lang === 'py' ? 'se sale de la lista (IndexError)' : lang === 'rs' ? 'se sale del arreglo (el programa se detiene con panic)' : 'se sale del arreglo (en Java, ArrayIndexOutOfBoundsException)';
    return { out: null, why: /pasos/.test(m) ? 'no termina (ciclo infinito)' : /fuera de/.test(m) ? outside : 'no es válido' };
  }
}

export const poComplete: Generator = {
  id: 'po-complete',
  topic: 'sorting',
  title: 'Completar el algoritmo',
  description: 'Elegir la condición o la instrucción que falta para que el programa imprima la salida dada: la comparación de la burbuja o de la selección (normal); la condición del while de la inserción, donde importa el orden de j >= 0 && a[j] > t (intermedio); una línea de la búsqueda binaria: lo <= hi, lo = mid + 1 o hi = mid - 1 (difícil).',
  generate(r, d, seed) {
    const base = meta(this, seed, d);
    for (;;) {
      const vt = variant(r, d);
      const target = outcome(vt.prog(vt.correct));
      if (target.out === null || !target.out.trim()) continue;
      const seen = new Set([target.out]);
      const wrong: { p: Piece; out: string | null; why?: string }[] = [];
      for (const w of r.shuffle(vt.wrong)) {
        const o = outcome(vt.prog(w));
        const key = o.out ?? o.why!;
        if (seen.has(key)) continue;
        seen.add(key); wrong.push({ p: w, ...o });
        if (wrong.length === 3) break;
      }
      if (wrong.length < 2) continue;
      return make(base, r, vt, target.out, wrong);
    }
  },
};

function make(base: Base, r: Rng, vt: Variant, target: string, wrong: { p: Piece; out: string | null; why?: string }[]) {
  const all = r.shuffle([{ p: vt.correct, out: target as string | null, why: undefined as string | undefined, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
  // En Python y Rust, cada opción se escribe en ese lenguaje (blanks.ts).
  const ok = all.findIndex(o => o.ok);
  const show = (o: { out: string | null; why?: string }) => (o.out === null ? o.why! : o.out.split('\n').map(l => c(l.trimEnd())).join(' ↵ '));
  const other = otherVersions(all.map(o => vt.prog(o.p)), ok, all.map(o => pieceText(o.p)), { run: { maxSteps: 3000 }, describe: (p, l, opts) => show(outcome(p, l, opts)) });
  const options = langOptions(all.map(o => pieceText(o.p)), other);
  const correctId = options[ok].id;
  // Listado con la pieza en blanco: se genera con la opción correcta y se sustituye su texto.
  const listing = withOther(listingOf(vt.prog(vt.correct)), other);
  const text = pieceText(vt.correct);
  const from = vt.correct.kind === 'cond' ? `(${text})` : text;
  const to = vt.correct.kind === 'cond' ? `(${BLANK})` : BLANK;
  for (const key of LANGS) {
    const parts = listing[key]!.split(from);
    if (parts.length !== 2) throw new Error(`po-complete: «${from}» aparece ${parts.length - 1} veces en el listado`);
    listing[key] = parts.join(to);
  }
  const steps: Step[] = [
    { text: vt.explain, byLang: { py: { text: pyProse(vt.explain) + (other.pyRules ? ` ${PY_NEGATIVE}` : '') } } },
    langStep({ text: 'Lo que hace el programa con cada opción:', table: { head: ['Opción', 'Código', 'Resultado'], rows: all.map((o, i) => [options[i].id + ')', options[i].label, show(o)]) } }, 1, other, undefined, 2),
  ];
  return {
    ...base,
    prompt: `¿Qué va en el espacio en blanco para que el programa imprima la salida de abajo?`,
    display: outputTex(target),
    code: listing,
    answer: { kind: 'choice' as const, options, correct: correctId },
    answerTex: `\\texttt{${text.replace(/ /g, '~').replace(/([&%_#{}$])/g, '\\$1')}}`,
    hints: [vt.hint, 'Prueba cada opción con los datos del programa y compara con la salida pedida.'],
    steps,
  };
}
