// Normalización de respuestas escritas en texto plano o Unicode a LaTeX.
//
// La interfaz web recibe LaTeX de MathLive, pero los clientes sin interfaz (CLI, agentes de IA)
// suelen escribir "sqrt(3)", "√3", "±", "{1,2}", "A'", "∪", etc. Esta función traduce esas
// notaciones al subconjunto de LaTeX que entienden los parsers. Es idempotente sobre LaTeX válido.
import type { AnswerSpec } from '../domain/types';
import { stripUnits } from '../core/real/reals';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fromSuperscript = (m: string) => [...m].map(c => (c === '⁻' ? '-' : String(SUP.indexOf(c)))).join('');

const UNICODE: [RegExp, string | ((m: string) => string)][] = [
  [/[−–—]/g, '-'],
  [/±|\+\/-|\+-/g, '\\pm '],
  [/∓|-\/\+/g, '\\mp '],
  [/π/g, '\\pi '],
  [/°/g, '^{\\circ}'],
  [/∪/g, '\\cup '],
  [/∩/g, '\\cap '],
  [/∖/g, '\\setminus '],
  [/[△Δ⊖]/g, '\\triangle '],
  [/[∅Øø]/g, '\\varnothing '],
  [/ᶜ/g, '^{c}'],
  [/[·⋅]/g, '\\cdot '],
  [/[′’]/g, "'"],
  [/ⅈ/g, 'i'],
  // Exponentes en superíndice: n² → n^{2}, x⁻¹ → x^{-1}
  [/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `^{${fromSuperscript(m)}}`],
];

const WORDS: [RegExp, string][] = [
  [/(?<![\\a-zA-Z])pi(?![a-zA-Z])/g, '\\pi '],
  [/(?<![\\a-zA-Z]|\\operatorname\{)cis(?![a-zA-Z])/g, '\\operatorname{cis}'],
  [/(?<![\\a-zA-Z]|\\operatorname\{)(cos|sin)(?![a-zA-Z])/g, '\\$1 '],
  [/(?<![\\a-zA-Z])(union|cup)(?![a-zA-Z])/gi, '\\cup '],
  [/(?<![\\a-zA-Z])(intersection|inter|cap)(?![a-zA-Z])/gi, '\\cap '],
  [/(?<![\\a-zA-Z])(setminus|minus)(?![a-zA-Z])/gi, '\\setminus '],
  [/(?<![\\a-zA-Z])(symdiff|delta)(?![a-zA-Z])/gi, '\\triangle '],
  [/(?<![\\a-zA-Z])(emptyset|empty|vacio|vacío)(?![a-zA-Z])/gi, '\\varnothing '],
];

/** Índice del paréntesis que cierra al abierto en `open`, o -1. */
function matching(s: string, open: number, o = '(', c = ')'): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === o) depth++;
    else if (s[i] === c && --depth === 0) return i;
  }
  return -1;
}

/** sqrt(x) y √(x) → \sqrt{x};  sqrt3 y √3 → \sqrt{3}. */
function convertRoots(s: string): string {
  s = s.replace(/(?<![\\a-zA-Z])sqrt/g, '√');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '√') { out += s[i]; continue; }
    let j = i + 1;
    while (s[j] === ' ') j++;
    if (s[j] === '(') {
      const k = matching(s, j);
      if (k > 0) { out += `\\sqrt{${convertRoots(s.slice(j + 1, k))}}`; i = k; continue; }
    }
    if (s[j] === '{') { out += '\\sqrt'; i = j - 1; continue; }
    const m = /^\d+/.exec(s.slice(j));
    if (m) { out += `\\sqrt{${m[0]}}`; i = j + m[0].length - 1; continue; }
    out += '\\sqrt';
  }
  return out;
}

/** a^(x) → a^{x}  (los paréntesis de un exponente no forman parte del valor). */
function convertExponents(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    out += s[i];
    if (s[i] === '^' && s[i + 1] === '(') {
      const k = matching(s, i + 1);
      if (k > 0) { out += `{${convertExponents(s.slice(i + 2, k))}}`; i = k; }
    }
  }
  return out;
}

