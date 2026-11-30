// Descripción de los campos de respuesta de cada tipo de AnswerSpec.
// La comparten la interfaz web (etiquetas y ejemplos en LaTeX) y el modo sin interfaz
// (formato esperado y ejemplos en texto plano).
import type { AnswerSpec } from './types';

export interface FieldDef {
  /** clave con la que se envía el valor ('main', 'r', 't') */
  key: string;
  /** etiqueta (texto con $LaTeX$ en línea) */
  label: string;
  /** marcador del editor (LaTeX) */
  placeholder: string;
  /** ejemplo de respuesta válida (LaTeX) */
  example: string;
  /** formato esperado, en texto llano, para clientes sin interfaz */
  format: string;
  /** ejemplos en texto plano aceptados por el normalizador */
  plainExamples: string[];
}

export function answerFields(a: AnswerSpec): FieldDef[] {
  switch (a.kind) {
    case 'complex': return [{
      key: 'main', label: 'Tu respuesta', placeholder: 'a+bi',
      example: '3-2i,\\quad \\frac{3}{5}+\\frac{4}{5}i,\\quad \\sqrt{3}+i',
      format: a.form === 'binomial'
        ? 'Un número complejo en forma binómica a + bi: una sola parte real y una sola parte imaginaria, con i como factor una única vez, sin i en denominadores y sin funciones por evaluar (cos, sen, e, módulo, conjugado).'
        : 'Un número complejo en cualquier forma equivalente.',
      plainExamples: ['3 - 2i', '3/5 + 4/5 i', '\\frac{3}{5}+\\frac{4}{5}i', 'sqrt(3) + i', '-1 + √3 i'],
    }];
    case 'complexList': return [{
      key: 'main', label: 'Soluciones separadas por coma', placeholder: 'z_1,z_2',
      example: '2+3i,\\ 2-3i \\quad\\text{o}\\quad 2\\pm 3i',
      format: 'Todas las soluciones separadas por comas, cada una en forma binómica a + bi. Se admite ± para abreviar pares de soluciones. El orden no importa; no repita soluciones.',
      plainExamples: ['2 + 3i, 2 - 3i', '2 ± 3i', '2 \\pm 3i', '-1/2, 3i'],
    }];
    case 'polar': return [
      { key: 'r', label: 'Módulo $r$', placeholder: 'r', example: '2\\sqrt{2}',
        format: 'El módulo exacto (entero, fracción o radical).', plainExamples: ['2', '2sqrt(2)', '2\\sqrt{2}', '3/2'] },
      { key: 't', label: 'Argumento $\\theta$', placeholder: '\\theta', example: '\\frac{3\\pi}{4}\\quad\\text{o}\\quad 135^{\\circ}',
        format: 'Un argumento en radianes (múltiplo de π) o en grados con °. Se acepta cualquier representante módulo 2π.',
        plainExamples: ['3pi/4', '\\frac{3\\pi}{4}', '-5π/4', '135°'] },
    ];
    case 'roots': return [
      { key: 'r', label: 'Módulo común $r$', placeholder: 'r', example: '2',
        format: 'El módulo común de todas las raíces (exacto).', plainExamples: ['2', 'sqrt(2)', '2sqrt(2)'] },
      { key: 't', label: 'Argumentos $\\theta_k$ separados por coma', placeholder: '\\theta_0,\\theta_1',
        example: '\\frac{\\pi}{6},\\ \\frac{5\\pi}{6},\\ \\frac{3\\pi}{2}',
        format: 'Los n argumentos separados por comas, en radianes o grados. Cada uno se compara módulo 2π; el orden no importa.',
        plainExamples: ['pi/6, 5pi/6, 3pi/2', '30°, 150°, 270°'] },
    ];
    case 'setLiteral': return [{
      key: 'main', label: 'Conjunto', placeholder: '\\{\\,\\}', example: '\\{1, 4, 7\\}\\quad\\text{o}\\quad\\varnothing',
      format: 'Un conjunto por extensión entre llaves. El orden y los repetidos no importan. Use ∅ o {} para el vacío; los pares ordenados se escriben (a, b).',
      plainExamples: ['{1, 4, 7}', '\\{1, 4, 7\\}', '∅', '{}', '{(1,a), (2,b)}', '{∅, {1}}'],
    }];
    case 'setExpr': return [{
      key: 'main', label: 'Expresión simplificada', placeholder: 'A\\cup B', example: 'A\\cap B^{c}',
      format: `Una expresión de conjuntos con las variables ${a.vars.join(', ')}, equivalente a la dada y con el menor número de apariciones de variables. Operadores: ∪, ∩, \\ (diferencia), △, complemento (A' o A^c), paréntesis.`,
      plainExamples: ["A ∩ B'", 'A \\cap B^{c}', 'A cap B^c', '(A ∪ B)^c'],
    }];
    case 'integer': return [{
      key: 'main', label: 'Número', placeholder: 'n', example: '42',
      format: 'Un número entero.', plainExamples: ['42'],
    }];
    case 'choice': return [];
  }
}
