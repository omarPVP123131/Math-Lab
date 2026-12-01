// Glosario de notación: símbolos por tema, símbolos con varios significados y abreviaturas.
//
// Fuente única para la referencia rápida de la web, el modo sin interfaz (CLI, JSON-RPC, MCP),
// docs/glosario.md y los atajos de escritura del editor. tests/glossary.test.ts comprueba que
// toda la notación que aparece en los ejercicios generados está descrita aquí.
import { TOPIC_LABEL, TOPIC_ORDER, type Exercise, type Topic } from './types';

const R = String.raw;

/** Sección del glosario: notación común a todos los temas o la de un tema. */
export type GlossarySection = 'general' | Topic;
export const SECTION_ORDER: readonly GlossarySection[] = ['general', ...TOPIC_ORDER];
export const SECTION_LABEL: Record<GlossarySection, string> = { general: 'Notación común', ...TOPIC_LABEL };

export interface GlossaryEntry {
  id: string;
  section: GlossarySection;
  /** notación tal como aparece en los ejercicios (LaTeX) */
  tex: string;
  /** nombre y lectura */
  name: string;
  /** significado (texto con LaTeX en línea entre $...$) */
  meaning: string;
  /** ejemplo breve de uso en el tema (texto con LaTeX en línea) */
  example?: string;
  /** cómo escribirla en una respuesta; solo para la notación que puede formar parte de una */
  input?: {
    /** palabras que el editor convierte al teclearlas */
    editor?: string[];
    /** tecla del teclado virtual: «Grupo › tecla» */
    key?: string;
    /** formas en texto plano que acepta el modo sin interfaz */
    plain?: string[];
    /** LaTeX resultante */
    latex: string;
  };
  /** comandos de LaTeX que la representan (se usan para detectarla y para comprobar la cobertura) */
  commands?: string[];
  /** patrón sobre el LaTeX del ejercicio, para notación sin comando propio */
  pattern?: RegExp;
  /** patrón sobre el texto del ejercicio (enunciado, pistas y pasos) */
  textPattern?: RegExp;
  /** solo aparece al escribir respuestas, no en los enunciados ni en las soluciones */
  inputOnly?: boolean;
}

/** Palabras que MathLive ya convierte por sí mismo (no se registran como atajos propios). */
export const MATHLIVE_BUILTIN = new Set(['sqrt', 'pi', 'sin', 'cos']);