/** Llaves sin barra que delimitan conjuntos: {1,2} → \{1,2\}. Respeta los argumentos de comandos (\frac{1}{2}). */
function convertSetBraces(s: string): string {
  const stack: boolean[] = []; // true = llave de conjunto
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && (s[i + 1] === '{' || s[i + 1] === '}')) { out += c + s[i + 1]; i++; continue; }
    if (c === '{') {
      const before = out.replace(/\s+$/, '');
      const isArg = /\\[a-zA-Z]+$/.test(before) || /[}^_]$/.test(before);
      stack.push(!isArg);
      out += isArg ? '{' : '\\{';
    } else if (c === '}') {
      out += stack.pop() ? '\\}' : '}';
    } else out += c;
  }
  return out;
}

/** Complemento con apóstrofo o con el sufijo "^c" sin llaves: A' → A^{c}. */
function convertComplement(s: string): string {
  return s.replace(/'/g, '^{c}').replace(/\^c(?![a-zA-Z{])/g, '^{c}');
}

/**
 * Convierte una respuesta escrita a mano al LaTeX que esperan los parsers.
 * @param spec   tipo de respuesta del ejercicio (algunas reglas dependen de él)
 * @param field  clave del campo ('main', 'r', 't', 'choice')
 */
export function normalizeInput(spec: AnswerSpec, field: string, text: string): string {
  if (field === 'choice') return normalizeChoice(spec, text);
  if (spec.kind === 'proof') {
    // Cada parte se normaliza según su propio tipo de respuesta.
    const part = spec.parts.find(p => p.key === field);
    if (!part) return text.trim();
    return part.spec.kind === 'choice' ? normalizeChoice(part.spec, text) : normalizeInput(part.spec, 'main', text);
  }
  // La salida de un programa es texto literal: solo se unifican los saltos de línea. Desde la línea de
  // comandos se puede escribir «\n» para separar líneas.
  // Código del alumno: tal cual (solo se unifican los saltos de línea); el lenguaje admite «C++», «Java», «Python» o «Rust».
  if (spec.kind === 'code') {
    if (field !== 'lang') return text.replace(/\r\n?/g, '\n');
    const l = text.trim().toLowerCase();
    // Una clase (0.70.0) no se escribe en C: sin lenguaje, es C++.
    if (spec.cls && l === '') return 'cpp';
    return l === 'c++' || l === 'cpp' ? 'cpp' : l === 'java' ? 'java' : l === 'py' || l === 'python' ? 'py' : l === 'rs' || l === 'rust' ? 'rs' : 'c';
  }
  // Notas (Teoría musical): el verificador entiende los dos sistemas de nombres. Se quitan las marcas
  // de las respuestas oficiales (⟪C#⟫), los espacios de LaTeX y los $ que añaden algunos modelos.
  if (spec.kind === 'graph') return text.replace(/\$/g, '').trim();
  if (spec.kind === 'notes') return text.replace(/⟪([^⟫]*)⟫/g, '$1').replace(/\\[ ,;!]/g, ' ').replace(/\\(sharp|flat)/g, (_, a) => (a === 'sharp' ? '#' : 'b')).replace(/\\text\{([^}]*)\}/g, '$1').replace(/\$/g, '').trim();
  // Respuesta corta de texto: tal cual (token.ts la limpia al calificar); solo se quitan $ y \text{} de los modelos.
  if (spec.kind === 'token') return text.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\$/g, '').trim();
  if (spec.kind === 'output') return (/\n/.test(text) ? text : text.replace(/\\n/g, '\n')).replace(/\r\n?/g, '\n');
  let s = text.trim();
  // Quitar delimitadores matemáticos que suelen añadir los modelos de lenguaje.
  s = s.replace(/^\$\$?([\s\S]*?)\$?\$$/, '$1').replace(/^\\\(([\s\S]*)\\\)$/, '$1').replace(/^\\\[([\s\S]*)\\\]$/, '$1').trim();
  for (const [re, to] of UNICODE) s = s.replace(re, to as string);
  s = convertRoots(s);
  for (const [re, to] of WORDS) s = s.replace(re, to);
  s = convertExponents(s);
  if (spec.kind === 'fx') {
    // Funciones de Cálculo escritas sin barra: «ln(x)», «exp(2x)», «sen x», «tan^2 x», «log(x)».
    s = s.replace(/(?<![\\a-zA-Z])sen(?![a-zA-Z])/g, '\\sin ')
      .replace(/(?<![\\a-zA-Z])(ln|exp|tan|sec|csc|cot|log)(?![a-zA-Z])/g, '\\$1 ');
  }
  if (spec.kind === 'reals') {
    // «\text{ninguno}» del editor, unidades al final («10 ft», «5 pies») y funciones sin barra.
    s = stripUnits(s);
    s = s.replace(/(?<![\\a-zA-Z])(ln|exp)(?![a-zA-Z])/g, '\\$1 ');
  }
  if (spec.kind === 'vector' || spec.kind === 'eq' || spec.kind === 'param') {
    // Geometría analítica: funciones sin barra («3cos t», «sen t») y vectores con i, j, k sin gorro.
    s = s.replace(/(?<![\\a-zA-Z])sen(?![a-zA-Z])/g, '\\sin ')
      .replace(/(?<![\\a-zA-Z])(sin|cos|tan|sec|csc|cot)(?![a-zA-Z])/g, '\\$1 ')
      // Coordenadas polares y del espacio: «theta», «phi», «rho» sin barra.
      .replace(/(?<![\\a-zA-Z])(theta|phi|rho)(?![a-zA-Z])/g, '\\$1 ');
  }
  // Vectores con corchetes angulares: «<2, 3, -3>», «⟨2, 3, -3⟩», «\langle … \rangle».
  if (spec.kind === 'vector' || spec.kind === 'param') s = s.replace(/(?:\\left\s*)?(?:\\langle|⟨|<)/g, '(').replace(/(?:\\right\s*)?(?:\\rangle|⟩|>)/g, ')');
  if (spec.kind === 'setLiteral') s = convertSetBraces(s);
  if (spec.kind === 'setExpr' || spec.kind === 'regions') {
    // Diferencia escrita a mano: «A \ B», «A\B» o «A menos B» (como el atajo del editor).
    s = s.replace(/\\(?=\s|\(|[A-Z](?![a-zA-Z]))/g, '\\setminus ').replace(/(?<![\\a-zA-Z])menos(?![a-zA-Z])/gi, '\\setminus ');
    s = convertComplement(s);
  }
  if (spec.kind === 'interval') {
    // «inf», «infinito», «oo» → ∞ ;  «R \ {1}» o «R menos {1}» → ℝ ∖ {1}
    s = s.replace(/(?<![\\a-zA-Z])(infinity|infinito|infty|inf|oo)(?![a-zA-Z])/gi, '\\infty ');
    // Solo una barra seguida de un conjunto entre llaves: «\ » sin más es el espacio de LaTeX («[1,\ 2]»).
    s = s.replace(/\\(?=\s*\{(?![^}]*\\\}))/g, '\\setminus ').replace(/(?<![\\a-zA-Z])menos(?![a-zA-Z])/gi, '\\setminus ');
  }
  if (spec.kind !== 'setExpr' && spec.kind !== 'setLiteral' && spec.kind !== 'regions') s = s.replace(/\*/g, '\\cdot ');
  return s.replace(/\s{2,}/g, ' ').trim();
}

