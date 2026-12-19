// Descripción de los campos de respuesta de cada tipo de AnswerSpec.
// La comparten la interfaz web (etiquetas y ejemplos en LaTeX) y el modo sin interfaz
// (formato esperado y ejemplos en texto plano).
/** Nombre de cada base en las respuestas de número en otra base. */
export const BASE_NAME: Record<number, string> = { 2: 'binario', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
import { PolyExp } from '../core/numbers/polyexp';
import { RatFn } from '../core/numbers/ratfn';
import type { AnswerSpec, ProofPart } from './types';

export interface FieldDef {
  /** clave con la que se envía el valor ('main', 'r', 't') */
  key: string;
  /** etiqueta (texto con $LaTeX$ en línea) */
  label: string;
  /** marcador del editor (LaTeX) */
  placeholder: string;
  /** ejemplos de respuestas con formato válido (LaTeX, uno por elemento) */
  examples: string[];
  /** indicación breve para personas (texto + $LaTeX$) */
  help: string;
  /** formato esperado, en texto llano, para clientes sin interfaz */
  format: string;
  /** ejemplos en texto plano aceptados por el normalizador */
  plainExamples: string[];
}

export function answerFields(a: AnswerSpec): FieldDef[] {
  switch (a.kind) {
    case 'complex': return [{
      key: 'main', label: 'Tu respuesta', placeholder: 'a+bi',
      examples: ['3-2i', '\\frac{3}{5}+\\frac{4}{5}i', '\\sqrt{3}+i'],
      help: a.form === 'binomial' ? 'Una parte real y una imaginaria, simplificadas. Se admiten fracciones y raíces.' : 'Cualquier forma equivalente.',
      format: a.form === 'binomial'
        ? 'Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado).'
        : 'Un número complejo en cualquier forma equivalente.',
      plainExamples: ['3 - 2i', '3/5 + 4/5 i', '\\frac{3}{5}+\\frac{4}{5}i', 'sqrt(3) + i', '-1 + √3 i'],
    }];
    case 'complexList': return [a.form === 'any' ? {
      // Raíces de un polinomio: enteras, fraccionarias, con radicales o complejas, en cualquier forma exacta.
      key: 'main', label: a.label ?? 'Soluciones', placeholder: 'x_1,\\ x_2,\\ \\ldots',
      examples: ['-2,\\ \\frac{1}{3},\\ 1\\pm\\sqrt{2}', '3,\\ 1\\pm 2i'],
      help: 'Valores exactos separados por comas, sin repetir; $\\pm$ abrevia un par.',
      format: 'Todos los valores distintos, exactos, separados por comas: enteros, fracciones (3/2), radicales (sqrt(2)) o complejos (a + bi). Se admite ± para abreviar pares. El orden no importa; no repita valores aunque la raíz sea múltiple.',
      plainExamples: ['-2, 1/3, 1 ± sqrt(2)', '3, 1 + 2i, 1 - 2i', '-1/2, \\frac{5}{2}'],
    } : {
      key: 'main', label: a.label ?? 'Soluciones', placeholder: 'z_1,\\ z_2',
      examples: ['2+3i,\\ 2-3i', '2\\pm 3i'],
      help: 'Sepárelas con comas; $\\pm$ abrevia un par de soluciones.',
      format: 'Todas las soluciones separadas por comas, cada una en forma binómica a + bi. Se admite ± para abreviar pares de soluciones. El orden no importa; no repita soluciones.',
      plainExamples: ['2 + 3i, 2 - 3i', '2 ± 3i', '2 \\pm 3i', '-1/2, 3i'],
    }];
    case 'polar': return [
      { key: 'r', label: 'Módulo $r$', placeholder: 'r', examples: ['2\\sqrt{2}', '\\frac{3}{2}'], help: 'Valor exacto.',
        format: 'El módulo exacto (entero, fracción o radical).', plainExamples: ['2', '2sqrt(2)', '2\\sqrt{2}', '3/2'] },
      { key: 't', label: 'Argumento $\\theta$', placeholder: '\\theta', examples: ['\\frac{3\\pi}{4}', '135^{\\circ}'], help: 'En radianes o en grados; cualquier ángulo equivalente.',
        format: 'Un argumento en radianes (múltiplo de π) o en grados con °. Se acepta cualquier representante módulo 2π.',
        plainExamples: ['3pi/4', '\\frac{3\\pi}{4}', '-5π/4', '135°'] },
    ];
    case 'roots': return [
      { key: 'r', label: 'Módulo común $r$', placeholder: 'r', examples: ['2', '\\sqrt{2}'], help: 'Valor exacto.',
        format: 'El módulo común de todas las raíces (exacto).', plainExamples: ['2', 'sqrt(2)', '2sqrt(2)'] },
      { key: 't', label: 'Argumentos $\\theta_k$', placeholder: '\\theta_0,\\ \\theta_1',
        examples: ['\\frac{\\pi}{6},\\ \\frac{5\\pi}{6},\\ \\frac{3\\pi}{2}'], help: 'Sepárelos con comas, en cualquier orden.',
        format: 'Los n argumentos separados por comas, en radianes o grados. Cada uno se compara módulo 2π; el orden no importa.',
        plainExamples: ['pi/6, 5pi/6, 3pi/2', '30°, 150°, 270°'] },
    ];
    case 'setLiteral': return [{
      key: 'main', label: 'Conjunto', placeholder: '\\{\\,\\}', examples: ['\\{1, 4, 7\\}', '\\varnothing', '\\{(1,a),\\ (2,b)\\}'],
      help: 'Elementos entre llaves, en cualquier orden. Para el vacío, $\\varnothing$.',
      format: 'Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b).',
      plainExamples: ['{1, 4, 7}', '\\{1, 4, 7\\}', '∅', '{}', '{(1,a), (2,b)}', '{∅, {1}}'],
    }];
    case 'setExpr': return a.minimal === false ? [{
      key: 'main', label: 'Expresión de la región', placeholder: 'A\\cup B', examples: ['A\\cap B^{c}', '(A\\cup B)\\setminus C'],
      help: 'Cualquier expresión que describa exactamente la región sombreada. $U$ es el universo.',
      format: `Una expresión de conjuntos con las variables ${a.vars.join(', ')} que describa exactamente la región sombreada. Se acepta cualquier expresión equivalente. Operadores: ∪, ∩, \\ o - (diferencia), △, complemento (A' o A^c), paréntesis.`,
      plainExamples: ["A ∩ B'", 'A \\cap B^{c}', '(A ∪ B) \\ C', 'A △ B'],
    }] : [{
      key: 'main', label: 'Expresión simplificada', placeholder: 'A\\cup B', examples: ['A\\cap B^{c}', '(A\\cup B)^{c}'],
      help: 'La expresión equivalente más corta. $U$ es el universo.',
      format: `Una expresión de conjuntos con las variables ${a.vars.join(', ')}, equivalente a la dada y con el menor número de apariciones de variables. Operadores: ∪, ∩, \\ o - (diferencia), △, complemento (A' o A^c), paréntesis.`,
      plainExamples: ["A ∩ B'", 'A \\cap B^{c}', 'A cap B^c', '(A ∪ B)^c'],
    }];
    case 'regions': return [{
      key: 'main', label: 'Regiones', placeholder: '', examples: [],
      help: 'Seleccione en el diagrama todas las regiones que forman el conjunto.',
      format: `Las regiones del diagrama que forman el conjunto, separadas por comas. Cada región se escribe con un código de ${a.vars.length} cifras, una por conjunto en el orden ${a.vars.join(', ')} (1 dentro, 0 fuera; p. ej. ${a.vars.length === 2 ? '10 = solo en ' + a.vars[0] : '110 = en A y B, fuera de C'}), o como intersección de todos los conjuntos o sus complementos (p. ej. ${a.vars.length === 2 ? "A ∩ B'" : "A ∩ B ∩ C'"}). Cada elemento debe ser una sola región.`,
      plainExamples: a.vars.length === 2 ? ['10, 01', "A ∩ B', A' ∩ B", '11'] : ['100, 110', "A ∩ B ∩ C', A ∩ B' ∩ C'", '111, 000'],
    }];
    case 'interval': return [{
      key: 'main', label: a.label ?? 'Conjunto', placeholder: '[a,\\ b)',
      examples: ['[2,\\ \\infty)', '(-\\infty,\\ 1)\\cup(1,\\ \\infty)', '\\mathbb{R}\\setminus\\{3\\}'],
      help: 'Notación de intervalos: $[\\;]$ incluye el extremo y $(\\;)$ lo excluye; junto a $\\infty$ va siempre paréntesis. Una varios con $\\cup$.',
      format: 'Un subconjunto de ℝ en notación de intervalos: [a, b], (a, b), [a, b) o (a, b]. -∞ y ∞ (escriba inf o ∞) van siempre con paréntesis. Una varios intervalos con ∪ (o U) y escriba los puntos aislados entre llaves, p. ej. {3}. También se aceptan ℝ (o R), ℝ \\ {a, b} y ∅. Los extremos son exactos: enteros o fracciones como 3/2.',
      plainExamples: ['[2, inf)', '(-inf, 1) U (1, inf)', 'R \\ {3}', '[-1/2, 4]', '(-∞, 0] ∪ [4, ∞)', '∅'],
    }];
    case 'integer': return [{
      key: 'main', label: a.label ?? 'Respuesta', placeholder: a.label ? '' : 'n', examples: ['42'], help: 'Un número entero.',
      format: 'Un número entero.', plainExamples: ['42'],
    }];
    case 'number': return [{
      key: 'main', label: a.label ?? 'Respuesta', placeholder: '',
      examples: ['42', '-\\frac{7}{2}', '0.25'],
      help: 'Un número exacto: entero, fracción o decimal finito.',
      format: 'Un número exacto: entero, fracción (p. ej. -7/2) o decimal con punto (p. ej. 0.25). Los decimales periódicos se escriben como fracción.',
      plainExamples: ['42', '-7/2', '\\frac{-7}{2}', '0.25'],
    }];
    case 'poly': return [{
      key: 'main', label: a.label ?? `Expresión en $${a.variable}$`, placeholder: a.variable,
      examples: [`4${a.variable}-1`, `\\frac{${a.variable}+5}{2}`, `3(${a.variable}-1)+7`],
      help: a.expanded ? `El desarrollo completo: una suma de términos en $${a.variable}$, sin paréntesis que contengan $${a.variable}$.` : `Una expresión en $${a.variable}$; cualquier forma equivalente es válida.`,
      format: a.expanded ? `El polinomio desarrollado en la variable ${a.variable}: una suma de términos con coeficientes exactos (enteros o fracciones), en cualquier orden y sin paréntesis que contengan ${a.variable} (p. ej. 8${a.variable}^3 - 12${a.variable}^2 + 6${a.variable} - 1).` : `Una expresión polinómica en la variable ${a.variable} con coeficientes exactos (enteros o fracciones). Se acepta cualquier forma equivalente, desarrollada o no, y opcionalmente precedida de «${a.seq ? `${a.seq}_${a.variable} =` : `f(${a.variable}) =`}».`,
      plainExamples: [`4${a.variable} - 1`, `(${a.variable} + 5)/2`, `3(${a.variable} - 1) + 7`, `${a.seq ?? 'a'}_${a.variable} = 4${a.variable} - 1`],
    }];
    case 'nexpr': {
      const v = a.variable, name = `${a.seq ?? 'a'}_${v}`;
      if (a.target instanceof RatFn) return [{
        key: 'main', label: a.label ?? `Expresión en $${v}$`, placeholder: v,
        examples: [`\\frac{6}{3${v}-1}`, `\\frac{${v}}{2${v}+4}`, `\\frac{1}{2}\\cdot\\frac{1}{${v}+1}`],
        help: `Una expresión en $${v}$, normalmente una fracción con $${v}$ en el denominador; cualquier forma equivalente es válida.`,
        format: `Una expresión en la variable ${v} con números exactos, operaciones y fracciones que pueden tener ${v} en el denominador (p. ej. 6/(3${v} - 1)). Se acepta cualquier forma equivalente, opcionalmente precedida de «${name} =». Se compara por sus valores exactos para ${v} = 1, …, 10, 15 y 20.`,
        plainExamples: [`6/(3${v} - 1)`, `${v}/(2${v} + 4)`, `${name} = 1/(${v}*(${v} + 1))`],
      }];
      if (a.target instanceof PolyExp) return [{
        key: 'main', label: a.label ?? `Expresión en $${v}$`, placeholder: v,
        examples: a.target.isPoly() ? [`\\frac{${v}(${v}+1)}{2}`, `(${v}+1)^{2}`, `${v}^{2}+3${v}+2`] : [`3\\cdot 2^{${v}}-1`, `(${v}-1)2^{${v}+1}+2`, `7\\cdot 7^{${v}}-1`],
        help: a.target.isPoly() ? `Una expresión polinómica en $${v}$, factorizada o desarrollada; cualquier forma equivalente es válida.` : `Una expresión en $${v}$ que puede combinar polinomios y potencias como $2^{${v}+1}$; cualquier forma equivalente es válida.`,
        format: `Una expresión en la variable ${v} con números exactos, productos, fracciones y potencias cuyo exponente puede depender de ${v} (p. ej. ${a.target.isPoly() ? `${v}(${v}+1)(2${v}+1)/6` : `(${v}-1)*2^(${v}+1) + 2`}). Se acepta cualquier forma equivalente, factorizada o desarrollada. Se compara por sus valores exactos para ${v} = 1, …, 10, 15 y 20.`,
        plainExamples: a.target.isPoly() ? [`${v}(${v}+1)/2`, `(${v}+1)^2`, `${v}^2 + 3${v} + 2`] : [`3*2^${v} - 1`, `(${v}-1)*2^(${v}+1) + 2`, `7*7^${v} - 1`],
      }];
      return [{
        key: 'main', label: a.label ?? `Expresión en $${v}$`, placeholder: v,
        examples: [`3\\cdot 2^{${v}-1}`, `5\\left(\\frac{1}{2}\\right)^{${v}}`, `\\frac{2^{${v}}-1}{3}`],
        help: `Una expresión en $${v}$ con potencias como $2^{${v}-1}$; cualquier forma equivalente es válida.`,
        format: `Una expresión en la variable ${v} con números exactos y potencias cuyo exponente puede depender de ${v} (p. ej. 3*2^(${v}-1)). Se acepta cualquier forma equivalente, opcionalmente precedida de «${name} =». Se compara por sus valores exactos para ${v} = 1, …, 10, 15 y 20.`,
        plainExamples: [`3*2^(${v}-1)`, `5*(1/2)^${v}`, `(2^${v} - 1)/3`, `${name} = 3*2^(${v}-1)`],
      }];
    }
    case 'fx': {
      const v = a.variable;
      return [{
        key: 'main', label: a.label ?? (a.upToConstant ? 'Primitiva' : `Expresión en $${v}$`), placeholder: v,
        examples: a.upToConstant ? [`\\frac{${v}^{3}}{3}+C`, `-\\frac{1}{6(2+${v}^{3})^{2}}`] : [`e^{3${v}}\\left(3${v}^{2}+2${v}\\right)`, `\\frac{1-\\ln ${v}}{${v}^{2}}`, `2^{${v}^{2}-${v}}\\ln 2\\,(2${v}-1)`],
        help: a.upToConstant
          ? `Una primitiva en $${v}$; la constante de integración ($+C$) es opcional y cualquier forma equivalente vale.`
          : `Una función de $${v}$ con $e$, $\\ln$, raíces, potencias y funciones trigonométricas; cualquier forma equivalente es válida.`,
        format: `Una función real de la variable ${v}: números, + - * /, potencias (^), sqrt(…), e^(…) o exp(…), ln(…) y sin, cos, tan, sec, csc, cot (log no: use ln). Se acepta cualquier forma equivalente, factorizada o desarrollada, opcionalmente precedida de «y =» o «f'(${v}) =»${a.upToConstant ? ', y con «+ C» opcional al final. Se compara salvo una constante aditiva' : '. Se compara'} por sus valores en varios puntos del dominio (tolerancia relativa 1e-8).`,
        plainExamples: a.upToConstant ? [`${v}^3/3 + C`, `-1/(6(2+${v}^3)^2)`, `ln(${v}^2+1)/2`] : [`e^(3${v})*(3${v}^2 + 2${v})`, `(1 - ln(${v}))/${v}^2`, `2^(${v}^2-${v})*ln(2)*(2${v}-1)`, `f'(${v}) = ${v}/sqrt(${v}^2+1)`],
      }];
    }
    case 'reals': if (a.approx !== undefined && a.radians) return [{
      key: 'main', label: a.label ?? 'Ángulos', placeholder: '',
      examples: ['\\frac{\\pi}{8},\\ \\frac{5\\pi}{8}', '0.39,\\ 1.96'],
      help: `${a.single ? 'Un ángulo' : 'Ángulos separados por comas'} en radianes: exactos (fracciones de $\\pi$) o redondeados a dos decimales.`,
      format: `${a.single ? 'Un ángulo' : 'Ángulos separados por comas, en cualquier orden,'} en radianes: exactos (pi/8, 5pi/8) o una aproximación decimal con error menor que ${a.approx}.`,
      plainExamples: ['pi/8, 5pi/8', '0.39, 1.96'],
    }];
      if (a.approx !== undefined) return [{
      key: 'main', label: a.label ?? (a.single ? 'Número' : 'Valores'), placeholder: '',
      examples: a.single ? ['2\\sqrt{5}', '4.47', '63.43^{\\circ}'] : ['106.26,\\ 63.43,\\ 10.3'],
      help: `${a.single ? 'Un número' : 'Números separados por comas'}: exacto (fracción o raíz) o redondeado a dos decimales. Los ángulos, en grados.`,
      format: `${a.single ? 'Un número real' : 'Números reales separados por comas, en cualquier orden'}: exacto (3/2, sqrt(5)) o una aproximación decimal con error menor que ${a.approx}. Los ángulos van en grados (el símbolo ° es opcional).`,
      plainExamples: a.single ? ['2sqrt(5)', '4.47', '63.43°'] : ['106.26, 63.43, 10.3'],
    }];
      return [{
      key: 'main', label: a.label ?? (a.single ? 'Número' : 'Valores'), placeholder: '',
      examples: a.single ? ['10', '2\\sqrt[3]{200}', '\\frac{5\\sqrt[3]{4}}{2}'] : ['1,\\ 3', '-\\sqrt{2},\\ 0,\\ \\sqrt{2}', '\\pm\\frac{\\sqrt{6}}{3}', '\\text{ninguno}'],
      help: a.single
        ? 'Un número exacto: entero, fracción o con raíces (p. ej. $2\\sqrt[3]{200}$). Sin aproximaciones decimales.'
        : 'Valores exactos separados por comas, en cualquier orden; puedes usar $\\pm$. Si no hay ninguno, escribe «ninguno» o $\\varnothing$.',
      format: a.single
        ? 'Un número real exacto: entero, fracción (3/2), raíces (sqrt(2) o \\sqrt[3]{200}), π o e. Las aproximaciones decimales no se aceptan como respuesta exacta. Se compara numéricamente (tolerancia relativa 1e-8); se admite una unidad al final (ft, m).'
        : 'Números reales exactos separados por comas (o punto y coma), en cualquier orden: enteros, fracciones (3/2), raíces (sqrt(2), \\sqrt[3]{4}), π o e; «±» escribe dos valores. Si no hay ninguno: «ninguno» o ∅. Se compara numéricamente (tolerancia relativa 1e-8).',
      plainExamples: a.single ? ['10', '2*\\sqrt[3]{200}', '5\\sqrt[3]{4}/2', '10 ft'] : ['1, 3', '-sqrt(2), 0, sqrt(2)', '±sqrt(6)/3', 'ninguno'],
    }];
    case 'vector': {
      if (a.coords) {
        const sph = a.coords === 'sph', cyl = a.coords === 'cyl';
        const names = sph ? '\\rho,\\ \\theta,\\ \\varphi' : cyl ? 'r,\\ \\theta,\\ z' : 'r,\\ \\theta';
        const sys = sph ? 'esféricas' : cyl ? 'cilíndricas' : 'polares';
        return [{
          key: 'main', label: a.label ?? 'Punto', placeholder: `(${names})`,
          examples: sph ? ['\\left(4,\\ \\frac{\\pi}{3},\\ \\frac{\\pi}{6}\\right)', '(4,\\ 60^{\\circ},\\ 30^{\\circ})'] : cyl ? ['\\left(2,\\ \\frac{3\\pi}{4},\\ -1\\right)', '(2,\\ 135^{\\circ},\\ -1)'] : ['\\left(2\\sqrt{2},\\ \\frac{3\\pi}{4}\\right)', '(2\\sqrt{2},\\ 135^{\\circ})'],
          help: `Coordenadas ${sys} $(${names})$ entre paréntesis${sph ? ' ($\\varphi$ se mide desde el eje $z$)' : ''}; ángulos en radianes o en grados (con °). Vale cualquier representación del mismo punto.${a.approx !== undefined ? ' Valores exactos o con dos decimales.' : ''}`,
          format: `Un punto en coordenadas ${sys} (${sph ? 'ρ, θ, φ, con φ medido desde el eje z positivo' : cyl ? 'r, θ, z' : 'r, θ'}), entre paréntesis y separadas por comas. Los ángulos van en radianes (3pi/4) o en grados con el símbolo ° (135°). Se acepta cualquier representación del mismo punto (r negativo, ángulos con vueltas de más).${a.approx !== undefined ? ` Se aceptan aproximaciones decimales con error menor que ${a.approx}.` : ''}`,
          plainExamples: sph ? ['(4, pi/3, pi/6)', '(4, 60°, 30°)'] : cyl ? ['(2, 3pi/4, -1)', '(2, 135°, -1)'] : ['(2sqrt(2), 3pi/4)', '(2sqrt(2), 135°)'],
        }];
      }
      const n = a.target.length, pt = a.noun === 'punto';
      const ex = n === 2 ? ['(3,\\ -1)', '\\left(\\frac{1}{2},\\ 4\\right)'] : ['(3,\\ -1,\\ 2)', '\\left(0,\\ \\frac{1}{2},\\ -4\\right)'];
      return [{
        key: 'main', label: a.label ?? (pt ? 'Punto' : 'Vector'), placeholder: n === 2 ? '(a,\\ b)' : '(a,\\ b,\\ c)',
        examples: pt ? ex : [...ex, n === 2 ? '3\\hat{i}-\\hat{j}' : '3\\hat{i}-\\hat{j}+2\\hat{k}'],
        help: `${n} componentes en orden, separadas por comas${pt ? '' : ` (o con los unitarios $\\hat{i}, \\hat{j}${n === 3 ? ', \\hat{k}' : ''}$)`}.${a.parallel ? ' Vale cualquier múltiplo no nulo.' : ''}${a.approx !== undefined ? ' Valores exactos o con dos decimales.' : ''}`,
        format: `${pt ? 'Un punto' : 'Un vector'} de ${n} componentes en orden, entre paréntesis y separadas por comas: (3, -1${n === 3 ? ', 2' : ''}); se admiten fracciones (3/2) y raíces (sqrt(2))${pt ? '' : ', y también la forma 3i - j' + (n === 3 ? ' + 2k' : '')}.${a.parallel ? ' Se acepta cualquier múltiplo no nulo (misma dirección).' : ''}${a.approx !== undefined ? ` Se aceptan aproximaciones decimales con error menor que ${a.approx}.` : ''}`,
        plainExamples: n === 2 ? ['(3, -1)', '(1/2, 4)', 'P(3, -1)'] : ['(3, -1, 2)', '(0, 1/2, -4)', ...(pt ? [] : ['3i - j + 2k'])],
      }];
    }
    case 'eq': {
      // Ejemplos escritos en x, y: en un campo de otras dos variables (la traza en el plano x = 3 va en y, z) se renombran.
      const xy = (xs: string[]) => (a.vars.length === 2 && a.vars.join() !== 'x,y' ? xs.map(e => e.replace(/[xy]/g, c => (c === 'x' ? a.vars[0] : a.vars[1]))) : xs);
      if (a.onPts) {
        const curv = a.vars.includes('r') || a.vars.includes('p');
        const names = a.vars.map(v => ({ t: '\\theta', s: '\\varphi', p: '\\rho' } as Record<string, string>)[v] ?? v);
        const ex = a.vars.includes('p') ? ['\\rho=4\\cos\\varphi', '\\varphi=\\frac{\\pi}{4}'] : a.vars.includes('z') ? ['z=r^{2}', 'r=2\\cos\\theta'] : ['r=4\\sin\\theta', 'r\\cos\\theta=3'];
        return [{
          key: 'main', label: a.label ?? 'Ecuación', placeholder: '', examples: curv ? ex : a.vars.length === 3 ? ['x^{2}+y^{2}+z^{2}=2z', 'x^{2}+y^{2}=4'] : xy(['x^{2}+y^{2}=4']),
          help: `Una ecuación en $${names.join(',\\ ')}$; cualquier forma equivalente es válida (por ejemplo, despejada o multiplicada por $r$).`,
          format: `Una ecuación en ${names.map(v => v.replace('\\theta', 'θ').replace('\\varphi', 'φ').replace('\\rho', 'ρ')).join(', ')} con un signo =${curv ? ` (en texto plano, θ se escribe theta${a.vars.includes('s') ? ', φ phi' : ''}${a.vars.includes('p') ? ' y ρ rho' : ''})` : ''}. Se acepta cualquier forma equivalente: se comprueba que se cumpla en los puntos del lugar geométrico.`,
          plainExamples: !curv ? (a.vars.length === 3 ? ['x^2 + y^2 + z^2 = 2z', 'x^2 + y^2 = 4'] : xy(['x^2 + y^2 = 4'])) : a.vars.includes('p') ? ['rho = 4cos(phi)', 'phi = pi/4'] : a.vars.includes('z') ? ['z = r^2', 'r = 2cos(theta)'] : ['r = 4sin(theta)', 'r cos(θ) = 3'],
        }];
      }
      const v3 = a.vars.length === 3;
      return [{
        key: 'main', label: a.label ?? 'Ecuación', placeholder: '',
        examples: a.affine && v3 ? ['\\frac{x-1}{2}=\\frac{y+2}{3}=\\frac{z-3}{-3}'] : v3 ? ['2x-y+3z-3=0'] : xy(['2x+y-13=0', '(x-5)^{2}+(y-3)^{2}=5', 'y=\\frac{1}{2}x+3']),
        help: a.affine
          ? 'Las ecuaciones simétricas encadenadas con $=$ (o dos ecuaciones separadas por coma); cualquier forma equivalente es válida.'
          : `Una ecuación en $${a.vars.join(',\\ ')}$${a.form ? `, de preferencia en forma ${a.form}` : ''}; cualquier forma equivalente es válida.${a.plane ? ` Puedes añadir la del plano, $${a.plane.v} = ${a.plane.value}$, tras una coma.` : ''}`,
        format: a.affine
          ? `Las ecuaciones de la recta en ${a.vars.join(', ')}: forma simétrica encadenada, (x-1)/2 = (y+2)/3 = (z-3)/(-3), o varias ecuaciones separadas por comas. Se compara el conjunto de puntos.`
          : `Una ecuación en las variables ${a.vars.join(', ')} con un signo =${a.form ? ` (se pide la forma ${a.form}, pero se acepta cualquier forma equivalente)` : ''}. Se compara salvo un factor constante, por sus valores en varios puntos.${a.plane ? ` La curva está en el plano ${a.plane.v} = ${a.plane.value}; esa ecuación puede añadirse tras una coma.` : ''}`,
        plainExamples: a.affine && v3 ? ['(x-1)/2 = (y+2)/3 = (z-3)/(-3)', 'x - 1 = 0, y + z = 2'] : v3 ? ['2x - y + 3z - 3 = 0', '2(x-1) - (y-2) + 3(z+1) = 0'] : xy(['2x + y - 13 = 0', '(x-5)^2 + (y-3)^2 = 5', 'y = x/2 + 3']),
      }];
    }
    case 'param': {
      const vs = a.vars, p = a.params === 1 ? 't' : 's,\\ t';
      return [{
        key: 'main', label: a.label ?? 'Ecuaciones paramétricas', placeholder: vs.map(v => `${v}=`).join(',\\ '),
        examples: vs.length === 3 ? (a.params === 1 ? ['x=1+2t,\\ y=-2+3t,\\ z=3-3t'] : ['x=1+s,\\ y=2+t,\\ z=-1-s+t']) : ['x=2+3\\cos t,\\ y=-1+3\\sin t', 'x=1+2t,\\ y=4-t'],
        help: `${vs.map(v => `$${v} = \\ldots$`).join(', ')} separadas por comas, en función de $${p}$. Cualquier parametrización válida.`,
        format: `Las ${vs.length} ecuaciones ${vs.map(v => `${v} = …`).join(', ')} separadas por comas (o las componentes en orden entre paréntesis), en función de ${a.params === 1 ? 'un parámetro (t)' : 'dos parámetros (s, t)'}. Se acepta cualquier parametrización cuyos puntos estén en la ${a.params === 1 ? 'curva' : 'superficie'} y que no sea degenerada.`,
        plainExamples: vs.length === 3 ? (a.params === 1 ? ['x = 1 + 2t, y = -2 + 3t, z = 3 - 3t', '(1 + 2t, -2 + 3t, 3 - 3t)'] : ['x = 1 + s, y = 2 + t, z = -1 - s + t']) : ['x = 2 + 3cos(t), y = -1 + 3sin(t)', '(1 + 2t, 4 - t)'],
      }];
    }
    case 'sequence': return [{
      key: 'main', label: a.label ?? 'Números', placeholder: '',
      examples: ['5,\\ 9,\\ 13', '\\frac{1}{2},\\ 1,\\ \\frac{3}{2}'],
      help: 'Sepárelos con comas, en orden. Para decimales use punto.',
      format: `${a.values.length} números exactos en orden, separados por comas (o punto y coma). Fracciones como 3/2; decimales con punto.`,
      plainExamples: ['5, 9, 13', '1/2, 1, 3/2', '5; 9; 13'],
    }];
    case 'choice': return [];
    case 'token': return a.form === 'order' ? [{
      key: 'main', label: a.label ?? 'Orden de las líneas', placeholder: '', examples: [],
      help: `Las letras de las líneas en el orden correcto, separadas por espacios o comas (por ejemplo: ${[...(a.letters ?? 'ABC')].reverse().join(' ')}).`,
      format: `Las letras ${[...(a.letters ?? '')].join(', ')} en el orden correcto, cada una exactamente una vez, separadas por espacios o comas. Se acepta cualquier orden que haga lo que pide el problema.`,
      plainExamples: [[...(a.letters ?? 'ABC')].reverse().join(' ')],
    }] : [{
      key: 'main', label: a.label ?? `Número en ${BASE_NAME[a.base ?? 2] ?? `base ${a.base}`}`, placeholder: '', examples: [],
      help: a.base === 16 ? 'Los dígitos del número en hexadecimal (0–9 y A–F); los ceros a la izquierda no importan.' : `Los dígitos del número en ${BASE_NAME[a.base ?? 2] ?? `base ${a.base}`}; los ceros a la izquierda no importan.`,
      format: `Un número escrito en base ${a.base ?? 2}: solo sus dígitos (${(a.base ?? 2) <= 10 ? `0–${(a.base ?? 2) - 1}` : '0–9 y A–F'}), sin importar mayúsculas ni ceros a la izquierda; se admite el prefijo ${a.base === 16 ? '0x' : a.base === 8 ? '0o' : '0b'}.`,
      plainExamples: a.base === 16 ? ['3F', '0x3f'] : a.base === 8 ? ['17'] : ['1011', '00001011'],
    }];
    case 'output': return [{
      key: 'main', label: a.label ?? 'Salida del programa', placeholder: '', examples: [],
      help: 'Escribe exactamente lo que imprime el programa, cada línea en un renglón. Los espacios al final de una línea no importan.',
      format: 'El texto que imprime el programa, con un salto de línea entre líneas (en la línea de comandos se puede escribir \\n). Se compara línea por línea: cuentan los espacios entre valores y al inicio de una línea; no cuentan los espacios al final de cada línea ni los saltos de línea del final.',
      plainExamples: ['1 3 6 10', 'A\\nfin'],
    }];
    case 'graph': {
      const roles = graphRoles(a);
      const names = a.targets.flatMap(t => t.names);
      const ex = names.map((n, i) => (a.polar ? `${n} = (${i + 1}; ${(i * 45) % 360}°)` : `${n} = (${i}, ${i % 2 ? -1 : 2})`)).join('; ');
      const dec = (v: number) => String(v).replace('.', ',');
      const grid = a.polar
        ? `Se ajustan a la cuadrícula polar: radios de ${dec(a.polar.dr)} en ${dec(a.polar.dr)} y ángulos de ${a.polar.deg}° en ${a.polar.deg}° (con las flechas: ↑↓ cambian el radio y ←→ el ángulo). También puedes escribir sus coordenadas, cartesianas (x, y) o polares (r; θ°).`
        : `Se ajustan a la cuadrícula${a.snap !== 1 ? ` de ${dec(a.snap)} en ${dec(a.snap)}` : ''}. También puedes escribir sus coordenadas.`;
      return [{
        key: 'main', label: a.label ?? 'Tu gráfica', placeholder: '', examples: [],
        help: `Arrastra los puntos (o selecciónalos y muévelos con las flechas): ${roles.join('; ')}. ${grid}`,
        format: `Las coordenadas de los puntos ${names.join(', ')} en la sintaxis de la graficadora, separadas con punto y coma: «${ex}». Se admiten fracciones (1/2) y decimales con punto${a.polar ? '; en polares, (r; θ°) con el ángulo en grados o (r; θ) en radianes, como en GeoGebra' : ''}. ${roles.map(r => r[0].toUpperCase() + r.slice(1)).join('. ')}. La ventana es x ∈ [${a.box[0]}, ${a.box[1]}], y ∈ [${a.box[2]}, ${a.box[3]}].`,
        plainExamples: [ex],
      }];
    }
    case 'notes': {
      const what = a.mode === 'seq' ? 'en orden' : a.mode === 'chord' ? 'la del bajo primero' : 'en cualquier orden';
      return [{
        key: 'main', label: a.label ?? (a.target.length === 1 ? 'Nota' : 'Notas'), placeholder: '', examples: [],
        help: `${a.target.length === 1 ? 'Una nota' : `Notas separadas por espacios, ${what}`}${a.octave ? ', con su octava (do central = Do4)' : ''}. Se admiten Do, Re, Mi… o C, D, E…, con # (sostenido) y b (bemol).${a.input ? ' También puedes escribirlas en el pentagrama.' : ''}`,
        format: `${a.target.length === 1 ? 'Una nota' : `Las notas separadas por espacios o comas, ${what}`}, con nombres latinos (Do Re Mi Fa Sol La Si) o con letras (C D E F G A B). Alteraciones: # o ♯ (sostenido), b o ♭ (bemol), ## o x (doble sostenido), bb (doble bemol); también «sostenido» y «bemol» en palabras.${a.octave ? ' Cada nota lleva su octava en índice científico: el do central es Do4 (C4).' : ' Sin octava.'} La ortografía cuenta: Do# y Reb no son la misma nota.${a.target.length === 0 || a.mode === 'seq' ? ' Si no hay ninguna, escriba «ninguna».' : ''}`,
        plainExamples: a.octave ? ['Do#4', 'F#4 A4 C#5', 'Sib3'] : ['Do# Mi Sol#', 'Bb D F', 'Fa sostenido'],
      }];
    }
    case 'code': if (a.cls) {
      // Escritura de clases (0.70.0): la clase completa, en C++, Java, Python o Rust (C no tiene clases).
      const cls = a.cls;
      return [{
        key: 'main', label: a.label ?? 'Tu clase', placeholder: '', examples: [],
        help: `Completa el constructor y los métodos de ${cls.name} en el lenguaje elegido; los atributos son privados. No hace falta main: las pruebas crean objetos y llaman a sus métodos.`,
        format: `El código de la clase ${cls.name} en C++, Java, Python o Rust, como en el código inicial: los atributos privados ${cls.fields.join(', ')} (int), el constructor (${cls.ctor.length ? cls.ctor.join(', ') : 'sin parámetros'}) y los métodos ${cls.methods.map(m => `${m.name}(${m.params.join(', ')})`).join(', ')} (en Rust, en snake_case dentro de impl; new es el constructor). Dentro de los métodos se admiten int, if, while, for, return y llamadas a otros métodos del objeto. Se ejecuta con ${a.tests.length} pruebas que crean objetos y llaman a sus métodos.`,
        plainExamples: [a.starter.cpp],
      }, {
        key: 'lang', label: 'Lenguaje', placeholder: '', examples: [], help: '',
        format: 'El lenguaje del código: "cpp", "java", "py" (Python) o "rs" (Rust) (si falta, C++).',
        plainExamples: ['cpp', 'java', 'py', 'rs'],
      }];
    } else return [{
      key: 'main', label: a.label ?? 'Tu función', placeholder: '', examples: [],
      help: 'Escribe la función completa en el lenguaje elegido; puedes agregar funciones auxiliares. No hace falta main: las pruebas llaman a tu función.',
      format: `El código de la función ${a.fn} en ${['C', 'C++', 'Java', ...(a.starter.py !== undefined ? ['Python'] : []), ...(a.starter.rs !== undefined ? ['Rust'] : [])].join(', ').replace(/, ([^,]+)$/, ' o $1')} (con la firma del código inicial; se admiten funciones auxiliares, int, ${'arreglos de int (listas en Python, &[i32] en Rust), if, while, do-while, for, break, continue, return, recursión, abs, max, min'} y la impresión de cada lenguaje). Se ejecuta con ${a.tests.length} casos de prueba.`,
      plainExamples: [a.starter.c],
    }, {
      key: 'lang', label: 'Lenguaje', placeholder: '', examples: [], help: '',
      format: `El lenguaje del código: ${['"c"', '"cpp"', '"java"', ...(a.starter.py !== undefined ? ['"py" (Python)'] : []), ...(a.starter.rs !== undefined ? ['"rs" (Rust)'] : [])].join(', ').replace(/, ([^,]+)$/, ' o $1')} (si falta, C).`,
      plainExamples: ['c', 'cpp', 'java', ...(a.starter.py !== undefined ? ['py'] : []), ...(a.starter.rs !== undefined ? ['rs'] : [])],
    }];
    // Una demostración: un campo por parte. Las partes de opción múltiple se describen con sus opciones.
    case 'proof': return a.parts.flatMap(part => part.spec.kind === 'choice'
      ? [{
        key: part.key, label: `${part.title}: ${part.prompt}`, placeholder: '', examples: [], help: '',
        format: `Una de las opciones: ${part.spec.options.map(o => `"${o.id}" (${o.label})`).join('; ')}. También se acepta el texto de la opción.`,
        plainExamples: part.spec.options.map(o => o.id),
      }]
      : answerFields(part.spec).map(f => ({ ...f, key: part.key, label: `${part.title}: ${part.prompt}` })));
  }
}

/** Parte de una demostración que corresponde a la clave `key`. */
export function proofPart(a: AnswerSpec, key: string): ProofPart | undefined {
  return a.kind === 'proof' ? a.parts.find(p => p.key === key) : undefined;
}

/** Claves del objeto de respuestas: «choice» en opción múltiple, una por parte en una demostración. */
export function answerKeys(a: AnswerSpec): string[] {
  if (a.kind === 'choice') return ['choice'];
  if (a.kind === 'proof') return a.parts.map(p => p.key);
  return answerFields(a).map(f => f.key);
}

const sub = (n: string) => n.replace(/_\{?(\d+)\}?$/, (_, d: string) => [...d].map(c => String.fromCharCode(0x2080 + Number(c))).join(''));
/** Qué representa cada punto movible de una respuesta graficada («A y B: dos puntos de la recta»…). */
export function graphRoles(a: Extract<AnswerSpec, { kind: 'graph' }>): string[] {
  return a.targets.map(t => {
    const n = t.names.map(sub);
    switch (t.t) {
      case 'point': return `${n[0]}: ${t.what}`;
      case 'line': return `${n[0]} y ${n[1]}: dos puntos de ${t.what}`;
      case 'circle': return `${n[0]}: el centro de ${t.what}; ${n[1]}: un punto de ella`;
      case 'parabola': return `${n[0]}: el vértice de ${t.what}; ${n[1]}: su foco`;
      case 'values': return `${n[0]}…${n[n.length - 1]}: ${t.what} en x = ${t.xs.map(x => String(x).replace('-', '−')).join(', ')} (solo suben o bajan)`;
      case 'pointset': return `${n[0]}…${n[n.length - 1]}: ${t.what}, en cualquier orden`;
    }
  });
}
