import { canon } from '../../../core/parsing';
import { fsetTex } from '../../../core/sets/sets';
import type { Generator, Step } from '../../types';
import { meta } from '../../shared';

// ===================== 5. Producto cartesiano y conjunto potencia =====================
export const cartesianPower: Generator = {
  id: 's-cart', topic: 'sets', title: 'Producto cartesiano y potencia',
  description: 'A×B, P(A) y combinaciones.',
  generate(r, d, seed) {
    const nums = ['1', '2', '3', '4', '5'];
    const lets = ['a', 'b', 'c', 'x', 'y'];
    const mode = d === 1 ? r.pick(['cart', 'pow']) : d === 2 ? r.pick(['cartOp', 'pow3', 'cart']) : r.pick(['powInter', 'cartOp', 'powCard']);
    const tex = (xs: string[]) => fsetTex(xs);
    const pairT = (a: string, b: string) => `(${a}, ${b})`;
    const listTex = (items: string[]) => items.length ? `\\{${items.join(', ')}\\}` : '\\varnothing';
    const powerSet = (xs: string[]) => { const out: string[][] = []; for (let m = 0; m < 1 << xs.length; m++) out.push(xs.filter((_, i) => m & (1 << i))); return out; };
    const setOfSets = (ss: string[][]) => ({ k: 'set' as const, items: ss.map(s => ({ k: 'set' as const, items: s.map(v => ({ k: 'atom' as const, v })) })) });
    const setOfPairs = (ps: [string, string][]) => ({ k: 'set' as const, items: ps.map(([a, b]) => ({ k: 'tuple' as const, items: [{ k: 'atom' as const, v: a }, { k: 'atom' as const, v: b }] })) });
    if (mode === 'cart' || mode === 'cartOp') {
      const A = r.sample(nums, d === 1 ? 2 : 3).sort();
      const B = r.sample(lets, d === 1 ? r.int(2, 3) : 2).sort();
      let disp: string; let pairs: [string, string][]; const steps: Step[] = [];
      let given = [`$A = ${tex(A)}$`, `$B = ${tex(B)}$`];
      if (mode === 'cart') {
        const swap = r.bool();
        const X = swap ? B : A, Y = swap ? A : B;
        disp = swap ? 'B \\times A' : 'A \\times B';
        pairs = X.flatMap(x => Y.map(y => [x, y] as [string, string]));
        steps.push({ text: `El producto cartesiano son todos los pares ordenados $(x, y)$ con $x$ del primer conjunto y $y$ del segundo. Tendrá $${X.length}\\cdot${Y.length} = ${pairs.length}$ elementos.` });
      } else {
        const C = r.sample(lets, 3).sort();
        given = [`$A = ${tex(A)}$`, `$B = ${tex(B)}$`, `$C = ${tex(C)}$`];
        const op = r.pick(['cap', 'diff']);
        const BC = op === 'cap' ? B.filter(x => C.includes(x)) : B.filter(x => !C.includes(x));
        disp = `A \\times (B ${op === 'cap' ? '\\cap' : '\\setminus'} C)`;
        steps.push({ text: 'Primero el paréntesis:', math: `B ${op === 'cap' ? '\\cap' : '\\setminus'} C = ${tex(BC)}` });
        pairs = A.flatMap(x => BC.map(y => [x, y] as [string, string]));
      }
      const ansTex = listTex(pairs.map(([a, b]) => pairT(a, b)));
      steps.push({ text: 'Resultado:', math: `${disp} = ${ansTex}` });
      return {
        ...meta(this, seed, d), given, prompt: 'Calcula:', display: disp,
        answer: { kind: 'setLiteral', canon: canon(setOfPairs(pairs)) }, answerTex: ansTex,
        hints: ['Los pares son ordenados: $(1, a) \\neq (a, 1)$.', '$|X \\times Y| = |X|\\cdot|Y|$.'],
        steps,
      };
    }
    if (mode === 'pow' || mode === 'pow3') {
      const A = mode === 'pow' ? r.sample([...nums, ...lets], 2) : r.sample(nums, 3).sort();
      const P = powerSet(A).sort((a, b) => a.length - b.length);
      const ansTex = listTex(P.map(s => s.length ? tex(s) : '\\varnothing'));
      return {
        ...meta(this, seed, d), given: [`$A = ${tex(A)}$`], prompt: 'Escribe el conjunto potencia de $A$:', display: '\\mathcal{P}(A)',
        answer: { kind: 'setLiteral', canon: canon(setOfSets(P)) }, answerTex: ansTex,
        hints: ['$\\mathcal{P}(A)$ es el conjunto de **todos** los subconjuntos de $A$, incluidos $\\varnothing$ y $A$.', `Debe tener $2^{|A|} = ${2 ** A.length}$ elementos.`],
        steps: [
          { text: `$|A| = ${A.length}$, así que $\\mathcal{P}(A)$ tiene $2^{${A.length}} = ${2 ** A.length}$ elementos. Los listamos por tamaño:` },
          ...[...new Set(P.map(s => s.length))].map(k => ({ text: `Subconjuntos con ${k} elemento${k === 1 ? '' : 's'}:`, math: P.filter(s => s.length === k).map(s => (s.length ? tex(s) : '\\varnothing')).join(',\\ ') })),
          { text: 'Resultado:', math: `\\mathcal{P}(A) = ${ansTex}` },
        ],
      };
    }
    if (mode === 'powInter') {
      const A = r.sample(nums, 3).sort(); const B = r.sample(nums, 3).sort();
      const I = A.filter(x => B.includes(x));
      const P = powerSet(I).sort((a, b) => a.length - b.length);
      const ansTex = listTex(P.map(s => s.length ? tex(s) : '\\varnothing'));
      return {
        ...meta(this, seed, d), given: [`$A = ${tex(A)}$`, `$B = ${tex(B)}$`], prompt: 'Calcula:', display: '\\mathcal{P}(A) \\cap \\mathcal{P}(B)',
        answer: { kind: 'setLiteral', canon: canon(setOfSets(P)) }, answerTex: ansTex,
        hints: ['Un conjunto está en $\\mathcal{P}(A)\\cap\\mathcal{P}(B)$ si es subconjunto de $A$ **y** de $B$.', 'Propiedad: $\\mathcal{P}(A)\\cap\\mathcal{P}(B) = \\mathcal{P}(A\\cap B)$.'],
        steps: [
          { text: 'Usamos la propiedad $\\mathcal{P}(A)\\cap\\mathcal{P}(B) = \\mathcal{P}(A\\cap B)$, pues $X\\subseteq A$ y $X\\subseteq B$ si y sólo si $X \\subseteq A\\cap B$.' },
          { text: 'Intersección:', math: `A\\cap B = ${tex(I)}` },
          { text: `Su conjunto potencia tiene $2^{${I.length}} = ${2 ** I.length}$ elementos:`, math: `\\mathcal{P}(A\\cap B) = ${ansTex}` },
        ],
      };
    }
    // powCard
    const a = r.int(2, 4), b = r.int(1, 3);
    const disp = r.bool() ? '\\left|\\mathcal{P}(A \\times B)\\right|' : '\\left|\\mathcal{P}(A) \\times \\mathcal{P}(B)\\right|';
    const isPofProd = disp.includes('A \\times B)');
    const val = isPofProd ? 2n ** BigInt(a * b) : 2n ** BigInt(a) * 2n ** BigInt(b);
    return {
      ...meta(this, seed, d), given: [`$|A| = ${a}$`, `$|B| = ${b}$`], prompt: '¿Cuánto vale?', display: disp,
      answer: { kind: 'integer', value: val }, answerTex: val.toString(),
      hints: ['$|X\\times Y| = |X||Y|$ y $|\\mathcal{P}(X)| = 2^{|X|}$.'],
      steps: isPofProd ? [
        { text: 'Cardinal del producto:', math: `|A\\times B| = ${a}\\cdot ${b} = ${a * b}` },
        { text: 'Cardinal del conjunto potencia:', math: `|\\mathcal{P}(A\\times B)| = 2^{${a * b}} = ${val}` },
      ] : [
        { text: 'Cardinales de los conjuntos potencia:', math: `|\\mathcal{P}(A)| = 2^{${a}} = ${2 ** a}, \\quad |\\mathcal{P}(B)| = 2^{${b}} = ${2 ** b}` },
        { text: 'Cardinal del producto:', math: `${2 ** a}\\cdot ${2 ** b} = ${val}` },
      ],
    };
  },
};