export const GLOSSARY: readonly GlossaryEntry[] = [
  // ── Notación común ──────────────────────────────────────────────────────────
  {
    id: 'braces', section: 'general', tex: R`\{a, b, c\}`, name: 'Conjunto por extensión (llaves)',
    meaning: 'Conjunto descrito enumerando sus elementos entre llaves. El orden y los elementos repetidos no importan.',
    example: R`$\{1, 2, 3\} = \{3, 1, 2, 2\}$`,
    input: { key: 'Conjuntos › { }', editor: ['{'], plain: ['{1, 2, 3}'], latex: R`\{` },
    commands: [R`\{`, R`\}`, R`\lbrace`, R`\rbrace`],
  },
  {
    id: 'in', section: 'general', tex: R`x \in A`, name: 'Pertenencia',
    meaning: R`$x$ es un elemento de $A$. Se lee «$x$ pertenece a $A$».`,
    example: R`$2 \in \{1, 2, 3\}$; en las raíces, $k \in \{0, 1, 2\}$ indica los valores que toma $k$.`,
    commands: [R`\in`],
  },
  {
    id: 'implies', section: 'general', tex: R`p \Rightarrow q`, name: 'Implicación',
    meaning: 'De lo anterior se deduce lo siguiente. Se lee «implica» o «entonces».',
    example: R`$x^2 = 4 \Rightarrow x \in \{-2, 2\}$`,
    commands: [R`\Rightarrow`],
  },
  {
    id: 'dots', section: 'general', tex: R`1, 2, 3, \dots`, name: 'Puntos suspensivos',
    meaning: 'La lista continúa siguiendo el mismo patrón.',
    example: R`$k = 0, 1, \dots, n - 1$ abarca todos los enteros de $0$ a $n - 1$.`,
    commands: [R`\dots`, R`\cdots`, R`\ldots`],
  },
  {
    id: 'leq', section: 'general', tex: R`a \le b`, name: 'Menor o igual',
    meaning: R`$a$ es menor que $b$ o igual a él. $a < b$ excluye la igualdad.`,
    example: R`$1 \le x \le 5$ admite $x = 1$ y $x = 5$.`,
    commands: [R`\le`, R`\leq`, R`\ge`, R`\geq`],
  },
  {
    id: 'neq', section: 'general', tex: R`a \neq b`, name: 'Distinto',
    meaning: R`$a$ y $b$ no son iguales.`,
    commands: [R`\neq`, R`\ne`],
  },
  {
    id: 'cdot', section: 'general', tex: R`a \cdot b`, name: 'Producto',
    meaning: R`Multiplicación. Entre un número y una letra suele omitirse: $3x = 3 \cdot x$.`,
    input: { key: 'Números y operaciones › ×', plain: ['*'], latex: R`\cdot` },
    commands: [R`\cdot`],
  },

  // ── Álgebra de conjuntos ────────────────────────────────────────────────────
  {
    id: 'builder', section: 'sets', tex: R`\{x \in A \mid P(x)\}`, name: 'Conjunto por comprensión',
    meaning: R`Elementos $x$ de $A$ que cumplen la condición $P(x)$. La barra $\mid$ se lee «tal que».`,
    example: R`$\{x \in \mathbb{Z} \mid x^2 = 4\} = \{-2, 2\}$`,
    commands: [R`\mid`],
  },
  {
    id: 'naturals', section: 'sets', tex: R`\mathbb{N}`, name: 'Números naturales',
    meaning: R`$\mathbb{N} = \{1, 2, 3, \dots\}$. En Math Lab el $0$ no es natural.`,
    example: R`$\{x \in \mathbb{N} \mid x < 4\} = \{1, 2, 3\}$`,
    commands: [R`\mathbb{N}`],
  },
  {
    id: 'integers', section: 'sets', tex: R`\mathbb{Z}`, name: 'Números enteros',
    meaning: R`$\mathbb{Z} = \{\dots, -2, -1, 0, 1, 2, \dots\}$.`,
    example: R`$\{x \in \mathbb{Z} \mid |x| \le 1\} = \{-1, 0, 1\}$`,
    commands: [R`\mathbb{Z}`],
  },
  {
    id: 'connectives', section: 'sets', tex: R`P \text{ y } Q, \quad P \text{ o } Q`, name: 'Conectivos «y», «o»',
    meaning: 'En una condición, «y» exige que se cumplan ambas partes; «o» exige que se cumpla al menos una (o inclusivo).',
    example: R`$\{x \in \mathbb{N} \mid x < 6 \text{ y } x \text{ es par}\} = \{2, 4\}$`,
    textPattern: /\\text\{\s*(y|o)\s*\}/,
  },
  {
    id: 'empty', section: 'sets', tex: R`\varnothing`, name: 'Conjunto vacío',
    meaning: 'Conjunto sin elementos. Es subconjunto de cualquier conjunto.',
    example: R`$\{x \in \mathbb{N} \mid x < 1\} = \varnothing$`,
    input: { editor: ['vacio', 'empty'], key: 'Conjuntos › ∅', plain: ['∅', '{}', 'vacio', 'empty'], latex: R`\varnothing` },
    commands: [R`\varnothing`, R`\emptyset`],
  },
  {
    id: 'universe', section: 'sets', tex: 'U', name: 'Conjunto universo',
    meaning: 'Conjunto que contiene todos los elementos considerados. El complemento se toma respecto de él.',
    example: R`Si $U = \{1, 2, 3, 4\}$ y $A = \{1, 2\}$, entonces $A^{c} = \{3, 4\}$.`,
    input: { key: 'Conjuntos › U', plain: ['U'], latex: 'U' },
    pattern: /(^|[^\\a-zA-Z])U(?![a-zA-Z])/,
  },
  {
    id: 'union', section: 'sets', tex: R`A \cup B`, name: 'Unión',
    meaning: R`Elementos que están en $A$, en $B$ o en ambos.`,
    example: R`$\{1, 2\} \cup \{2, 3\} = \{1, 2, 3\}$`,
    input: { editor: ['cup', 'union'], key: 'Conjuntos › ∪', plain: ['∪', 'union', 'cup'], latex: R`\cup` },
    commands: [R`\cup`],
  },
  {
    id: 'intersection', section: 'sets', tex: R`A \cap B`, name: 'Intersección',
    meaning: R`Elementos que están a la vez en $A$ y en $B$.`,
    example: R`$\{1, 2\} \cap \{2, 3\} = \{2\}$`,
    input: { editor: ['cap', 'inter'], key: 'Conjuntos › ∩', plain: ['∩', 'inter', 'intersection', 'cap'], latex: R`\cap` },
    commands: [R`\cap`],
  },
  {
    id: 'difference', section: 'sets', tex: R`A \setminus B`, name: 'Diferencia',
    meaning: R`Elementos de $A$ que no están en $B$. También se escribe $A - B$.`,
    example: R`$\{1, 2, 3\} \setminus \{2\} = \{1, 3\}$`,
    input: { editor: ['menos', 'setminus'], key: 'Conjuntos › ∖', plain: ['∖', '-', 'minus', 'setminus'], latex: R`\setminus` },
    commands: [R`\setminus`],
  },
  {
    id: 'symdiff', section: 'sets', tex: R`A \triangle B`, name: 'Diferencia simétrica',
    meaning: R`Elementos que están en exactamente uno de los dos conjuntos: $A \triangle B = (A \setminus B) \cup (B \setminus A)$.`,
    example: R`$\{1, 2\} \triangle \{2, 3\} = \{1, 3\}$`,
    input: { editor: ['delta'], key: 'Conjuntos › △', plain: ['△', 'delta', 'symdiff'], latex: R`\triangle` },
    commands: [R`\triangle`],
  },
  {
    id: 'complement', section: 'sets', tex: R`A^{c}`, name: 'Complemento',
    meaning: R`Elementos del universo que no están en $A$: $A^{c} = U \setminus A$. También se escribe $A'$ o $\overline{A}$.`,
    example: R`$(A \cup B)^{c} = A^{c} \cap B^{c}$ (ley de De Morgan)`,
    input: { editor: ['comp'], key: 'Conjuntos › Xᶜ', plain: ["A'", 'A^c', 'Aᶜ'], latex: '^{c}' },
    pattern: /\^\{?c\}?(?![a-z])/,
  },
  {
    id: 'subset', section: 'sets', tex: R`A \subseteq B`, name: 'Inclusión',
    meaning: R`Todo elemento de $A$ está en $B$. Se lee «$A$ es subconjunto de $B$».`,
    example: R`$\{1\} \subseteq \{1, 2\}$ y también $\{1, 2\} \subseteq \{1, 2\}$.`,
    commands: [R`\subseteq`],
  },
  {
    id: 'propersubset', section: 'sets', tex: R`A \subsetneq B`, name: 'Inclusión estricta',
    meaning: R`$A \subseteq B$ y $A \neq B$: $B$ tiene algún elemento que no está en $A$. Se lee «$A$ es subconjunto propio de $B$».`,
    example: R`$\{1\} \subsetneq \{1, 2\}$, pero no $\{1, 2\} \subsetneq \{1, 2\}$.`,
    commands: [R`\subsetneq`],
  },
  {
    id: 'cardinality', section: 'sets', tex: R`|A|`, name: 'Cardinalidad',
    meaning: R`Número de elementos de $A$. También se escribe $n(A)$ o $\#A$.`,
    example: R`$|\{a, b, c\}| = 3$; $|A \cup B| = |A| + |B| - |A \cap B|$`,
    pattern: /\|\s*(?:\\mathcal|[A-Z])/,
  },
  {
    id: 'abs', section: 'sets', tex: R`|x - a|`, name: 'Valor absoluto',
    meaning: R`Distancia entre $x$ y $a$ en la recta numérica. $|x - a| < r$ equivale a $a - r < x < a + r$.`,
    example: R`$\{x \in \mathbb{Z} \mid |x - 1| \le 2\} = \{-1, 0, 1, 2, 3\}$`,
    pattern: /\|\s*-?[a-z]/,
  },
  {
    id: 'cartesian', section: 'sets', tex: R`A \times B`, name: 'Producto cartesiano',
    meaning: R`Conjunto de todos los pares ordenados $(a, b)$ con $a \in A$ y $b \in B$. Tiene $|A|\,|B|$ elementos.`,
    example: R`$\{1, 2\} \times \{x\} = \{(1, x), (2, x)\}$`,
    input: { key: 'Conjuntos › ×', latex: R`\times` },
    commands: [R`\times`],
  },
  {
    id: 'pair', section: 'sets', tex: R`(a, b)`, name: 'Par ordenado',
    meaning: R`Pareja en la que el orden importa: $(1, 2) \neq (2, 1)$. En las respuestas se escribe entre paréntesis.`,
    input: { key: 'Conjuntos › ( )', plain: ['(1, 2)'], latex: '(' },
    pattern: /\(\s*-?\w+\s*,\s*-?\w+\s*\)/,
  },
  {
    id: 'powerset', section: 'sets', tex: R`\mathcal{P}(A)`, name: 'Conjunto potencia',
    meaning: R`Conjunto de todos los subconjuntos de $A$, incluidos $\varnothing$ y el propio $A$. Tiene $2^{|A|}$ elementos.`,
    example: R`$\mathcal{P}(\{1, 2\}) = \{\varnothing, \{1\}, \{2\}, \{1, 2\}\}$`,
    commands: [R`\mathcal{P}`],
  },
  {
    id: 'membership', section: 'sets', tex: R`\mathbf{1},\ \mathbf{0}`, name: 'Tabla de pertenencia',
    meaning: R`En cada fila, $\mathbf{1}$ indica que el elemento está en el conjunto de la columna y $\mathbf{0}$ que no está. Dos expresiones son iguales si sus columnas coinciden en todas las filas.`,
    commands: [R`\mathbf`],
  },
  {
    id: 'mapsto', section: 'sets', tex: R`k \mapsto f(k)`, name: 'Asignación',
    meaning: R`Al valor $k$ le corresponde $f(k)$. Se usa al sustituir valores uno a uno.`,
    example: R`$1 \mapsto 3,\ 2 \mapsto 5$ para $f(k) = 2k + 1$.`,
    commands: [R`\mapsto`],
  },
  {
    id: 'overline-set', section: 'sets', tex: R`\overline{A}`, name: 'Complemento (barra)',
    meaning: R`Otra forma de escribir el complemento $A^{c}$. Se acepta en las respuestas.`,
    input: { key: 'Conjuntos › X̄', latex: R`\overline{` },
    inputOnly: true,
  },

  // ── Números complejos ───────────────────────────────────────────────────────
  {
    id: 'complexes', section: 'complex', tex: R`\mathbb{C}`, name: 'Números complejos',
    meaning: R`Conjunto de los números $a + bi$ con $a$ y $b$ reales.`,
    example: R`Resolver «en $\mathbb{C}$» significa admitir soluciones no reales.`,
    commands: [R`\mathbb{C}`],
  },
  {
    id: 'imaginary', section: 'complex', tex: 'i', name: 'Unidad imaginaria',
    meaning: R`Número que cumple $i^2 = -1$.`,
    example: R`$i^3 = -i$, $i^4 = 1$: las potencias de $i$ se repiten cada cuatro.`,
    input: { key: 'Números complejos › i', plain: ['i'], latex: 'i' },
    pattern: /(^|[^a-zA-Z\\])i(?![a-zA-Z])/,
  },
  {
    id: 'binomial', section: 'complex', tex: R`z = a + bi`, name: 'Forma binómica',
    meaning: R`$a$ es la parte real y $b$ la parte imaginaria, ambas números reales. Es la forma pedida cuando el enunciado dice «forma binómica».`,
    example: R`$\dfrac{1}{i} = -i = 0 + (-1)i$`,
    textPattern: /binómica/i,
  },
  {
    id: 'reim', section: 'complex', tex: R`\operatorname{Re} z,\ \operatorname{Im} z`, name: 'Parte real y parte imaginaria',
    meaning: R`Si $z = a + bi$, $\operatorname{Re} z = a$ e $\operatorname{Im} z = b$. La parte imaginaria es el número real $b$, sin la $i$.`,
    example: R`$\operatorname{Im}(3 - 2i) = -2$`,
    commands: [R`\operatorname{Re}`, R`\operatorname{Im}`],
  },
  {
    id: 'conjugate', section: 'complex', tex: R`\overline{z}`, name: 'Conjugado',
    meaning: R`$\overline{a + bi} = a - bi$. Cumple $z\,\overline{z} = |z|^2$, por eso al dividir se multiplica por el conjugado del denominador.`,
    example: R`$\overline{2 + 3i} = 2 - 3i$`,
    input: { editor: ['conj'], key: 'Números complejos › z̄', latex: R`\overline{` },
    commands: [R`\overline`, R`\bar`],
  },
  {
    id: 'modulus', section: 'complex', tex: R`|z|`, name: 'Módulo',
    meaning: R`Distancia del origen al punto $z$: $|a + bi| = \sqrt{a^2 + b^2}$. Para un número real coincide con el valor absoluto.`,
    example: R`$|3 + 4i| = 5$`,
    input: { key: 'Números complejos › |z|', latex: R`\left|` },
    pattern: /\|/,
  },
  {
    id: 'argument', section: 'complex', tex: R`\theta`, name: 'Argumento',
    meaning: R`Ángulo que forma el segmento del origen a $z$ con el eje real positivo, medido en radianes. También se escribe $\arg z$. Está determinado salvo múltiplos de $2\pi$.`,
    example: R`El argumento de $i$ es $\tfrac{\pi}{2}$.`,
    commands: [R`\theta`],
  },
  {
    id: 'reference', section: 'complex', tex: R`\alpha`, name: 'Ángulo de referencia',
    meaning: R`Ángulo agudo entre el segmento y el eje real: $\alpha = \arctan\left|\tfrac{b}{a}\right|$. El argumento se obtiene de $\alpha$ según el cuadrante.`,
    example: R`En el cuadrante II, $\theta = \pi - \alpha$.`,
    commands: [R`\alpha`],
  },
  {
    id: 'varphi', section: 'complex', tex: R`\varphi`, name: 'Argumento auxiliar',
    meaning: R`Argumento de un número distinto de $z$, por ejemplo el del número $w = R\,e^{i\varphi}$ del que se extraen raíces.`,
    commands: [R`\varphi`],
  },
  {
    id: 'pi', section: 'complex', tex: R`\pi`, name: 'Pi (ángulos en radianes)',
    meaning: R`Los ángulos se miden en radianes: $\pi$ radianes equivalen a $180^{\circ}$. En las respuestas también se aceptan grados.`,
    example: R`$\tfrac{\pi}{6} = 30^{\circ}$, $\tfrac{3\pi}{4} = 135^{\circ}$`,
    input: { editor: ['pi'], key: 'Números y operaciones › π', plain: ['pi', 'π'], latex: R`\pi` },
    commands: [R`\pi`],
  },
  {
    id: 'degrees', section: 'complex', tex: R`30^{\circ}`, name: 'Grados',
    meaning: R`Ángulo en grados sexagesimales; $360^{\circ}$ equivale a $2\pi$.`,
    input: { key: 'Números y operaciones › °', plain: ['30°'], latex: R`^{\circ}` },
    commands: [R`\circ`],
    inputOnly: true,
  },
  {
    id: 'trig', section: 'complex', tex: R`r(\cos\theta + i \sin\theta)`, name: 'Forma trigonométrica (polar)',
    meaning: R`Expresa $z$ mediante su módulo $r$ y su argumento $\theta$. $\sin$ es el seno (en español también $\operatorname{sen}$) y $\cos$ el coseno.`,
    example: R`$1 + i = \sqrt{2}\left(\cos\tfrac{\pi}{4} + i \sin\tfrac{\pi}{4}\right)$`,
    input: { editor: ['cos', 'sin'], key: 'Números complejos › cos, sin', plain: ['cos(pi/4)', 'sin(pi/4)'], latex: R`\cos` },
    commands: [R`\cos`, R`\sin`],
  },
  {
    id: 'cis', section: 'complex', tex: R`r \operatorname{cis} \theta`, name: 'Forma polar abreviada',
    meaning: R`$\operatorname{cis}\theta$ abrevia $\cos\theta + i\sin\theta$.`,
    example: R`$2 \operatorname{cis} \tfrac{\pi}{3} = 1 + \sqrt{3}\,i$`,
    input: { editor: ['cis'], key: 'Números complejos › cis', plain: ['2cis(pi/3)'], latex: R`\operatorname{cis}` },
    commands: [R`\operatorname{cis}`],
    inputOnly: true,
  },
  {
    id: 'exponential', section: 'complex', tex: R`r e^{i\theta}`, name: 'Forma exponencial',
    meaning: R`Por la fórmula de Euler, $e^{i\theta} = \cos\theta + i\sin\theta$; equivale a la forma polar.`,
    example: R`$e^{i\pi} = -1$`,
    input: { key: 'Números complejos › e^□', plain: ['2e^(i pi/3)'], latex: 'e^{' },
    pattern: /e\^\{/,
  },
  {
    id: 'congruence', section: 'complex', tex: R`\theta \equiv \theta' \pmod{2\pi}`, name: 'Congruencia de ángulos',
    meaning: R`Los dos ángulos difieren en un múltiplo entero de $2\pi$, por lo que indican la misma dirección. «mod» abrevia «módulo».`,
    example: R`$\tfrac{9\pi}{4} \equiv \tfrac{\pi}{4} \pmod{2\pi}$`,
    commands: [R`\equiv`, R`\pmod`],
  },
  {
    id: 'arctan', section: 'complex', tex: R`\arctan x`, name: 'Arcotangente',
    meaning: R`Ángulo entre $-\tfrac{\pi}{2}$ y $\tfrac{\pi}{2}$ cuya tangente es $x$. Por sí sola no determina el argumento: hay que tener en cuenta el cuadrante.`,
    commands: [R`\arctan`],
  },
  {
    id: 'root', section: 'complex', tex: R`\sqrt[n]{w}`, name: 'Raíz n-ésima',
    meaning: R`Todo número complejo no nulo tiene exactamente $n$ raíces $n$-ésimas distintas, con el mismo módulo $\sqrt[n]{R}$ y argumentos separados por $\tfrac{2\pi}{n}$.`,
    input: { key: 'Números complejos › ⁿ√', latex: R`\sqrt[` },
    pattern: /\\sqrt\[/,
  },
  {
    id: 'thetak', section: 'complex', tex: R`\theta_k`, name: 'Argumento de la raíz k',
    meaning: R`Argumento de la $k$-ésima raíz: $\theta_k = \tfrac{\varphi + 2k\pi}{n}$, con $k = 0, 1, \dots, n - 1$.`,
    pattern: /\\theta_\{?[k0-9]/,
  },
  {
    id: 'discriminant', section: 'complex', tex: R`\Delta`, name: 'Discriminante',
    meaning: R`$\Delta = b^2 - 4ac$ en la ecuación $az^2 + bz + c = 0$, cuyas soluciones son $z = \dfrac{-b \pm \sqrt{\Delta}}{2a}$.`,
    example: R`Si $\Delta < 0$, las soluciones son complejas conjugadas.`,
    commands: [R`\Delta`],
  },
  {
    id: 'pm', section: 'complex', tex: R`a \pm b`, name: 'Más-menos',
    meaning: R`Abrevia dos valores: $a + b$ y $a - b$. En una respuesta, $-1 \pm i$ equivale a escribir $-1 + i,\ -1 - i$.`,
    input: { editor: ['pm'], key: 'Números y operaciones › ±', plain: ['±', '+-', '+/-'], latex: R`\pm` },
    commands: [R`\pm`, R`\mp`],
  },
];

/** Símbolos que cambian de significado según el tema. */
export interface AmbiguousSymbol {
  /** grafía común (LaTeX) */
  tex: string;
  uses: { section: GlossarySection; tex: string; meaning: string }[];
  /** cómo distinguir los significados */
  tip: string;
}

export const AMBIGUOUS: readonly AmbiguousSymbol[] = [
  {
    tex: R`|\;\cdot\;|`,
    uses: [
      { section: 'sets', tex: R`|A|`, meaning: 'Cardinalidad: número de elementos de un conjunto.' },
      { section: 'sets', tex: R`|x - a|`, meaning: 'Valor absoluto de un número real (en las condiciones de los conjuntos por comprensión).' },
      { section: 'complex', tex: R`|z|`, meaning: 'Módulo de un número complejo.' },
    ],
    tip: 'Lo decide lo que está entre las barras: un conjunto, un número real o un número complejo. El módulo de un número real es su valor absoluto.',
  },
  {
    tex: R`\overline{\phantom{x}}`,
    uses: [
      { section: 'sets', tex: R`\overline{A}`, meaning: R`Complemento de un conjunto (igual que $A^{c}$).` },
      { section: 'complex', tex: R`\overline{z}`, meaning: 'Conjugado de un número complejo.' },
    ],
    tip: 'Sobre una letra mayúscula que nombra un conjunto es el complemento; sobre un número complejo, el conjugado.',
  },
  {
    tex: R`\triangle,\ \Delta`,
    uses: [
      { section: 'sets', tex: R`A \triangle B`, meaning: 'Diferencia simétrica: operación entre dos conjuntos.' },
      { section: 'complex', tex: R`\Delta`, meaning: 'Discriminante de una ecuación de segundo grado: un número.' },
    ],
    tip: 'La diferencia simétrica siempre aparece entre dos conjuntos; el discriminante aparece solo, como un número.',
  },
];

/** Abreviaturas que aparecen en los ejercicios, en las soluciones o en los identificadores. */
export interface Abbreviation {
  abbr: string;
  /** forma completa */
  full: string;
  /** cómo se interpreta al resolver */
  usage: string;
  section: GlossarySection;
}

export const ABBREVIATIONS: readonly Abbreviation[] = [
  { abbr: 'c-…, s-…', full: 'números complejos, álgebra de conjuntos', usage: 'Prefijo del tipo de ejercicio en los identificadores `tipo/dificultad/semilla` (por ejemplo, `s-ext/2/1`: tipo `s-ext`, dificultad 2, semilla 1). El catálogo describe todos los tipos.', section: 'general' },
  { abbr: '1, 2, 3', full: 'Básico, Intermedio, Avanzado', usage: 'Nivel de dificultad en los identificadores y en el modo sin interfaz.', section: 'general' },
  { abbr: 'U', full: 'universo', usage: 'Conjunto respecto del cual se calcula el complemento.', section: 'sets' },
  { abbr: 'c (en $A^{c}$)', full: 'complemento', usage: R`$A^{c}$, $A'$ y $\overline{A}$ significan lo mismo y se aceptan en las respuestas.`, section: 'sets' },
  { abbr: R`$\mathcal{P}$`, full: 'conjunto potencia (conjunto de las partes)', usage: R`$\mathcal{P}(A)$ reúne todos los subconjuntos de $A$.`, section: 'sets' },
  { abbr: 'Re, Im', full: 'parte real, parte imaginaria', usage: R`$\operatorname{Re}(a + bi) = a$, $\operatorname{Im}(a + bi) = b$.`, section: 'complex' },
  { abbr: 'cis', full: 'coseno más i por seno', usage: R`$\operatorname{cis}\theta = \cos\theta + i\sin\theta$. Una respuesta escrita así se reconoce, pero si se pide la forma binómica se califica como parcialmente correcta.`, section: 'complex' },
  { abbr: 'sin, cos', full: 'seno, coseno', usage: R`La notación matemática escribe $\sin$; en español es habitual $\operatorname{sen}$. Significan lo mismo.`, section: 'complex' },
  { abbr: 'arctan', full: 'arcotangente', usage: 'Da el ángulo de referencia; el argumento depende además del cuadrante.', section: 'complex' },
  { abbr: 'mod', full: 'módulo (congruencia)', usage: R`$\theta \equiv \theta' \pmod{2\pi}$: los ángulos difieren en un múltiplo de $2\pi$. No confundir con el módulo $|z|$ de un número complejo.`, section: 'complex' },
  { abbr: 'I, II, III, IV', full: 'cuadrantes primero a cuarto', usage: 'I: parte real e imaginaria positivas; II: real negativa e imaginaria positiva; III: ambas negativas; IV: real positiva e imaginaria negativa.', section: 'complex' },
];

// ── Consultas ─────────────────────────────────────────────────────────────────

export const entriesIn = (s: GlossarySection): GlossaryEntry[] => GLOSSARY.filter(e => e.section === s);
export const abbreviationsIn = (s: GlossarySection): Abbreviation[] => ABBREVIATIONS.filter(a => a.section === s);
export const ambiguousIn = (s: GlossarySection): AmbiguousSymbol[] => AMBIGUOUS.filter(a => a.uses.some(u => u.section === s));

/** Atajos de escritura propios del editor (palabra → LaTeX), derivados del glosario. */
export const EDITOR_SHORTCUTS: Readonly<Record<string, string>> = Object.fromEntries(
  GLOSSARY.flatMap(e => (e.input?.editor ?? [])
    .filter(w => /^[a-z]+$/.test(w) && !MATHLIVE_BUILTIN.has(w))
    .map(w => [w, e.input!.latex.endsWith('{') ? e.input!.latex + '#?}' : e.input!.latex])),
);

/** Texto y LaTeX de un ejercicio, separados: el LaTeX incluye las fórmulas en línea del texto. */
export function exerciseSources(ex: Exercise): { text: string; math: string } {
  const texts = [ex.prompt, ...(ex.given ?? []), ...ex.hints, ...ex.steps.map(s => s.text)];
  if (ex.answer.kind === 'choice') texts.push(...ex.answer.options.map(o => o.label));
  const inline = texts.flatMap(t => [...t.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const math = [...inline, ex.display ?? '', ex.answerTex, ...ex.steps.map(s => s.math ?? '')].join('\n')
    // La especificación de columnas de una tabla ({cc|cc}) no es notación del ejercicio.
    .replace(/\\begin\{array\}\{[^}]*\}/g, '\\begin{array}');
  return { text: texts.join('\n') + '\n' + math, math };
}

/** Comandos de LaTeX de un fragmento; \mathbb, \mathcal y \operatorname se identifican con su argumento. */
export function latexCommands(tex: string): string[] {
  return [...tex.matchAll(/\\(?:mathbb|mathcal|operatorname)\{[A-Za-z]+\}|\\[a-zA-Z]+|\\[{}]/g)].map(m => m[0]);
}

const hasCommand = (math: string, cmd: string) =>
  latexCommands(math).includes(cmd);

/** ¿Aparece esta notación en el ejercicio? */
export function appearsIn(e: GlossaryEntry, src: { text: string; math: string }): boolean {
  if (e.inputOnly) return false;
  return (e.commands ?? []).some(c => hasCommand(src.math, c))
    || (e.pattern?.test(src.math) ?? false)
    || (e.textPattern?.test(src.text) ?? false);
}

/** Notación que aparece en un ejercicio: primero la de su tema y después la común. */
export function notationIn(ex: Exercise, topic?: Topic): GlossaryEntry[] {
  const src = exerciseSources(ex);
  const order: GlossarySection[] = topic ? [topic, 'general'] : SECTION_ORDER.slice(1).concat('general');
  return order.flatMap(s => entriesIn(s).filter(e => appearsIn(e, src)));
}
