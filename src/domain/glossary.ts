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


// ── Geometría analítica ──────────────────────────────────────────────────────
// La notación se comparte entre sus temas: cada entrada se repite (con su prefijo) en los temas donde aparece.
type GeoSection = 'line' | 'circle' | 'parabola' | 'conics' | 'vectors' | 'parametric' | 'line3d' | 'plane' | 'quadrics' | 'polar' | 'coords3d';
const GEO_PREFIX: Record<GeoSection, string> = { line: 'gr', circle: 'gc', parabola: 'gp', conics: 'ge', vectors: 'gv', parametric: 'gpm', line3d: 'gs', plane: 'gq', quadrics: 'gsq', polar: 'gpo', coords3d: 'gcc' };
const geo = (sections: GeoSection[], e: Omit<GlossaryEntry, 'section'>): GlossaryEntry[] => sections.map(sec => ({ ...e, id: `${GEO_PREFIX[sec]}-${e.id}`, section: sec }));
const GEOMETRY_GLOSSARY: GlossaryEntry[] = [
  ...geo(['line', 'circle', 'conics', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'approx', tex: R`a \approx b`, name: 'Aproximadamente igual',
    meaning: R`El valor exacto (una raíz, $\pi$, un ángulo) redondeado, casi siempre a dos decimales. Las respuestas se aceptan exactas o con dos decimales.`,
    example: R`$\sqrt{5} \approx 2.24$`, commands: [R`\approx`],
  }),
  ...geo(['line', 'circle', 'parabola', 'conics', 'vectors', 'parametric', 'plane'], {
    id: 'implies', tex: R`A \Longrightarrow B,\quad A \Longleftrightarrow B`, name: 'Implica y equivale',
    meaning: R`$\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos expresiones dicen lo mismo (por ejemplo, la forma ordinaria y la general de una misma ecuación).`,
    commands: [R`\Longrightarrow`, R`\Longleftrightarrow`],
  }),
  ...geo(['line', 'conics', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'deg', tex: R`63.43^{\circ}`, name: 'Grados',
    meaning: R`Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). Los ángulos se piden en grados con dos decimales; la calculadora debe estar en modo DEG.`,
    input: { key: 'Geometría analítica › °', latex: R`^{\circ}` }, commands: [R`\circ`],
  }),
  ...geo(['line', 'conics', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'angle', tex: R`\theta,\ \varphi,\ \alpha,\ \beta,\ \gamma`, name: 'Ángulos (letras griegas)',
    meaning: R`Nombres de ángulos: $\theta$ (theta) para el ángulo entre rectas, vectores o planos, o el de inclinación; $\varphi$ (fi) para el de una recta con un plano; $\alpha$, $\beta$, $\gamma$ para los ángulos directores con los ejes $x$, $y$, $z$. En una parametrización, $\theta$ puede hacer de parámetro.`,
    commands: [R`\theta`, R`\varphi`, R`\alpha`, R`\beta`, R`\gamma`],
  }),
  ...geo(['line', 'conics', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'trig', tex: R`\tan\theta,\ \cos^{-1} x`, name: 'Funciones trigonométricas y sus inversas',
    meaning: R`$\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente) y $\sec$ (secante, $\frac{1}{\cos}$). Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»).`,
    example: R`Inclinación: $\theta = \tan^{-1} m$; ángulo entre vectores: $\theta = \cos^{-1}\frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$.`,
    input: { key: 'Geometría analítica › cos', latex: R`\cos` },
    commands: [R`\sin`, R`\cos`, R`\tan`, R`\cot`, R`\sec`],
  }),
  ...geo(['line', 'circle', 'parametric', 'line3d', 'plane'], {
    id: 'ell', tex: R`\ell,\ \ell_1,\ \ell_2`, name: 'Recta',
    meaning: R`Nombre de una recta («ele»). Con subíndices, varias rectas del mismo ejercicio.`, commands: [R`\ell`],
  }),
  ...geo(['line', 'circle', 'line3d'], {
    id: 'segment', tex: R`\overline{AB}`, name: 'Segmento',
    meaning: R`El segmento de extremos $A$ y $B$; su longitud es la distancia $d(A, B)$.`, commands: [R`\overline`],
  }),
  ...geo(['line', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'vec-ab', tex: R`\overrightarrow{AB}`, name: 'Vector de un punto a otro',
    meaning: R`El vector que va de $A$ a $B$: $\overrightarrow{AB} = B - A$, componente a componente.`,
    example: R`$A(1, 2)$, $B(4, -2)$: $\overrightarrow{AB} = (3, -4)$.`, commands: [R`\overrightarrow`],
  }),
  ...geo(['vectors', 'parametric', 'line3d', 'plane', 'quadrics'], {
    id: 'vec', tex: R`\vec{u},\ \vec{n},\ \vec{r}(t)`, name: 'Vector',
    meaning: R`Flecha sobre una letra: un vector. $\vec{n}$ suele ser una normal (perpendicular a una recta o a un plano) y $\vec{r}(t)$ la ecuación vectorial de una recta o curva: el punto que corresponde al valor $t$ del parámetro.`,
    commands: [R`\vec`],
  }),
  ...geo(['line', 'vectors', 'parametric', 'line3d', 'plane'], {
    id: 'norm', tex: R`\lVert \vec{u} \rVert`, name: 'Magnitud (norma)',
    meaning: R`Longitud del vector: $\lVert (a, b, c) \rVert = \sqrt{a^2 + b^2 + c^2}$.`, commands: [R`\lVert`, R`\rVert`],
  }),
  ...geo(['vectors', 'line3d', 'plane'], {
    id: 'hat', tex: R`\hat{i},\ \hat{j},\ \hat{k},\ \hat{u}`, name: 'Vectores unitarios',
    meaning: R`Gorro: vector de magnitud 1. $\hat{i}$, $\hat{j}$, $\hat{k}$ son los de los ejes, así que $(2, 3, -1) = 2\hat{i} + 3\hat{j} - \hat{k}$ (las dos formas se aceptan en las respuestas); $\hat{u} = \frac{\vec{u}}{\lVert \vec{u} \rVert}$ es el unitario en la dirección de $\vec{u}$.`,
    input: { key: 'Geometría analítica › î', latex: R`\hat{i}` }, commands: [R`\hat`],
  }),
  ...geo(['vectors', 'line3d', 'plane'], {
    id: 'cross', tex: R`\vec{u} \times \vec{v}`, name: 'Producto cruz (vectorial)',
    meaning: R`Vector perpendicular a $\vec{u}$ y a $\vec{v}$, con magnitud igual al área del paralelogramo que forman. Se calcula con el determinante de $\hat{i}, \hat{j}, \hat{k}$ y las componentes. No es conmutativo: $\vec{v} \times \vec{u} = -\vec{u} \times \vec{v}$.`,
    commands: [R`\times`],
  }),
  ...geo(['vectors', 'line3d'], {
    id: 'perp', tex: R`\vec{u} \perp \vec{v},\quad \vec{u}_{\parallel}`, name: 'Perpendicular y paralelo',
    meaning: R`$\perp$: perpendicular (producto punto 0). $\parallel$: paralelo; $\vec{u}_{\parallel}$ y $\vec{u}_{\perp}$ son las partes de $\vec{u}$ paralela y perpendicular a otro vector.`,
    commands: [R`\perp`, R`\parallel`],
  }),
  ...geo(['line', 'circle', 'vectors'], {
    id: 'area', tex: R`\mathcal{A}`, name: 'Área', meaning: 'Área de la figura (triángulo, círculo, paralelogramo).', commands: [R`\mathcal{A}`],
  }),
  ...geo(['circle', 'parametric'], {
    id: 'pi', tex: R`\pi \approx 3.1416`, name: 'Pi',
    meaning: R`Razón entre la circunferencia y su diámetro. Área del círculo $\pi r^2$, perímetro $2\pi r$; en las paramétricas, $2\pi$ es una vuelta completa.`,
    input: { key: 'Geometría analítica › π', latex: R`\pi` }, commands: [R`\pi`],
  }),
  {
    id: 'gr-det', section: 'line', tex: R`\det\begin{pmatrix} a & b \\ c & d \end{pmatrix}`, name: 'Determinante',
    meaning: R`$ad - bc$. El área del triángulo $ABC$ es la mitad del valor absoluto del determinante de $\overrightarrow{AB}$ y $\overrightarrow{AC}$.`, commands: [R`\det`],
  },
  {
    id: 'gr-interior', section: 'line', tex: R`\angle A`, name: 'Ángulo interior',
    meaning: R`Ángulo del triángulo con vértice en $A$. Los tres ángulos interiores suman $180^{\circ}$.`, commands: [R`\angle`],
  },
  {
    id: 'gr-delta', section: 'line', tex: R`\frac{\Delta y}{\Delta x}`, name: 'Incremento',
    meaning: R`$\Delta$ (delta): diferencia. La pendiente es $m = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}$.`, commands: [R`\Delta`],
  },
  {
    id: 'gp-lr', section: 'parabola', tex: R`LR = |4p|`, name: 'Lado recto',
    meaning: R`Cuerda que pasa por el foco perpendicular al eje; mide $|4p|$, donde $p$ es la distancia (con signo) del vértice al foco.`, pattern: /LR\s*=/,
  },
  {
    id: 'ge-pm', section: 'conics', tex: R`y - k = \pm\frac{b}{a}(x - h)`, name: 'Más-menos',
    meaning: R`Abrevia dos expresiones, una con $+$ y otra con $-$: las dos asíntotas de la hipérbola.`, commands: [R`\pm`],
  },
  {
    id: 'ge-cot', section: 'conics', tex: R`\cot 2\theta = \frac{A - C}{B}`, name: 'Ángulo de rotación',
    meaning: R`Girar los ejes el ángulo $\theta$ que cumple esta igualdad elimina el término $xy$ de la ecuación general de segundo grado.`, textPattern: /ángulo de rotación/i,
  },
  {
    id: 'gv-proj', section: 'vectors', tex: R`\operatorname{proy}_{\vec{v}}\vec{u},\ \operatorname{comp}_{\vec{v}}\vec{u}`, name: 'Proyección y componente',
    meaning: R`$\operatorname{proy}_{\vec{v}}\vec{u} = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{v} \rVert^{2}}\,\vec{v}$ es la «sombra» de $\vec{u}$ sobre la dirección de $\vec{v}$ (un vector); $\operatorname{comp}_{\vec{v}}\vec{u} = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{v} \rVert}$ es su longitud con signo (un número).`,
    commands: [R`\operatorname{proy}`, R`\operatorname{comp}`],
  },
  {
    id: 'gpm-r3', section: 'parametric', tex: R`\mathbb{R}^3`, name: 'Espacio de tres dimensiones',
    meaning: R`Los puntos $(x, y, z)$. Una curva plana dentro de $\mathbb{R}^3$ (como una circunferencia en el plano $z = 2$) se describe con su ecuación en $x$, $y$ más la del plano.`, commands: [R`\mathbb{R}`],
  },
  {
    id: 'gpm-max', section: 'parametric', tex: R`y_{\max}`, name: 'Valor máximo',
    meaning: 'El mayor valor que alcanza la coordenada: en la cicloide, la altura de un arco ($2r$).', commands: [R`\max`],
  },
  {
    id: 'gq-pi', section: 'plane', tex: R`\Pi,\ \Pi_1,\ \Pi_2`, name: 'Plano',
    meaning: R`Nombre de un plano (pi mayúscula). No confundir con el número $\pi$.`, commands: [R`\Pi`],
  },
  // Coordenadas polares, cilíndricas y esféricas (0.46.0).
  {
    id: 'gpo-coords', section: 'polar', tex: R`(r, \theta)`, name: 'Coordenadas polares',
    meaning: R`$r$ es la distancia (con signo) al polo, el origen, y $\theta$ (theta) el ángulo desde el eje polar, el eje $x$ positivo, en sentido antihorario. Se pasa a cartesianas con $x = r\cos\theta$, $y = r\sin\theta$, y al revés con $r^2 = x^2 + y^2$, $\tan\theta = \frac{y}{x}$. Un mismo punto tiene muchas representaciones: $(r, \theta) = (r, \theta + 2\pi) = (-r, \theta + \pi)$.`,
    example: R`$\left(2, \frac{\pi}{3}\right)$ es el punto $\left(1, \sqrt{3}\right)$.`,
    input: { key: 'Geometría analítica › θ (en las ecuaciones polares)', plain: ['theta', 'θ'], latex: R`\theta` }, commands: [R`\theta`],
  },
  {
    id: 'gpo-to', section: 'polar', tex: R`\theta \to -\theta`, name: 'Sustitución (prueba de simetría)',
    meaning: R`«$\theta \to -\theta$» se lee «cambiar $\theta$ por $-\theta$». Si la ecuación queda igual (o equivalente), la curva es simétrica: $\theta \to -\theta$ respecto al eje polar, $\theta \to \pi - \theta$ respecto al eje $y$, y $r \to -r$ respecto al polo.`,
    example: R`En $r = 2\cos\theta$, $\theta \to -\theta$ da $r = 2\cos(-\theta) = 2\cos\theta$: simétrica respecto al eje polar.`, commands: [R`\to`],
  },
  ...geo(['polar', 'coords3d'], {
    id: 'alpha', tex: R`\alpha`, name: 'Ángulo de referencia',
    meaning: R`$\alpha$ (alfa): el ángulo agudo que forma el punto con el eje $x$, $\alpha = \tan^{-1}\left|\frac{y}{x}\right|$. Según el cuadrante, $\theta = \alpha$, $\pi - \alpha$, $\pi + \alpha$ o $2\pi - \alpha$.`, commands: [R`\alpha`],
  }),
  ...geo(['quadrics', 'polar', 'coords3d'], {
    id: 'trig', tex: R`\sin\theta,\ \cos\theta,\ \tan^{-1} x`, name: 'Funciones trigonométricas y sus inversas',
    meaning: R`$\sin$ (seno), $\cos$, $\tan$, $\cot$ (cotangente), $\sec = \frac{1}{\cos}$ y $\csc = \frac{1}{\sin}$ (cosecante). $\sin 2\theta$ es el seno de $2\theta$. Con exponente $-1$ es la función inversa: $\tan^{-1} m$ es el ángulo cuya tangente es $m$ (en la calculadora, «tan⁻¹» o «atan»), y $\cos^{-1}$ da ángulos entre $0$ y $\pi$.`,
    example: R`$\cos\frac{\pi}{3} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$.`,
    input: { key: 'Geometría analítica › cos', latex: R`\cos` },
    commands: [R`\sin`, R`\cos`, R`\tan`, R`\cot`, R`\sec`, R`\csc`],
  }),
  ...geo(['quadrics', 'polar', 'coords3d'], {
    id: 'pi', tex: R`\pi,\ \frac{\pi}{6},\ 2\pi`, name: 'Pi (radianes)',
    meaning: R`Los ángulos se miden en radianes: $\pi = 180^{\circ}$, $\frac{\pi}{6} = 30^{\circ}$, $\frac{\pi}{4} = 45^{\circ}$, $\frac{\pi}{3} = 60^{\circ}$, $\frac{\pi}{2} = 90^{\circ}$. Una vuelta completa es $2\pi$.`,
    input: { key: 'Geometría analítica › π', latex: R`\pi` }, commands: [R`\pi`],
  }),
  ...geo(['polar', 'coords3d'], {
    id: 'deg', tex: R`135^{\circ}`, name: 'Grados',
    meaning: R`Ángulo en grados sexagesimales ($180^{\circ} = \pi$ radianes). En las respuestas, un ángulo con ° se lee en grados y sin él, en radianes.`,
    input: { key: 'Geometría analítica › °', latex: R`^{\circ}` }, commands: [R`\circ`],
  }),
  ...geo(['polar', 'coords3d'], {
    id: 'approx', tex: R`a \approx b`, name: 'Aproximadamente igual',
    meaning: R`El valor exacto redondeado, casi siempre a dos decimales (con calculadora, cuando el ángulo no es notable). Las respuestas se aceptan exactas o con dos decimales.`,
    example: R`$\tan^{-1}\frac{4}{3} \approx 0.93 \approx 53.13^{\circ}$`, commands: [R`\approx`],
  }),
  {
    id: 'gpo-pm', section: 'polar', tex: R`r = \frac{ed}{1 \pm e\cos\theta}`, name: 'Más-menos',
    meaning: R`Abrevia dos ecuaciones, una con $+$ y otra con $-$: la cónica con un foco en el polo, de excentricidad $e$ y directriz a distancia $d$ del polo.`, commands: [R`\pm`],
  },
  {
    id: 'gpo-max', section: 'polar', tex: R`r_{\max}`, name: 'Distancia máxima al polo',
    meaning: R`El mayor valor de $|r|$ en la curva: la longitud de los pétalos de una rosa o $b + a$ en un caracol $r = b \pm a\cos\theta$.`, commands: [R`\max`],
  },
  {
    id: 'gpo-angle', section: 'polar', tex: R`\angle AOB,\ \overrightarrow{OA}`, name: 'Ángulo y vector desde el polo',
    meaning: R`$\angle AOB$ es el ángulo con vértice en el polo $O$ entre los puntos $A$ y $B$: la diferencia de sus ángulos polares. $\overrightarrow{OA}$ es el vector (la flecha) del polo a $A$, de longitud $|r|$.`, commands: [R`\angle`, R`\overrightarrow`],
  },
  {
    id: 'gpo-area', section: 'polar', tex: R`\mathcal{A}`, name: 'Área', meaning: R`Área del triángulo $OAB$: $\mathcal{A} = \frac{1}{2}r_1 r_2 \sin(\theta_2 - \theta_1)$.`, commands: [R`\mathcal{A}`],
  },
  {
    id: 'gcc-cyl', section: 'coords3d', tex: R`(r, \theta, z)`, name: 'Coordenadas cilíndricas',
    meaning: R`Las polares $(r, \theta)$ del plano $xy$ más la altura $z$: $x = r\cos\theta$, $y = r\sin\theta$, $z = z$. $r = \sqrt{x^2 + y^2}$ es la distancia al eje $z$.`,
    example: R`$r = 3$ es un cilindro de radio 3 alrededor del eje $z$.`,
    input: { key: 'Geometría analítica › θ (en las ecuaciones en cilíndricas)', plain: ['theta'], latex: R`\theta` }, commands: [R`\theta`],
  },
  {
    id: 'gsq-angles', section: 'quadrics', tex: R`r,\ \theta,\ \varphi,\ \rho`, name: 'Parámetros cilíndricos y esféricos',
    meaning: R`Para parametrizar superficies de revolución se usan las coordenadas cilíndricas: $x = r\cos\theta$, $y = r\sin\theta$, con $r$ la distancia al eje y $\theta$ (theta) el ángulo de giro, de $0$ a $2\pi$. Para esferas y elipsoides, las esféricas: $x = h + \rho\sin\varphi\cos\theta$, $y = k + \rho\sin\varphi\sin\theta$, $z = l + \rho\cos\varphi$, con $\rho$ (ro) el radio y $\varphi$ (fi) el ángulo desde el eje $z$, de $0$ a $\pi$.`,
    example: R`La esfera $x^2 + y^2 + z^2 = 9$: $x = 3\sin\varphi\cos\theta$, $y = 3\sin\varphi\sin\theta$, $z = 3\cos\varphi$.`,
    commands: [R`\theta`, R`\varphi`, R`\rho`],
  },
  {
    id: 'gsq-lambda', section: 'quadrics', tex: R`P + \lambda\vec{v}`, name: 'Parámetro de una recta (lambda)',
    meaning: R`$\lambda$ (lambda) es un número real cualquiera: al variar, $P + \lambda\vec{v}$ recorre la recta que pasa por $P$ con dirección $\vec{v}$. Sirve para hallar dónde una generatriz corta a la directriz de un cilindro o un cono.`,
    commands: [R`\lambda`],
  },
  {
    id: 'gsq-real', section: 'quadrics', tex: R`r \in \mathbb{R}`, name: 'Números reales',
    meaning: R`$\mathbb{R}$ es el conjunto de todos los números reales: «$r \in \mathbb{R}$» dice que el parámetro puede tomar cualquier valor, positivo, cero o negativo.`,
    commands: [R`\mathbb{R}`],
  },
  {
    id: 'gcc-sph', section: 'coords3d', tex: R`(\rho, \theta, \varphi)`, name: 'Coordenadas esféricas',
    meaning: R`$\rho$ (ro) es la distancia al origen, $\theta$ el mismo ángulo que en cilíndricas y $\varphi$ (fi) el ángulo desde el eje $z$ positivo, entre $0$ y $\pi$: $x = \rho\sin\varphi\cos\theta$, $y = \rho\sin\varphi\sin\theta$, $z = \rho\cos\varphi$, y $\rho^2 = x^2 + y^2 + z^2$.`,
    example: R`$\rho = 2$ es la esfera de radio 2; $\varphi = \frac{\pi}{4}$, la mitad superior de un cono.`,
    input: { key: 'Geometría analítica › ρ, φ (en las ecuaciones en esféricas)', plain: ['rho', 'phi', 'ρ', 'φ'], latex: R`\rho` }, commands: [R`\rho`, R`\varphi`],
  },
];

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

  // ── Relaciones de equivalencia ──────────────────────────────────────────────
  {
    id: 'rel', section: 'relations', tex: R`a \mathrel{R} b`, name: 'Relación',
    meaning: R`$a$ está relacionado con $b$ mediante $R$. Una relación en $A$ es un conjunto de pares de elementos de $A$, y $a \mathrel{R} b$ significa lo mismo que $(a, b) \in R$.`,
    example: R`Si $R = \{(1, 2), (2, 2)\}$, entonces $1 \mathrel{R} 2$, pero no $2 \mathrel{R} 1$.`,
    commands: [R`\mathrel`],
  },
  {
    id: 'rel-pair', section: 'relations', tex: R`(a, b) \in R`, name: 'Par de una relación',
    meaning: R`El par ordenado $(a, b)$ está en la relación: $a$ está relacionado con $b$. El orden importa: $(a, b)$ y $(b, a)$ son pares distintos. En el grafo es una flecha de $a$ a $b$; un par $(a, a)$ es un lazo.`,
    example: R`Para que $R$ sea simétrica, con $(1, 3) \in R$ también debe estar $(3, 1)$.`,
    input: { key: 'Números y operaciones › ( )', plain: ['{(1, 2), (2, 1)}'], latex: '(' },
    pattern: /\(\s*-?\w+\s*,\s*-?\w+\s*\)/,
  },
  {
    id: 'notin', section: 'relations', tex: R`x \notin A`, name: 'No pertenencia',
    meaning: R`$x$ no es un elemento de $A$. Con pares: $(a, b) \notin R$ significa que $a$ no está relacionado con $b$.`,
    example: R`$(2, 2) \notin R$ basta para que $R$ no sea reflexiva.`,
    commands: [R`\notin`],
  },
  {
    id: 'rel-matrix', section: 'relations', tex: R`M_{R}`, name: 'Matriz de una relación',
    meaning: R`Tabla con un $1$ en la fila $a$, columna $b$ si $a \mathrel{R} b$, y un $0$ si no. Reflexiva: unos en toda la diagonal. Simétrica: la matriz es simétrica respecto a la diagonal.`,
    pattern: /M_\{[RS]\}/,
  },
  {
    id: 'rel-iff', section: 'relations', tex: R`p \iff q`, name: 'Si y solo si',
    meaning: R`Las dos afirmaciones son equivalentes. Al definir una relación, $a \mathrel{R} b \iff a \le b$ dice que $(a, b)$ está en $R$ exactamente cuando $a \le b$.`,
    commands: [R`\iff`],
  },
  {
    id: 'int-congruence', section: 'relations', tex: R`a \equiv b \pmod{n}`, name: 'Congruencia módulo n',
    meaning: R`$a - b$ es múltiplo de $n$. Para números positivos equivale a que $a$ y $b$ dejen el mismo resto al dividir entre $n$. Es una relación de equivalencia.`,
    example: R`$17 \equiv 5 \pmod{4}$, porque $17 - 5 = 12 = 4 \cdot 3$; las clases módulo $10$ agrupan los números que terminan en la misma cifra.`,
    commands: [R`\equiv`, R`\pmod`],
  },
  {
    id: 'divides', section: 'relations', tex: R`a \mid b`, name: 'Divide',
    meaning: R`$a$ divide a $b$: $b$ es múltiplo de $a$, es decir, $b = a \cdot q$ con $q$ entero. Se lee «$a$ divide a $b$».`,
    example: R`$3 \mid 12$, porque $12 = 3 \cdot 4$; en cambio, $12 \mid 3$ es falso.`,
    commands: [R`\mid`],
  },
  {
    id: 'rel-cdot', section: 'relations', tex: R`a \cdot b`, name: 'Multiplicación',
    meaning: R`Producto de dos números.`,
    example: R`$12 = 3 \cdot 4$`,
    commands: [R`\cdot`],
  },
  {
    id: 'rel-abs', section: 'relations', tex: R`|a - b|`, name: 'Valor absoluto',
    meaning: R`Distancia entre $a$ y $b$ en la recta: $|a - b| \le 1$ significa que $a$ y $b$ son iguales o consecutivos.`,
    example: R`$|2 - 5| = 3$`,
    pattern: /\|[^|]+\|/,
  },
  {
    id: 'rel-times', section: 'relations', tex: R`B \times B`, name: 'Producto cartesiano',
    meaning: R`Todos los pares $(x, y)$ con $x$ e $y$ en $B$. Relacionar entre sí a todos los elementos de un grupo $B$ es agregar los pares de $B \times B$.`,
    example: R`$\{1, 2\} \times \{1, 2\} = \{(1, 1), (1, 2), (2, 1), (2, 2)\}$`,
    commands: [R`\times`],
  },
  {
    id: 'rel-union', section: 'relations', tex: R`X \cup Y`, name: 'Unión',
    meaning: R`Elementos que están en $X$ o en $Y$. Con relaciones, la unión reúne los pares de ambas.`,
    commands: [R`\cup`],
  },
  {
    id: 'eq-class', section: 'relations', tex: R`[a]`, name: 'Clase de equivalencia',
    meaning: R`Conjunto de los elementos relacionados con $a$ (incluido $a$). Dos clases son iguales o no tienen elementos en común.`,
    example: R`Con $a \equiv b \pmod{2}$ en $\{1, 2, 3, 4\}$: $[1] = \{1, 3\}$ y $[2] = \{2, 4\}$.`,
    pattern: /\[(?:-?\d+|a)\]/,
  },
  {
    id: 'quotient', section: 'relations', tex: R`A/R`, name: 'Conjunto cociente',
    meaning: R`Conjunto de todas las clases de equivalencia de $R$. Es una partición de $A$: cada elemento está en exactamente una clase. Se escribe como un conjunto de conjuntos.`,
    example: R`Con $a \equiv b \pmod{2}$ en $\{1, 2, 3, 4\}$: $A/R = \{\{1, 3\}, \{2, 4\}\}$.`,
    input: { key: 'Números y operaciones › { }', plain: ['{{1, 3}, {2, 4}}'], latex: R`\{` },
    pattern: /A\/[RS]/,
  },
  // ── Funciones ───────────────────────────────────────────────────────────────
  {
    id: 'fn-arrow', section: 'functions', tex: R`f\colon A \to B`, name: 'Función de A en B',
    meaning: R`Regla que asigna a **cada** elemento de $A$ (el dominio) **exactamente un** elemento de $B$ (el codominio).`,
    example: R`$f\colon \{1, 2\} \to \{p, q\}$ con $f(1) = q,\ f(2) = q$ es una función; no hace falta usar todo $B$.`,
    commands: [R`\colon`, R`\to`],
  },
  {
    id: 'fn-value', section: 'functions', tex: 'f(x)', name: 'Imagen de un elemento',
    meaning: R`Elemento del codominio que la función asigna a $x$. Se dice que $x$ es una preimagen de $f(x)$.`,
    example: R`Si $f(x) = x^{2}$, entonces $f(-2) = 4$: $4$ es la imagen de $-2$.`,
    pattern: /(^|[^\\a-zA-Z])[fgh]\((?:-?\d|x)/,
  },
  {
    id: 'fn-domain', section: 'functions', tex: R`\operatorname{Dom} f`, name: 'Dominio',
    meaning: R`Conjunto de salida de la función. Si solo se da la fórmula de una función real, se toma su **dominio natural**: los $x$ reales para los que la fórmula tiene sentido.`,
    example: R`$\operatorname{Dom} \frac{1}{x - 2} = \mathbb{R} \setminus \{2\}$`,
    commands: [R`\operatorname{Dom}`],
  },
  {
    id: 'fn-range', section: 'functions', tex: R`\text{rango}`, name: 'Codominio y rango',
    meaning: R`El **codominio** es el conjunto de llegada; el **rango** (o conjunto imagen) son los elementos del codominio que de verdad son imagen de alguno: $\{f(x) \mid x \in \operatorname{Dom} f\}$. El rango puede ser más pequeño que el codominio. En las soluciones se escribe $\operatorname{Rango} f$.`,
    example: R`Para $f\colon \{1, 2\} \to \{p, q, r\}$ con $f(1) = f(2) = q$: el codominio es $\{p, q, r\}$ y el rango, $\{q\}$.`,
    textPattern: /\brango\b/,
    commands: [R`\operatorname{Rango}`],
  },
  {
    id: 'fn-image-set', section: 'functions', tex: 'f(S)', name: 'Imagen de un conjunto',
    meaning: R`Conjunto de las imágenes de los elementos de $S$: $f(S) = \{f(x) \mid x \in S\}$. La imagen de todo el dominio es el rango.`,
    example: R`Si $f(x) = x^{2}$, entonces $f([-1, 2]) = [0, 4]$.`,
    pattern: /[fgh]\((?:S|I)\)|[fgh]\\left\(/,
  },
  {
    id: 'preimage', section: 'functions', tex: R`f^{-1}(T)`, name: 'Preimagen (imagen inversa)',
    meaning: R`Elementos del dominio cuya imagen está en $T$: $f^{-1}(T) = \{x \in \operatorname{Dom} f \mid f(x) \in T\}$. Existe para **cualquier** función, aunque no tenga inversa, y puede ser vacía.`,
    example: R`Si $f(x) = x^{2}$, entonces $f^{-1}(\{4\}) = \{-2, 2\}$ y $f^{-1}(\{-1\}) = \varnothing$.`,
    pattern: /[fgh]\^\{-1\}/,
  },
  {
    id: 'reals', section: 'functions', tex: R`\mathbb{R}`, name: 'Números reales',
    meaning: 'Todos los números de la recta: enteros, fracciones e irracionales.',
    example: R`$\mathbb{R} = (-\infty, \infty)$`,
    input: { editor: ['reales'], key: 'Intervalos › ℝ', plain: ['R', 'ℝ'], latex: R`\mathbb{R}` },
    commands: [R`\mathbb{R}`],
  },
  {
    id: 'interval', section: 'functions', tex: R`[a, b],\ (a, b),\ [a, b)`, name: 'Intervalo',
    meaning: R`Números entre $a$ y $b$. El corchete incluye el extremo y el paréntesis lo excluye: $[a, b) = \{x \mid a \le x < b\}$. Un solo punto se escribe $\{a\}$.`,
    example: R`$[1, 3)$ contiene al $1$ y al $2{,}9$, pero no al $3$.`,
    input: { key: 'Intervalos › [ ) y ( ]', plain: ['[1, 3)', '(-2, 5]', ']1, 3['], latex: R`[a,\ b)` },
    pattern: /[[(](?:-?\d|-\\infty|-?\\frac)[^,]*,\\ /,
  },
  {
    id: 'infty', section: 'functions', tex: R`\infty`, name: 'Infinito',
    meaning: R`No es un número: indica que el intervalo no tiene cota por ese lado. Por eso junto a $\infty$ y $-\infty$ siempre va paréntesis.`,
    example: R`$[2, \infty) = \{x \mid x \ge 2\}$`,
    input: { editor: ['infinito'], key: 'Intervalos › ∞', plain: ['∞', 'inf', 'oo', 'infinito'], latex: R`\infty` },
    commands: [R`\infty`],
  },
  {
    id: 'interval-union', section: 'functions', tex: R`I \cup J`, name: 'Unión de intervalos',
    meaning: R`Números que están en alguno de los intervalos. Un conjunto con «huecos» se escribe como unión de intervalos.`,
    example: R`$\{x \mid x^{2} \ge 1\} = (-\infty, -1] \cup [1, \infty)$`,
    input: { key: 'Intervalos › ∪', plain: ['∪', 'U', 'u'], latex: R`\cup` },
    commands: [R`\cup`],
  },
  {
    id: 'interval-minus', section: 'functions', tex: R`\mathbb{R} \setminus \{a\}`, name: 'Todos los reales salvo puntos',
    meaning: R`Los números reales excepto los indicados. Equivale a una unión de intervalos abiertos.`,
    example: R`$\mathbb{R} \setminus \{1\} = (-\infty, 1) \cup (1, \infty)$`,
    input: { key: 'Intervalos › ∖', plain: ['R \\ {1}', 'R - {1}', 'R menos {1}'], latex: R`\setminus` },
    commands: [R`\setminus`],
  },
  {
    id: 'fn-empty', section: 'functions', tex: R`\varnothing`, name: 'Conjunto vacío',
    meaning: R`Conjunto sin elementos; por ejemplo, la preimagen de un conjunto que no corta al rango.`,
    input: { key: 'Intervalos › ∅', plain: ['∅', '{}', 'vacio'], latex: R`\varnothing` },
    commands: [R`\varnothing`, R`\emptyset`],
  },
  {
    id: 'iff', section: 'functions', tex: R`p \iff q`, name: 'Si y solo si',
    meaning: R`Las dos afirmaciones son equivalentes: cada una implica la otra.`,
    example: R`$x - 4 = 0 \iff x = 4$`,
    commands: [R`\iff`],
  },
  {
    id: 'fn-abs', section: 'functions', tex: '|x|', name: 'Valor absoluto',
    meaning: R`Distancia de $x$ al $0$; $|x - h|$ es la distancia de $x$ a $h$. Así, $|x - h| \le r$ significa $h - r \le x \le h + r$.`,
    example: R`$|x - 1| < 2 \iff -1 < x < 3$`,
    pattern: /\|[^|]*x[^|]*\|/,
  },
  // ── Progresiones ────────────────────────────────────────────────────────────
  {
    id: 'seq-term', section: 'sequences', tex: R`a_n`, name: 'Término general (término n-ésimo)',
    meaning: R`El término que ocupa el lugar $n$ de la sucesión: $a_1$ es el primero, $a_2$ el segundo, etc. En una progresión aritmética, $a_n = a_1 + (n - 1)\,d$, una expresión de grado $1$ en $n$.`,
    example: R`En $3,\ 7,\ 11,\ 15,\ \dots$: $a_1 = 3$, $d = 4$ y $a_n = 3 + (n - 1)\cdot 4 = 4n - 1$; por ejemplo, $a_{10} = 39$.`,
    input: { key: 'Sucesiones › aₙ =', plain: ['a_n = 4n - 1'], latex: R`a_{n}=` },
    pattern: /(^|[^\\a-zA-Z])a_\{?(n|\d+|k|p)/,
  },
  {
    id: 'seq-diff', section: 'sequences', tex: R`d`, name: 'Diferencia',
    meaning: R`Cantidad fija que se suma a cada término para obtener el siguiente: $d = a_{n+1} - a_n$. Si $d > 0$ la progresión crece; si $d < 0$, decrece. Puede ser una fracción.`,
    example: R`En $10,\ 7,\ 4,\ 1,\ \dots$ la diferencia es $d = 7 - 10 = -3$.`,
    pattern: /(^|[^\\a-zA-Z])d\s*(=|>|<)/,
  },
  {
    id: 'seq-sum', section: 'sequences', tex: R`S_n`, name: 'Suma de los n primeros términos',
    meaning: R`$S_n = a_1 + a_2 + \cdots + a_n$. El primero y el último suman lo mismo que el segundo y el penúltimo, así que $S_n = \dfrac{n\,(a_1 + a_n)}{2}$.`,
    example: R`$1 + 2 + \cdots + 100 = \dfrac{100\,(1 + 100)}{2} = 5050$.`,
    input: { key: 'Sucesiones › Sₙ =', plain: ['S_n = n(n + 1)/2'], latex: R`S_{n}=` },
    pattern: /S_\{?(n|\d+)/,
  },
  {
    id: 'seq-means', section: 'sequences', tex: R`a,\ m_1,\ \dots,\ m_k,\ b`, name: 'Medios aritméticos',
    meaning: R`Números que, colocados entre $a$ y $b$, forman con ellos una progresión aritmética. Con $k$ medios hay $k + 1$ saltos, así que $d = \dfrac{b - a}{k + 1}$. Con un solo medio, es la media $\dfrac{a + b}{2}$.`,
    example: R`Tres medios entre $2$ y $14$: $d = \dfrac{14 - 2}{4} = 3$, y la progresión es $2,\ 5,\ 8,\ 11,\ 14$.`,
    textPattern: /medios? aritméticos?|término central/i,
  },
  {
    id: 'seq-ratio', section: 'sequences', tex: R`r`, name: 'Razón',
    meaning: R`Número fijo por el que se **multiplica** cada término para obtener el siguiente en una progresión geométrica: $r = \dfrac{a_{n+1}}{a_n}$. Si $r < 0$, los términos alternan de signo; si $|r| < 1$, se acercan a $0$. El término general es $a_n = a_1\cdot r^{n-1}$.`,
    example: R`En $3,\ 6,\ 12,\ 24,\ \dots$: $r = \dfrac{6}{3} = 2$ y $a_n = 3\cdot 2^{n-1}$; por ejemplo, $a_8 = 3\cdot 2^{7} = 384$.`,
    input: { key: 'Sucesiones › x□ (potencia)', plain: ['a_n = 3*2^(n-1)', '5*(1/2)^n'], latex: R`^{` },
    pattern: /(^|[^\\a-zA-Z])r\s*(=|<|>|\^)|\^\{n ?- ?1\}/,
  },
  {
    id: 'seq-gsum', section: 'sequences', tex: R`S_n = \frac{a_1\,(r^{n} - 1)}{r - 1}`, name: 'Suma de una progresión geométrica',
    meaning: R`Suma de los $n$ primeros términos cuando la razón es $r \ne 1$. Equivale a $\dfrac{a_1(1 - r^{n})}{1 - r}$, más cómoda si $r < 1$. Sale de restar $S_n$ y $r\,S_n$: casi todos los términos se cancelan.`,
    example: R`$1 + 2 + 4 + \cdots + 2^{9} = \dfrac{1\cdot(2^{10} - 1)}{2 - 1} = 1023$.`,
    textPattern: /progresión geométrica/i,
  },
  {
    id: 'seq-infinite', section: 'sequences', tex: R`S_\infty = \frac{a_1}{1 - r}`, name: 'Suma infinita',
    meaning: R`Si $|r| < 1$, las potencias $r^{n}$ se hacen tan pequeñas como se quiera y la suma de **todos** los términos es finita: $S_\infty = \dfrac{a_1}{1 - r}$. Si $|r| \ge 1$, la suma infinita no existe.`,
    example: R`$1 + \tfrac{1}{2} + \tfrac{1}{4} + \cdots = \dfrac{1}{1 - \tfrac{1}{2}} = 2$.`,
    commands: [R`\infty`],
  },
  {
    id: 'seq-sigma', section: 'sequences', tex: R`\sum_{k=1}^{\infty} a_k`, name: 'Sumatorio (sigma)',
    meaning: R`Suma de los términos $a_k$ para $k$ desde el valor de abajo hasta el de arriba (aquí, sin fin). El primer sumando es el del índice inicial, que puede ser $0$, $1$ o $2$.`,
    example: R`$\sum_{k=1}^{\infty} \left(\tfrac{1}{3}\right)^{k} = \tfrac{1}{3} + \tfrac{1}{9} + \cdots = \dfrac{\tfrac{1}{3}}{1 - \tfrac{1}{3}} = \tfrac{1}{2}$.`,
    commands: [R`\sum`],
  },
  {
    id: 'seq-periodic', section: 'sequences', tex: R`0.1\overline{6}`, name: 'Decimal periódico',
    meaning: R`La barra marca las cifras que se repiten indefinidamente. Los bloques repetidos forman una progresión geométrica de razón $\tfrac{1}{10}$, $\tfrac{1}{100}$, …, según cuántas cifras tenga el bloque; por eso todo decimal periódico es una fracción.`,
    example: R`$0.\overline{36} = 0.36 + 0.0036 + \cdots = \dfrac{0.36}{1 - \tfrac{1}{100}} = \dfrac{36}{99} = \dfrac{4}{11}$.`,
    commands: [R`\overline`],
  },
  {
    id: 'seq-log', section: 'sequences', tex: R`\log x`, name: 'Logaritmo',
    meaning: R`El exponente al que hay que elevar la base ($10$) para obtener $x$. Sirve para despejar un exponente: $r^{n} > c \iff n > \dfrac{\log c}{\log r}$ cuando $r > 1$ (si $0 < r < 1$, el sentido se invierte, porque $\log r < 0$).`,
    example: R`$2^{n} > 1000 \iff n > \dfrac{\log 1000}{\log 2} \approx 9.97$, así que el primer entero es $n = 10$.`,
    commands: [R`\log`],
  },
  {
    id: 'approx', section: 'sequences', tex: R`a \approx b`, name: 'Aproximadamente igual',
    meaning: R`$a$ vale más o menos $b$. Solo sirve para orientarse: los cálculos y la respuesta se hacen con valores exactos.`,
    example: R`$\dfrac{130}{3} \approx 43.3$, así que el primer entero mayor es $44$.`,
    commands: [R`\approx`],
  },
  {
    id: 'seq-discriminant', section: 'sequences', tex: R`\Delta`, name: 'Discriminante',
    meaning: R`$\Delta = b^2 - 4ac$ en una ecuación de segundo grado $an^2 + bn + c = 0$. Al buscar cuántos términos dan una suma, si $\Delta$ es un cuadrado perfecto las soluciones son racionales, y solo vale la que es un entero positivo.`,
    example: R`$n^2 + n - 12 = 0$: $\Delta = 1 + 48 = 49 = 7^2$, de donde $n = 3$ o $n = -4$; el número de términos es $3$.`,
    commands: [R`\Delta`],
  },
  {
    id: 'seq-harmonic', section: 'sequences', tex: R`\frac{1}{a_1},\ \frac{1}{a_2},\ \frac{1}{a_3},\ \dots`, name: 'Progresión armónica',
    meaning: R`Sucesión cuyos **recíprocos** forman una progresión aritmética. No tiene fórmula de suma propia: todo se resuelve invirtiendo, trabajando con la progresión aritmética de los recíprocos y volviendo a invertir. Si los recíprocos son $b_1 + (n - 1)\,d$, el término general es $a_n = \dfrac{1}{b_1 + (n - 1)\,d}$, una fracción con $n$ en el denominador.`,
    example: R`$\tfrac{1}{2},\ \tfrac{1}{5},\ \tfrac{1}{8},\ \dots$: los recíprocos $2,\ 5,\ 8,\ \dots$ tienen $d = 3$, así que $a_n = \dfrac{1}{3n - 1}$ y $a_{10} = \tfrac{1}{29}$.`,
    input: { key: 'Sucesiones › Fracción', plain: ['a_n = 1/(3n - 1)', '6/(3n-1)'], latex: R`\frac{1}{3n-1}` },
    textPattern: /progresión armónica/i,
  },
  {
    id: 'seq-hmean', section: 'sequences', tex: R`H = \frac{2ab}{a + b}`, name: 'Media armónica',
    meaning: R`Número $H$ que forma con $a$ y $b$ una progresión armónica: $\dfrac{2}{H} = \dfrac{1}{a} + \dfrac{1}{b}$. Para dos positivos se cumplen $A\cdot H = G^2$ (media aritmética por armónica igual a geométrica al cuadrado) y $H \le G \le A$. La velocidad media de un trayecto con tramos **iguales en distancia** es la media armónica de las velocidades, no la aritmética. Los **medios armónicos** entre $a$ y $b$ se obtienen interpolando medios aritméticos entre $\tfrac{1}{a}$ y $\tfrac{1}{b}$.`,
    example: R`Ida a $60$ km/h y vuelta a $40$ km/h: $H = \dfrac{2\cdot 60\cdot 40}{60 + 40} = 48$ km/h, no $50$.`,
    textPattern: /media armónica|medios armónicos|velocidad media/i,
  },
  {
    id: 'seq-telescopic', section: 'sequences', tex: R`\frac{1}{b_k\, b_{k+1}} = \frac{1}{d}\left(\frac{1}{b_k} - \frac{1}{b_{k+1}}\right)`, name: 'Suma telescópica',
    meaning: R`Si $b_1,\ b_2,\ \dots$ es una progresión aritmética de diferencia $d$, cada sumando $\dfrac{1}{b_k\,b_{k+1}}$ es una diferencia de dos fracciones. Al sumar, cada fracción negativa se cancela con la positiva siguiente y solo quedan la primera y la última: $\sum_{k=1}^{n} \dfrac{1}{b_k\,b_{k+1}} = \dfrac{1}{d}\left(\dfrac{1}{b_1} - \dfrac{1}{b_{n+1}}\right)$. Si los $b_k$ crecen sin límite, la suma infinita es $\dfrac{1}{d\,b_1}$.`,
    example: R`$\dfrac{1}{1\cdot 2} + \dfrac{1}{2\cdot 3} + \cdots + \dfrac{1}{99\cdot 100} = 1 - \dfrac{1}{100} = \dfrac{99}{100}$.`,
    textPattern: /telescópica|\\sum_\{k=1\}\^\{[^}]*\} \\frac\{\d+\}\{\(?\d*k|\\frac\{\d+\}\{\d+\\cdot \d+\} \+/i,
  },
  // ── Teorema del binomio ─────────────────────────────────────────────────────
  {
    id: 'bin-fact', section: 'binomial', tex: R`n!`, name: 'Factorial',
    meaning: R`Producto de los naturales de $1$ a $n$: $n! = 1\cdot 2\cdot 3\cdots n$, con $0! = 1$. Cuenta las formas de ordenar $n$ objetos. Cada factorial contiene a los anteriores: $(n+1)! = (n+1)\cdot n!$, lo que permite simplificar cocientes.`,
    example: R`$5! = 120$ y $\dfrac{10!}{8!} = 10\cdot 9 = 90$.`,
    pattern: /(\d|n|\))!/,
  },
  {
    id: 'bin-binom', section: 'binomial', tex: R`\binom{n}{k}`, name: 'Número combinatorio',
    meaning: R`Se lee «$n$ sobre $k$»: cuántos grupos de $k$ elementos, sin importar el orden, se pueden elegir entre $n$. Vale $\dfrac{n!}{k!\,(n-k)!} = \dfrac{n(n-1)\cdots(n-k+1)}{k!}$. Es simétrico, $\binom{n}{k} = \binom{n}{n-k}$, y cumple la **regla de Pascal**: $\binom{n}{k} + \binom{n}{k+1} = \binom{n+1}{k+1}$. Otras notaciones: $C(n, k)$, $C_n^k$, $_{n}C_{k}$.`,
    example: R`$\binom{5}{2} = \dfrac{5\cdot 4}{2\cdot 1} = 10$: hay $10$ parejas posibles entre $5$ personas. Por simetría, $\binom{5}{3} = 10$ también.`,
    commands: [R`\binom`],
  },
  {
    id: 'bin-pascal', section: 'binomial', tex: R`\begin{array}{c} 1 \\ 1\quad 1 \\ 1\quad 2\quad 1 \\ 1\quad 3\quad 3\quad 1 \end{array}`, name: 'Triángulo de Pascal',
    meaning: R`Triángulo de números combinatorios: la fila $n$ (empezando a contar en $0$) contiene $\binom{n}{0}, \binom{n}{1}, \dots, \binom{n}{n}$, que son los coeficientes de $(a + b)^{n}$. Cada número es la suma de los dos que tiene encima (regla de Pascal) y la fila $n$ suma $2^{n}$.`,
    example: R`Fila $4$: $1,\ 4,\ 6,\ 4,\ 1$, que suman $16 = 2^{4}$; por eso $(a + b)^{4} = a^{4} + 4a^{3}b + 6a^{2}b^{2} + 4ab^{3} + b^{4}$.`,
    textPattern: /Pascal/,
  },
  {
    id: 'bin-theorem', section: 'binomial', tex: R`(a + b)^{n} = \sum_{k=0}^{n} \binom{n}{k}\, a^{n-k}\, b^{k}`, name: 'Teorema del binomio',
    meaning: R`Desarrollo de la potencia de una suma: $n + 1$ términos en los que el exponente de $a$ baja de $n$ a $0$, el de $b$ sube de $0$ a $n$ y los coeficientes son la fila $n$ del triángulo de Pascal. El símbolo $\sum$ indica la suma de todos los términos para $k = 0, 1, \dots, n$. Si $b$ es negativo, los términos con potencia impar de $b$ son negativos. Con $a = b = 1$ da la suma de una fila, $2^{n}$, y sustituir $x = 1$ en un desarrollo da la suma de sus coeficientes.`,
    example: R`$(x - 2)^{3} = x^{3} + 3x^{2}(-2) + 3x(-2)^{2} + (-2)^{3} = x^{3} - 6x^{2} + 12x - 8$.`,
    commands: [R`\sum`],
    textPattern: /desarroll/i,
  },
  {
    id: 'bin-term', section: 'binomial', tex: R`T_{k+1} = \binom{n}{k}\, a^{n-k}\, b^{k}`, name: 'Término general',
    meaning: R`Término que ocupa el lugar $k + 1$ en el desarrollo de $(a + b)^{n}$: el exponente de $b$ es **uno menos** que el lugar. Para buscar el término con una potencia concreta de $x$ (o el término independiente) se escribe el exponente de $x$ de $T_{k+1}$ en función de $k$ y se iguala al exponente pedido; $k$ debe ser un entero entre $0$ y $n$.`,
    example: R`En $(x^{2} + \tfrac{1}{x})^{6}$: $T_{k+1} = \binom{6}{k} x^{2(6-k)} x^{-k} = \binom{6}{k} x^{12 - 3k}$. El independiente tiene $12 - 3k = 0$, $k = 4$: $T_5 = \binom{6}{4} = 15$.`,
    pattern: /T_\{/,
    textPattern: /término general|término central|términos centrales/i,
  },
  {
    id: 'bin-independent', section: 'binomial', tex: R`x^{0}`, name: 'Término independiente',
    meaning: R`Término del desarrollo que no contiene $x$ (su exponente es $0$). Aparece cuando el binomio tiene potencias positivas y negativas de $x$ que se compensan; si ningún entero $k$ entre $0$ y $n$ anula el exponente, no hay término independiente (vale $0$).`,
    example: R`$(x + \tfrac{1}{x})^{4}$: $T_{k+1} = \binom{4}{k} x^{4 - 2k}$; con $k = 2$ queda $\binom{4}{2} = 6$, el término independiente.`,
    textPattern: /término independiente|independiente de/i,
  },
  {
    id: 'bin-quadratic', section: 'binomial', tex: R`n = \frac{-b \pm \sqrt{b^{2} - 4ac}}{2a}`, name: 'Fórmula de la ecuación de segundo grado',
    meaning: R`Soluciones de $an^{2} + bn + c = 0$: el signo $\pm$ indica que hay dos, una con $+$ y otra con $-$. En los problemas con números combinatorios la incógnita es un natural, así que se descartan las raíces negativas o las que no permiten escribir los números combinatorios del enunciado.`,
    example: R`$\binom{n}{2} = 15$: $n^{2} - n - 30 = 0$, $n = \frac{1 \pm 11}{2}$, es decir, $n = 6$ o $n = -5$; vale $n = 6$.`,
    commands: [R`\pm`],
  },
  {
    id: 'bin-greatest', section: 'binomial', tex: R`\frac{T_{k+2}}{T_{k+1}} = \frac{n-k}{k+1}\cdot\frac{b}{a}`, name: 'Coeficiente máximo',
    meaning: R`Para encontrar el mayor coeficiente de $(a + b)^{n}$ se compara cada coeficiente con el anterior: el cociente $\frac{n-k}{k+1}\cdot\frac{b}{a}$ es mayor que $1$ mientras los coeficientes crecen. Se despeja $k$ de la desigualdad; si el límite no es entero se escribe aproximado con $\approx$ («aproximadamente igual a») y el máximo está en el primer entero que lo supera. Si es entero, hay dos coeficientes máximos iguales.`,
    example: R`$(1 + 2x)^{10}$: $\frac{10-k}{k+1}\cdot 2 > 1 \Rightarrow k < \frac{19}{3} \approx 6.33$, así que crece hasta $k = 7$ y el mayor coeficiente es $\binom{10}{7}2^{7} = 15360$.`,
    commands: [R`\approx`],
    textPattern: /mayor coeficiente|coeficiente máximo/i,
  },
  {
    id: 'bin-remainder', section: 'binomial', tex: R`(m + 1)^{N} = m\cdot M + 1`, name: 'Restos con el binomio',
    meaning: R`Para hallar el resto de una potencia grande entre $m$ se escribe la base (o una potencia de ella) como un múltiplo de $m$ más o menos $1$. En el desarrollo, todos los términos menos el último son múltiplos de $m$, así que el resto es el de $(\pm 1)^{N}$. Entre $m^{2}$ cuentan los **dos** últimos términos: $(m + 1)^{N} = m^{2}M + Nm + 1$. El resto debe quedar entre $0$ y el divisor menos $1$.`,
    example: R`$2^{100} = 2\cdot(2^{3})^{33} = 2\,(7 + 1)^{33}$, que deja resto $2\cdot 1 = 2$ al dividir entre $7$.`,
    textPattern: /resto de dividir|últimas cifras/i,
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
    id: 'ind-statement', section: 'induction', tex: R`P(n)`, name: 'Enunciado que depende de n',
    meaning: R`Afirmación que puede ser verdadera o falsa para cada entero $n$: una fórmula, una divisibilidad o una desigualdad. **Principio de inducción:** si $P(n_0)$ es verdadera (caso base) y $P(k) \Rightarrow P(k+1)$ para todo $k \ge n_0$ (paso inductivo), entonces $P(n)$ es verdadera para todo $n \ge n_0$.`,
    example: R`$P(n)$: «$1 + 2 + \cdots + n = \frac{n(n+1)}{2}$». $P(1)$ dice $1 = 1$, y de $P(k)$ se deduce $P(k+1)$ sumando $k+1$ a ambos lados.`,
    pattern: /P\([nk]/,
  },
  {
    id: 'ind-hypothesis', section: 'induction', tex: R`P(k) \Rightarrow P(k+1)`, name: 'Hipótesis de inducción y paso inductivo',
    meaning: R`En el paso inductivo se fija un $k \ge n_0$ **cualquiera**, se supone $P(k)$ (la hipótesis de inducción) y con ella se demuestra $P(k+1)$. No se supone $P(k)$ para todo $k$, que es justo lo que se quiere demostrar.`,
    example: R`Para $2^{n} > n$: si $2^{k} > k$, entonces $2^{k+1} = 2\cdot 2^{k} > 2k \ge k + 1$.`,
    textPattern: /[Hh]ipótesis de inducción/,
  },
  {
    id: 'ind-sigma', section: 'induction', tex: R`\sum_{i=1}^{n} f(i)`, name: 'Sumatorio (sigma)',
    meaning: R`Suma de $f(i)$ para $i$ desde el índice de abajo hasta el de arriba. Clave del paso inductivo: la suma hasta $k+1$ es la suma hasta $k$ más el último término, $\sum_{i=1}^{k+1} f(i) = \sum_{i=1}^{k} f(i) + f(k+1)$.`,
    example: R`$\sum_{i=1}^{3} i^{2} = 1 + 4 + 9 = 14$.`,
    commands: [R`\sum`],
  },
  {
    id: 'ind-divides', section: 'induction', tex: R`m \mid a`, name: 'Divide a',
    meaning: R`Se lee «$m$ divide a $a$»: $a$ es múltiplo de $m$, es decir, $a = m\cdot t$ para algún entero $t$. Si $m \mid a$ y $m \mid b$, entonces $m$ divide a cualquier $x\,a + y\,b$ con $x, y$ enteros.`,
    example: R`$7 \mid 35$ porque $35 = 7\cdot 5$; $7 \nmid 20$.`,
    commands: [R`\mid`],
  },
  {
    id: 'ind-binom', section: 'induction', tex: R`\binom{p}{j}`, name: 'Número combinatorio',
    meaning: R`Coeficiente de $k^{j}$ al desarrollar $(k+1)^{p}$ con el teorema del binomio: $\binom{p}{j} = \frac{p!}{j!\,(p-j)!}$. Si $p$ es primo y $1 \le j \le p-1$, es múltiplo de $p$.`,
    example: R`$(k+1)^{5} = k^{5} + 5k^{4} + 10k^{3} + 10k^{2} + 5k + 1$: los coeficientes intermedios $5, 10, 10, 5$ son múltiplos de $5$.`,
    commands: [R`\binom`],
  },
  {
    id: 'ind-fact', section: 'induction', tex: R`n!`, name: 'Factorial',
    meaning: R`Producto $n! = 1\cdot 2\cdots n$. En el paso inductivo se usa $(k+1)! = (k+1)\cdot k!$: el factorial crece más deprisa que cualquier potencia $a^{n}$ a partir de cierto $n$.`,
    example: R`$4! = 24 > 2^{4} = 16$, y $5! = 5\cdot 4! = 120$.`,
    pattern: /(\d|n|k|\))!/,
  },
  {
    id: 'ind-n0', section: 'induction', tex: R`n_0`, name: 'Primer valor del enunciado',
    meaning: R`Entero desde el que se demuestra el enunciado; es el caso base. En una desigualdad puede no ser $1$: hay que comprobar los primeros valores y empezar donde la desigualdad ya no deja de cumplirse.`,
    example: R`$2^{n} > n^{2}$ se cumple en $n = 1$, falla en $n = 2, 3, 4$ y vale para todo $n \ge 5$: $n_0 = 5$.`,
    pattern: /n_0/,
  },
  {
    id: 'ind-strong', section: 'induction', tex: R`P(k-1),\ P(k) \Rightarrow P(k+1)`, name: 'Inducción fuerte',
    meaning: R`Variante en la que se suponen verdaderos **varios** casos anteriores (o todos desde $n_0$) para demostrar $P(k+1)$. Hace falta cuando la recurrencia usa $a_k$ y $a_{k-1}$; entonces se comprueban dos casos base.`,
    example: R`Si $a_{n+1} = 5a_n - 6a_{n-1}$, para probar la fórmula de $a_{k+1}$ se usan las de $a_k$ y $a_{k-1}$, y se comprueban $n = 1$ y $n = 2$.`,
    textPattern: /inducción fuerte|\(fuerte\)/,
  },
  {
    id: 'po-div', section: 'polynomials', tex: R`P(x) \div D(x)`, name: 'División de polinomios',
    meaning: R`Dividir $P(x)$ entre $D(x)$ es hallar el cociente $Q(x)$ y el residuo $R(x)$ con $P(x) = D(x)\,Q(x) + R(x)$ y $R(x)$ de grado **menor** que $D(x)$. La división es exacta si $R(x) = 0$; entonces $D(x)$ es un factor de $P(x)$.`,
    example: R`$\left(x^{3} - 1\right) \div \left(x - 1\right)$: $Q(x) = x^{2} + x + 1$ y $R = 0$.`,
    commands: [R`\div`],
  },
  {
    id: 'po-ruffini', section: 'polynomials', tex: R`\boxed{R}`, name: 'Regla de Ruffini (división sintética)',
    meaning: R`Tabla para dividir entre $x - a$: se escriben los coeficientes de mayor a menor grado (con $0$ en las potencias que faltan) y $a$ a la izquierda; se baja el primero, se multiplica por $a$ y se suma al siguiente. La última fila da el cociente y el número recuadrado es el residuo. Si el divisor es $bx - c$, se usa $a = \frac{c}{b}$ y después se divide el cociente entre $b$.`,
    example: R`Para $\left(x^{3} - 2x + 4\right) \div (x + 2)$ se usan los coeficientes $1, 0, -2, 4$ y $a = -2$: el cociente es $x^{2} - 2x + 2$ y el residuo $0$.`,
    commands: [R`\boxed`],
  },
  {
    id: 'po-remainder', section: 'polynomials', tex: R`R = P(a)`, name: 'Teoremas del residuo y del factor',
    meaning: R`El residuo de dividir $P(x)$ entre $x - a$ es $P(a)$ (teorema del residuo). En particular, $x - a$ es un factor de $P(x)$ si y solo si $P(a) = 0$ (teorema del factor). Si el divisor es de grado 2 con raíces $a$ y $b$, el residuo es $\alpha x + \beta$ y se halla con $P(a)$ y $P(b)$.`,
    example: R`El residuo de $\left(x^{50} - 3x + 1\right) \div (x + 1)$ es $P(-1) = 1 + 3 + 1 = 5$.`,
    textPattern: /[Tt]eorema del (residuo|factor)/,
  },
  {
    id: 'po-implies', section: 'polynomials', tex: R`A \Longrightarrow B`, name: 'Implica (por lo tanto)',
    meaning: R`De lo que está a la izquierda se deduce lo de la derecha: une los pasos de un despeje o de un razonamiento.`,
    example: R`$3r = 6 \Longrightarrow r = 2$.`,
    commands: [R`\Longrightarrow`],
  },
  {
    id: 'po-greek', section: 'polynomials', tex: R`\alpha, \beta, \gamma, \delta`, name: 'Alfa, beta, gamma y delta',
    meaning: R`Nombres de las raíces de un polinomio cuando no se calculan (por ejemplo, en las fórmulas de Cardano-Vieta). En el residuo $\alpha x + \beta$ de una división entre un polinomio de grado 2, son los coeficientes desconocidos.`,
    example: R`Si $\alpha, \beta, \gamma$ son las raíces de $x^{3} - 6x^{2} + 11x - 6$, entonces $\alpha + \beta + \gamma = 6$.`,
    commands: [R`\alpha`, R`\beta`, R`\gamma`, R`\delta`],
  },
  {
    id: 'po-vieta', section: 'polynomials', tex: R`\sum \alpha\beta`, name: 'Sumas simétricas de las raíces',
    meaning: R`$\sum\alpha\beta$ es la suma de los productos de las raíces tomadas de dos en dos (sin repetir pares). Para $ax^{3} + bx^{2} + cx + d$: $\alpha+\beta+\gamma = -\frac{b}{a}$, $\sum\alpha\beta = \frac{c}{a}$ y $\alpha\beta\gamma = -\frac{d}{a}$ (fórmulas de Cardano-Vieta; los signos alternan).`,
    example: R`Con raíces $1, 2, 3$: $\sum\alpha\beta = 1\cdot 2 + 1\cdot 3 + 2\cdot 3 = 11$.`,
    commands: [R`\sum`],
  },
  {
    id: 'po-pm', section: 'polynomials', tex: R`p \pm q`, name: 'Más o menos',
    meaning: R`Abrevia dos valores, $p + q$ y $p - q$. En una respuesta, $1 \pm \sqrt{2}$ cuenta como las dos raíces $1 + \sqrt{2}$ y $1 - \sqrt{2}$.`,
    example: R`Las raíces de $x^{2} - 2x - 1$ son $1 \pm \sqrt{2}$.`,
    input: { key: 'Números y operaciones › ±', plain: ['±', '+-'], latex: R`\pm` },
    commands: [R`\pm`],
  },
  {
    id: 'po-discriminant', section: 'polynomials', tex: R`\Delta = b^{2} - 4ac`, name: 'Discriminante',
    meaning: R`Decide el tipo de raíces de $ax^{2} + bx + c$ con coeficientes racionales: si $\Delta$ es un cuadrado perfecto, son racionales; si $\Delta > 0$ no lo es, irracionales y conjugadas ($p \pm \sqrt{m}$); si $\Delta = 0$, una raíz doble; si $\Delta < 0$, complejas conjugadas.`,
    example: R`$x^{2} - 4x + 13$: $\Delta = 16 - 52 = -36$, así que $x = \frac{4 \pm 6i}{2} = 2 \pm 3i$.`,
    commands: [R`\Delta`],
  },
  {
    id: 'po-complex', section: 'polynomials', tex: R`\mathbb{C}`, name: 'Números complejos',
    meaning: R`Conjunto de los números $a + bi$. **Teorema fundamental del álgebra:** todo polinomio de grado $n \ge 1$ tiene exactamente $n$ raíces en $\mathbb{C}$, contando cada una tantas veces como su multiplicidad.`,
    example: R`$x^{4} - 1 = (x - 1)(x + 1)(x - i)(x + i)$ tiene las cuatro raíces $1, -1, i, -i$.`,
    commands: [R`\mathbb{C}`],
  },
  {
    id: 'po-conjugate', section: 'polynomials', tex: R`\overline{z}`, name: 'Raíces conjugadas',
    meaning: R`Si un polinomio tiene coeficientes **reales** y $z = p + si$ es raíz, su conjugado $\overline{z} = p - si$ también lo es, y $(x - z)(x - \overline{z}) = x^{2} - 2px + p^{2} + s^{2}$ tiene coeficientes reales. Con coeficientes **racionales** ocurre lo mismo con $p + \sqrt{m}$ y $p - \sqrt{m}$.`,
    example: R`Si $1 + 2i$ es raíz de un polinomio real, también lo es $1 - 2i$, y $x^{2} - 2x + 5$ es un factor.`,
    commands: [R`\overline`],
  },
  {
    id: 'po-rho', section: 'polynomials', tex: R`\frac{m}{\rho},\ m,\ m\rho`, name: 'Raíces en progresión geométrica',
    meaning: R`Forma de escribir tres raíces en progresión geométrica de razón $\rho$ (rho) con término central $m$: su producto es $m^{3}$, lo que permite hallar $m$ con Cardano-Vieta.`,
    example: R`Las raíces $1, 2, 4$ son $\frac{2}{2},\ 2,\ 2\cdot 2$: $m = 2$ y $\rho = 2$.`,
    commands: [R`\rho`],
  },
  // ── Dominio y límites ──────────────────────────────────────────────────────
  {
    id: 'lim-dom', section: 'limits', tex: R`\operatorname{Dom} f`, name: 'Dominio natural',
    meaning: R`Si solo se da la fórmula, el dominio es el mayor conjunto de números reales donde la fórmula tiene sentido. Las restricciones habituales son tres: radicando de una raíz cuadrada $\ge 0$, denominador $\ne 0$ y argumento de un logaritmo $> 0$.`,
    example: R`$\operatorname{Dom} \dfrac{\sqrt{2x - 1}}{x - 3} = \left[\frac{1}{2}, 3\right) \cup (3, \infty)$`,
    commands: [R`\operatorname{Dom}`],
  },
  {
    id: 'lim-reals', section: 'limits', tex: R`\mathbb{R}`, name: 'Números reales',
    meaning: 'Todos los números de la recta. Un dominio sin restricciones es $\\mathbb{R} = (-\\infty, \\infty)$.',
    example: R`$\operatorname{Dom}\, (x^{2} + 1) = \mathbb{R}$`,
    input: { editor: ['reales'], key: 'Intervalos › ℝ', plain: ['R', 'ℝ'], latex: R`\mathbb{R}` },
    commands: [R`\mathbb{R}`],
  },
  {
    id: 'lim-interval', section: 'limits', tex: R`[a, b),\ (a, \infty)`, name: 'Intervalos e infinito',
    meaning: R`El corchete incluye el extremo y el paréntesis lo excluye. $\infty$ no es un número: indica que no hay cota por ese lado, y junto a él siempre va paréntesis.`,
    example: R`$2x - 1 \ge 0 \Longleftrightarrow x \in \left[\frac{1}{2}, \infty\right)$`,
    input: { editor: ['infinito'], key: 'Intervalos › ∞', plain: ['∞', 'inf', 'oo', 'infinito'], latex: R`\infty` },
    commands: [R`\infty`],
  },
  {
    id: 'lim-union', section: 'limits', tex: R`I \cup J`, name: 'Unión de intervalos',
    meaning: R`Números que están en alguno de los intervalos. Un dominio con «huecos» se escribe como unión.`,
    example: R`$(-\infty, 3) \cup (3, \infty)$`,
    input: { key: 'Intervalos › ∪', plain: ['∪', 'U', 'u'], latex: R`\cup` },
    commands: [R`\cup`],
  },
  {
    id: 'lim-minus', section: 'limits', tex: R`A \setminus \{a\}`, name: 'Quitar puntos',
    meaning: R`Los elementos de $A$ salvo los indicados: así se quitan los ceros del denominador.`,
    example: R`$\left[\frac{1}{2}, \infty\right) \setminus \{3\} = \left[\frac{1}{2}, 3\right) \cup (3, \infty)$`,
    input: { key: 'Intervalos › ∖', plain: ['R \\ {1}', 'R - {1}', 'R menos {1}'], latex: R`\setminus` },
    commands: [R`\setminus`],
  },
  {
    id: 'lim-ln', section: 'limits', tex: R`\ln x`, name: 'Logaritmo natural',
    meaning: R`Logaritmo en base $e$. Solo está definido para argumentos **positivos**: $\ln 0$ y el logaritmo de un negativo no existen.`,
    example: R`$\operatorname{Dom} \ln(x - 2) = (2, \infty)$`,
    commands: [R`\ln`],
  },
  {
    id: 'lim-sign', section: 'limits', tex: R`\begin{array}{c|cc} & (-\infty, a) & (a, \infty) \end{array}`, name: 'Tabla de signos',
    meaning: R`Para resolver $\frac{P(x)}{Q(x)} \ge 0$ se marcan en la recta los ceros de cada factor, se elige un número de prueba en cada intervalo y se multiplica el signo de los factores. Los ceros del denominador nunca se incluyen.`,
    example: R`$\frac{x + 1}{x - 2} > 0$ en $(-\infty, -1) \cup (2, \infty)$`,
    textPattern: /[Tt]abla de signos/,
  },
  {
    id: 'lim-lim', section: 'limits', tex: R`\lim_{x \to a} f(x)`, name: 'Límite',
    meaning: R`Valor al que se acerca $f(x)$ cuando $x$ se acerca a $a$ (sin llegar a valer $a$). Se lee «límite de $f(x)$ cuando $x$ tiende a $a$». Si $f$ es continua en $a$, basta sustituir.`,
    example: R`$\lim_{x \to 2} (x^{2} + 1) = 5$`,
    commands: [R`\lim`, R`\to`],
  },
  {
    id: 'lim-indet', section: 'limits', tex: R`\frac{0}{0}`, name: 'Indeterminación 0/0',
    meaning: R`Al sustituir, numerador y denominador valen $0$. **No** es un valor (ni $0$ ni $1$): indica que hay un factor común que se anula. Se elimina factorizando (teorema del factor y Ruffini) o multiplicando por el conjugado, y después se sustituye.`,
    example: R`$\lim_{x \to 3} \dfrac{x^{2} - 9}{x - 3} = \lim_{x \to 3} (x + 3) = 6$`,
    pattern: /\\frac\{0\}\{0\}/,
  },
  {
    id: 'lim-ruffini', section: 'limits', tex: R`\boxed{0}`, name: 'Ruffini (residuo recuadrado)',
    meaning: R`En la tabla de Ruffini para dividir entre $x - a$, el número recuadrado es el residuo. Si vale $0$, $x - a$ es un factor y la última fila da el cociente.`,
    example: R`$x^{2} - 9 = (x - 3)(x + 3)$`,
    commands: [R`\boxed`],
  },
  {
    id: 'lim-conj', section: 'limits', tex: R`\sqrt{u} + b`, name: 'Conjugado (racionalizar)',
    meaning: R`El conjugado de $\sqrt{u} - b$ es $\sqrt{u} + b$. Su producto no tiene raíces: $(\sqrt{u} - b)(\sqrt{u} + b) = u - b^{2}$. Se multiplica arriba y abajo por el conjugado para deshacer una indeterminación.`,
    example: R`$\dfrac{\sqrt{x} - 2}{x - 4} = \dfrac{x - 4}{(x - 4)(\sqrt{x} + 2)} = \dfrac{1}{\sqrt{x} + 2}$`,
    textPattern: /conjugado/,
  },
  {
    id: 'lim-def', section: 'limits', tex: R`f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}`, name: 'Derivada por definición',
    meaning: R`Pendiente de la recta tangente en $x = a$: límite del cociente incremental. Al sustituir $h = 0$ siempre sale $\frac{0}{0}$; hay que simplificar hasta cancelar $h$.`,
    example: R`Para $f(x) = x^{2}$: $\dfrac{(2 + h)^{2} - 4}{h} = 4 + h \to 4$, así que $f'(2) = 4$.`,
    pattern: /f'\(/,
  },
  {
    id: 'lim-implies', section: 'limits', tex: R`A \Longrightarrow B`, name: 'Implica',
    meaning: R`De lo que está a la izquierda se deduce lo de la derecha: une los pasos de un despeje.`,
    example: R`$2x - 1 \ge 0 \Longrightarrow x \ge \frac{1}{2}$`,
    commands: [R`\Longrightarrow`],
  },
  // ── Reglas de derivación ───────────────────────────────────────────────────
  {
    id: 'der-prime', section: 'derivatives', tex: R`f'(x)`, name: 'Función derivada',
    meaning: R`Da la pendiente de la recta tangente a la gráfica de $f$ en cada punto. Se lee «$f$ prima de $x$». Se obtiene con las reglas de derivación sin calcular límites.`,
    example: R`Si $f(x) = x^{3}$, entonces $f'(x) = 3x^{2}$ y $f'(2) = 12$.`,
    pattern: /f'\(x\)/,
  },
  {
    id: 'der-product', section: 'derivatives', tex: R`(uv)' = u'v + uv'`, name: 'Regla del producto',
    meaning: R`La derivada de un producto **no** es el producto de las derivadas: se deriva un factor dejando el otro igual, y se suman los dos resultados.`,
    example: R`$\left(x^{2}e^{3x}\right)' = 2x\,e^{3x} + x^{2}\cdot 3e^{3x} = xe^{3x}(3x + 2)$`,
    textPattern: /[Rr]egla del producto/,
  },
  {
    id: 'der-quotient', section: 'derivatives', tex: R`\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^{2}}`, name: 'Regla del cociente',
    meaning: R`El orden del numerador importa: primero se deriva el de arriba. El denominador es el de abajo **al cuadrado**.`,
    example: R`$\left(\frac{\ln x}{x}\right)' = \frac{\frac{1}{x}\cdot x - \ln x}{x^{2}} = \frac{1 - \ln x}{x^{2}}$`,
    textPattern: /[Rr]egla del cociente/,
  },
  {
    id: 'der-chain', section: 'derivatives', tex: R`\left[f(g(x))\right]' = f'(g(x))\cdot g'(x)`, name: 'Regla de la cadena',
    meaning: R`Para derivar una composición se deriva la función de fuera (dejando dentro lo mismo) y se multiplica por la derivada de la de dentro. Para potencias: $\left[g^{n}\right]' = n\,g^{n-1}\cdot g'$.`,
    example: R`$\left[(x^{2} + 1)^{3}\right]' = 3(x^{2} + 1)^{2}\cdot 2x = 6x(x^{2} + 1)^{2}$`,
    textPattern: /[Rr]egla de la cadena/,
  },
  {
    id: 'der-e', section: 'derivatives', tex: R`e^{u}`, name: 'Exponencial natural',
    meaning: R`Exponencial de base $e \approx 2.718$. Es la única que coincide con su derivada: $\left(e^{x}\right)' = e^{x}$ y, con la regla de la cadena, $\left(e^{u}\right)' = e^{u}\cdot u'$. Nunca vale $0$.`,
    example: R`$\left(e^{-2x}\right)' = -2e^{-2x}$`,
    input: { key: 'Funciones (Cálculo) › e^□', plain: ['e^(3x)', 'exp(3x)'], latex: R`e^{3x}` },
    pattern: /e\^\{/,
  },
  {
    id: 'der-ax', section: 'derivatives', tex: R`\left(a^{u}\right)' = a^{u}\ln a\cdot u'`, name: 'Exponencial de base a',
    meaning: R`Con la variable en el **exponente** no se usa la regla de las potencias. Aparece el factor $\ln a$ (que vale $1$ solo si $a = e$) y, por la regla de la cadena, la derivada del exponente.`,
    example: R`$\left(2^{x^{2} - x}\right)' = 2^{x^{2} - x}\ln 2\cdot(2x - 1)$`,
    pattern: /\b\d+\^\{[^}]*x/,
  },
  {
    id: 'der-ln', section: 'derivatives', tex: R`\ln u`, name: 'Logaritmo natural y su derivada',
    meaning: R`$(\ln x)' = \frac{1}{x}$ y, con la regla de la cadena, $(\ln u)' = \frac{u'}{u}$. Solo está definido si el argumento es positivo. Ojo: $(\ln x)^{2}$ no es $\ln(x^{2})$.`,
    example: R`$\left(\ln(x^{2} + 1)\right)' = \frac{2x}{x^{2} + 1}$`,
    input: { key: 'Funciones (Cálculo) › ln', plain: ['ln(x)', 'ln x'], latex: R`\ln x` },
    commands: [R`\ln`],
  },
  {
    id: 'der-logprops', section: 'derivatives', tex: R`\ln\frac{A}{B} = \ln A - \ln B`, name: 'Propiedades del logaritmo',
    meaning: R`$\ln(AB) = \ln A + \ln B$, $\ln\frac{A}{B} = \ln A - \ln B$ y $\ln A^{p} = p\ln A$. Antes de derivar el logaritmo de un producto, cociente o raíz, conviene desarrollarlo: cada sumando se deriva por separado.`,
    example: R`$\ln\frac{\sqrt{x^{2} + 1}}{(x - 1)^{2}} = \frac{1}{2}\ln(x^{2} + 1) - 2\ln|x - 1|$`,
    textPattern: /propiedades del logaritmo/,
  },
  {
    id: 'der-root', section: 'derivatives', tex: R`\sqrt[n]{u^{m}} = u^{m/n}`, name: 'Raíces como potencias',
    meaning: R`Una raíz se deriva escribiéndola como potencia de exponente fraccionario. La raíz cúbica existe para cualquier número real y conserva su signo.`,
    example: R`$\left(\sqrt[3]{x}\right)' = \left(x^{1/3}\right)' = \frac{1}{3}x^{-2/3} = \frac{1}{3\sqrt[3]{x^{2}}}$`,
    input: { key: 'Funciones (Cálculo) › ⁿ√□', plain: ['x^(1/3)'], latex: R`\sqrt[3]{x}` },
    pattern: /\\sqrt\[3\]/,
  },
  {
    id: 'der-abs', section: 'derivatives', tex: R`\ln|u|`, name: 'Logaritmo del valor absoluto',
    meaning: R`Al bajar un exponente par, $\ln\left(u^{2}\right) = 2\ln|u|$: el valor absoluto hace falta si $u$ puede ser negativo. Su derivada es la misma: $(\ln|u|)' = \frac{u'}{u}$.`,
    example: R`$\ln\left((x - 1)^{2}\right) = 2\ln|x - 1|$, con derivada $\frac{2}{x - 1}$.`,
    pattern: /\\left\|/,
  },
  {
    id: 'der-dom', section: 'derivatives', tex: R`\operatorname{Dom} f = \mathbb{R}\setminus\{a\}`, name: 'Dominio e intervalos',
    meaning: R`Conjunto de números reales donde la fórmula tiene sentido, escrito con intervalos: $[\;]$ incluye el extremo, $(\;)$ lo excluye y junto a $\infty$ va siempre paréntesis. $\cup$ une intervalos y $\setminus$ quita puntos.`,
    example: R`$\operatorname{Dom} \ln(x - 3) = (3, \infty)$; $\operatorname{Dom} \frac{1}{x - 1} = \mathbb{R}\setminus\{1\} = (-\infty, 1) \cup (1, \infty)$`,
    commands: [R`\operatorname{Dom}`, R`\mathbb{R}`, R`\setminus`, R`\infty`, R`\cup`],
  },
  {
    id: 'der-implies', section: 'derivatives', tex: R`A \Longrightarrow B,\quad A \Longleftrightarrow B`, name: 'Implica y equivale',
    meaning: R`$\Longrightarrow$: de lo de la izquierda se deduce lo de la derecha. $\Longleftrightarrow$: las dos condiciones son equivalentes (cada una implica la otra).`,
    example: R`$(x - 2)^{3} > 0 \Longleftrightarrow x - 2 > 0 \Longleftrightarrow x > 2$`,
    commands: [R`\Longrightarrow`, R`\Longleftrightarrow`],
  },
  // ── Aplicaciones de la derivada ────────────────────────────────────────────
  {
    id: 'app-critical', section: 'applications', tex: R`f'(c) = 0`, name: 'Punto crítico',
    meaning: R`Valor $c$ del dominio donde $f'(c) = 0$ (o donde $f'$ no existe). Es el único sitio donde una función derivable puede tener un máximo o un mínimo local, pero no todo punto crítico es un extremo.`,
    example: R`$f(x) = x^{3} - 6x^{2} + 9x + 1$: $f'(x) = 3(x - 1)(x - 3) = 0$ en $x = 1$ y $x = 3$.`,
    textPattern: /[Pp]untos? crítico/,
  },
  {
    id: 'app-first', section: 'applications', tex: R`+ \to -`, name: 'Criterio de la primera derivada',
    meaning: R`Si $f'$ pasa de positiva a negativa en $c$ ($f$ sube y luego baja: $\nearrow\ \searrow$) hay un máximo local; de negativa a positiva, un mínimo; si no cambia de signo, no hay extremo.`,
    example: R`$f'(x) = 4(x - 1)^{2}(x + 3)$ no cambia de signo en $x = 1$: ahí no hay máximo ni mínimo.`,
    commands: [R`\to`, R`\nearrow`, R`\searrow`],
  },
  {
    id: 'app-second', section: 'applications', tex: R`f''(c) > 0 \Rightarrow \text{mínimo}`, name: 'Segunda derivada y su criterio',
    meaning: R`$f''$ es la derivada de $f'$. En un punto crítico, $f''(c) > 0$ indica un mínimo local y $f''(c) < 0$ un máximo; si $f''(c) = 0$ el criterio no decide y hay que usar el de la primera derivada.`,
    example: R`$f(x) = x^{4} - 4x^{2}$: $f''(x) = 12x^{2} - 8$ y $f''(0) = -8 < 0$, así que hay un máximo local en $x = 0$.`,
    pattern: /f''/,
  },
  {
    id: 'app-concavity', section: 'applications', tex: R`\cup,\ \cap`, name: 'Concavidad',
    meaning: R`Donde $f'' > 0$ la gráfica es cóncava hacia arriba ($\cup$: la tangente queda por debajo); donde $f'' < 0$, cóncava hacia abajo ($\cap$). En los intervalos, $\cup$ significa además «unión».`,
    example: R`$f''(x) = 6(x - 2)$: cóncava hacia abajo en $(-\infty, 2)$ y hacia arriba en $(2, \infty)$.`,
    commands: [R`\cap`],
  },
  {
    id: 'app-inflection', section: 'applications', tex: R`f''(c) = 0`, name: 'Punto de inflexión',
    meaning: R`Punto donde la gráfica cambia de concavidad: $f''$ se anula **y cambia de signo**. Un cero de $f''$ en el que $f''$ no cambia de signo no es punto de inflexión.`,
    example: R`$f(x) = x^{3} - 6x^{2} + 9x + 1$: $f''(x) = 6(x - 2)$ cambia de signo en $x = 2$.`,
    textPattern: /inflexión/,
  },
  {
    id: 'app-intervals', section: 'applications', tex: R`(-\infty, 1) \cup (3, \infty)`, name: 'Intervalos de crecimiento y concavidad',
    meaning: R`Se escriben con intervalos abiertos que terminan en los puntos críticos (o de inflexión); $\cup$ une varios y junto a $\infty$ va siempre paréntesis. $f$ es creciente donde $f' > 0$.`,
    example: R`$f'(x) = 3(x - 1)(x - 3)$: creciente en $(-\infty, 1) \cup (3, \infty)$, decreciente en $(1, 3)$.`,
    commands: [R`\mathbb{R}`, R`\infty`, R`\cup`],
  },
  {
    id: 'app-tangent', section: 'applications', tex: R`y - f(a) = f'(a)(x - a)`, name: 'Recta tangente',
    meaning: R`Recta que pasa por el punto $(a, f(a))$ con pendiente $m = f'(a)$ (un número). Se escribe en la forma punto-pendiente y se despeja $y = mx + b$.`,
    example: R`$f(x) = x^{3} - 2x$ en $x = 1$: $f(1) = -1$, $f'(1) = 1$, así que $y + 1 = x - 1$, es decir, $y = x - 2$.`,
    textPattern: /recta tangente/,
  },
  {
    id: 'app-normal', section: 'applications', tex: R`m_{\perp} = -\frac{1}{m}`, name: 'Recta normal',
    meaning: R`Recta perpendicular a la tangente en el mismo punto. Su pendiente es $-\frac{1}{m}$ (el producto de las dos pendientes es $-1$); solo existe así si $m \neq 0$.`,
    example: R`Si la tangente tiene pendiente $2$, la normal tiene pendiente $-\frac{1}{2}$.`,
    textPattern: /recta normal/,
  },
  {
    id: 'app-optimization', section: 'applications', tex: R`A'(x) = 0,\quad A''(x) > 0`, name: 'Optimización',
    meaning: R`Se escribe la cantidad a minimizar (área, peso, costo) en función de una sola variable usando la condición fija (el volumen), se deriva e iguala a cero, y se comprueba que es un mínimo con la segunda derivada.`,
    example: R`Tanque abierto de base cuadrada y $500\ \text{ft}^{3}$: $A(x) = x^{2} + \frac{2000}{x}$, $A'(x) = 0 \iff x = 10$, $h = 5$.`,
    textPattern: /lo menos posible|más ligero/,
  },
  {
    id: 'app-ln', section: 'applications', tex: R`\ln x`, name: 'Logaritmo natural',
    meaning: R`Logaritmo de base $e$, definido solo para argumentos positivos. $\ln 1 = 0$ y $(\ln x)' = \frac{1}{x}$: por eso en $x = 1$ la recta tangente a $p(x)\ln x$ es fácil de calcular.`,
    example: R`$f(x) = x^{2}\ln x$: $f(1) = 0$ y $f'(1) = 1$, así que la tangente es $y = x - 1$.`,
    commands: [R`\ln`],
  },
  {
    id: 'app-cbrt', section: 'applications', tex: R`\sqrt[3]{1600} = 2\sqrt[3]{200}`, name: 'Raíz cúbica simplificada',
    meaning: R`Se sacan los factores que son cubos perfectos: $1600 = 8 \cdot 200$ y $\sqrt[3]{8} = 2$. Una respuesta exacta se deja con la raíz; $11.696$ es solo una aproximación.`,
    example: R`$\sqrt[3]{500} = \sqrt[3]{125 \cdot 4} = 5\sqrt[3]{4}$`,
    input: { key: 'Números reales › ∛□', plain: ['2\\sqrt[3]{200}', '1600^(1/3)'], latex: R`2\sqrt[3]{200}` },
    pattern: /\\sqrt\[3\]/,
  },
  {
    id: 'app-pm', section: 'applications', tex: R`\pm`, name: 'Más o menos',
    meaning: R`Abrevia dos valores: $x = \pm\sqrt{2}$ significa $x = \sqrt{2}$ o $x = -\sqrt{2}$. En una respuesta cuenta como dos números.`,
    example: R`$x^{2} = 2 \iff x = \pm\sqrt{2}$`,
    input: { key: 'Números reales › ±', plain: ['±sqrt(2)', '+-sqrt(2)'], latex: R`\pm\sqrt{2}` },
    commands: [R`\pm`],
  },
  {
    id: 'app-iff', section: 'applications', tex: R`A \iff B`, name: 'Equivale (si y solo si)',
    meaning: R`Las dos condiciones son equivalentes: se usa al despejar una ecuación paso a paso. $\Longrightarrow$ indica solo que de la izquierda se deduce la derecha.`,
    example: R`$2x^{3} = 1000 \iff x^{3} = 500$`,
    commands: [R`\iff`, R`\Longrightarrow`],
  },
  {
    id: 'app-times', section: 'applications', tex: R`x \times h`, name: 'Dimensiones de una placa',
    meaning: R`Un rectángulo de lados $x$ y $h$; su área es $xh$.`,
    example: R`Las paredes de un tanque de base $x \times x$ y altura $h$ son cuatro rectángulos $x \times h$: área $4xh$.`,
    commands: [R`\times`],
  },
  {
    id: 'app-pi', section: 'applications', tex: R`\pi`, name: 'Número π',
    meaning: R`$\pi \approx 3.1416$. Aparece en el área del círculo ($\pi r^{2}$) y en el área lateral de un cilindro ($2\pi rh$); en una respuesta exacta se deja indicado.`,
    example: R`$r = \sqrt[3]{\frac{1000}{\pi}} = \frac{10}{\sqrt[3]{\pi}}$`,
    commands: [R`\pi`],
  },
  {
    id: 'app-none', section: 'applications', tex: R`\text{ninguno}`, name: 'Ninguno',
    meaning: R`Respuesta cuando no hay ningún valor (por ejemplo, ningún mínimo local). También se acepta $\varnothing$.`,
    example: R`$f'(x) = -12(x - 1)^{2}(x + 3)$: un máximo en $x = -3$ y ningún mínimo.`,
    input: { key: 'Números reales › ∅', plain: ['ninguno', 'no hay', '∅'], latex: R`\varnothing` },
    inputOnly: true,
  },
  // ── Integral definida ──────────────────────────────────────────────────────
  {
    id: 'int-sum', section: 'integrals', tex: R`\sum_{i=1}^{n} a_i`, name: 'Notación sigma',
    meaning: R`Suma de los términos $a_i$ para $i = 1, 2, \ldots, n$. Lo que no depende de $i$ sale fuera de la suma: $\sum c\,a_i = c\sum a_i$, y $\sum_{i=1}^{n} 1 = n$.`,
    example: R`$\sum_{i=1}^{4} i^{2} = 1 + 4 + 9 + 16 = 30$`,
    commands: [R`\sum`],
  },
  {
    id: 'int-dx', section: 'integrals', tex: R`\Delta x = \frac{b - a}{n},\quad x_i`, name: 'Ancho de los subintervalos y puntos de evaluación',
    meaning: R`Al dividir $[a, b]$ en $n$ partes iguales, cada una mide $\Delta x$. Con extremos derechos $x_i = a + i\,\Delta x$; con izquierdos, $a + (i - 1)\Delta x$; con puntos medios, $a + \left(i - \frac{1}{2}\right)\Delta x$.`,
    example: R`En $[0, 4]$ con $n = 8$: $\Delta x = \frac{1}{2}$ y, con extremos derechos, $x_i = \frac{i}{2}$.`,
    commands: [R`\Delta`],
  },
  {
    id: 'int-riemann', section: 'integrals', tex: R`R_n = \sum_{i=1}^{n} f(x_i)\,\Delta x`, name: 'Suma de Riemann',
    meaning: R`Suma de las áreas de $n$ rectángulos de ancho $\Delta x$ y altura $f(x_i)$: aproxima el área bajo la gráfica. $R_n$, $L_n$ y $M_n$ usan extremos derechos, izquierdos y puntos medios.`,
    example: R`$f(x) = 2x^{2} + 1$ en $[0, 4]$, $n = 8$: $R_8 = \sum_{i=1}^{8}\left(\frac{i^{2}}{4} + \frac{1}{2}\right) = 55$.`,
    textPattern: /suma de Riemann/,
  },
  {
    id: 'int-powersums', section: 'integrals', tex: R`\sum_{i=1}^{n} i^{2} = \frac{n(n + 1)(2n + 1)}{6}`, name: 'Sumas de potencias',
    meaning: R`Fórmulas para sumar las potencias de $1$ a $n$: $\sum i = \frac{n(n + 1)}{2}$, $\sum i^{2} = \frac{n(n + 1)(2n + 1)}{6}$, $\sum i^{3} = \left[\frac{n(n + 1)}{2}\right]^{2}$.`,
    example: R`$\sum_{i=1}^{8} i^{2} = \frac{8\cdot 9\cdot 17}{6} = 204$`,
    pattern: /n\(n \+ 1\)/,
  },
  {
    id: 'int-limit', section: 'integrals', tex: R`\lim_{n \to \infty} R_n`, name: 'Límite cuando n tiende a infinito',
    meaning: R`Valor al que se acerca $R_n$ cuando el número de rectángulos crece sin límite. Los términos $\frac{c}{n}$, $\frac{c}{n^{2}}$… tienden a $0$; el límite es el área exacta, $\int_{a}^{b} f(x)\,dx$.`,
    example: R`$\lim_{n \to \infty}\left(\frac{100}{3} + \frac{24}{n} + \frac{8}{3n^{2}}\right) = \frac{100}{3}$`,
    commands: [R`\lim`, R`\to`, R`\infty`],
  },
  {
    id: 'int-integral', section: 'integrals', tex: R`\int_{a}^{b} f(x)\,dx`, name: 'Integral definida',
    meaning: R`Límite de las sumas de Riemann de $f$ en $[a, b]$: el área con signo entre la gráfica y el eje $x$ (las partes bajo el eje restan). $a$ y $b$ son los límites de integración; $dx$ indica la variable.`,
    example: R`$\int_{-1}^{2}\left(2x^{3} - 3x + 4\right)dx = 15$`,
    commands: [R`\int`],
  },
  {
    id: 'int-areas', section: 'integrals', tex: R`\frac{h_1 + h_2}{2}\,b,\quad \frac{\pi r^{2}}{2}`, name: 'Áreas de figuras (integral desde la gráfica)',
    meaning: R`Si la gráfica de $f$ está formada por segmentos y arcos, la integral se calcula con áreas: trapecio $\frac{h_1 + h_2}{2}\,b$, triángulo $\frac{b\,h}{2}$, semicírculo $\frac{\pi r^{2}}{2}$ ($\pi \approx 3.1416$). Lo que queda debajo del eje cuenta con signo menos; el área total lo suma todo.`,
    example: R`Un semicírculo de radio $2$ bajo el eje aporta $-\frac{\pi\cdot 2^{2}}{2} = -2\pi$.`,
    commands: [R`\pi`],
  },
  {
    id: 'int-primitive', section: 'integrals', tex: R`F'(x) = f(x)`, name: 'Primitiva (antiderivada)',
    meaning: R`$F$ es una primitiva de $f$ si al derivarla se obtiene $f$. Dos primitivas difieren en una constante. Regla de la potencia: $\int x^{n}\,dx = \frac{x^{n + 1}}{n + 1} + C$ para $n \neq -1$, y $\int \frac{dx}{x} = \ln|x| + C$.`,
    example: R`Una primitiva de $6x^{2} - 4$ es $F(x) = 2x^{3} - 4x$.`,
    textPattern: /primitiva/,
  },
  {
    id: 'int-bracket', section: 'integrals', tex: R`\left[F(x)\right]_{a}^{b} = F(b) - F(a)`, name: 'Evaluación entre límites',
    meaning: R`Abrevia «la primitiva en el extremo superior menos en el inferior». La constante de integración se cancela, por eso se toma $C = 0$.`,
    example: R`$\left[x^{3}\right]_{1}^{2} = 8 - 1 = 7$`,
    pattern: /\\right\]_\{/,
  },
  {
    id: 'int-ftc', section: 'integrals', tex: R`\int_{a}^{b} f(x)\,dx = F(b) - F(a)`, name: 'Teorema fundamental del cálculo',
    meaning: R`Si $f$ es continua en $[a, b]$ y $F' = f$, la integral se calcula con cualquier primitiva. La otra parte del teorema dice que $\frac{d}{dx}\int_{a}^{x} f(t)\,dt = f(x)$.`,
    example: R`$\int_{0}^{2} 3x^{2}\,dx = \left[x^{3}\right]_{0}^{2} = 8$`,
    textPattern: /[Tt]eorema fundamental/,
  },
  {
    id: 'int-ftc-chain', section: 'integrals', tex: R`\frac{d}{dx}\int_{a}^{u(x)} h(t)\,dt = h(u(x))\cdot u'(x)`, name: 'Derivada de una integral con límite variable',
    meaning: R`Se sustituye $t$ por el límite superior y se multiplica por su derivada (regla de la cadena). Si el límite variable está abajo, cambia el signo; si lo están los dos, se resta la contribución del inferior. $t$ es una variable muda.`,
    example: R`$F(x) = \int_{0}^{x^{2} + 1}\sqrt{1 + t^{4}}\,dt \Longrightarrow F'(x) = 2x\sqrt{1 + \left(x^{2} + 1\right)^{4}}$`,
    pattern: /\\,dt/,
  },
  {
    id: 'int-ln', section: 'integrals', tex: R`\int \frac{dx}{x} = \ln|x| + C`, name: 'Integral de 1/x',
    meaning: R`El único caso en que no sirve la regla de la potencia ($n = -1$). En un intervalo con $x > 0$ se escribe $\ln x$. $\ln 1 = 0$ y $\ln e = 1$.`,
    example: R`$\int_{1}^{3}\frac{2}{x}\,dx = 2\ln 3$`,
    commands: [R`\ln`],
  },
  {
    id: 'int-exp', section: 'integrals', tex: R`\int e^{kx}\,dx = \frac{1}{k}e^{kx} + C`, name: 'Integral de la exponencial',
    meaning: R`Al derivar $e^{kx}$ aparece el factor $k$; al integrar se divide entre $k$. $e^{\ln m} = m$, así que $e^{k\ln m} = m^{k}$.`,
    example: R`$\int_{0}^{\ln 2} e^{2x}\,dx = \frac{1}{2}\left(e^{2\ln 2} - 1\right) = \frac{3}{2}$`,
    pattern: /e\^\{/,
  },
  {
    id: 'int-trig', section: 'integrals', tex: R`\sin u,\ \cos u`, name: 'Seno y coseno',
    meaning: R`Funciones trigonométricas, con el ángulo en radianes. En las integrales con límite variable aparecen dentro del integrando; no hace falta integrarlas para derivar.`,
    example: R`$\frac{d}{dx}\int_{0}^{x}\cos\left(t^{2}\right)dt = \cos\left(x^{2}\right)$`,
    commands: [R`\sin`, R`\cos`],
  },
  {
    id: 'int-area', section: 'integrals', tex: R`A = \int_{a}^{b}\left[f(x) - g(x)\right]dx`, name: 'Área entre curvas',
    meaning: R`Con $f \ge g$ en $[a, b]$, el área entre las dos curvas es la integral de «arriba menos abajo». Los límites suelen ser los puntos de corte, que se hallan igualando las dos expresiones.`,
    example: R`Entre $y = 4 - x^{2}$ e $y = x + 2$ (cortes en $x = -2$ y $x = 1$): $A = \int_{-2}^{1}\left(2 - x - x^{2}\right)dx = \frac{9}{2}$.`,
    textPattern: /[Áá]rea/,
  },
  {
    id: 'int-net', section: 'integrals', tex: R`\int_{a}^{b} |f(x)|\,dx \neq \left|\int_{a}^{b} f(x)\,dx\right|`, name: 'Integral con signo y área total',
    meaning: R`La integral resta las partes donde la función es negativa; el área total las suma. Para el área se parte la integral donde la función cambia de signo y se suman los valores absolutos de cada trozo.`,
    example: R`$\int_{-1}^{1}\left(x^{3} - x\right)dx = 0$, pero el área entre $y = x^{3}$ e $y = x$ en $[-1, 1]$ es $\frac{1}{4} + \frac{1}{4} = \frac{1}{2}$.`,
    pattern: /\\left\|/,
  },
  {
    id: 'int-iff', section: 'integrals', tex: R`A \iff B`, name: 'Equivale (si y solo si)',
    meaning: R`Las dos igualdades tienen las mismas soluciones: se usa al despejar los puntos de corte paso a paso.`,
    example: R`$4 - x^{2} = x + 2 \iff x^{2} + x - 2 = 0$`,
    commands: [R`\iff`],
  },
  {
    id: 'int-eval', section: 'integrals', tex: R`f(x)\big|_{x = a}`, name: 'Valor en un punto',
    meaning: R`La expresión evaluada en $x = a$, es decir, $f(a)$. Se usa al comparar dos curvas en un punto de prueba para saber cuál queda arriba.`,
    example: R`$\left(x + 2\right)\big|_{x = 0} = 2$`,
    commands: [R`\big`],
  },
  {
    id: 'tec-indef', section: 'techniques', tex: R`\int f(x)\,dx = F(x) + C`, name: 'Integral indefinida',
    meaning: R`Todas las primitivas de $f$: si $F' = f$, las demás son $F + C$ con $C$ constante. Para comprobar una primitiva basta con derivarla; dos respuestas correctas pueden diferir en una constante.`,
    example: R`$\int \tan^{4}x\sec^{2}x\,dx = \frac{\tan^{5}x}{5} + C$`,
    commands: [R`\int`],
  },
  {
    id: 'tec-sub', section: 'techniques', tex: R`\int f\left(g(x)\right)g'(x)\,dx = \int f(u)\,du`, name: 'Cambio de variable (sustitución)',
    meaning: R`Con $u = g(x)$, la diferencial es $du = g'(x)\,dx$. Si la derivada de la expresión interior aparece en el integrando (salvo una constante, que se despeja), toda la $x$ desaparece. Al final se deshace el cambio.`,
    example: R`$\int \frac{x^{2}}{\left(2 + x^{3}\right)^{3}}\,dx$: con $u = 2 + x^{3}$, $x^{2}\,dx = \frac{1}{3}du$ y queda $\frac{1}{3}\int u^{-3}\,du = -\frac{1}{6\left(2 + x^{3}\right)^{2}} + C$.`,
    pattern: /du = /,
  },
  {
    id: 'tec-limits', section: 'techniques', tex: R`\int_{a}^{b} f\left(g(x)\right)g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du`, name: 'Cambio de límites',
    meaning: R`En una integral definida, al cambiar de variable también cambian los límites: pasan a ser $u(a)$ y $u(b)$, y ya no hace falta volver a $x$. El límite superior en $u$ puede quedar por debajo del inferior.`,
    example: R`$\int_{0}^{2} x\sqrt{5 + x^{2}}\,dx = \frac{1}{2}\int_{5}^{9}\sqrt{u}\,du = 9 - \frac{5\sqrt{5}}{3}$`,
    textPattern: /[Nn]uevos límites/,
  },
  {
    id: 'tec-power', section: 'techniques', tex: R`\int u^{n}\,du = \frac{u^{n + 1}}{n + 1} + C,\quad n \neq -1`, name: 'Regla de la potencia',
    meaning: R`El exponente sube en $1$ y se divide entre el nuevo exponente, también con exponentes negativos o fraccionarios: $\sqrt{u} = u^{1/2}$, $\frac{1}{u^{3}} = u^{-3}$.`,
    example: R`$\int u^{-3}\,du = \frac{u^{-2}}{-2} = -\frac{1}{2u^{2}}$`,
    textPattern: /[Rr]egla de la potencia/,
  },
  {
    id: 'tec-ln', section: 'techniques', tex: R`\int \frac{du}{u} = \ln|u| + C`, name: 'Logaritmo natural',
    meaning: R`La excepción de la regla de la potencia ($n = -1$). $\ln$ es el logaritmo de base $e$: $\ln 1 = 0$, $\ln e = 1$ y $\ln b - \ln a = \ln\frac{b}{a}$.`,
    example: R`$\int_{0}^{2}\frac{4x}{5 + x^{2}}\,dx = 2\ln 9 - 2\ln 5 = 2\ln\frac{9}{5}$`,
    commands: [R`\ln`],
  },
  {
    id: 'tec-sincos', section: 'techniques', tex: R`\int \cos u\,du = \sin u + C,\quad \int \sin u\,du = -\cos u + C`, name: 'Seno y coseno',
    meaning: R`Funciones trigonométricas con el ángulo en radianes. El signo menos va en la primitiva del seno, porque $(\cos u)' = -\sin u$.`,
    example: R`$\int 5x\cos\left(x^{2}\right)dx = \frac{5}{2}\sin\left(x^{2}\right) + C$`,
    commands: [R`\sin`, R`\cos`],
  },
  {
    id: 'tec-pi', section: 'techniques', tex: R`\pi`, name: 'Número pi',
    meaning: R`$\pi \approx 3.14159$. En radianes, $\frac{\pi}{6}$, $\frac{\pi}{4}$ y $\frac{\pi}{3}$ son 30°, 45° y 60°: $\tan\frac{\pi}{4} = 1$, $\sec\frac{\pi}{3} = 2$.`,
    example: R`$\int_{0}^{\frac{\pi}{4}}\tan^{2}x\,dx = 1 - \frac{\pi}{4}$`,
    commands: [R`\pi`],
  },
  {
    id: 'tec-parts', section: 'techniques', tex: R`\int u\,dv = uv - \int v\,du`, name: 'Integración por partes',
    meaning: R`Sale de la regla del producto. Se elige como $u$ lo que se simplifica al derivar (un polinomio, o $\ln x$, cuya primitiva no conocemos) y como $dv$ lo que se sabe integrar (una exponencial, un seno o un coseno).`,
    example: R`$\int x e^{x}\,dx = x e^{x} - \int e^{x}\,dx = e^{x}\left(x - 1\right) + C$`,
    textPattern: /por partes/,
  },
  {
    id: 'tec-tabular', section: 'techniques', tex: R`\begin{array}{c|c|c} \pm & u & dv \\ \hline + & u & dv \\ - & u' & v \end{array}`, name: 'Método tabular',
    meaning: R`Abrevia varias integraciones por partes seguidas cuando $u$ es un polinomio: una columna con $u$ y sus derivadas hasta $0$, otra con las primitivas sucesivas de $dv$, y se suman los productos en diagonal con signos alternos ($+, -, +, \ldots$).`,
    example: R`$\int x^{4}e^{2x}\,dx = e^{2x}\left(\frac{x^{4}}{2} - x^{3} + \frac{3x^{2}}{2} - \frac{3x}{2} + \frac{3}{4}\right) + C$`,
    textPattern: /método tabular/,
    commands: [R`\pm`],
  },
  {
    id: 'tec-cyclic', section: 'techniques', tex: R`I = \ldots - k\,I`, name: 'Integral que reaparece',
    meaning: R`En $\int e^{ax}\sin bx\,dx$ y $\int e^{ax}\cos bx\,dx$, al integrar dos veces por partes vuelve a salir la integral original $I$. Se pasa al otro lado y se despeja, como en una ecuación.`,
    example: R`$\int e^{x}\sin x\,dx = \frac{1}{2}e^{x}\left(\sin x - \cos x\right) + C$`,
    textPattern: /reaparece/,
  },
  {
    id: 'tec-tansec', section: 'techniques', tex: R`\tan x = \frac{\sin x}{\cos x},\quad \sec x = \frac{1}{\cos x}`, name: 'Tangente y secante',
    meaning: R`Sus derivadas: $(\tan x)' = \sec^{2}x$ y $(\sec x)' = \sec x\tan x$. Por eso $u = \tan x$ cuando sobra un $\sec^{2}x$, y $u = \sec x$ cuando sobra un $\sec x\tan x$.`,
    example: R`$\int \sec^{3}x\tan x\,dx = \int u^{2}\,du = \frac{\sec^{3}x}{3} + C$ con $u = \sec x$`,
    commands: [R`\tan`, R`\sec`],
  },
  {
    id: 'tec-identity', section: 'techniques', tex: R`\tan^{2}x = \sec^{2}x - 1`, name: 'Identidad pitagórica',
    meaning: R`Sale de $\sin^{2}x + \cos^{2}x = 1$ dividiendo entre $\cos^{2}x$. Sirve para bajar potencias de la tangente o pasar de tangentes a secantes (y al revés, $\sec^{2}x = 1 + \tan^{2}x$).`,
    example: R`$\int \tan^{4}x\,dx = \int \tan^{2}x\sec^{2}x\,dx - \int \tan^{2}x\,dx = \frac{\tan^{3}x}{3} - \tan x + x + C$`,
    pattern: /\\sec\^\{2\}x - 1|1 \+ \\tan\^\{2\}x/,
  },
  {
    id: 'tec-lncos', section: 'techniques', tex: R`\int \tan x\,dx = -\ln|\cos x| + C`, name: 'Integral de la tangente',
    meaning: R`Con $u = \cos x$: $\int \frac{\sin x}{\cos x}\,dx = -\int\frac{du}{u}$. Aparece al reducir potencias impares de la tangente. Equivale a $\ln|\sec x| + C$.`,
    example: R`$\int \tan^{3}x\,dx = \frac{\tan^{2}x}{2} + \ln|\cos x| + C$`,
    pattern: /\\ln\\left\|\\cos/,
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
    commands: [R`\theta`, R`\arg`],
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
  // ── Introducción a la programación (0.55.0): el pseudocódigo, al estilo de PSeInt. ──
  {
    id: 'ps-io', section: 'algorithms', tex: R`\texttt{Leer x},\ \texttt{Escribir x}`, name: 'Leer y Escribir',
    meaning: '`Leer x` espera a que el usuario escriba un dato y lo guarda en `x` (entrada); `Escribir` muestra en la pantalla textos entre comillas y valores, separados por comas, y pasa al siguiente renglón (salvo con `Sin Saltar`).',
    textPattern: /\bLeer \w|\bEscribir\b/,
  },
  {
    id: 'ps-assign', section: 'algorithms', tex: R`\texttt{x <- 5}`, name: 'Asignación',
    meaning: 'Guarda en la variable de la izquierda el valor de la derecha, y el valor anterior se pierde. Se lee «x recibe 5». En C, C++, Java, Python y Rust se escribe `x = 5`.',
    textPattern: /\w(?:\])? <- /,
  },
  {
    id: 'ps-define', section: 'algorithms', tex: R`\texttt{Definir x Como Entero}`, name: 'Definir una variable',
    meaning: 'Crea la variable y dice qué tipo de dato guarda: `Entero`, `Real`, `Caracter`, `Logico` o `Cadena`. En C, C++ y Java es `int x;`.',
    textPattern: /\bDefinir \w/,
  },
  {
    id: 'ps-trunc-mod', section: 'algorithms', tex: R`\texttt{trunc(a / b)},\ \texttt{a MOD b}`, name: 'División entera y residuo',
    meaning: 'En pseudocódigo `/` siempre da decimales; `trunc` quita la parte decimal, así que `trunc(17 / 5)` vale `3` (en C, C++ y Java es `17 / 5` entre enteros). `17 MOD 5` es el residuo, `2` (en los lenguajes, `17 % 5`).',
    textPattern: /\btrunc\(|\bMOD\b/,
  },
  {
    id: 'ps-compare', section: 'algorithms', tex: R`\texttt{=},\ \texttt{<>},\ \texttt{Y},\ \texttt{O},\ \texttt{NO}`, name: 'Comparaciones y operadores lógicos',
    meaning: 'En pseudocódigo `=` compara (en los lenguajes es `==`) y `<>` es «distinto de» (`!=`). `Y`, `O` y `NO` combinan condiciones (`&&`, `||`, `!`; en Python `and`, `or`, `not`).',
    textPattern: /<>| = \d|\bSi \w+ = /,
  },
  {
    id: 'nb-base', section: 'numbers', tex: R`1011_{2}`, name: 'Base de un número',
    meaning: R`El subíndice dice en qué base está escrito el número: $1011_{2}$ es binario (vale $11$), $17_{8}$ es octal (vale $15$) y $1011$ sin subíndice es decimal.`,
    pattern: /\d_\{(?:2|8|10|16)\}/,
  },
  {
    id: 'nb-hex', section: 'numbers', tex: R`\mathrm{3F}_{16}`, name: 'Dígitos hexadecimales',
    meaning: R`En base 16 hacen falta 16 dígitos: del 0 al 9 y las letras A = 10, B = 11, C = 12, D = 13, E = 14 y F = 15. Así, $\mathrm{3F}_{16} = 3 \cdot 16 + 15 = 63$.`,
    commands: [R`\mathrm`],
  },
  // ── Introducción a la programación, Unidad 2 (0.56.0): variables y operadores. ──
  {
    id: 'ps-nonl', section: 'variables', tex: R`\texttt{Escribir x Sin Saltar}`, name: 'Escribir sin cambiar de renglón',
    meaning: 'Con `Sin Saltar`, lo siguiente que se escriba continúa en el mismo renglón; sin él, cada `Escribir` termina con un cambio de renglón. Los valores separados por comas se escriben pegados: `Escribir a, b` con 3 y 5 muestra `35`.',
    textPattern: /\bSin Saltar\b/,
  },
  {
    id: 'ps-types', section: 'variables', tex: R`\texttt{Entero},\ \texttt{Real},\ \texttt{Caracter},\ \texttt{Cadena},\ \texttt{Logico}`, name: 'Tipos de variable',
    meaning: 'Entero: números sin decimales (`int`). Real: con decimales (`double`). Caracter: una letra entre comillas simples (`char`). Cadena: texto entre comillas dobles (`string`). Logico: Verdadero o Falso (`bool`).',
    textPattern: /\bComo (?:Real|Caracter|Cadena|Logico)\b|\*\*(?:Real|Cadena|Logico)\*\*/,
  },
  {
    id: 'ps-swap', section: 'variables', tex: R`\texttt{t <- a; a <- b; b <- t}`, name: 'Intercambio con variable auxiliar',
    meaning: 'Para intercambiar dos variables hace falta una tercera que guarde un valor: sin ella, `a <- b` borra el valor de `a` y `b <- a` copia el nuevo, así que las dos quedan iguales.',
    textPattern: /\bintercambi/,
  },
  {
    id: 'ps-precedence', section: 'operators', tex: R`\texttt{2 + 3 * 4}`, name: 'Precedencia de operadores',
    meaning: 'Primero los paréntesis (y lo que está dentro de `trunc( )` o `raiz( )`), después la potencia `^`, después `*`, `/` y `MOD`, y al final `+` y `-`; entre operadores del mismo nivel, de izquierda a derecha. Así, `2 + 3 * 4` vale `14`.',
    textPattern: /Orden de las operaciones|respetando la precedencia/,
  },
  {
    id: 'ps-pow', section: 'operators', tex: R`\texttt{x\textasciicircum 2},\ \texttt{raiz(x)}`, name: 'Potencia y raíz',
    meaning: 'En una línea, $x^2$ se escribe `x^2` (en C, C++ y Java, `pow(x, 2)` o `x * x`; en Python, `x ** 2`) y $\sqrt{x}$ se escribe `raiz(x)` (`sqrt(x)` en los lenguajes).',
    textPattern: /\w\^\d|\braiz\(/,
  },
  {
    id: 'ps-bool', section: 'operators', tex: R`\texttt{Verdadero},\ \texttt{Falso}`, name: 'Valores lógicos',
    meaning: 'Una comparación (`a < b`, `a = b`) da Verdadero o Falso; `Y`, `O` y `NO` combinan esos valores. En C y C++ son `true` y `false` (o 1 y 0), en Java `true` y `false` y en Python `True` y `False`.',
    textPattern: /\bes (?:Verdadero|Falso)\b|da (?:Verdadero|Falso)\b/,
  },
  // ── Introducción, Unidad 3: diagramas de flujo y decisiones (0.57.0). ──
  {
    id: 'fc-shapes', section: 'flowcharts', tex: R`\texttt{Inicio},\ \texttt{Leer},\ \texttt{x <- 1}`, name: 'Símbolos del diagrama de flujo',
    meaning: 'El óvalo marca el inicio y el fin; el paralelogramo, la entrada y la salida de datos (`Leer`, `Escribir`); el rectángulo, un proceso o asignación (`x <- x + 1`); y las flechas, el orden en que se ejecutan los pasos.',
    textPattern: /diagrama de flujo/,
  },
  {
    id: 'fc-diamond', section: 'flowcharts', tex: R`\Diamond`, name: 'Rombo (decisión)',
    meaning: 'Una pregunta con dos salidas: si la condición es verdadera se sigue por Sí y si es falsa por No; abajo las dos ramas se vuelven a juntar. Un `Segun` se dibuja como un rombo con una salida por caso.',
    textPattern: /\brombos?\b/,
  },
  {
    id: 'fc-paths', section: 'flowcharts', tex: R`2 \times 2 = 4`, name: 'Caminos de un diagrama',
    meaning: 'Los recorridos distintos de Inicio a Fin siguiendo las flechas: dos decisiones una después de otra multiplican los caminos y una decisión dentro de una rama suma los de sus ramas.',
    textPattern: /caminos distintos/,
  },
  {
    id: 'dec-if', section: 'decisions', tex: R`\texttt{Si}`, name: 'Si, SiNo, FinSi',
    meaning: 'Ejecuta las instrucciones de `Entonces` cuando la condición es verdadera y las de `SiNo` cuando es falsa (solo una de las dos ramas); sin `SiNo`, si es falsa no se hace nada. En C, C++ y Java es `if (…) { … } else { … }` y en Python `if …:` y `else:`.',
    textPattern: /\bSi\b.*\bEntonces\b|\bSiNo\b/,
  },
  {
    id: 'dec-switch', section: 'decisions', tex: R`\texttt{Segun}`, name: 'Segun (opción múltiple)',
    meaning: 'Compara una variable con valores exactos y ejecuta el caso que coincide; `De Otro Modo` atrapa todos los demás. En C, C++ y Java es `switch` (cada caso termina con `break`) y en Python `match`.',
    textPattern: /\bSegun\b/,
  },
  {
    id: 'dec-morgan', section: 'decisions', tex: R`\texttt{NO (p Y q)}`, name: 'Leyes de De Morgan',
    meaning: 'La contraria de `p Y q` es `NO p O NO q`, y la de `p O q` es `NO p Y NO q`: al negar, cada parte se niega y `Y` se vuelve `O` (y al revés). La contraria de `a >= b` es `a < b`.',
    textPattern: /De Morgan/,
  },
  {
    id: 'rep-while', section: 'repetition', tex: R`\texttt{Mientras}`, name: 'Mientras … FinMientras',
    meaning: 'Repite el cuerpo mientras la condición sea verdadera; la revisa **antes** de cada vuelta, así que puede no dar ninguna. Algo dentro del ciclo debe hacerla falsa algún día, o nunca termina. En C, C++, Java y Rust es `while` y en Python `while …:`.',
    textPattern: /\bMientras\b/,
  },
  {
    id: 'rep-do', section: 'repetition', tex: R`\texttt{Repetir}`, name: 'Repetir … Hasta Que',
    meaning: 'Ejecuta el cuerpo y **después** revisa la condición de `Hasta Que`: termina cuando es verdadera, así que siempre da al menos una vuelta. En C, C++ y Java es `do { … } while (…)` con la condición contraria; Python y Rust lo escriben con un ciclo infinito y un `break`.',
    textPattern: /\bRepetir\b|\bHasta Que\b/,
  },
  {
    id: 'rep-for', section: 'repetition', tex: R`\texttt{Para}`, name: 'Para … Hasta … Con Paso',
    meaning: '`Para i <- a Hasta b` le da a `i` los valores de `a` a `b`, los dos incluidos (b − a + 1 vueltas); `Con Paso k` avanza de k en k (o baja, si k es negativo). En C, C++ y Java es `for (i = a; i <= b; i++)`, en Python `for i in range(a, b + 1)` y en Rust `for i in a..=b`.',
    textPattern: /\bPara\s+\w+\s*<-|\bCon Paso\b/,
  },
  {
    id: 'rep-acc', section: 'repetition', tex: R`\texttt{suma <- suma + x}`, name: 'Contador y acumulador',
    meaning: 'Un contador aumenta siempre lo mismo (`cont <- cont + 1`); un acumulador agrega cada dato a lo que ya lleva (`suma <- suma + x`, `prod <- prod * x`). Se inicializan antes del ciclo: en 0 para contar y sumar, en 1 para multiplicar, y con el primer dato para buscar el mayor o el menor.',
    textPattern: /\bcontador(es)?\b|\bacumulador(es)?\b/,
  },
  {
    id: 'rep-trace', section: 'repetition', tex: R`\texttt{x: 1, 2, 3}`, name: 'Prueba de escritorio',
    meaning: 'Ejecutar un algoritmo a mano con datos concretos, en una tabla con una columna por variable y un renglón por paso (o por vuelta del ciclo), para saber qué hace o encontrar un error.',
    textPattern: /prueba de escritorio|\brastre[oa]\b/,
  },
  {
    id: 'sub-func', section: 'subprocesses', tex: R`\texttt{Funcion}`, name: 'Funcion … FinFuncion',
    meaning: 'Un subproceso que regresa un valor: `Funcion resultado <- area(base, alto)` calcula `resultado`, y la llamada `area(3, 4)` vale lo que quedó en él (12), así que se puede guardar, escribir o usar en una expresión. En C, C++, Java y Rust es una función con `return`; en Python, `def` con `return`.',
    textPattern: /\bFuncion\b/,
  },
  {
    id: 'sub-proc', section: 'subprocesses', tex: R`\texttt{SubProceso}`, name: 'SubProceso … FinSubProceso',
    meaning: 'Un subproceso que no regresa nada: hace su trabajo (por ejemplo, escribir) y se llama como una instrucción, `linea(5)`. Guardar o escribir su «resultado» (`x <- linea(5)`) es un error. En C, C++ y Java es una función `void`.',
    textPattern: /\bSubProceso\b/,
  },
  {
    id: 'sub-params', section: 'subprocesses', tex: R`\texttt{f(a, b)}`, name: 'Parámetros y argumentos',
    meaning: 'Los parámetros son las variables que aparecen en la definición (`area(base, alto)`); los argumentos son los valores que se pasan en la llamada (`area(3, x + 1)`). Se asignan por posición: el primer argumento al primer parámetro, aunque se llamen distinto.',
    textPattern: /\bpar[aá]metros?\b|\bargumentos?\b/,
  },
  {
    id: 'sub-value', section: 'subprocesses', tex: R`\texttt{copia}`, name: 'Paso por valor',
    meaning: 'El parámetro recibe una **copia** del valor del argumento: si el subproceso cambia su parámetro, la variable del algoritmo principal no cambia. Las variables definidas dentro de un subproceso (locales) solo existen mientras se ejecuta.',
    textPattern: /paso por valor|\buna copia\b/,
  },
  {
    id: 'tr-line', section: 'translate', tex: R`\texttt{x <- a + b}\;\to\;\texttt{x = a + b;}`, name: 'Traducir una instrucción',
    meaning: 'Cada instrucción del pseudocódigo tiene su equivalente en el lenguaje: `<-` es `=`, `MOD` es `%`, `trunc(a / b)` es `a / b` entre enteros (`//` en Python), `=` y `<>` en una condición son `==` y `!=`, y `Y`, `O`, `NO` son `&&`, `||`, `!` (`and`, `or`, `not` en Python). Se traduce línea por línea, con cuidado de que haga **lo mismo**, no solo de que se parezca.',
    textPattern: /\btraduc/i, commands: [R`\to`],
  },
  {
    id: 'tr-errors', section: 'translate', tex: R`\texttt{if (x = 0)}`, name: 'Errores típicos al traducir',
    meaning: 'Un solo `=` en una condición (en C y C++ asigna, y la condición casi siempre es verdadera); el `;` que falta en C, C++, Java y Rust; los dos puntos y la sangría del bloque en Python; `/` en Python, que da decimales; `scanf` sin `&`; dejar `MOD`, `<>` o `<-` del pseudocódigo; y las mayúsculas (`System`, no `system`), que en todos estos lenguajes importan.',
    textPattern: /error típico|errores típicos/,
  },
  {
    id: 'tr-indent', section: 'translate', tex: R`\texttt{while n > 0:}`, name: 'Sangría en Python',
    meaning: 'En Python no hay llaves: el bloque de un `if`, `while`, `for` o `def` empieza con los dos puntos `:` y son las líneas con más sangría que siguen. Una línea sin la sangría ya no es parte del bloque (y una sangría de más es un error).',
    textPattern: /\bsangría\b/,
  },
  {
    id: 'tr-escape', section: 'translate', tex: R`\texttt{"\textbackslash{}n"}`, name: 'Salto de línea en una cadena',
    meaning: 'Dentro de una cadena, `\\n` es un solo carácter: el salto de línea. `printf` de C solo salta de renglón si se escribe; `println` (Java, Rust), `endl` (C++) y `print` (Python) lo agregan solos, como el `Escribir` del pseudocódigo.',
    commands: [R`\textbackslash`],
  },
  {
    id: 'fp-test', section: 'firstprogs', tex: R`\texttt{esPar(14)}\;\to\;\texttt{1}`, name: 'Caso de prueba',
    meaning: 'Una llamada con argumentos concretos y el valor que debe regresar. Tu función se ejecuta con todos los casos, incluidos los extremos (0, 1, el límite exacto), y es correcta si da lo esperado en cada uno.',
    commands: [R`\to`],
  },
  {
    id: 'fp-template', section: 'firstprogs', tex: R`\texttt{// 1. …}`, name: 'Plantilla guiada',
    meaning: 'El código con que empieza el editor: la firma de la función, ya escrita en el lenguaje elegido, y, según el nivel, los pasos como comentarios (Básico y Normal) o una pista (Intermedio). Los comentarios no se ejecutan: debajo de cada uno va su código.',
    textPattern: /\bplantilla\b/,
  },
  // ── Programación 1: la notación es el propio código (en el listado y entre comillas invertidas). ──
  {
    id: 'code-text', section: 'general', tex: R`\texttt{x = 5}`, name: 'Código y salida de un programa',
    meaning: R`El texto en letra monoespaciada es código o la salida literal de un programa, carácter por carácter: cuentan los espacios y los saltos de línea.`,
    commands: [R`\texttt`],
  },
  {
    id: 'pe-intdiv', section: 'expressions', tex: R`\texttt{a / b}`, name: 'División entera',
    meaning: R`Si los dos operandos son enteros, el cociente se trunca hacia cero: ` + '`7 / 2` vale `3` y `-7 / 2` vale `-3`. Si alguno es `double`, la división es real: `7 / 2.0` vale `3.5`.',
    textPattern: /\w\)? \/ \(?[\w-]/,
  },
  {
    id: 'pe-mod', section: 'expressions', tex: R`\texttt{a \% b}`, name: 'Residuo (módulo)',
    meaning: 'El residuo de la división entera, con el signo del dividendo: `17 % 5` vale `2`, `-17 % 5` vale `-2` y `17 % -5` vale `2`. Solo se aplica a enteros.',
    textPattern: /\w\)? % \(?[\w-]/,
  },
  {
    id: 'pe-cast', section: 'expressions', tex: R`\texttt{(int) x}`, name: 'Conversión explícita (cast)',
    meaning: 'Convierte el valor al tipo indicado. De `double` a `int` se descarta la parte decimal (trunca hacia cero): `(int) -2.7` vale `-2`. Se aplica solo a lo que tiene inmediatamente a la derecha: `(int) a / b` convierte `a` antes de dividir.',
    textPattern: /\((?:int|double)\) ?[\w(]/,
  },
  {
    id: 'pe-inc', section: 'expressions', tex: R`\texttt{x++},\ \texttt{++x}`, name: 'Incremento y decremento',
    meaning: 'Ambos suman 1 a `x`. Como expresión, `x++` vale el valor anterior (posincremento) y `++x` el nuevo (preincremento). Lo mismo con `x--` y `--x`.',
    textPattern: /\w(?:\+\+|--)|(?:\+\+|--)\w/,
  },
  {
    id: 'pe-compound', section: 'expressions', tex: R`\texttt{x += e}`, name: 'Asignación compuesta',
    meaning: 'Abrevia `x = x + (e)`: primero se evalúa toda la expresión de la derecha. Igual con `-=`, `*=`, `/=` y `%=`; entre enteros, `/=` es división entera.',
    textPattern: /\w [-+*/%]= /,
  },
  {
    id: 'pc-eq', section: 'conditionals', tex: R`\texttt{a == b},\ \texttt{a != b}`, name: 'Igualdad y desigualdad',
    meaning: 'Comparan y dan verdadero o falso; `=` (uno solo) es asignación. Los demás comparadores son `<`, `<=`, `>` y `>=`.',
    textPattern: /[\w)] (?:==|!=) /,
  },
  {
    id: 'pc-and', section: 'conditionals', tex: R`\texttt{p \&\& q}`, name: 'Y lógico (cortocircuito)',
    meaning: 'Es verdadero solo si las dos condiciones lo son. Si `p` es falsa, `q` ya no se evalúa (cortocircuito): un `x++` dentro de `q` no se ejecuta.',
    textPattern: /&&/,
  },
  {
    id: 'pc-or', section: 'conditionals', tex: R`\texttt{p || q}`, name: 'O lógico (cortocircuito)',
    meaning: R`Es verdadero si al menos una de las condiciones lo es. Si $\texttt{p}$ es verdadera, $\texttt{q}$ ya no se evalúa (cortocircuito).`,
    textPattern: /\|\|/,
  },
  {
    id: 'pc-not', section: 'conditionals', tex: R`\texttt{!p}`, name: 'Negación',
    meaning: 'Invierte una condición; se aplica antes que los comparadores, por lo que `!(a > b)` necesita los paréntesis. Por De Morgan, `!(p && q)` equivale a `!p || !q`.',
    textPattern: /![(\w]/,
  },
  {
    id: 'pc-else-if', section: 'conditionals', tex: R`\texttt{else if}`, name: 'Cadena if, else if, else',
    meaning: 'Las condiciones se revisan en orden y solo se ejecuta el bloque de la primera verdadera; el `else` final, si ninguna lo es. Las siguientes ya no se evalúan.',
    textPattern: /\belse if\b/,
  },
  {
    id: 'pc-switch', section: 'conditionals', tex: R`\texttt{switch},\ \texttt{case},\ \texttt{break}`, name: 'Selección con switch y break',
    meaning: 'Salta al `case` cuyo valor coincide (o a `default`) y desde ahí ejecuta todo lo que sigue, aunque pertenezca a otros `case`, hasta un `break` o el final del switch.',
    textPattern: /\bswitch \(/,
  },
  {
    id: 'pl-for', section: 'loops', tex: R`\texttt{for (inicio; condición; paso)}`, name: 'Ciclo for',
    meaning: 'El inicio se ejecuta una vez; la condición se evalúa antes de cada vuelta y el paso al final de cada una. Al terminar, el contador queda en el primer valor que no cumple la condición.',
    textPattern: /\bfor \(/,
  },
  {
    id: 'pl-while', section: 'loops', tex: R`\texttt{while (condición)}`, name: 'Ciclo while',
    meaning: 'Repite el cuerpo mientras la condición sea verdadera; la evalúa antes de cada vuelta, así que el cuerpo puede no ejecutarse nunca.',
    textPattern: /^\s*while \(/m,
  },
  {
    id: 'pl-do', section: 'loops', tex: R`\texttt{do \{ … \} while (condición);}`, name: 'Ciclo do-while',
    meaning: 'Como while, pero la condición se evalúa al final de cada vuelta: el cuerpo se ejecuta al menos una vez.',
    textPattern: /\bdo \{/,
  },
  {
    id: 'pl-jump', section: 'loops', tex: R`\texttt{break},\ \texttt{continue}`, name: 'Saltos break y continue',
    meaning: 'Dentro de un ciclo, `break` lo termina de inmediato y `continue` salta al final de la vuelta actual (en un `for`, al paso). En ciclos anidados solo afectan al más interno.',
    textPattern: /\b(?:break|continue);/,
  },
  {
    id: 'pf-def', section: 'routines', tex: R`\texttt{int f(int x) \{ … \}}`, name: 'Definición de una función',
    meaning: 'Tipo de lo que devuelve, nombre y parámetros. Al llamarla, cada parámetro recibe una copia del valor de su argumento (paso por valor): si la función modifica un parámetro `int`, la variable de quien llama no cambia. Sus variables son locales: aunque se llamen igual que las de `main`, son otras. En Java se escribe `static int f(int x)`.',
    textPattern: /\b(?:int|void) (?!main\b)\w+\((?:int \w+(?:, int \w+)*)?\) \{/,
  },
  {
    id: 'pf-return', section: 'routines', tex: R`\texttt{return e;}`, name: 'Valor de retorno',
    meaning: 'Termina la función de inmediato y entrega el valor de `e` a quien la llamó; la llamada se sustituye por ese valor. Lo que haya después del `return` que se ejecuta ya no se ejecuta, aunque esté dentro de un ciclo.',
    textPattern: /\breturn (?!0;)[^;]+;/,
  },
  {
    id: 'pf-void', section: 'routines', tex: R`\texttt{void f(int n)}`, name: 'Función void',
    meaning: 'No devuelve ningún valor: se llama como instrucción suelta, por lo que hace (por ejemplo, imprimir). Un `return;` sin valor la termina antes.',
    textPattern: /\bvoid (?!main\b)\w+\(int/,
  },
  {
    id: 'pf-rec', section: 'routines', tex: R`\texttt{f(n - 1)}`, name: 'Recursión',
    meaning: 'Una función que se llama a sí misma con un problema más pequeño. Necesita un caso base que se resuelva sin llamarse; cada llamada espera a que termine la siguiente, y lo que está después de la llamada recursiva se ejecuta al regresar, en orden inverso.',
    textPattern: /\b(?:int|void) (\w+)\([^)]*\) \{(?:(?!\n\}|\n {4}\})[\s\S])*?\b\1\(/,
  },  {
    id: 'pa-array', section: 'arrays', tex: R`\texttt{int a[] = \{3, 1, 4\};}`, name: 'Arreglo',
    meaning: 'Una secuencia de valores del mismo tipo guardados uno tras otro, con un solo nombre. En Java se escribe `int[] a = {3, 1, 4};`. Un arreglo de n ceros es `int a[n] = {0};` en C y C++, y `new int[n]` en Java. Su tamaño no cambia: se guarda aparte, en una variable como `n`.',
    textPattern: /\bint(?:\[\])? \w+(?:\[\d*\])? = (?:\{|new int\[)/,
  },
  {
    id: 'pa-index', section: 'arrays', tex: R`\texttt{a[i]}`, name: 'Índice de un arreglo',
    meaning: 'El elemento número i + 1: los índices de un arreglo de n elementos van de 0 a n − 1. Usar otro índice es un error que cada lenguaje trata distinto: Java detiene el programa con `ArrayIndexOutOfBoundsException`; C y C++ no lo revisan y el comportamiento no está definido.',
    textPattern: /\b[a-z]\w*\[(?:i|\d+|n - 1)\]/,
  },
  {
    id: 'pa-param', section: 'arrays', tex: R`\texttt{void f(int a[], int n)}`, name: 'Arreglo como parámetro',
    meaning: 'La función no recibe una copia del arreglo: en C y C++ recibe la dirección de su primer elemento y en Java una copia de la referencia. Lo que la función cambie en los elementos se ve en quien la llamó, a diferencia de un parámetro `int`. El tamaño se pasa como otro parámetro.',
    textPattern: /\w+\(int(?:\[\])? \w+(?:\[\])?, int /,
  },
  {
    id: 'pa-string', section: 'arrays', tex: R`\texttt{char s[] = "hola";}`, name: 'Cadena de caracteres',
    meaning: 'En C es un arreglo de `char` terminado en el carácter nulo; su longitud es `strlen(s)`, que no cuenta el nulo. En C++ se usa `string s` y en Java `String s`, con longitud `s.length()`. El carácter i es `s[i]` en C y C++, y `s.charAt(i)` en Java; los índices van de 0 a la longitud menos 1.',
    textPattern: /\b(?:char \w+\[\]|string \w+|String \w+) = "/,
  },
  {
    id: 'pa-char', section: 'arrays', tex: R`\texttt{'a'}`, name: 'Carácter (char)',
    meaning: 'Un solo carácter, entre comillas simples; por dentro es un número, su código ASCII (`\'a\'` es 97, `\'0\'` es 48). Por eso se puede restar: `c - \'a\'` es la posición de una letra en el alfabeto y `c - \'0\'` el valor de un dígito. Un cast `(char)` convierte un número otra vez en carácter.',
    textPattern: /'[a-zA-Z0-9 ]'/,
  },  {
    id: 'pm-matrix', section: 'matrices', tex: R`\texttt{int m[2][3] = \{\{1, 2, 3\}, \{4, 5, 6\}\};}`, name: 'Matriz (arreglo bidimensional)',
    meaning: 'Un arreglo de filas: `m[2][3]` tiene 2 filas de 3 columnas, y cada par de llaves interiores es una fila. En Java se escribe `int[][] m = {{1, 2, 3}, {4, 5, 6}};`. Una matriz de ceros es `int m[f][c] = {{0}};` en C y C++, y `new int[f][c]` en Java.',
    textPattern: /\bint(?:\[\]\[\])? \w+(?:\[\d+\]\[\d+\])? = (?:\{\s*\{|new int\[)/,
  },
  {
    id: 'pm-index', section: 'matrices', tex: R`\texttt{m[i][j]}`, name: 'Elemento de una matriz',
    meaning: 'La casilla de la fila i y la columna j; las dos empiezan en 0. Con dos for anidados, el externo marca la fila y el interno la columna si se recorre por filas; al revés, se recorre por columnas. Cada índice tiene su propio límite: la fila llega a filas − 1 y la columna a cols − 1.',
    textPattern: /\b[a-z]\w*\[[^\]]+\]\[[^\]]+\]/,
  },
  {
    id: 'pm-diag', section: 'matrices', tex: R`\texttt{i == j},\ \texttt{i + j == n - 1}`, name: 'Diagonales de una matriz cuadrada',
    meaning: 'En la diagonal principal la fila y la columna coinciden (`m[i][i]`); en la secundaria suman n − 1 (`m[i][n - 1 - i]`). Arriba de la diagonal principal la columna es mayor que la fila (`i < j`); abajo, menor.',
    textPattern: /\bi == j\b|\bi \+ j (?:==|<=?|>=?) n - 1|\bm\[i\]\[i\]/,
  },
  {
    id: 'pm-param', section: 'matrices', tex: R`\texttt{void f(int m[][3], int filas, int cols)}`, name: 'Matriz como parámetro',
    meaning: 'En C y C++ hay que escribir el número de columnas (`int m[][3]`): para llegar a `m[i][j]` el programa salta i filas completas. En Java basta `int[][] m`. Como con los arreglos, la función trabaja sobre la matriz de quien la llama, y el número de filas y columnas se pasa aparte.',
    textPattern: /\(int(?:\[\]\[\])? \w+(?:\[\]\[\d+\])?, int /,
  },
  {
    id: 'pp-pointer', section: 'pointers', tex: R`\texttt{int *p = \&a;}`, name: 'Apuntador',
    meaning: 'Una variable que guarda la dirección de otra: `&a` es la dirección de `a`, y `p = &b;` cambia a dónde apunta `p` sin copiar ningún valor. Existe en C y C++; Java no tiene apuntadores, y lo más parecido es otra referencia al mismo arreglo (`int[] p = a;`).',
    textPattern: /\bint \*\w+ = &?\w+;/,
  },
  {
    id: 'pp-deref', section: 'pointers', tex: R`\texttt{*p},\ \texttt{*(p + i)}`, name: 'Desreferenciar (*p)',
    meaning: 'La variable a la que apunta `p`, no una copia: `*p = 5;` cambia esa variable. Si `p` apunta al inicio de un arreglo, `*(p + i)` es el elemento `p[i]`. El nombre de un arreglo es la dirección de su primer elemento, por eso `int *p = a;` no lleva `&`.',
    textPattern: /\*\(\w+ \+ |(?:^|[\s(=,])\*[a-z]\w*\b/m,
  },
  {
    id: 'pp-ref', section: 'pointers', tex: R`\texttt{void f(int *x)},\ \texttt{void f(int \&x)}`, name: 'Paso por referencia',
    meaning: 'La función recibe la variable de quien llama, no una copia, y lo que le hace se queda. En C se pasa un apuntador: `void f(int *x)`, dentro `*x`, y la llamada `f(&a)`. En C++ se usa una referencia: `void f(int &x)`, dentro `x`, y la llamada `f(a)`. En Java un int siempre se pasa por valor; los arreglos y objetos se pasan como referencia.',
    textPattern: /\(\w[^()]*\bint \*\w+[,)]|&[a-z]\w*[,)]/,
  },
  {
    id: 'pp-alias', section: 'pointers', tex: R`\texttt{int *b = a;}`, name: 'Alias de un arreglo',
    meaning: 'Dos nombres para el mismo arreglo: asignar un arreglo a un apuntador (o a otra variable arreglo en Java) copia la dirección, no los elementos, y un cambio por un nombre se ve por el otro. Para copiar los elementos hace falta un ciclo.',
    textPattern: /\bint \*\w+ = [a-z]\w*;/,
  },
  {
    id: 'ps-struct', section: 'structs', tex: R`\texttt{struct Punto \{ int x; int y; \};}`, name: 'Estructura (struct)',
    meaning: 'Un tipo nuevo que agrupa varios campos bajo un nombre. En C la variable se declara `struct Punto p = {3, 7};` y los valores entre llaves van en el orden de los campos; en C++ basta `Punto p = {3, 7};`. Java no tiene struct: se usa una clase con constructor, `Punto p = new Punto(3, 7);`.',
    textPattern: /\bstruct \w+ \{/,
  },
  {
    id: 'ps-field', section: 'structs', tex: R`\texttt{p.x},\ \texttt{r->x}`, name: 'Campo de una estructura (. y ->)',
    meaning: 'El punto elige un campo del objeto: `p.x`, o `g[i].nota` en un arreglo de estructuras. Con un apuntador a la estructura (en C) se usa la flecha: `r->x` es lo mismo que `(*r).x`. En C++ con referencias y en Java siempre se usa el punto.',
    textPattern: /\b[a-z]\w*(?:\[[^\]]+\])?(?:\.|->)[a-z]\w*/,
  },
  {
    id: 'ps-copy', section: 'structs', tex: R`\texttt{struct Punto q = p;}`, name: 'Copia de una estructura',
    meaning: 'En C y C++, asignar una estructura (o pasarla por valor) copia todos sus campos: después, cambiar la copia no afecta al original. En Java, `Punto q = p;` no copia: los dos nombres son el mismo objeto, y una copia se hace con `new Punto(p.x, p.y)`; en Python pasa lo mismo (`Punto(p.x, p.y)` crea la copia). En Rust, `let q = p;` copia si la estructura lleva `#[derive(Clone, Copy)]`; sin él, la mueve y `p` ya no se puede usar.',
    textPattern: /\bstruct \w+ \w+ = [a-z]\w*(?:\[[^\]]+\])?;/,
  },
  {
    id: 'ps-array', section: 'structs', tex: R`\texttt{struct Alumno g[] = \{\{1, 8\}, \{2, 6\}\};}`, name: 'Arreglo de estructuras',
    meaning: 'Cada casilla es un registro completo: `g[i]` es una estructura y `g[i].nota` uno de sus campos. Intercambiar `g[i]` con `g[j]` mueve el registro entero; intercambiar solo un campo separa los datos de su dueño.',
    textPattern: /\bstruct \w+ \w+\[\d*\] = \{\s*\{/,
  },
  {
    id: 'ps-method', section: 'structs', tex: R`\texttt{c.deposita(50)}`, name: 'Clase y método',
    meaning: 'Una clase junta los campos con las funciones que trabajan sobre ellos (métodos). `c.deposita(50)` llama al método con el objeto `c`, y dentro del método un campo escrito solo (`saldo`) es el de ese objeto. En C se escribe una función que recibe la dirección del objeto: `deposita(&c, 50)`, con `c->saldo` dentro.',
    textPattern: /\bmétodos?\b/,
  },
  {
    id: 'po-linear', section: 'sorting', tex: R`\texttt{if (a[i] == x)}`, name: 'Búsqueda lineal',
    meaning: 'Recorrer el arreglo desde el principio comparando cada elemento con el valor buscado. Con `break` (o `return i` dentro de una función) se queda con la primera aparición; sin él, sigue hasta el final y se queda con la última. En el peor caso hace n comparaciones.',
    textPattern: /\ba\[i\] == x\b/,
  },
  {
    id: 'po-notfound', section: 'sorting', tex: R`\texttt{return -1;}`, name: 'Resultado −1 («no encontrado»)',
    meaning: 'Una búsqueda devuelve una posición entre 0 y n − 1; −1 no es una posición válida, así que se usa para decir que el valor no está. El `return -1;` va después del ciclo, cuando ya se revisaron todos los elementos, no en un `else` dentro de él.',
    textPattern: /\breturn -1;|\bpos = -1\b/,
  },
  {
    id: 'po-binary', section: 'sorting', tex: R`\texttt{mid = (lo + hi) / 2}`, name: 'Búsqueda binaria',
    meaning: 'Busca en un arreglo ordenado: compara con el elemento central y descarta la mitad donde el valor no puede estar (`lo = mid + 1` o `hi = mid - 1`), mientras `lo <= hi`. La división entera trunca. Con n elementos hace a lo más unas log₂ n + 1 comparaciones: 4 para 10 elementos, 20 para un millón.',
    textPattern: /\(lo \+ hi\) \/ 2/,
  },
  {
    id: 'po-bubble', section: 'sorting', tex: R`\texttt{if (a[j] > a[j + 1])}`, name: 'Método de la burbuja',
    meaning: 'Recorre el arreglo comparando vecinos e intercambiándolos si están en desorden; en cada pasada el mayor de los que faltan llega al final. Hace n − 1 pasadas, o menos si se detiene en la primera pasada sin intercambios.',
    textPattern: /\bburbuja\b|a\[j\] > a\[j \+ 1\]/,
  },
  {
    id: 'po-selection', section: 'sorting', tex: R`\texttt{if (a[j] < a[m]) m = j;}`, name: 'Ordenamiento por selección',
    meaning: 'En la pasada i busca la posición m del menor elemento entre i y el final y lo intercambia con `a[i]`: un intercambio por pasada, y después de la pasada i las posiciones 0 … i ya tienen su valor definitivo.',
    textPattern: /\bselección\b|a\[j\] < a\[m\]/,
  },
  {
    id: 'po-insertion', section: 'sorting', tex: R`\texttt{while (j >= 0 \&\& a[j] > t)}`, name: 'Ordenamiento por inserción',
    meaning: 'Toma `t = a[i]`, recorre a la derecha los elementos de su izquierda que son mayores que `t` y lo coloca en el hueco; la parte izquierda siempre está ordenada. La condición revisa `j >= 0` antes que `a[j] > t` para no leer `a[-1]`.',
    textPattern: /\binserción\b|j >= 0 && a\[j\] > t/,
  },
  {
    id: 'pw-signature', section: 'writing', tex: R`\texttt{int suma(int a[], int n)}`, name: 'Firma de una función',
    meaning: 'El tipo que devuelve, el nombre y los parámetros con sus tipos. Las pruebas llaman a la función por su nombre y con esos parámetros, así que la firma debe ser exactamente la pedida; el cuerpo, entre llaves, es lo que se escribe. En Java va precedida de `static`, y un arreglo se escribe `int[] a`.',
    textPattern: /\bfirma\b/,
  },
  {
    id: 'pw-test', section: 'writing', tex: R`\texttt{factorial(5)}\;\to\;\texttt{120}`, name: 'Caso de prueba',
    meaning: 'Una llamada con argumentos concretos y el resultado que debe dar: lo que devuelve, lo que imprime o cómo queda el arreglo. La función se ejecuta con todos los casos (también los extremos, como 0, un solo elemento o valores negativos) y es correcta si da lo esperado en cada uno.',
    commands: [R`\to`],
  },
  {
    id: 'pw-base', section: 'writing', tex: R`\texttt{if (n == 0) return 1;}`, name: 'Caso base de una recursión',
    meaning: 'El caso que se resuelve sin llamarse a sí misma. Cada llamada recursiva debe acercarse a él (por ejemplo, con `n - 1`); sin caso base, o si las llamadas no lo alcanzan, la recursión no termina.',
    textPattern: /\bcaso base\b/i,
  },
  {
    id: 'dm-new', section: 'dynmem', tex: R`\texttt{malloc(sizeof(struct Nodo))}`, name: 'Memoria dinámica (malloc, new)',
    meaning: 'Reserva memoria para un nodo mientras el programa corre y regresa su dirección, que se guarda en un apuntador. En C, `malloc` (aquí dentro de `crearNodo`); en C++ y Java, `new Nodo`; en Python, `Nodo(…)`; en Rust, `Box::new`. El nodo sigue existiendo aunque termine la función que lo creó, hasta que se libera.',
    textPattern: /\bmalloc\(|\bnew Nodo\b|\bcrearNodo\(/,
  },
  {
    id: 'dm-free', section: 'dynmem', tex: R`\texttt{free(p);}`, name: 'Liberar memoria (free, delete)',
    meaning: 'Devuelve la memoria del nodo al que apunta `p`: en C, `free(p)`; en C++, `delete p`. Después, `p` sigue guardando la dirección (apuntador colgante) y usarlo o liberarlo otra vez es un error. En Java, Python y Rust la memoria se libera sola cuando ya nada apunta al nodo.',
    textPattern: /\bfree\(|\bdelete \w/,
  },
  {
    id: 'dm-null', section: 'dynmem', tex: R`\texttt{NULL}`, name: 'NULL (nullptr, null, None)',
    meaning: 'El valor de un apuntador que no apunta a ningún nodo: `NULL` en C, `nullptr` en C++, `null` en Java, `None` en Python y en Rust. Marca el final de una lista y la lista vacía. Leer un campo con un apuntador en `NULL` (`p->dato`) detiene el programa.',
    textPattern: /\bNULL\b|\bnullptr\b|\bNone\b/,
  },
  {
    id: 'dm-arrow', section: 'dynmem', tex: R`\texttt{p->dato}`, name: 'Campo de un nodo (->)',
    meaning: 'El campo `dato` del nodo al que apunta `p` (en C y C++; en Java, Python y Rust se escribe `p.dato`). `p->sig->dato` es el dato del nodo siguiente.',
    textPattern: /\w->\w/,
  },
  {
    id: 'dm-leak', section: 'dynmem', tex: R`\texttt{p = crearNodo(4, NULL);}`, name: 'Fuga de memoria',
    meaning: 'Un nodo reservado que ya no tiene ningún apuntador y no se liberó: nadie puede usarlo ni liberarlo. Pasa al reasignar el único apuntador a un nodo o al quitarlo de una lista sin `free`. En el diagrama de memoria aparece aparte, sin flechas.',
    textPattern: /\bfuga\b/i,
  },
  {
    id: 'dm-chain', section: 'dynmem', tex: R`\texttt{3}\to\texttt{5}\to\texttt{NULL}`, name: 'Lista escrita con flechas',
    meaning: 'Cada flecha es un enlace: el nodo con 3 apunta al nodo con 5, y ese a `NULL` (el final). Así se escribe el estado de la memoria en las opciones y en las soluciones; en el diagrama, las mismas flechas unen las cajas.',
    commands: [R`\to`],
  },
  {
    id: 'll-chain', section: 'linked', tex: R`\texttt{3}\to\texttt{5}\to\texttt{NULL}`, name: 'Lista escrita con flechas',
    meaning: 'Cada flecha es un enlace al nodo siguiente y la lista termina en `NULL`. En un caso de prueba, la flecha separa la lista que recibe la función de lo que debe regresar o imprimir.',
    commands: [R`\to`],
  },
  {
    id: 'll-node', section: 'linked', tex: R`\texttt{struct Nodo \{ int dato; struct Nodo *sig; \};}`, name: 'Nodo de una lista enlazada',
    meaning: 'Un dato y un enlace `sig` al nodo siguiente. La lista es un apuntador a su primer nodo (la cabeza, `cab`); el último nodo tiene `sig = NULL`. A diferencia de un arreglo, los nodos no están juntos en memoria: para llegar al i-ésimo hay que seguir i enlaces.',
    textPattern: /\bstruct Nodo\b|\bclass Nodo\b/,
  },
  {
    id: 'll-trav', section: 'linked', tex: R`\texttt{for (p = cab; p != NULL; p = p->sig)}`, name: 'Recorrer una lista',
    meaning: 'Un apuntador auxiliar empieza en la cabeza y avanza con `p = p->sig` hasta `NULL`, pasando por cada nodo una vez. En Rust: `let mut p = &cab; while let Some(nodo) = p { …; p = &nodo.sig; }`. Mover el auxiliar no cambia la lista.',
    textPattern: /\bp = p->sig\b|\bp = p\.sig\b/,
  },
  {
    id: 'll-head', section: 'linked', tex: R`\texttt{cab = insertarInicio(cab, 5);}`, name: 'La nueva cabeza',
    meaning: 'Insertar al inicio, eliminar el primero o invertir cambian el primer nodo, así que la función regresa la nueva cabeza y quien llama la guarda: `cab = f(cab, …)`. Insertar al inicio no recorre nada: el nodo nuevo apunta a la cabeza actual (`crearNodo(x, cab)`).',
    textPattern: /\bcab = \w+\(cab/,
  },
  {
    id: 'sq-lifo', section: 'stacks', tex: R`\texttt{push(x)},\ \texttt{pop()}`, name: 'Pila (LIFO): push y pop',
    meaning: 'Una pila guarda datos uno sobre otro: `push` mete un dato en la cima y `pop` saca el de la cima, así que el último que entra es el primero que sale (LIFO). Con arreglo, `tope` es el índice de la cima (-1 si está vacía); con lista enlazada, la pila es un apuntador al nodo de la cima.',
    textPattern: /\bpush\b|\bpop\b/,
  },
  {
    id: 'sq-fifo', section: 'stacks', tex: R`\texttt{encolar(x)},\ \texttt{desencolar()}`, name: 'Cola (FIFO): encolar y desencolar',
    meaning: 'Una cola funciona como una fila: `encolar` mete el dato al final y `desencolar` saca el del frente, así que el primero que entra es el primero que sale (FIFO). Con arreglo se llevan dos índices, `frente` y `fin`; con lista enlazada, la cola es un apuntador al nodo del frente.',
    textPattern: /\bencolar\b|\bdesencolar\b/,
  },
  {
    id: 'sq-circular', section: 'stacks', tex: R`\texttt{fin = (fin + 1) \% 4;}`, name: 'Cola circular',
    meaning: 'Un arreglo cuyas casillas se reusan: `frente` y `fin` avanzan con `(i + 1) % CAP`, así que después de la última casilla sigue la 0. Un contador `n` dice cuántos datos hay (la cola está vacía con `n == 0`).',
    textPattern: /\(\w+ \+ 1\) % \d/,
  },
  {
    id: 'sq-chain', section: 'stacks', tex: R`\texttt{3}\to\texttt{1}\to\texttt{NULL}`, name: 'Pila o cola escrita con flechas',
    meaning: 'La lista enlazada de una pila se escribe desde la cima y la de una cola desde el frente; cada flecha es un enlace y `NULL` es el final. En un caso de prueba, la flecha separa los argumentos de lo que debe regresar la función.',
    commands: [R`\to`],
  },
  {
    id: 'sa-balance', section: 'stackapps', tex: R`(\,[\,]\,)`, name: 'Símbolos balanceados',
    meaning: 'Cada apertura tiene su cierre del mismo tipo y los pares no se cruzan: `([])` está balanceada, `([)]` no. Se revisa con una pila: las aperturas entran y cada cierre debe corresponder con la cima, que sale.',
    textPattern: /\bbalancead/i,
  },
  {
    id: 'sa-postfix', section: 'stackapps', tex: R`\texttt{3 4 - 2 *}`, name: 'Notación posfija',
    meaning: 'El operador va después de sus dos operandos y no hacen falta paréntesis: `3 4 - 2 *` es (3 - 4) * 2. Se evalúa con una pila de números y se obtiene de la notación usual (infija) con una pila de operadores.',
    textPattern: /\bposfija\b/i,
  },
  {
    id: 'sa-roundrobin', section: 'stackapps', tex: R`\text{quantum}`, name: 'Planificación por turnos (round robin)',
    meaning: 'Los procesos esperan en una cola; el del frente corre a lo más el quantum y, si le falta, vuelve al final. Así ninguno espera demasiado aunque otro sea muy largo.',
    textPattern: /\bround robin\b/i,
  },
  {
    id: 'rl-list', section: 'reclists', tex: R`\texttt{f(cab->sig)}`, name: 'Recursión sobre una lista',
    meaning: 'Una lista es vacía (`NULL`) o un nodo seguido de otra lista, `cab->sig`. La función resuelve la lista vacía sin llamarse (caso base) y, si no, combina el primer dato con lo que devuelve la llamada con el resto, que es una lista más corta.',
    textPattern: /cab->sig\)/,
  },
  {
    id: 'rl-base', section: 'reclists', tex: R`\texttt{if (cab == NULL) return 0;}`, name: 'Caso base de una recursión',
    meaning: 'El caso que se resuelve sin llamarse a sí misma; en una lista suele ser la lista vacía (a veces, la de un solo nodo). Cada llamada debe acercarse a él: llamar con `cab` en lugar de `cab->sig` nunca termina.',
    textPattern: /\bcaso base\b/i,
  },
  {
    id: 'rl-unwind', section: 'reclists', tex: R`\text{al bajar}\ /\ \text{al regresar}`, name: 'Antes y después de la llamada',
    meaning: 'Lo que la función hace antes de llamarse ocurre mientras las llamadas bajan (del primer nodo al último); lo que hace después, mientras regresan (del último al primero). Por eso imprimir después de la llamada recursiva imprime la lista al revés.',
    textPattern: /\bal regresar\b/i,
  },
  {
    id: 'rl-relink', section: 'reclists', tex: R`\texttt{cab->sig = f(cab->sig);}`, name: 'Enganchar lo que regresa la llamada',
    meaning: 'Una función recursiva que cambia la lista (eliminar, insertar, quitar el último) regresa la nueva cabeza del resto; cada nodo que se queda la guarda en su `sig`, y main guarda la cabeza nueva: `cab = f(cab)`.',
    textPattern: /->sig = \w+\(\w+->sig/,
  },
  {
    id: 'rl-chain', section: 'reclists', tex: R`\texttt{3}\to\texttt{1}\to\texttt{NULL}`, name: 'Lista escrita con flechas',
    meaning: 'La lista se escribe desde la cabeza; cada flecha es un enlace y `NULL` es el final (la lista vacía es solo `NULL`). En un caso de prueba, la flecha separa los argumentos de lo que debe regresar la función.',
    commands: [R`\to`],
  },
  {
    id: 'dv-divide', section: 'divide', tex: R`\tfrac{n}{2}`, name: 'Divide y vencerás',
    meaning: 'Se parte el problema en partes más pequeñas del mismo tipo (casi siempre dos mitades del arreglo, `lo..mid` y `mid+1..hi`), se resuelve cada una con una llamada recursiva y se combinan los resultados. Un tramo de un elemento o vacío es el caso base.',
    textPattern: /\bdivide y vencerás\b|\bpor mitades\b/i,
  },
  {
    id: 'dv-binary', section: 'divide', tex: R`\texttt{mid = (lo + hi) / 2}`, name: 'Búsqueda binaria',
    meaning: 'En un arreglo ordenado se mira el elemento de en medio y se sigue solo en la mitad donde puede estar el valor; cada paso descarta la mitad, así que bastan unos log₂ n pasos. Si el tramo se vacía (`lo > hi`), el valor no está.',
    textPattern: /\bbúsqueda binaria\b/i,
  },
  {
    id: 'dv-merge', section: 'divide', tex: R`\text{mergesort}`, name: 'Mergesort (ordenamiento por mezcla)',
    meaning: 'Ordena cada mitad del arreglo con una llamada recursiva y después mezcla las dos mitades ordenadas, tomando siempre el menor de los primeros de cada una. Tarda n log n en todos los casos y usa un arreglo auxiliar.',
    textPattern: /\bmergesort\b/i,
  },
  {
    id: 'dv-quick', section: 'divide', tex: R`\text{pivote}`, name: 'Quicksort y el pivote',
    meaning: 'Elige un pivote (aquí, el último del tramo), pasa a su izquierda los menores y lo deja en su lugar definitivo (partición); después ordena cada lado con una llamada recursiva. Tarda n log n en promedio, pero n² si los pivotes quedan siempre en un extremo.',
    textPattern: /\bquicksort\b|\bpivote\b/i,
  },
  {
    id: 'dv-back', section: 'divide', tex: R`\text{vuelta atrás}`, name: 'Vuelta atrás (backtracking)',
    meaning: 'Se construye la solución una decisión a la vez: se prueba una opción, se sigue con la siguiente decisión y, al regresar, se deshace para probar la otra. Así se recorren todas las combinaciones (subconjuntos, permutaciones) en un orden fijo.',
    textPattern: /\bvuelta atrás\b|\bbacktracking\b/i,
  },
  {
    id: 'dv-case', section: 'divide', tex: R`f(\ldots)\to r`, name: 'Caso de prueba',
    meaning: 'Cada caso de prueba da los argumentos con que se llama a la función y, después de la flecha, el resultado que debe regresar. La solución debe pasar todos, incluidos los tramos vacíos o de un elemento.',
    commands: [R`\to`],
  },
  {
    id: 'dv-prune', section: 'divide', tex: R`\text{poda}`, name: 'Poda',
    meaning: 'Cortar una rama de la vuelta atrás en cuanto se sabe que no puede llevar a una solución (la suma ya se pasó, ya no quedan elementos suficientes): ahorra todas las llamadas que habría hecho esa rama.',
    textPattern: /\bpoda\b/i,
  },
  {
    id: 'bt-node', section: 'trees', tex: R`\texttt{f(izq)}`, name: 'Árbol binario y sus dos llamadas',
    meaning: 'Un árbol es vacío (`NULL`) o un nodo con un dato y dos subárboles, `izq` y `der`. Una función recursiva resuelve el árbol vacío sin llamarse y, si no, se llama con cada subárbol y combina los dos resultados con el dato del nodo.',
    textPattern: /árbol(es)? binarios?|subárbol/i,
  },
  {
    id: 'bt-orders', section: 'trees', tex: R`\text{preorden}`, name: 'Preorden, inorden y posorden',
    meaning: 'Los tres recorridos visitan los dos subárboles (primero el izquierdo); cambia cuándo se visita la raíz: antes de los dos (preorden), entre ellos (inorden) o después de los dos (posorden).',
    textPattern: /\b(pre|in|pos)orden\b/i,
  },
  {
    id: 'bt-case', section: 'trees', tex: R`f(\ldots)\to r`, name: 'Caso de prueba con árboles',
    meaning: 'Los argumentos con que se llama a la función y, después de la flecha, lo que debe regresar. Un árbol se escribe en una línea: la raíz y, entre paréntesis, sus subárboles izquierdo y derecho; una hoja es solo su dato, `-` es un subárbol vacío y el árbol vacío es `NULL`. `5(3, 8(7, -))` es la raíz 5 con la hoja 3 a la izquierda y el 8, que solo tiene el hijo izquierdo 7.',
    commands: [R`\to`],
  },
  {
    id: 'bt-height', section: 'trees', tex: R`\text{altura}`, name: 'Altura, hoja y nivel',
    meaning: 'Una hoja es un nodo sin hijos. La altura cuenta los nodos del camino más largo de la raíz a una hoja (el árbol vacío tiene altura 0). El nivel de un nodo es a cuántos pasos está de la raíz, que está en el nivel 1.',
    textPattern: /\baltura\b|\bhojas?\b/i,
  },
  {
    id: 'bs-order', section: 'bst', tex: R`\texttt{izq<der}`, name: 'Árbol binario de búsqueda',
    meaning: 'En cada nodo, los datos del subárbol izquierdo son menores que el del nodo y los del derecho, mayores (o iguales). Por eso el inorden sale ordenado, y buscar, insertar o eliminar bajan por un solo lado: a lo más tantos pasos como la altura.',
    textPattern: /árbol(es)? (binarios? )?de búsqueda/i,
  },
  {
    id: 'bs-case', section: 'bst', tex: R`f(\ldots)\to r`, name: 'Caso de prueba con árboles de búsqueda',
    meaning: 'Los argumentos y, después de la flecha, lo que debe regresar la función. El árbol de cada prueba se arma insertando sus datos en orden y se escribe en una línea, como `5(3, 8(7, -))`: la raíz, y entre paréntesis sus subárboles izquierdo y derecho (`-` es un subárbol vacío y `NULL`, el árbol vacío).',
    commands: [R`\to`],
  },
  {
    id: 'bs-succ', section: 'bst', tex: R`\text{sucesor}`, name: 'Sucesor (al eliminar)',
    meaning: 'El sucesor de un nodo es el mínimo de su subárbol derecho: el siguiente dato en orden. Para eliminar un nodo con dos hijos se copia el dato del sucesor y se elimina el sucesor, que tiene a lo más un hijo.',
    textPattern: /\bsucesor\b/i,
  },
  {
    id: 'fa-mode', section: 'files', tex: R`\texttt{"r" "w" "a"}`, name: 'Modo de apertura de un archivo',
    meaning: 'Con "r" el archivo se lee desde el principio (y debe existir). Con "w" se escribe: el archivo queda vacío en cuanto se abre, y si no existe se crea. Con "a" también se escribe, pero se conserva lo que tenía y lo nuevo va al final.',
    textPattern: /"w"|"a"/,
  },
  {
    id: 'fa-buffer', section: 'files', tex: R`\text{búfer}`, name: 'Búfer de un archivo',
    meaning: 'Memoria donde se junta lo que se escribe en un archivo abierto. Llega al disco al cerrar el archivo (o cuando el búfer se llena): quien lee el archivo antes de cerrarlo no ve lo que se escribió.',
    textPattern: /\bbúfer\b/i,
  },
  {
    id: 'fa-eof', section: 'files', tex: R`\text{fin de archivo}`, name: 'Fin del archivo',
    meaning: 'Cuando ya se leyeron todos los renglones, la siguiente lectura no encuentra nada. Un ciclo que lee hasta el final se detiene ahí; leer de más es un error.',
    textPattern: /\bfinal del archivo\b|\bfin del archivo\b/i,
  },
  {
    id: 'fa-case', section: 'files', tex: R`f(\ldots)~\text{con}~\texttt{datos.txt}\to r`, name: 'Caso de prueba con archivos',
    meaning: 'La llamada, con los archivos que existen al empezar (cada renglón separado por una diagonal, `3 / 5 / 8`), y después de la flecha lo que debe regresar la función y cómo debe quedar cada archivo que escribe (`salida.txt: 5 / 8`; `(vacío)` si no tiene nada).',
    commands: [R`\to`],
  },
  {
    id: 'fb-binary', section: 'binfiles', tex: R`\texttt{"rb" "wb" "ab" "r+b"}`, name: 'Archivo binario',
    meaning: 'Guarda cada estructura byte por byte, tal como está en la memoria, en lugar de escribir sus números como texto. Los modos llevan una b; "r+b" abre para leer y modificar sin borrar lo que tiene. Solo C y C++ lo hacen así.',
    textPattern: /\bbinario\b|"r\+b"/i,
  },
  {
    id: 'fb-sizeof', section: 'binfiles', tex: R`\texttt{sizeof}`, name: 'Tamaño en bytes',
    meaning: 'sizeof da cuántos bytes ocupa un tipo o una estructura. Con campos int de 4 bytes y sin relleno, una estructura mide 4 bytes por campo. El registro k de un archivo binario empieza en el byte k * sizeof.',
    textPattern: /\bsizeof\b/,
  },
  {
    id: 'fb-seek', section: 'binfiles', tex: R`\texttt{fseek, ftell}`, name: 'Posición en un archivo',
    meaning: 'fseek mueve la posición de lectura y escritura: SEEK_SET cuenta desde el principio, SEEK_CUR desde la posición actual y SEEK_END desde el final. ftell da la posición en bytes. En C++ son seekg / seekp y tellg / tellp.',
    textPattern: /\bfseek\b|\bftell\b/,
  },
  {
    id: 'cl-ctor', section: 'classes', tex: R`\texttt{new Cuenta(1, 50)}`, name: 'Constructor',
    meaning: 'Método especial con el nombre de la clase que se ejecuta al crear un objeto y da valor inicial a sus atributos. Se crea con Cuenta a(1, 50); en C++, new Cuenta(1, 50) en Java, Cuenta(1, 50) en Python (el constructor es __init__) y Cuenta::new(1, 50) en Rust.',
    textPattern: /\bconstructor\b/i,
  },
  {
    id: 'cl-this', section: 'classes', tex: R`\texttt{this, self}`, name: 'El objeto del método',
    meaning: 'Dentro de un método, this (C++ y Java) o self (Python y Rust) es el objeto con que se llamó. Si un parámetro se llama igual que un atributo, el nombre solo es el parámetro y el atributo se escribe this.saldo (this->saldo en C++); en Python y Rust siempre se escribe self.saldo.',
    textPattern: /\bthis\b|\bself\b/,
  },
  {
    id: 'cl-ref', section: 'classes', tex: R`\texttt{r} \to \texttt{a}`, name: 'Referencia al mismo objeto',
    meaning: 'r no es otro objeto: se refiere al mismo que a, y lo que se hace con r le pasa a a. En Java y Python r = a hace eso; en C++ se escribe Cuenta &r = a; (Cuenta r = a; copiaría) y en Rust, &mut a. Solo el constructor crea un objeto nuevo.',
    commands: [R`\to`],
  },
  {
    id: 'cl-null', section: 'classes', tex: R`\texttt{null, nullptr, None}`, name: 'Variable sin objeto',
    meaning: 'Una variable de un objeto que no se refiere a ninguno: null en Java, nullptr en C++ (con un apuntador) y None en Python. Llamar un método con ella detiene el programa (NullPointerException, AttributeError). Rust no tiene null: usa Option.',
    textPattern: /\bnull\b|\bnullptr\b|\bNone\b/,
  },
  {
    id: 'en-private', section: 'encapsulation', tex: R`\texttt{private}`, name: 'Atributo privado',
    meaning: 'Atributo que solo usan el constructor y los métodos de su clase: fuera de ella, a.saldo no compila. Se escribe private en C++ y Java; en Python, self.__saldo (solo cambia el nombre, a _Cuenta__saldo); en Rust, la estructura va en un mod y el campo no lleva pub.',
    textPattern: /\bprivad[oa]s?\b|\bprivate\b/,
  },
  {
    id: 'en-getset', section: 'encapsulation', tex: R`\texttt{getSaldo(), setSaldo(x)}`, name: 'Getter y setter',
    meaning: 'Métodos para leer (getter) y cambiar (setter) un atributo privado. El setter puede validar el valor: si no es válido, no lo guarda y el atributo se queda como estaba. En Python también se usa @property.',
    textPattern: /\bgetters?\b|\bsetters?\b/,
  },
  {
    id: 'en-test', section: 'encapsulation', tex: R`\texttt{a = Cuenta(50); a.getSaldo()} \to \texttt{50}`, name: 'Prueba de una clase',
    meaning: 'Al escribir una clase, cada prueba es una serie de pasos: crear objetos con el constructor y llamar a sus métodos. Después de la flecha va lo que regresan, en orden, las llamadas que se revisan (las de los getters y las de los métodos que regresan un resultado).',
    commands: [R`\to`],
  },
  {
    id: 'he-extends', section: 'inheritance', tex: R`\texttt{class Ahorro : public Cuenta}`, name: 'Clase hija (herencia)',
    meaning: 'Una clase que hereda de otra (la base o clase padre) tiene sus atributos y sus métodos y agrega los suyos. Se escribe class Ahorro : public Cuenta en C++, class Ahorro extends Cuenta en Java y class Ahorro(Cuenta) en Python. Rust no tiene herencia (usa composición y traits); C, tampoco.',
    textPattern: /\bhereda\b|\bextends\b|\bhija\b/,
  },
  {
    id: 'he-super', section: 'inheritance', tex: R`\texttt{super(saldo)}`, name: 'Llamada a la base (super)',
    meaning: 'El constructor de la hija primero llama al de la base: : Cuenta(saldo) en C++, super(saldo); en Java (primera instrucción) y super().__init__(saldo) en Python. Dentro de un método, Cuenta::retira(m) en C++, super.retira(m) en Java y super().retira(m) en Python usan la versión de la base.',
    textPattern: /\bsuper\b|\w+::\w+/,
  },
  {
    id: 'he-protected', section: 'inheritance', tex: R`\texttt{protected}`, name: 'Atributo protegido',
    meaning: 'Atributo que usan su clase y las clases hijas, pero no main: protected en C++ y Java; en Python, por costumbre, un guion bajo (self._saldo). Uno privado solo lo usa su propia clase: ni las hijas.',
    textPattern: /\bprotegidos?\b|\bprotected\b/,
  },
  {
    id: 'he-override', section: 'inheritance', tex: R`\texttt{@Override}`, name: 'Redefinir un método y enlace dinámico',
    meaning: 'La hija vuelve a definir (redefine o sobrescribe) un método de la base: para sus objetos se usa su versión. El método se busca en la clase del objeto, aunque la llamada esté escrita en la base (enlace dinámico). En C++ el método de la base debe ser virtual (en la hija se marca override); en Java se marca @Override; en Python basta con definirlo.',
    textPattern: /\bredefin\w*|\bsobrescrib\w*|@Override|\bvirtual\b|\benlace dinámico\b/,
  },
  {
    id: 'pv-poly', section: 'polymorphism', tex: R`\texttt{Cuenta *cs[] = \{\&a, \&b\};}`, name: 'Polimorfismo',
    meaning: 'Una variable, un parámetro o un elemento de un arreglo del tipo de la base puede referirse a un objeto de una hija; al llamar un método con ella se usa la versión de la clase del objeto. En C++ se escribe con apuntadores o referencias (Cuenta *p = &b; Cuenta &x); en Java (Cuenta p = b;) y Python (p = b) toda variable de un objeto ya es una referencia.',
    textPattern: /\bpolimorfismo\b|\barreglo de referencias\b|\breferencias? a la base\b/,
  },
  {
    id: 'pv-virtual', section: 'polymorphism', tex: R`\texttt{virtual}`, name: 'Método virtual (C++)',
    meaning: 'En C++ solo un método declarado virtual en la base se busca en la clase del objeto (enlace dinámico) al llamarlo con un apuntador o una referencia. Sin virtual se usa la versión de la clase de la variable, aunque el objeto sea de una hija; la de la hija solo la oculta. En Java y Python todos los métodos se comportan como virtuales.',
    textPattern: /\bvirtual\b|\bsin virtual\b/,
  },
  {
    id: 'pv-slicing', section: 'polymorphism', tex: R`\texttt{void f(Cuenta x)}`, name: 'Copia rebanada (C++)',
    meaning: 'En C++, un objeto de una hija que se pasa por valor a un parámetro de la base (o se asigna a una variable de la base) se copia solo con los atributos de la base: la copia es un objeto de la base, usa sus métodos y sus cambios no le llegan al original. Con Cuenta &x (o un apuntador) no hay copia. En Java y Python no pasa: los objetos se pasan por referencia.',
    textPattern: /\bse rebana\b|\brebanad[ao]\b|\bpor valor\b/,
  },
  {
    id: 'pv-test', section: 'polymorphism', tex: R`\texttt{Cuenta p = b; p.retira(30)} \to \texttt{1}`, name: 'Prueba con una variable de la base',
    meaning: 'Al escribir una clase hija, las pruebas crean objetos de la hija (y a veces de la base) y los usan también con una variable del tipo de la base: Cuenta *p = &b; y p->retira(30) en C++, Cuenta p = b; en Java, p = b en Python. Con ella cada llamada debe usar la versión de la hija. Después de la flecha va lo que regresan, en orden, las llamadas que se revisan.',
    commands: [R`\to`],
  },
  // ── Programación 3 ──────────────────────────────────────────────────────────
  {
    id: 'ab-abstract', section: 'abstract', tex: R`\texttt{virtual int pago() = 0;}`, name: 'Método y clase abstractos',
    meaning: 'Un método abstracto solo tiene la firma, sin cuerpo: cada hija lo implementa. C++: virtual int pago() = 0; (virtual puro); Java: abstract int pago(); en una abstract class; Python: @abstractmethod (del módulo abc) en una clase que hereda de ABC. Una clase con un método abstracto sin implementar (propio o heredado) es abstracta: puede tener atributos, constructor y métodos normales, pero no se pueden crear objetos de ella.',
    textPattern: /\babstract[ao]s?\b|@abstractmethod|\bvirtual puro\b|= 0;/,
  },
  {
    id: 'ab-iface', section: 'abstract', tex: R`\texttt{interface Figura}`, name: 'Interfaz',
    meaning: 'Dice qué métodos tiene una clase, sin decir cómo se calculan: interface Figura { int area(); } en Java (class Cuadrado implements Figura), una clase con solo métodos virtuales puros en C++, una clase ABC con solo métodos abstractos en Python. No se crean objetos de ella, pero sí variables, parámetros y arreglos de su tipo, que se refieren a objetos de las clases que la implementan.',
    textPattern: /\binterfaz\b|\binterfaces\b|\bimplements\b|\bimplementa\b/,
  },
  {
    id: 'ab-trait', section: 'abstract', tex: R`\texttt{impl Figura for Cuadrado}`, name: 'Trait (Rust)',
    meaning: 'La interfaz de Rust: trait Figura { fn area(&self) -> i32; } y cada estructura la implementa con impl Figura for Cuadrado, que debe definir todos sus métodos. &dyn Figura es una referencia a cualquier estructura que lo implementa. Rust no tiene clases abstractas: un trait no tiene atributos ni constructor.',
    textPattern: /\btrait\b|&dyn\b/,
  },
  {
    id: 'ex-throw', section: 'exceptions', tex: R`\texttt{throw / try / catch}`, name: 'Excepción (lanzar y atrapar)',
    meaning: 'Una función que no puede hacer lo que se le pide lanza una excepción: throw SaldoInsuficiente(); en C++, throw new SaldoInsuficiente(); en Java, raise SaldoInsuficiente() en Python. La función deja de ejecutarse (no llega a su return) y la excepción sigue hacia quien la llamó hasta que un try / catch (except en Python) la atrapa; si nadie la atrapa, el programa se detiene con un error.',
    textPattern: /\bexcepci[oó]n(es)?\b|\bthrow\b|\braise\b|\btry\b/,
  },
  {
    id: 'ex-catch', section: 'exceptions', tex: R`\texttt{catch (ErrorBanco e)}`, name: 'Bloque catch',
    meaning: 'Atrapa las excepciones de su clase y de todas sus hijas: catch (const ErrorBanco &e) en C++, catch (ErrorBanco e) en Java, except ErrorBanco as e en Python. De los catch de un try se usa el primero que coincide, así que el de la hija va antes que el de la base (en Java, al revés no compila). catch (const exception &e), catch (Exception e) y except Exception atrapan cualquier excepción; e.what(), e.getMessage() y str(e) dan su mensaje.',
    textPattern: /\bcatch\b|\bexcept\b/,
  },
  {
    id: 'ex-finally', section: 'exceptions', tex: R`\texttt{finally}`, name: 'Bloque finally y volver a lanzar',
    meaning: 'El bloque finally (Java, Python) se ejecuta siempre al salir del try: sin excepción, con una que se atrapó y con una que sigue hacia afuera; C++ no lo tiene y se escribe con catch (...) { ...; throw; }. Dentro de un catch, throw; (C++), throw e; (Java) o raise (Python) vuelve a lanzar la misma excepción para que la atrape quien llamó a la función.',
    textPattern: /\bfinally\b|\bthrow;/,
  },
  {
    id: 'gn-template', section: 'generics', tex: R`\texttt{template <typename T>}`, name: 'Función genérica (plantilla)',
    meaning: 'Una función que se escribe una sola vez con un parámetro de tipo T y sirve para varios tipos: template <typename T> T mayor(T a, T b) en C++, static <T extends Comparable<T>> T mayor(T a, T b) en Java (los valores se comparan con compareTo) y fn mayor<T: PartialOrd + Copy>(a: T, b: T) -> T en Rust. Python no escribe tipos: cualquier función sirve para todos. C no tiene funciones genéricas.',
    textPattern: /\bgen[eé]ric[oa]s?\b|\btemplate\b/,
  },
  {
    id: 'gn-deduce', section: 'generics', tex: R`\texttt{mayor(2.5, 7.25)} \to T = \texttt{double}`, name: 'Tipo que toma T',
    meaning: 'En cada llamada, T toma el tipo de los argumentos: mayor(3, 8) usa int, mayor(2.5, 7.25) double y mayor(\'q\', \'d\') char. Todos los argumentos de tipo T deben ser del mismo tipo: mayor(3, 2.5) no compila en C++, Java ni Rust. Una expresión tiene su propio tipo: c + 1 es int, 4.0 es double y n / 2 es int.',
    textPattern: /`T`/,
  },
  {
    id: 'gn-inst', section: 'generics', tex: R`\texttt{mayor<int>, mayor<double>}`, name: 'Instanciación (versiones de una plantilla)',
    meaning: 'C++ genera al compilar una versión de la función genérica para cada tipo con que se usa (mayor<int>, mayor<double>), no una por cada llamada; Rust hace lo mismo (monomorfización). Java genera una sola (borrado de tipos: los int viajan como objetos Integer) y Python también tiene una sola función.',
    textPattern: /\bversi[oó]n(es)? de `mayor`|instanciaci[oó]n|monomorfizaci[oó]n/,
  },
  {
    id: 'li-list', section: 'lists', tex: R`\texttt{vector<int>, ArrayList<Integer>}`, name: 'Lista (colección que crece)',
    meaning: 'Una lista guarda valores en orden y crece o se encoge mientras el programa corre: vector<int> en C++, ArrayList<Integer> en Java (el tipo entre < > debe ser una clase), una lista de Python ([3, 8]) y Vec<i32> en Rust. Son clases genéricas de la biblioteca. Agregar al final: push_back, add, append, push; el tamaño: size(), len(v), v.len(). C no tiene listas: se usa un arreglo con realloc o una lista enlazada.',
    textPattern: /`vector<int>`|\bArrayList\b|`Vec<i32>`/,
  },
  {
    id: 'li-shift', section: 'lists', tex: R`\texttt{v.insert(v.begin() + i, x)}`, name: 'Insertar y quitar por posición',
    meaning: 'Al insertar en la posición i (insert, add(i, x)), el que estaba en i y los de después se recorren un lugar a la derecha; al quitar el de la posición i (erase, remove(i), del v[i]), los de después se recorren a la izquierda. Por eso, al quitar dentro de un ciclo con índices, i solo avanza si no se quitó nada. En Java, remove(i) con un int quita la posición; remove(Integer.valueOf(x)) quita el valor.',
    textPattern: /se recorren?\b/,
  },
  {
    id: 'li-range', section: 'lists', tex: R`\texttt{v.at(v.size())}`, name: 'Posición fuera de rango',
    meaning: 'Las posiciones de una lista van de 0 a tamaño - 1. Usar otra detiene el programa: v.at(i) lanza out_of_range en C++ (v[i] no lo revisa y el resultado no está definido), Java lanza IndexOutOfBoundsException, Python IndexError y Rust entra en pánico (index out of bounds). El error típico es i <= v.size() en vez de i < v.size().',
    textPattern: /out_of_range|IndexOutOfBoundsException|IndexError/,
  },
  {
    id: 'co-map', section: 'maps', tex: R`\texttt{map<int, int>, TreeMap}`, name: 'Mapa (diccionario)',
    meaning: 'Un mapa guarda parejas clave → valor, y cada clave aparece una sola vez: map<int, int> en C++, TreeMap<Integer, Integer> en Java, un diccionario de Python ({3: 40}) y BTreeMap<i32, i32> en Rust. m[k] = x (put, insert) guarda el valor de la clave k; si ya estaba, lo reemplaza. Para contar: m[x]++ (en Java, put(x, getOrDefault(x, 0) + 1)). C no tiene mapas: se programa una tabla hash o un árbol.',
    textPattern: /`map<int, int>`|\bTreeMap\b|`BTreeMap/,
  },
  {
    id: 'co-set', section: 'maps', tex: R`\texttt{set<int>, TreeSet}`, name: 'Conjunto (colección sin repetidos)',
    meaning: 'Un conjunto guarda valores sin repetir: set<int> en C++, TreeSet<Integer> en Java, set de Python y BTreeSet<i32> en Rust. Agregar un valor que ya está no cambia nada, y su tamaño cuenta los valores distintos. Preguntar si un valor está (count, contains, in) es lo que mejor sabe hacer.',
    textPattern: /`set<int>`|\bTreeSet\b|`BTreeSet/,
  },
  {
    id: 'co-order', section: 'maps', tex: R`\texttt{for (auto [k, v] : m)}`, name: 'Orden de un mapa o conjunto',
    meaning: 'map, set, TreeMap, TreeSet, BTreeMap y BTreeSet están ordenados: se recorren de la clave menor a la mayor, sin importar en qué orden se agregaron. unordered_map, HashMap, HashSet y el set de Python no tienen un orden que se pueda predecir, y un dict de Python se recorre en el orden en que se agregaron las claves (con sorted, de menor a mayor).',
    textPattern: /\bsorted\b|unordered_map|\bHashMap\b/,
  },
  {
    id: 'co-key', section: 'maps', tex: R`\texttt{m.at(k)}`, name: 'Clave que no está',
    meaning: 'Leer el valor de una clave que no está detiene el programa: m.at(k) lanza out_of_range en C++ (m[k] no se detiene: agrega la clave con 0), m.get(k) regresa null en Java y al usarlo como int lanza NullPointerException, Python lanza KeyError y Rust entra en pánico. Antes de leer se pregunta si está: m.count(k) > 0, containsKey, k in m, contains_key.',
    textPattern: /KeyError|NullPointerException/,
  },
  {
    id: 'pt-strategy', section: 'patterns', tex: R`\texttt{desc->aplica(p)}`, name: 'Patrón estrategia',
    meaning: 'Una clase guarda en un atributo una referencia a un objeto de una interfaz y le pasa una parte de su trabajo: Caja tiene Descuento *desc y cobra(p) regresa desc->aplica(p). Cada llamada usa la versión de la clase del objeto al que se refiere el atributo, y cambia(otro) le da otra estrategia mientras el programa corre, sin tocar Caja. El atributo debe ser de la interfaz, no de una clase concreta.',
    textPattern: /patrón estrategia/,
  },
  {
    id: 'pt-factory', section: 'patterns', tex: R`\texttt{return new Monto(x);}`, name: 'Patrón fábrica',
    meaning: 'Una función decide, con un código o un dato, de qué clase es el objeto que crea, y lo regresa como la interfaz: Descuento *crea(int tipo, int x) hace return new Porcentaje(x) o return new Monto(x). Quien la llama guarda el resultado en una variable de la interfaz y no nombra las clases concretas. En C++ lo creado con new se borra con delete (y la interfaz necesita un destructor virtual); en Rust regresa un Box<dyn Descuento>.',
    textPattern: /patrón fábrica/,
  },
  {
    id: 'pt-duck', section: 'patterns', tex: R`\texttt{x.aplica(p)}`, name: 'Duck typing (tipado de pato)',
    meaning: 'Python no declara tipos: a un parámetro o atributo le sirve cualquier objeto que tenga el método que se llama («si camina como pato y hace cuac, es un pato»). Por eso los errores de tipos de C++, Java y Rust (darle a Caja un objeto de una clase que no implementa Descuento) no existen en Python: el programa corre mientras el método exista.',
    textPattern: /duck typing/,
  },
  {
    id: 'cx-bigo', section: 'complexity', tex: R`O(n^2)`, name: 'Notación O grande',
    meaning: R`Dice cómo crece el número de operaciones $T(n)$ de un algoritmo cuando los datos son muchos: se queda el término que más crece y se quita su constante. $3n + 5$ es $O(n)$, $\frac{n(n-1)}{2}$ es $O(n^2)$ y un número fijo es $O(1)$. De menor a mayor: $O(1) < O(\log n) < O(\sqrt{n}) < O(n) < O(n \log n) < O(n^2) < O(n^3) < O(2^n)$.`,
    example: R`Dos ciclos de $n$ vueltas, uno dentro del otro: $O(n^2)$; uno después del otro: $n + n = 2n$, que es $O(n)$.`,
    textPattern: /O grande/,
  },
  {
    id: 'cx-t', section: 'complexity', tex: R`T(n)`, name: 'Número de operaciones',
    meaning: R`Cuántas operaciones hace un algoritmo con $n$ datos (aquí, cuántas veces se ejecuta cont++). No depende de la computadora, así que sirve para comparar algoritmos.`,
    example: R`for (int i = 0; i < n; i++) cont++; hace $T(n) = n$ operaciones.`,
    textPattern: /T\(n\)/,
  },
  {
    id: 'cx-log', section: 'complexity', tex: R`\log_2 n`, name: 'Logaritmo base 2',
    meaning: R`El exponente al que hay que elevar 2 para obtener $n$: cuántas veces se puede partir $n$ a la mitad (o duplicar 1) antes de llegar a $n$. Un ciclo que duplica o divide entre 2 su contador da unas $\log_2 n$ vueltas. En notación O grande la base no importa: se escribe $O(\log n)$.`,
    example: R`$\log_2 1024 = 10$ y $\log_2 1\,048\,576 = 20$: con mil veces más datos, solo el doble de vueltas.`,
    commands: [R`\log`],
  },
  {
    id: 'cx-binom', section: 'complexity', tex: R`\binom{n}{3}`, name: 'Combinaciones',
    meaning: R`Las formas de elegir 3 valores distintos de entre $n$, sin importar el orden: $\binom{n}{3} = \frac{n(n-1)(n-2)}{6}$. Es lo que cuentan tres ciclos con $i > j > k$.`,
    example: R`$\binom{5}{3} = \frac{5 \cdot 4 \cdot 3}{6} = 10$.`,
    commands: [R`\binom`],
  },
  {
    id: 'cx-approx', section: 'complexity', tex: R`a \approx b`, name: 'Aproximadamente igual',
    meaning: R`$a$ vale más o menos $b$. En complejidad se usa para el número de vueltas cuando no es exacto: un ciclo que duplica su contador da $\approx \log_2 n$ vueltas.`,
    example: R`$\sqrt{2} \approx 1.4$.`,
    commands: [R`\approx`],
  },
  {
    id: 'ht-mod', section: 'hashing', tex: R`h(k) = k \bmod m`, name: 'Función hash',
    meaning: R`Convierte la clave $k$ en el número de una casilla: aquí, el residuo de dividir $k$ entre el número de casillas $m$, que va de $0$ a $m - 1$. En los programas se escribe k % m. Dos claves con el mismo residuo chocan (colisión).`,
    example: R`Con $m = 7$: $h(23) = 23 \bmod 7 = 2$ y $h(9) = 9 \bmod 7 = 2$: 23 y 9 chocan en la casilla 2.`,
    commands: [R`\bmod`],
  },
  {
    id: 'ht-alpha', section: 'hashing', tex: R`\alpha = \frac{n}{m}`, name: 'Factor de carga',
    meaning: R`Claves entre casillas: qué tan llena está la tabla. Con encadenamiento es el largo promedio de las listas (puede pasar de 1); con direccionamiento abierto nunca pasa de 1, y cuando se acerca las búsquedas se vuelven lentas. Por eso la tabla se agranda (rehash) cuando $\alpha$ pasa de un límite, como 0.75.`,
    example: R`12 claves en 16 casillas: $\alpha = \frac{12}{16} = 0.75$.`,
    commands: [R`\alpha`],
  },
  {
    id: 'ht-h2', section: 'hashing', tex: R`h_2(k) = 1 + (k \bmod (m - 1))`, name: 'Segunda función hash (doble hash)',
    meaning: R`En doble hash da el paso $p$ con el que se avanza cuando la casilla está ocupada: se prueban $h(k)$, $h(k) + p$, $h(k) + 2p$, …, módulo $m$. Nunca vale 0 (por el $1 +$), y como depende de la clave, dos claves que chocan siguen caminos distintos.`,
    example: R`Con $m = 11$: $h_2(38) = 1 + (38 \bmod 10) = 9$; si la casilla 5 está ocupada, se prueba la $5 + 9 = 14 \bmod 11 = 3$.`,
    textPattern: /h_2\(k\)/,
  },
  {
    id: 'pq-heap', section: 'heaps', tex: R`t\left[\left\lfloor \tfrac{i - 1}{2} \right\rfloor\right] \le t[i]`, name: 'Montículo de mínimos y de máximos',
    meaning: R`Un árbol binario completo guardado en un arreglo, nivel por nivel, en el que cada clave es menor o igual que sus hijos (de mínimos) o mayor o igual (de máximos). La raíz, $t[0]$, es la menor (o la mayor): por eso sirve como cola de prioridad. No está ordenado: entre hermanos, o entre niveles distintos que no son padre e hijo, puede haber cualquier orden.`,
    example: R`El arreglo 3, 8, 5, 12, 9, 7 es un montículo de mínimos: $3 \le 8$, $3 \le 5$, $8 \le 12$, $8 \le 9$ y $5 \le 7$.`,
    textPattern: /montículo de (mínimos|máximos)/,
  },
  {
    id: 'pq-floor', section: 'heaps', tex: R`\left\lfloor \frac{i - 1}{2} \right\rfloor`, name: 'Padre de una posición (piso)',
    meaning: R`$\lfloor x \rfloor$ (el piso de $x$) es el entero más grande que no pasa de $x$. En un montículo guardado desde la posición 0, el padre de la posición $i$ está en $\left\lfloor \frac{i - 1}{2} \right\rfloor$, que en los programas es la división entera (i - 1) / 2; los hijos de $i$, en $2i + 1$ y $2i + 2$.`,
    example: R`El padre de la posición 8 está en $\left\lfloor \frac{7}{2} \right\rfloor = 3$; los hijos de la 3, en la 7 y la 8.`,
    commands: [R`\lfloor`, R`\rfloor`],
  },
  {
    id: 'pq-levels', section: 'heaps', tex: R`\lfloor \log_2 n \rfloor + 1`, name: 'Niveles de un montículo',
    meaning: R`Un montículo con $n$ claves tiene $\lfloor \log_2 n \rfloor + 1$ niveles, porque el nivel $d$ tiene $2^d$ claves. Insertar (subir) y sacar la raíz (bajar) hacen a lo más un intercambio por nivel: cuestan $O(\log n)$.`,
    example: R`Con 100 claves: $\lfloor \log_2 100 \rfloor + 1 = 6 + 1 = 7$ niveles; insertar hace a lo más 6 intercambios.`,
    commands: [R`\log`],
  },
  {
    id: 'gf-degree', section: 'graphs', tex: R`\deg(v)`, name: 'Grado de un vértice',
    meaning: R`En un grafo sin dirección, el grado de $v$ es cuántas aristas lo tocan, es decir, cuántos vecinos tiene. En un grafo dirigido se separan el grado de salida (las flechas que salen de $v$: los 1 de su fila en la matriz) y el de entrada (las que llegan: los 1 de su columna).`,
    example: R`Con las aristas 0–1, 0–2 y 1–2, $\deg(0) = 2$. Con las flechas 0→1 y 2→1, el vértice 1 tiene grado de entrada 2 y de salida 0.`,
    commands: [R`\deg`],
  },
  {
    id: 'gf-handshake', section: 'graphs', tex: R`\sum \deg(v) = 2m`, name: 'Suma de los grados',
    meaning: R`Cada arista suma 1 al grado de cada uno de sus dos extremos, así que la suma de los grados de todos los vértices es el doble del número de aristas $m$ (el lema del apretón de manos). Por eso una matriz de adyacencia sin dirección tiene $2m$ unos.`,
    example: R`Un triángulo tiene 3 aristas y cada vértice grado 2: $\sum \deg(v) = 2 + 2 + 2 = 6 = 2 \cdot 3$.`,
    commands: [R`\sum`],
  },
  {
    id: 'gf-matrix', section: 'graphs', tex: R`n \times n`, name: 'Matriz de adyacencia',
    meaning: R`La matriz de adyacencia de un grafo con $n$ vértices tiene $n \times n$ casillas: la de la fila $i$ y la columna $j$ vale 1 si hay arista (o flecha) de $i$ a $j$. Ocupa $O(n^2)$ aunque haya pocas aristas; las listas de adyacencia guardan solo los vecinos y ocupan $O(n + m)$.`,
    example: R`Con 7 vértices la matriz tiene $7 \times 7 = 49$ casillas; si hay 8 aristas sin dirección, las listas guardan 16 vecinos.`,
    commands: [R`\times`],
  },
  {
    id: 'gf-path2', section: 'graphs', tex: R`i \to k \to j`, name: 'Camino de dos flechas',
    meaning: R`Un camino de $i$ a $j$ que pasa por un vértice intermedio $k$. Hay uno por cada $k$ con $A_{ik} = 1$ y $A_{kj} = 1$, así que su número es la casilla $(A^2)_{ij}$ del cuadrado de la matriz de adyacencia.`,
    example: R`Con las flechas 0→1, 0→2, 1→3 y 2→3 hay dos caminos $0 \to k \to 3$ (por 1 y por 2): $(A^2)_{03} = 2$.`,
    commands: [R`\to`],
  },
  {
    id: 'so-levels', section: 'advsort', tex: R`\lceil \log_2 n \rceil`, name: 'Niveles de mergesort',
    meaning: R`El techo $\lceil x \rceil$ es el menor entero mayor o igual que $x$. Mergesort parte el arreglo a la mitad hasta llegar a tramos de un elemento: lo hace $\lceil \log_2 n \rceil$ veces, así que hay $\lceil \log_2 n \rceil$ niveles de mezclas (y pasadas, de abajo hacia arriba).`,
    example: R`Con $n = 7$: $\log_2 7 \approx 2.8$, así que $\lceil \log_2 7 \rceil = 3$ pasadas, con $w = 1, 2, 4$.`,
    commands: [R`\lceil`, R`\rceil`],
  },
  {
    id: 'so-nlogn', section: 'advsort', tex: R`O(n \log n)`, name: 'Ordenar comparando',
    meaning: R`Mergesort hace $O(n \log n)$ comparaciones en todos los casos: $\log_2 n$ niveles, y en cada uno las mezclas juntan los $n$ elementos. Quicksort también, en promedio. Ningún ordenamiento que solo compare puede ser más rápido en el peor caso; el conteo y radix sort lo logran porque no comparan.`,
    example: R`Con $n = 1024 = 2^{10}$, mergesort hace a lo más $1024 \cdot 10 - 1024 + 1 = 9217$ comparaciones.`,
    commands: [R`\log`],
  },
  {
    id: 'so-worst', section: 'advsort', tex: R`\frac{n(n - 1)}{2}`, name: 'Peor caso de quicksort',
    meaning: R`Si el pivote es siempre el mayor (o el menor) del tramo, cada partición solo lo quita a él: hay $n - 1$ particiones y $(n - 1) + (n - 2) + \dots + 1 = \frac{n(n - 1)}{2}$ comparaciones, $O(n^2)$. Pasa con el último elemento como pivote y un arreglo ya ordenado; el pivote del centro o uno al azar lo evitan.`,
    example: R`Un arreglo ordenado de 10 números: $\frac{10 \cdot 9}{2} = 45$ comparaciones.`,
    textPattern: /ya (está )?ordenado/,
  },
  {
    id: 'ob-observer', section: 'observer', tex: R`\texttt{o->actualiza(t)}`, name: 'Patrón observador',
    meaning: 'Un objeto, el sujeto, guarda una lista de referencias a objetos de una interfaz, sus observadores. suscribe(o) agrega uno al final de la lista; cuando el sujeto cambia, recorre la lista y le avisa a cada uno llamando a su método (actualiza(t)), en el orden en que se suscribieron. El sujeto no sabe de qué clase es cada observador, solo que implementa la interfaz: se pueden agregar clases nuevas de observadores sin tocarlo.',
    textPattern: /patrón observador/,
  },
  {
    id: 'ob-list', section: 'observer', tex: R`\texttt{vector<Observador *> obs;}`, name: 'Lista de referencias a objetos',
    meaning: "Una lista que guarda referencias a objetos, no copias: vector<Observador *> en C++ (con push_back(&o)), ArrayList<Observador> en Java, una lista de Python y Vec<&'a dyn Observador> en Rust (las referencias deben vivir lo mismo que el sujeto, 'a). Un mismo objeto puede estar en la lista de varios sujetos, o dos veces en la misma; lo que cambie el objeto se ve desde todas.",
    textPattern: /lista de referencias/,
  },
  {
    id: 'ob-duck', section: 'observer', tex: R`\texttt{o.actualiza(t)}`, name: 'Duck typing en el observador',
    meaning: 'Python no declara tipos: a la lista de observadores le sirve cualquier objeto que tenga el método que se llama. Por eso los errores de tipos de C++, Java y Rust (una lista de una clase concreta, o suscribir un objeto de una clase que no implementa la interfaz) no existen en Python: el programa corre mientras el método exista.',
    textPattern: /duck typing/,
  },
  // ── Teoría musical ──────────────────────────────────────────────────────────
  {
    id: 'mu-sharp', section: 'reading', tex: R`\sharp \quad \flat`, name: 'Sostenido y bemol (alteraciones)',
    meaning: 'El sostenido sube la nota un semitono y el bemol la baja un semitono; el doble sostenido y el doble bemol, dos. El becuadro anula la alteración. Escrita junto a una nota, la alteración vale hasta la barra de compás.',
    example: 'Fa♯ está un semitono arriba de Fa; Si♭, uno abajo de Si.',
    commands: [R`\sharp`, R`\flat`, R`\natural`], textPattern: /[♯♭]|⟪[A-G](#|b)/,
  },
  {
    id: 'mu-names', section: 'reading', tex: R`\text{Do Re Mi Fa Sol La Si} = \text{C D E F G A B}`, name: 'Nombres de las notas',
    meaning: 'Las siete notas tienen nombre silábico (Do, Re, Mi, Fa, Sol, La, Si) y nombre con letra (C, D, E, F, G, A, B; en alemán, B es Si♭ y H es Si). En Math Lab se elige cuál mostrar con el botón «Do / C».',
    textPattern: /⟪[A-G]/,
  },
  {
    id: 'mu-index', section: 'reading', tex: R`\text{Do}4`, name: 'Índice acústico (octava)',
    meaning: 'El número tras el nombre indica la octava (índice científico): el do central del piano es Do4 (C4) y cada octava empieza en Do. El La4 vibra a 440 Hz.',
    example: 'Si3 y Do4 están a un semitono: la octava cambia de Si a Do.',
    textPattern: /índice|do central/i,
  },
  {
    id: 'mu-clefs', section: 'reading', tex: R`\text{clave de sol, de fa, de do}`, name: 'Claves',
    meaning: 'La clave fija el nombre de una línea del pentagrama: la de sol en 2.ª línea indica que esa línea es Sol4; la de fa en 4.ª línea, Fa3; la de do (en 1.ª, 2.ª, 3.ª o 4.ª línea), Do4. Las demás notas se cuentan desde ahí por líneas y espacios.',
    textPattern: /\bclave de (sol|fa|do)\b/,
  },
  {
    id: 'mu-ledger', section: 'reading', tex: R`\text{línea adicional}`, name: 'Líneas adicionales',
    meaning: 'Líneas cortas arriba o abajo del pentagrama para escribir notas fuera de sus cinco líneas; se cuentan igual que las líneas del pentagrama.',
    textPattern: /línea adicional/,
  },
  {
    id: 'mu-figures', section: 'rhythm', tex: R`\text{redonda} = 2\ \text{blancas} = 4\ \text{negras}`, name: 'Figuras y su valor',
    meaning: 'Redonda, blanca, negra, corchea, semicorchea y fusa: cada una dura la mitad de la anterior. El puntillo aumenta la mitad de su valor (negra con puntillo = negra + corchea).',
    textPattern: /\bpuntillo\b|\bredonda\b|\bcorchea/,
  },
  {
    id: 'mu-meter', section: 'rhythm', tex: R`\tfrac{3}{4}\ \ \tfrac{6}{8}`, name: 'Compás (cifra indicadora)',
    meaning: 'El numerador dice cuántas unidades hay en cada compás y el denominador cuál es la unidad (4 = negra, 8 = corchea). En los compases simples cada tiempo se divide en dos; en los compuestos (numerador 6, 9 o 12), en tres, y el tiempo es una figura con puntillo.',
    example: '6/8 es binario compuesto: 2 tiempos de negra con puntillo.',
    textPattern: /\bcompás\b/, commands: [R`\frac`],
  },
  {
    id: 'mu-tuplet', section: 'rhythm', tex: R`\text{tresillo}`, name: 'Tresillo',
    meaning: 'Tres figuras iguales en el tiempo de dos de la misma clase (tres corcheas en el tiempo de una negra).',
    textPattern: /\btresillo/,
  },
  {
    id: 'mu-interval', section: 'intervals', tex: R`\text{3M, 3m, 5J, 4A, 5d}`, name: 'Intervalo: número y especie',
    meaning: 'El número cuenta las notas de nombre entre las dos (ambas incluidas): de Do a Mi, 3.ª. La especie se fija por los semitonos: mayor (M), menor (m), justa (J; solo 1.ª, 4.ª, 5.ª y 8.ª), aumentada (A) y disminuida (d).',
    example: 'Do–Mi: 3.ª mayor (4 semitonos); Do–Mi♭: 3.ª menor (3).',
    textPattern: /\b\d+(M|m|J|A|d)\b|\b(tercera|quinta|cuarta|sexta|séptima|segunda|octava) (mayor|menor|justa|aumentada|disminuida)/,
  },
  {
    id: 'mu-semitone', section: 'intervals', tex: R`\text{semitono}`, name: 'Semitono y tono',
    meaning: 'El semitono es la distancia más pequeña entre dos teclas vecinas del piano (Mi–Fa, Si–Do, Do–Do♯); un tono son dos semitonos.',
    textPattern: /\bsemitono/,
  },
  {
    id: 'mu-inversion', section: 'intervals', tex: R`3\text{M} \leftrightarrow 6\text{m}`, name: 'Inversión de un intervalo',
    meaning: 'Se obtiene subiendo la nota grave una octava. Los números suman 9 y la especie cambia: mayor ↔ menor, aumentada ↔ disminuida; la justa sigue justa. Un intervalo y su inversión completan la octava (12 semitonos).',
    textPattern: /\binver(sión|tido)\b|complementario/,
  },
  {
    id: 'mu-enharmonic', section: 'intervals', tex: R`\text{Do}\sharp = \text{Re}\flat`, name: 'Enarmonía',
    meaning: 'Dos notas (o intervalos, o tonalidades) son enarmónicas si suenan igual con distinto nombre: Do♯ y Re♭; 4.ª aumentada y 5.ª disminuida. En la escritura el nombre importa.',
    textPattern: /enarm[oó]ni/,
  },
  {
    id: 'mu-consonance', section: 'intervals', tex: R`\text{consonancia}`, name: 'Consonancia y disonancia',
    meaning: 'Consonancias perfectas: unísono, 5.ª y 8.ª justas; imperfectas: 3.ª y 6.ª mayores y menores. La 4.ª justa es consonante salvo sobre el bajo. Son disonantes las 2.ª y 7.ª y los intervalos aumentados y disminuidos.',
    textPattern: /\bconsonan|\bdisonan/,
  },
  {
    id: 'mu-steps', section: 'scales', tex: R`\text{T–T–S–T–T–T–S}`, name: 'Patrón de tonos y semitonos',
    meaning: 'La escala mayor sigue T–T–S–T–T–T–S. La menor natural, T–S–T–T–S–T–T; la armónica sube el 7.º grado (sensible) y la melódica sube el 6.º y el 7.º al subir y baja como la natural.',
    textPattern: /T–S|T–T/,
  },
  {
    id: 'mu-degrees', section: 'scales', tex: R`\text{I II III IV V VI VII}`, name: 'Grados de la escala',
    meaning: 'Tónica (I), supertónica (II), mediante (III), subdominante (IV), dominante (V), superdominante (VI) y sensible (VII, a un semitono de la tónica; si está a un tono, subtónica).',
    textPattern: /\b(tónica|dominante|sensible|subdominante|mediante|supertónica|superdominante|subtónica)\b/,
  },
  {
    id: 'mu-modes', section: 'scales', tex: R`\text{jónico, dórico, frigio, lidio, mixolidio, eolio, locrio}`, name: 'Modos',
    meaning: 'Las siete escalas que usan las notas de una escala mayor empezando en cada grado: jónico (I, = mayor), dórico (II), frigio (III), lidio (IV), mixolidio (V), eolio (VI, = menor natural) y locrio (VII).',
    textPattern: /\b(dórico|frigio|lidio|mixolidio|locrio|eolio|jónico)\b/,
  },
  {
    id: 'mu-signature', section: 'keys', tex: R`\text{Fa}\sharp\ \text{Do}\sharp\ \text{Sol}\sharp \ldots`, name: 'Armadura',
    meaning: 'Alteraciones al inicio de cada pentagrama que valen para toda la pieza. Orden de los sostenidos: Fa Do Sol Re La Mi Si; el de los bemoles es el inverso: Si Mi La Re Sol Do Fa. Con sostenidos, la tónica mayor está medio tono arriba del último; con bemoles, es el penúltimo.',
    textPattern: /\barmadura/,
  },
  {
    id: 'mu-related', section: 'keys', tex: R`\text{Do mayor} \sim \text{La menor}`, name: 'Tonalidades relativas, homónimas y vecinas',
    meaning: 'Relativas: misma armadura, tónicas a una 3.ª menor (Do mayor y La menor). Homónimas: misma tónica, distinto modo (Do mayor y Do menor). Vecinas: las que difieren en una alteración (la de la dominante, la de la subdominante y sus relativas). El círculo de quintas las ordena por su armadura.',
    textPattern: /\brelativa|\bhomónima|\bvecinas?\b|círculo de quintas/,
  },
  {
    id: 'mu-triads', section: 'chords', tex: R`\text{M, m, aum, dim}`, name: 'Tríadas',
    meaning: 'Tres notas por terceras. Mayor: 3M + 5J; menor: 3m + 5J; aumentada: 3M + 5A; disminuida: 3m + 5d. Con una 7.ª más se obtienen los acordes de séptima: de dominante (mayor + 7m), mayor con 7.ª mayor, menor con 7.ª menor, semidisminuido (ø) y disminuido (°7).',
    textPattern: /\b(tríada|acorde)\b/,
  },
  {
    id: 'mu-figured', section: 'chords', tex: R`6 \quad \tfrac{6}{4} \quad 7 \quad \tfrac{6}{5} \quad \tfrac{4}{3} \quad 2`, name: 'Cifrado del bajo (estado del acorde)',
    meaning: 'Intervalos sobre la nota del bajo. Tríada: estado fundamental (5/3, sin cifra), 1.ª inversión (6) y 2.ª inversión (6/4). Séptima: fundamental (7), 1.ª (6/5), 2.ª (4/3) y 3.ª inversión (4/2 o 2).',
    textPattern: /\bcifrado|\binversión\b/,
  },
  {
    id: 'mu-roman', section: 'chords', tex: R`\text{I, ii, V}^{7}, \text{vii}^{\circ}`, name: 'Grados del acorde (números romanos)',
    meaning: 'El número romano indica sobre qué grado se forma el acorde: mayúscula si es mayor (I, IV, V), minúscula si es menor (ii, iii, vi), con ° si es disminuido y + si es aumentado. V7 es la séptima de dominante.',
    textPattern: /\b(V7|vii°|ii|IV)\b|séptima de dominante/,
  },
  {
    id: 'mu-functions', section: 'harmony', tex: R`\text{T} \to \text{S} \to \text{D} \to \text{T}`, name: 'Funciones tonales',
    meaning: 'Cada grado cumple una función. Tónica (T): reposo, I y su sustituto vi (y iii). Subdominante o predominante (S): alejamiento, IV y ii. Dominante (D): tensión que pide resolver en la tónica, V, V7 y vii°. La frase típica va T – S – D – T.',
    example: 'En Do mayor, Re menor (ii) es subdominante y Si disminuido (vii°) es dominante.',
    textPattern: /\bfunción|\btónica\b|\bsubdominante\b|\bdominante\b/,
  },
  {
    id: 'mu-cadences', section: 'harmony', tex: R`\text{V} \to \text{I} \quad \text{IV} \to \text{I} \quad \to \text{V} \quad \text{V} \to \text{vi}`, name: 'Cadencias',
    meaning: 'Fórmulas de final de frase. Auténtica perfecta: V → I con ambos acordes en estado fundamental y la tónica en la soprano; imperfecta: V → I con otra nota arriba o con un acorde invertido. Plagal: IV → I. Semicadencia: termina en V. Rota (deceptiva): V → vi. Frigia: iv6 → V en menor.',
    example: 'ii6 – V termina en semicadencia; V7 – vi es una cadencia rota.',
    textPattern: /\bcadencia|\bsemicadencia/,
  },
  {
    id: 'mu-nct', section: 'harmony', tex: R`\text{nota de paso, bordadura, apoyatura, retardo}`, name: 'Notas de adorno (notas extrañas al acorde)',
    meaning: 'Notas que no pertenecen al acorde que suena. De paso: une dos notas del acorde por grado conjunto. Bordadura: sale y vuelve a la misma nota. Apoyatura: llega por salto en tiempo fuerte y resuelve por grado. Retardo: se prepara, se mantiene y resuelve bajando. Anticipación: adelanta una nota del acorde siguiente. Escapada: sale por grado y resuelve por salto.',
    textPattern: /nota de adorno|\bnota de paso\b|\bbordadura\b|\bapoyatura\b|\bretardo\b/,
  },
  {
    id: 'mu-voice-leading', section: 'harmony', tex: R`\text{S A T B}`, name: 'Conducción de voces (cuatro voces)',
    meaning: 'Soprano, contralto, tenor y bajo. Reglas básicas: sin quintas ni octavas paralelas, sin cruzar voces, a lo más una octava entre voces superiores vecinas, la sensible no se duplica y sube a la tónica, la 7.ª del acorde baja por grado conjunto; en estado fundamental se suele duplicar la fundamental.',
    textPattern: /\bsoprano\b|\bcontralto\b|\btenor\b|conducción de voces/,
  },
  {
    id: 'mu-secondary', section: 'chromatic', tex: R`\text{V/V} \quad \text{V}^{7}\text{/ii} \quad \text{vii}^{\circ 7}\text{/V}`, name: 'Dominantes secundarias',
    meaning: 'V/x es la dominante del grado x, tratado por un momento como tónica (tonicización): su fundamental está una 5.ª justa arriba de la de x. vii°7/x se forma sobre la sensible de x. Las alteraciones ajenas a la tonalidad (la sensible de x) las delatan.',
    example: 'En Do mayor, V/V es Re mayor (Re, Fa♯, La) y resuelve en Sol mayor.',
    textPattern: /dominante secundaria|\bV7?\/|vii°7\/|tonicizaci/,
  },
  {
    id: 'mu-aug6', section: 'chromatic', tex: R`\text{N}^{6} \quad \text{It}^{+6} \quad \text{Fr}^{+6} \quad \text{Al}^{+6}`, name: 'Napolitana y sextas aumentadas',
    meaning: 'Acordes cromáticos de función subdominante que van a V. Sexta napolitana: acorde mayor sobre el 2.º grado rebajado, en 1.ª inversión. Sextas aumentadas: 6.º grado rebajado en el bajo y 4.º elevado arriba (forman una 6.ª aumentada que se abre a la octava de la dominante), con la tónica (italiana), más el 2.º grado (francesa) o más el 3.º grado rebajado (alemana).',
    textPattern: /\bnapolitana\b|sexta aumentada/,
  },
  {
    id: 'mu-modulation', section: 'chromatic', tex: R`\text{I} - \text{vi} = \text{ii} - \text{V}^{7} - \text{I}`, name: 'Modulación',
    meaning: 'Cambio de tonalidad. Con acorde pivote (común): un acorde que pertenece a las dos tonalidades se reinterpreta (vi en Do mayor = ii en Sol mayor) y lleva a la dominante de la nueva. Por el séptimo disminuido: vii°7 se reescribe enarmónicamente y resuelve en otra tonalidad. Las más cercanas son las vecinas.',
    textPattern: /\bmodula|\bpivote\b/,
  },
  {
    id: 'mu-species', section: 'counterpoint', tex: R`\text{1.ª} \quad \text{2.ª} \quad \text{3.ª} \quad \text{4.ª} \quad \text{5.ª especie}`, name: 'Especies del contrapunto',
    meaning: 'Contrapunto estricto a dos voces sobre un cantus firmus (melodía dada en redondas). 1.ª especie: nota contra nota. 2.ª: dos blancas por redonda. 3.ª: cuatro negras. 4.ª: síncopas (blancas ligadas de un compás al siguiente, con retardos). 5.ª (florido): mezcla de blancas, negras y síncopas, con las reglas de cada una. Todas terminan en unísono u octava sobre la tónica, con la sensible subiendo.',
    example: 'Cantus Do3–Re3–Mi3–Re3–Do3; contrapunto de 1.ª especie arriba: Sol3–Fa3–Sol3–Si3–Do4 (intervalos 5, 3, 3, 6, 8).',
    textPattern: /\bespecie\b|cantus firmus/,
  },
  {
    id: 'mu-motion', section: 'counterpoint', tex: R`\text{paralelo, directo, contrario, oblicuo}`, name: 'Movimiento de las voces',
    meaning: 'Paralelo: las dos voces van en la misma dirección y conservan el intervalo. Directo: misma dirección, otro intervalo. Contrario: una sube y la otra baja. Oblicuo: una se queda. A una 5.ª u 8.ª justa se llega por movimiento contrario u oblicuo (las paralelas y directas se evitan).',
    textPattern: /movimiento (paralelo|directo|contrario|oblicuo)|\bdirecta\b/,
  },
  {
    id: 'mu-susp-figs', section: 'counterpoint', tex: R`7\text{-}6 \quad 4\text{-}3 \quad 9\text{-}8 \quad 2\text{-}3`, name: 'Retardos (cuarta y quinta especie)',
    meaning: 'Nota preparada como consonancia en el tiempo débil, ligada al tiempo fuerte siguiente donde es disonante, y que resuelve bajando un grado. Los números son el intervalo de la disonancia y el de la resolución con el cantus: arriba 7-6, 4-3, 9-8; abajo 2-3, 4-5.',
    example: 'Contra Re del cantus, un Do ligado (7.ª) que baja a Si (6.ª): retardo 7-6.',
    textPattern: /\bretardo\b|\bsíncopa/,
  },
  {
    id: 'mu-fb-figs', section: 'figured', tex: R`5/3 \quad 6 \quad 6/4 \quad 7 \quad 6/5 \quad 4/3 \quad 4/2`, name: 'Cifrado del bajo',
    meaning: 'Bajo cifrado (bajo continuo): bajo escrito con números debajo que dicen qué intervalos van encima, contados con las notas de la armadura. Sin números: 5/3 (estado fundamental). 6: 1.ª inversión; 6/4: 2.ª; 7: acorde de séptima; 6/5, 4/3 y 4/2: sus inversiones. Una alteración junto a un número altera esa nota (♯6); sola, altera la 3.ª: en menor, el ♯ o ♮ del V es la sensible.',
    example: 'En La menor, Mi con ♯ debajo: Mi–Sol♯–Si (V). En Do mayor, Si con 6/5: Si–Re–Fa–Sol (V7 en 1.ª inversión).',
    textPattern: /bajo cifrado|\bcifrado\b/,
  },
  {
    id: 'mu-fb-doubling', section: 'figured', tex: R`\text{duplicar, omitir, disposición}`, name: 'Duplicaciones y disposición (cuatro voces)',
    meaning: 'En un acorde tríada a cuatro voces se duplica una nota: de preferencia la fundamental (en el 6/4, el bajo). No se duplican la sensible ni la 7.ª, ni la 3.ª de un acorde mayor en estado fundamental (salvo el VI de la cadencia rota). La 5.ª se puede omitir (con la fundamental triplicada, o en el V7). Entre soprano y contralto, y entre contralto y tenor, a lo más una octava.',
    example: 'V–I en Do mayor: Sol2 | Re4 Sol4 Si4 → Do3 | Do4 Sol4 Do5 (la sensible Si sube a Do).',
    textPattern: /duplica|sensible duplicada|demasiado separadas/,
  },
  {
    id: 'mu-fb-cad64', section: 'figured', tex: R`6/4 \to 5/3`, name: 'Seis-cuatro cadencial',
    meaning: 'Sobre el bajo de la dominante, un acorde de tónica en 2.ª inversión (6/4) que se resuelve en el V (5/3): la 6.ª baja a la 5.ª y la 4.ª a la 3.ª. Se duplica el bajo. También hay 6/4 de paso (bajo por grado conjunto) y de floreo (bajo repetido).',
    example: 'En Do mayor: Sol con 6/4 (Do–Mi sobre Sol) y luego Sol con 5/3 (Si–Re).',
    textPattern: /seis-cuatro|6\/4/,
  },
  {
    id: 'mu-motif', section: 'form', tex: R`\text{motivo, inversión, retrogradación}`, name: 'Transformaciones del motivo',
    meaning: 'Transposición: el motivo en otra altura. Inversión: los intervalos cambian de dirección (tonal, por grados; real, con los intervalos exactos). Retrogradación: de la última nota a la primera. Aumentación y disminución: las mismas notas con duraciones el doble o la mitad.',
    textPattern: /\bmotivo\b|\bretrogradación\b|\baumentación\b|\bdisminución\b/,
  },
  {
    id: 'mu-forms', section: 'form', tex: R`\text{A B} \quad \text{A B A} \quad \text{A B A C A}`, name: 'Formas musicales',
    meaning: 'Binaria (A B): dos partes que suelen repetirse; redondeada si B retoma al final el comienzo de A. Ternaria (A B A): la primera sección vuelve completa tras un contraste. Rondó: un estribillo A alterna con episodios (A B A C A). Tema con variaciones: el tema se repite transformado.',
    textPattern: /\bforma\b|\bbinaria\b|\bternaria\b|\brondó\b/,
  },
  {
    id: 'mu-period', section: 'form', tex: R`\text{antecedente} + \text{consecuente}`, name: 'Frase, periodo y procedimientos',
    meaning: 'Periodo: una frase antecedente con cadencia débil (semicadencia o auténtica imperfecta) y un consecuente con cadencia conclusiva; paralelo si ambos empiezan igual, contrastante si no. Procedimientos: repetición, secuencia (el mismo diseño en otras alturas), ostinato (una figura repetida sin cesar) y nota pedal (una nota sostenida en el bajo).',
    textPattern: /\bperiodo\b|\bsecuencia\b|\bostinato\b|\bpedal\b|\brepetición\b/,
  },
  {
    id: 'mu-ear', section: 'ear', tex: R`\text{melódico / armónico}`, name: 'Intervalo melódico y armónico',
    meaning: 'Melódico: las notas suenan una después de otra; armónico: suenan juntas. Para reconocerlos de oído conviene cantarlos o asociarlos a melodías conocidas, y en los acordes, escuchar primero el arpegio.',
    textPattern: /\bescucha|\barpegiado|\bsonó\b/i,
  },
  ...GEOMETRY_GLOSSARY,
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
      { section: 'sequences', tex: R`0.1\overline{6}`, meaning: 'Cifras de un decimal que se repiten indefinidamente.' },
    ],
    tip: 'Sobre una letra mayúscula que nombra un conjunto es el complemento; sobre un número complejo, el conjugado; sobre las cifras de un decimal, el periodo.',
  },
  {
    tex: R`\triangle,\ \Delta`,
    uses: [
      { section: 'sets', tex: R`A \triangle B`, meaning: 'Diferencia simétrica: operación entre dos conjuntos.' },
      { section: 'complex', tex: R`\Delta`, meaning: 'Discriminante de una ecuación de segundo grado: un número.' },
      { section: 'sequences', tex: R`\Delta`, meaning: 'Discriminante de la ecuación en $n$ que da el número de términos: un número.' },
    ],
    tip: 'La diferencia simétrica siempre aparece entre dos conjuntos; el discriminante aparece solo, como un número.',
  },
  {
    tex: R`(a, b)`,
    uses: [
      { section: 'sets', tex: R`(a, b)`, meaning: 'Par ordenado: un elemento del producto cartesiano (o de una función dada por pares).' },
      { section: 'relations', tex: R`(a, b)`, meaning: R`Par de una relación: $(a, b) \in R$ significa que $a$ está relacionado con $b$.` },
      { section: 'functions', tex: R`(a, b)`, meaning: R`Intervalo abierto: los números reales entre $a$ y $b$, sin los extremos.` },
    ],
    tip: 'En las respuestas de intervalos (y siempre que aparezca ∞, ∪ o un corchete) es un intervalo; dentro de llaves, como en {(1, p), (2, q)}, es un par ordenado.',
  },
  {
    tex: R`\mid`,
    uses: [
      { section: 'sets', tex: R`\{x \in A \mid P(x)\}`, meaning: '«Tal que», en un conjunto por comprensión.' },
      { section: 'relations', tex: R`a \mid b`, meaning: R`«Divide a»: $b$ es múltiplo de $a$.` },
    ],
    tip: 'Dentro de llaves, después de la variable, es «tal que». Entre dos números o dos letras, fuera de llaves, es «divide a».',
  },
  {
    tex: R`[\;\cdot\;]`,
    uses: [
      { section: 'relations', tex: R`[a]`, meaning: R`Clase de equivalencia del elemento $a$.` },
      { section: 'functions', tex: R`[a, b]`, meaning: R`Intervalo cerrado: los números reales de $a$ a $b$, con los extremos.` },
    ],
    tip: 'Con un solo elemento dentro es una clase de equivalencia; con dos extremos separados por una coma, un intervalo.',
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
  { abbr: 'c-…, s-…, r-…, f-…, pa-…', full: 'números complejos, álgebra de conjuntos, relaciones, funciones, progresiones aritméticas', usage: 'Prefijo del tipo de ejercicio en los identificadores `tipo/dificultad/semilla` (por ejemplo, `s-ext/2/1`: tipo `s-ext`, dificultad 2, semilla 1). El catálogo describe todos los tipos.', section: 'general' },
  { abbr: '1, 2, 3, 4', full: 'Básico, Normal, Intermedio, Difícil', usage: 'Nivel de dificultad en los identificadores y en el modo sin interfaz.', section: 'general' },
  { abbr: 'U', full: 'universo', usage: 'Conjunto respecto del cual se calcula el complemento.', section: 'sets' },
  { abbr: 'c (en $A^{c}$)', full: 'complemento', usage: R`$A^{c}$, $A'$ y $\overline{A}$ significan lo mismo y se aceptan en las respuestas.`, section: 'sets' },
  { abbr: R`$\mathcal{P}$`, full: 'conjunto potencia (conjunto de las partes)', usage: R`$\mathcal{P}(A)$ reúne todos los subconjuntos de $A$.`, section: 'sets' },
  { abbr: 'R, S', full: 'relaciones', usage: R`Nombres de las relaciones. No confundir con $\mathbb{R}$, los números reales, que se escribe con doble trazo.`, section: 'relations' },
  { abbr: 'mod', full: 'módulo (congruencia)', usage: R`$a \equiv b \pmod{n}$: $a - b$ es múltiplo de $n$.`, section: 'relations' },
  { abbr: 'M', full: 'matriz', usage: R`$M_{R}$ es la matriz de la relación $R$: un $1$ en la fila $a$, columna $b$ si $a \mathrel{R} b$.`, section: 'relations' },
  { abbr: 'Dom', full: 'dominio', usage: R`$\operatorname{Dom} f$ es el dominio de $f$; si solo se da la fórmula, el dominio natural.`, section: 'functions' },
  { abbr: 'A, B', full: 'dominio y codominio', usage: R`En $f\colon A \to B$, $A$ es el conjunto de salida y $B$ el de llegada.`, section: 'functions' },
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
  // El programa (en C) también cuenta como texto: en Programación la notación es el propio código.
  // En Introducción a la programación también el pseudocódigo del listado.
  const texts = [ex.prompt, ...(ex.given ?? []), ...(ex.code ? [ex.code.c, ex.code.ps ?? ''] : []), ...ex.hints, ...ex.steps.map(s => s.text)];
  if (ex.answer.kind === 'choice') texts.push(...ex.answer.options.map(o => o.label));
  const partTex: string[] = [];
  if (ex.answer.kind === 'proof') for (const p of ex.answer.parts) {
    texts.push(p.title, p.prompt);
    if (p.spec.kind === 'choice') texts.push(...p.spec.options.map(o => o.label));
    else partTex.push(p.answerTex);
  }
  const inline = texts.flatMap(t => [...t.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const math = [...inline, ex.display ?? '', ex.answerTex, ...partTex, ...ex.steps.map(s => s.math ?? '')].join('\n')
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
