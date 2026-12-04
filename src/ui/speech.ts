// Lectura hablada en español de fórmulas LaTeX sencillas (etiquetas, avisos, anuncios y enunciados).
// Sin dependencias del DOM: se usa en la interfaz (vía a11y.ts) y se prueba en tests/speech.test.ts.

const WORDS: Record<string, string> = {
  pi: ' pi ', theta: ' theta ', alpha: ' alfa ', beta: ' beta ', varphi: ' fi ', phi: ' fi ', omega: ' omega ', Delta: ' delta ',
  cos: ' coseno ', sin: ' seno ', tan: ' tangente ', arctan: ' arco tangente ', arg: ' argumento ', equiv: ' congruente con ', pmod: ' módulo ',
  mathcal: '', mathbf: '', mathit: '', colon: ':',
  cup: ' unión ', cap: ' intersección ', setminus: ' menos ', triangle: ' diferencia simétrica ', times: ' por ', cdot: ' por ', div: ' entre ',
  in: ' pertenece a ', notin: ' no pertenece a ', subseteq: ' contenido en ', subsetneq: ' contenido estrictamente en ', subset: ' contenido en ',
  supseteq: ' contiene a ', supsetneq: ' contiene estrictamente a ', emptyset: 'conjunto vacío', varnothing: 'conjunto vacío',
  le: ' menor o igual que ', leq: ' menor o igual que ', ge: ' mayor o igual que ', geq: ' mayor o igual que ', ne: ' distinto de ', neq: ' distinto de ',
  pm: ' más menos ', mid: ' tal que ', dots: ' puntos suspensivos ', ldots: ' puntos suspensivos ', cdots: ' puntos suspensivos ',
  circ: ' grados ', infty: 'infinito', Rightarrow: ' implica ', to: ' en ', mapsto: ' se asigna a ',
  ln: ' logaritmo natural de ', log: ' logaritmo de ', sec: ' secante ', csc: ' cosecante ', cot: ' cotangente ', exp: ' exponencial de ',
  int: ' integral de ', sum: ' suma de ', lim: ' límite ', iff: ' si y solo si ', Longleftrightarrow: ' equivale a ', approx: ' aproximadamente ',
  operatorname: '', text: '', mathrm: '', left: '', right: '', quad: ' ', qquad: ' ', lbrace: ' llave ', rbrace: ' llave ',
};
const SETS: Record<string, string> = { N: 'ene', Z: 'zeta', Q: 'cu', R: 'erre', C: 'ce' };

/** Lectura aproximada en español de una expresión LaTeX sencilla (etiquetas, avisos y anuncios). */
export function texToSpeech(src: string): string {
  let s = src;
  const group = String.raw`\{((?:[^{}]|\{[^{}]*\})*)\}`;
  const rx = (p: string) => new RegExp(p.replace(/G/g, group), 'g');
  // Límites de integrales, sumas y evaluaciones: un argumento entre llaves o un solo símbolo.
  const arg = String.raw`(?:G|(-?\w))`;
  const lims = (p: string) => rx(p.replace(/A/g, arg));
  const pick = (g?: string, t?: string) => g ?? t ?? '';
  s = s.replace(/\\(?:[bB]igg?[lr]?|displaystyle)\b/g, ' ');
  // Valor absoluto (no la barra de evaluación «\right|_{a}^{b}»): «\ln\left|\cos x\right|».
  s = s.replace(/\\left\s*\|((?:(?!\\left|\\right).)*)\\right\s*\|(?!\s*_)/g, ' valor absoluto de $1 ');
  for (let i = 0; i < 3; i++) {
    s = s
      .replace(lims(String.raw`\\int\s*_\s*A\s*\^\s*A`), (_, a1?: string, a2?: string, b1?: string, b2?: string) => ` integral de ${pick(a1, a2)} a ${pick(b1, b2)} de `)
      .replace(lims(String.raw`\\sum\s*_\s*A\s*\^\s*A`), (_, a1?: string, a2?: string, b1?: string, b2?: string) => ` suma desde ${pick(a1, a2)} hasta ${pick(b1, b2)} de `)
      .replace(lims(String.raw`\\lim\s*_\s*A`), (_, a1?: string, a2?: string) => ` límite cuando ${pick(a1, a2).replace(/\\to\b/g, ' tiende a ')} de `)
      .replace(lims(String.raw`\\right\s*([\]|])\s*_\s*A\s*\^\s*A`), (_, c: string, a1?: string, a2?: string, b1?: string, b2?: string) => ` ${c === '|' ? 'barra' : ']'} evaluado entre ${pick(a1, a2)} y ${pick(b1, b2)} `)
      .replace(rx(String.raw`\\[dt]?frac\s*GG`), ' $1 entre $2 ')
      .replace(rx(String.raw`\\sqrt\s*\[(\w+)\]\s*G`), (_, n: string, x: string) => ` raíz ${n === '3' ? 'cúbica' : n} de ${x} `)
      .replace(rx(String.raw`\\overline\s*G`), ' $1 barra ')
      .replace(rx(String.raw`\\operatorname\s*\{(Re|Im)\}`), (_, w: string) => (w === 'Re' ? ' parte real de ' : ' parte imaginaria de '))
      .replace(rx(String.raw`\^\s*\{\s*c\s*\}`), ' complemento ')
      .replace(rx(String.raw`\\sqrt\s*G`), ' raíz cuadrada de $1 ')
      .replace(rx(String.raw`\\mathbb\s*G`), (_, x: string) => ` ${SETS[x] ?? x} `)
      .replace(rx(String.raw`\\(?:text|mathrm|operatorname)\s*G`), ' $1 ')
      .replace(rx(String.raw`\^\s*G`), (_, e: string) => (e.trim() === '2' ? ' al cuadrado ' : e.trim() === '3' ? ' al cubo ' : e.trim() === '\\circ' ? ' grados ' : ` elevado a ${e} `))
      .replace(rx(String.raw`_\s*G`), ' sub $1 ');
  }
  s = s
    .replace(/\^\s*\\circ/g, ' grados ').replace(/\^\s*c\b/g, ' complemento ').replace(/\\bar\s*(\w)/g, ' $1 barra ')
    .replace(/\^\s*2\b/g, ' al cuadrado ').replace(/\^\s*3\b/g, ' al cubo ').replace(/\^\s*(\w)/g, ' elevado a $1 ')
    .replace(/_\s*(\w)/g, ' sub $1 ')
    .replace(/\\([A-Za-z]+)/g, (_, w: string) => WORDS[w] ?? ` ${w} `)
    .replace(/\\[{}]/g, ' llave ').replace(/\\[,;:! ]/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/([A-Z])\s*'/g, '$1 complemento ').replace(/'/g, ' prima ')
    .replace(/=/g, ' igual a ').replace(/\+/g, ' más ').replace(/(^|[^a-záéíóú])-/g, '$1 menos ')
    .replace(/</g, ' menor que ').replace(/>/g, ' mayor que ').replace(/\|/g, ' barra ');
  return s.replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
}

/** Texto con fórmulas en `$…$` (como los de los ejercicios) convertido a lectura hablada. El código entre comillas invertidas se lee tal cual. */
export const richToSpeech = (t: string): string => t.includes('`') ? t.split('`').map((p, i) => (i % 2 ? ` ${p} ` : richToSpeech(p))).join('').replace(/\s+/g, ' ').trim() : t.replace(/\$([^$]+)\$/g, (_, m: string) => texToSpeech(m)).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