/** Acepta el identificador de la opción o su etiqueta, sin distinguir mayúsculas ni acentos. */
function normalizeChoice(spec: AnswerSpec, text: string): string {
  if (spec.kind !== 'choice') return text;
  // Las opciones con código van entre comillas invertidas: se aceptan con o sin ellas.
  const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^`(.*)`$/, '$1').trim().toLowerCase();
  const t = plain(text);
  // El identificador tiene prioridad: una etiqueta puede coincidir con el identificador de otra opción («d»).
  const hit = spec.options.find(o => plain(o.id) === t) ?? spec.options.find(o => plain(o.label) === t || Object.values(o.langLabel ?? {}).some(x => x !== undefined && plain(x) === t))
    ?? (/^(true|v|si|yes|cierto|verdad)/.test(t) ? spec.options.find(o => plain(o.label).startsWith('verdad'))
      : /^(false|f$|no$|fals)/.test(t) ? spec.options.find(o => plain(o.label).startsWith('fals')) : undefined);
  return hit ? hit.id : text;
}

/** Normaliza todas las entradas de una respuesta. */
export function normalizeInputs(spec: AnswerSpec, inputs: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(inputs)) out[k] = typeof v === 'string' ? normalizeInput(spec, k, v) : String(v);
  return out;
}
