// Formulario por tema (0.51.0): las fórmulas, reglas y tablas que hacen falta para resolver los ejercicios
// de cada tema, en el orden en que se usan. Lo muestran el diálogo «Formulario» del ejercicio (Alt+F) y la
// página de la calculadora. Cada entrada tiene un nombre y al menos una de tres formas: LaTeX (`tex`),
// código (`code`, para Programación) o texto con $LaTeX$ intercalado (`text`).
import type { Topic } from './types';

export interface Formula {
  name: string;
  tex?: string;
  code?: string;
  text?: string;
}

const R = String.raw;
const f = (name: string, tex: string, text?: string): Formula => (text ? { name, tex, text } : { name, tex });
const t = (name: string, text: string): Formula => ({ name, text });
const c = (name: string, code: string, text?: string): Formula => (text ? { name, code, text } : { name, code });

export const FORMULAS: Record<Topic, readonly Formula[]> = {
  // ─────────────────────────────── Álgebra superior ───────────────────────────────
  sets: [
    f('Diferencia y complemento', R`A - B = A \cap B^{c}, \qquad (A^{c})^{c} = A`),
    f('Leyes de De Morgan', R`(A \cup B)^{c} = A^{c} \cap B^{c}, \qquad (A \cap B)^{c} = A^{c} \cup B^{c}`),
    f('Distributivas', R`A \cap (B \cup C) = (A \cap B) \cup (A \cap C), \qquad A \cup (B \cap C) = (A \cup B) \cap (A \cup C)`),
    f('Diferencia simétrica', R`A \,\triangle\, B = (A - B) \cup (B - A), \qquad A \,\triangle\, B = (A \cup B) - (A \cap B)`),
    f('Cardinal de la unión', R`|A \cup B| = |A| + |B| - |A \cap B|`),
    f('Tres conjuntos', R`\begin{aligned} |A \cup B \cup C| &= |A| + |B| + |C| \\ &- |A \cap B| - |A \cap C| - |B \cap C| \\ &+ |A \cap B \cap C| \end{aligned}`),
    f('Conjunto potencia y producto cartesiano', R`|\mathcal{P}(A)| = 2^{|A|}, \qquad |A \times B| = |A|\cdot|B|`),
  ],
  relations: [
    f('Reflexiva', R`a\,R\,a \ \text{ para todo } a \in A`),
    f('Simétrica', R`a\,R\,b \Rightarrow b\,R\,a`),
    f('Transitiva', R`a\,R\,b \ \wedge\ b\,R\,c \Rightarrow a\,R\,c`),
    f('Antisimétrica', R`a\,R\,b \ \wedge\ b\,R\,a \Rightarrow a = b`, 'Reflexiva, antisimétrica y transitiva: relación de orden.'),
    f('Clase de equivalencia', R`[a] = \{\, x \in A : x\,R\,a \,\}`, 'Reflexiva, simétrica y transitiva: relación de equivalencia. Sus clases son disjuntas y cubren $A$ (forman una partición).'),
    f('Congruencia módulo n', R`a \equiv b \pmod{n} \iff n \mid (a - b)`, 'Hay $n$ clases: $[0], [1], \\dots, [n-1]$ (los residuos posibles).'),
  ],
  functions: [
    f('Inyectiva, suprayectiva, biyectiva', R`f(a) = f(b) \Rightarrow a = b; \qquad \forall y \in B\ \exists x : f(x) = y`, 'Biyectiva = inyectiva y suprayectiva; solo entonces existe la inversa.'),
    f('Composición', R`(f \circ g)(x) = f(g(x))`, 'Su dominio: los $x$ del dominio de $g$ cuyo valor $g(x)$ está en el dominio de $f$.'),
    f('Inversa', R`y = f(x) \iff x = f^{-1}(y), \qquad f(f^{-1}(x)) = x`, 'Para hallarla: despeja $x$ de $y = f(x)$ e intercambia las letras. El dominio de $f^{-1}$ es el rango de $f$.'),
    f('Dominio', R`\sqrt[2k]{g(x)}: g(x) \ge 0; \qquad \frac{p(x)}{q(x)}: q(x) \ne 0; \qquad \ln g(x): g(x) > 0`),
    f('Par e impar', R`f(-x) = f(x)\ \text{(par)}, \qquad f(-x) = -f(x)\ \text{(impar)}`),
    f('Transformaciones', R`y = a\,f\big(b\,(x - h)\big) + k`, 'Desplaza $h$ a la derecha y $k$ hacia arriba; $a$ estira en vertical (y refleja si $a < 0$) y $b$ comprime en horizontal.'),
  ],
  sequences: [
    f('Progresión aritmética', R`a_n = a_1 + (n - 1)\,d, \qquad S_n = \frac{n\,(a_1 + a_n)}{2} = \frac{n}{2}\big(2a_1 + (n - 1)\,d\big)`),
    f('Progresión geométrica', R`a_n = a_1\,r^{\,n-1}, \qquad S_n = a_1\,\frac{1 - r^{\,n}}{1 - r}\ \ (r \ne 1)`),
    f('Serie geométrica infinita', R`S_\infty = \frac{a_1}{1 - r} \quad \text{si } |r| < 1`),
    f('Medios entre a y b', R`k \text{ aritméticos: } d = \frac{b - a}{k + 1}; \qquad k \text{ geométricos: } r^{\,k+1} = \frac{b}{a}`),
    t('Progresión armónica', 'Sus recíprocos $\\tfrac{1}{a_n}$ forman una progresión aritmética: se resuelve con ellos y al final se invierte.'),
    f('Sumas de potencias', R`\sum_{k=1}^{n} k = \frac{n(n+1)}{2}, \quad \sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}, \quad \sum_{k=1}^{n} k^3 = \left(\frac{n(n+1)}{2}\right)^{2}`),
  ],
  binomial: [
    f('Teorema del binomio', R`(a + b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{\,n-k}\, b^{\,k}`),
    f('Coeficiente binomial', R`\binom{n}{k} = \frac{n!}{k!\,(n - k)!}, \qquad \binom{n}{k} = \binom{n}{n - k}`),
    f('Término general', R`T_{k+1} = \binom{n}{k} a^{\,n-k}\, b^{\,k}`, 'El término que contiene $x^m$: escribe el exponente de $x$ en $T_{k+1}$ en función de $k$ e iguálalo a $m$.'),
    f('Triángulo de Pascal', R`\binom{n}{k} + \binom{n}{k+1} = \binom{n+1}{k+1}`),
    f('Suma de coeficientes', R`\sum_{k=0}^{n} \binom{n}{k} = 2^n, \qquad \sum_{k=0}^{n} (-1)^k \binom{n}{k} = 0`),
    t('Término central', 'Si $n$ es par hay un término central, $T_{n/2+1}$; si $n$ es impar hay dos.'),
  ],
  induction: [
    f('Principio de inducción', R`\begin{aligned} &P(n_0) \ \wedge\ \big(P(k) \Rightarrow P(k + 1)\big) \\ &\Longrightarrow\ P(n) \text{ para todo } n \ge n_0 \end{aligned}`),
    t('Sumas', 'Paso inductivo: $S_{k+1} = S_k + a_{k+1}$; sustituye la hipótesis en $S_k$ y simplifica hasta la fórmula con $k + 1$.'),
    t('Divisibilidad', 'Escribe $f(k+1)$ como un múltiplo de $f(k)$ más algo que sea múltiplo del divisor: por ejemplo $7^{k+1} - 1 = 7\\,(7^k - 1) + 6$.'),
    t('Desigualdades', 'Parte de la hipótesis, multiplica o suma lo que convenga y acota: basta llegar a algo mayor (o menor) que lo pedido.'),
  ],
  complex: [
    f('Potencias de i', R`i^2 = -1, \qquad i^{\,n} = i^{\,n \bmod 4}: \ \ 1,\ i,\ -1,\ -i`),
    f('Producto', R`(a + bi)(c + di) = (ac - bd) + (ad + bc)\,i`),
    f('Cociente', R`\begin{aligned} \frac{a + bi}{c + di} &= \frac{(a + bi)(c - di)}{c^2 + d^2} \\ &= \frac{(ac + bd) + (bc - ad)\,i}{c^2 + d^2} \end{aligned}`),
    f('Conjugado y módulo', R`\bar z = a - bi, \qquad |z| = \sqrt{a^2 + b^2}, \qquad z\,\bar z = |z|^2`),
    f('Forma polar', R`z = r(\cos\theta + i \sin\theta) = r\operatorname{cis}\theta = r\,e^{i\theta}`, '$r = |z|$; $\\theta$ con $\\tan\\theta = b/a$, corregido según el cuadrante de $(a, b)$.'),
    f('Producto y cociente en polar', R`z_1 z_2 = r_1 r_2 \operatorname{cis}(\theta_1 + \theta_2), \qquad \frac{z_1}{z_2} = \frac{r_1}{r_2} \operatorname{cis}(\theta_1 - \theta_2)`),
    f('De Moivre', R`z^n = r^n \operatorname{cis}(n\theta)`),
    f('Raíces n-ésimas', R`w_k = \sqrt[n]{r}\, \operatorname{cis}\frac{\theta + 360^\circ k}{n}, \qquad k = 0, 1, \dots, n - 1`, 'Son los vértices de un polígono regular de $n$ lados.'),
  ],
  polynomials: [
    f('Algoritmo de la división', R`p(x) = d(x)\,q(x) + r(x), \qquad \operatorname{gr} r < \operatorname{gr} d`),
    f('Teorema del residuo', R`p(x) \div (x - a) \ \Rightarrow\ r = p(a)`),
    f('Teorema del factor', R`(x - a) \mid p(x) \iff p(a) = 0`),
    f('Raíces racionales', R`\frac{p}{q}: \quad p \mid a_0, \quad q \mid a_n`, 'Candidatas para $a_n x^n + \\dots + a_0$ con coeficientes enteros; se prueban con división sintética.'),
    f('Fórmula general', R`ax^2 + bx + c = 0 \ \Rightarrow\ x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, 'Discriminante $b^2 - 4ac$: positivo, dos raíces reales; cero, una doble; negativo, dos complejas conjugadas.'),
    f('Relaciones de Vieta', R`x_1 + x_2 = -\frac{b}{a}, \qquad x_1 x_2 = \frac{c}{a}`, 'En la cúbica $ax^3 + bx^2 + cx + d$: $x_1 + x_2 + x_3 = -\\tfrac{b}{a}$, $x_1x_2 + x_1x_3 + x_2x_3 = \\tfrac{c}{a}$ y $x_1x_2x_3 = -\\tfrac{d}{a}$.'),
    t('Raíces complejas', 'Con coeficientes reales, las raíces complejas vienen en pares conjugados: si $a + bi$ es raíz, $a - bi$ también.'),
  ],

  // ─────────────────────────────── Cálculo ───────────────────────────────
  limits: [
    f('Álgebra de límites', R`\lim (f \pm g) = \lim f \pm \lim g, \quad \lim (f g) = \lim f \cdot \lim g, \quad \lim \frac{f}{g} = \frac{\lim f}{\lim g}\ (\lim g \ne 0)`),
    f('Límites notables', R`\lim_{x\to 0} \frac{\sin x}{x} = 1, \quad \lim_{x\to 0} \frac{1 - \cos x}{x} = 0, \quad \lim_{x\to 0} \frac{e^x - 1}{x} = 1, \quad \lim_{x\to\infty} \left(1 + \frac{1}{x}\right)^{x} = e`),
    t('Forma 0/0', 'Factoriza y cancela el factor común, o racionaliza (multiplica por el conjugado) si hay raíces.'),
    t('Racionales en el infinito', 'Divide entre la mayor potencia del denominador: grado arriba menor, el límite es $0$; iguales, el cociente de coeficientes principales; mayor, $\\pm\\infty$.'),
    f('Límites laterales', R`\lim_{x\to a} f(x) = L \iff \lim_{x\to a^-} f(x) = L, \quad \lim_{x\to a^+} f(x) = L`, 'El límite existe solo si los dos laterales existen y son iguales.'),
    f('Continuidad en a', R`f(a) \text{ existe}, \quad \lim_{x\to a} f(x) \text{ existe}, \quad \lim_{x\to a} f(x) = f(a)`),
    t('Asíntotas', 'Vertical en $x = a$ si $f(x) \\to \\pm\\infty$ cuando $x \\to a$ (un cero del denominador que no se cancela); horizontal $y = L$ si $\\lim_{x\\to\\pm\\infty} f(x) = L$.'),
  ],
  derivatives: [
    f('Definición', R`f'(x) = \lim_{h\to 0} \frac{f(x + h) - f(x)}{h}`),
    f('Potencia y constante', R`(c)' = 0, \qquad (x^n)' = n\,x^{n-1}, \qquad (c\,f)' = c\,f'`),
    f('Producto y cociente', R`(f g)' = f' g + f g', \qquad \left(\frac{f}{g}\right)' = \frac{f' g - f g'}{g^2}`),
    f('Regla de la cadena', R`\big(f(g(x))\big)' = f'(g(x))\, g'(x)`),
    f('Trigonométricas', R`(\sin u)' = \cos u\, u', \quad (\cos u)' = -\sin u\, u', \quad (\tan u)' = \sec^2 u\, u', \quad (\cot u)' = -\csc^2 u\, u', \quad (\sec u)' = \sec u \tan u\, u', \quad (\csc u)' = -\csc u \cot u\, u'`),
    f('Exponenciales y logaritmos', R`(e^u)' = e^u u', \quad (a^u)' = a^u \ln a\, u', \quad (\ln u)' = \frac{u'}{u}, \quad (\log_a u)' = \frac{u'}{u \ln a}`),
    f('Trigonométricas inversas', R`(\arcsin u)' = \frac{u'}{\sqrt{1 - u^2}}, \quad (\arccos u)' = -\frac{u'}{\sqrt{1 - u^2}}, \quad (\arctan u)' = \frac{u'}{1 + u^2}`),
    t('Derivación implícita', 'Deriva ambos lados respecto a $x$ tratando $y$ como función de $x$ (cada $y$ deja un factor $y\'$) y despeja $y\'$.'),
  ],
  applications: [
    f('Recta tangente y normal', R`y - f(a) = f'(a)(x - a), \qquad m_{\text{normal}} = -\frac{1}{f'(a)}`),
    t('Puntos críticos', '$f\'(c) = 0$ o $f\'(c)$ no existe (con $c$ en el dominio). Crece donde $f\' > 0$ y decrece donde $f\' < 0$.'),
    t('Criterio de la segunda derivada', '$f\'(c) = 0$ y $f\'\'(c) > 0$: mínimo; $f\'\'(c) < 0$: máximo. Hay inflexión donde $f\'\'$ cambia de signo; cóncava hacia arriba si $f\'\' > 0$.'),
    t('Optimización', 'Escribe la cantidad a optimizar con una sola variable (usa la restricción), deriva, iguala a cero y compara con los extremos del intervalo.'),
    f('Regla de L\'Hôpital', R`\frac{0}{0} \text{ o } \frac{\infty}{\infty}: \quad \lim \frac{f(x)}{g(x)} = \lim \frac{f'(x)}{g'(x)}`),
    f('Movimiento', R`v(t) = s'(t), \qquad a(t) = v'(t) = s''(t)`),
    f('Teorema del valor medio', R`f'(c) = \frac{f(b) - f(a)}{b - a} \ \text{ para algún } c \in (a, b)`),
  ],
  integrals: [
    f('Teorema fundamental', R`\int_a^b f(x)\,dx = F(b) - F(a), \qquad \frac{d}{dx} \int_a^x f(t)\,dt = f(x)`),
    f('Suma de Riemann', R`\int_a^b f(x)\,dx = \lim_{n\to\infty} \sum_{i=1}^{n} f(x_i)\,\Delta x, \qquad \Delta x = \frac{b - a}{n}`),
    f('Propiedades', R`\int_a^a f = 0, \quad \int_a^b f = -\int_b^a f, \quad \int_a^b f = \int_a^c f + \int_c^b f`),
    f('Integrales básicas', R`\int x^n dx = \frac{x^{n+1}}{n + 1} + C\ (n \ne -1), \quad \int \frac{dx}{x} = \ln|x| + C, \quad \int e^x dx = e^x + C`),
    f('Trigonométricas básicas', R`\int \sin x\,dx = -\cos x + C, \quad \int \cos x\,dx = \sin x + C, \quad \int \sec^2 x\,dx = \tan x + C`),
    f('Área entre curvas', R`A = \int_a^b \big(f(x) - g(x)\big)\,dx \quad (f \ge g)`, 'Si las curvas se cruzan, parte el intervalo en los puntos de corte.'),
    f('Valor promedio', R`\bar f = \frac{1}{b - a} \int_a^b f(x)\,dx`),
    t('Simetría', 'En $[-a, a]$: si $f$ es impar la integral vale $0$; si es par, $2\\int_0^a f(x)\\,dx$.'),
  ],
  techniques: [
    f('Sustitución', R`\int f(g(x))\,g'(x)\,dx = \int f(u)\,du, \qquad u = g(x)`, 'En una integral definida, cambia también los límites: $u(a)$ y $u(b)$.'),
    f('Por partes', R`\int u\,dv = u\,v - \int v\,du`, 'Elige $u$ en el orden ILATE: inversas, logaritmos, algebraicas, trigonométricas, exponenciales.'),
    f('Identidades', R`\sin^2 x + \cos^2 x = 1, \quad \sin^2 x = \frac{1 - \cos 2x}{2}, \quad \cos^2 x = \frac{1 + \cos 2x}{2}, \quad \sin x \cos x = \frac{\sin 2x}{2}`),
    f('Tangente y secante', R`\int \tan x\,dx = -\ln|\cos x| + C, \qquad \int \sec x\,dx = \ln|\sec x + \tan x| + C, \qquad 1 + \tan^2 x = \sec^2 x`),
    t('Potencias de seno y coseno', 'Con una potencia impar, aparta un factor ($\\sin x\\,dx$ o $\\cos x\\,dx$) y pasa el resto con $\\sin^2 x + \\cos^2 x = 1$; si ambas son pares, baja el grado con las de ángulo doble.'),
    f('Arcotangente y arcoseno', R`\int \frac{dx}{x^2 + a^2} = \frac{1}{a} \arctan\frac{x}{a} + C, \qquad \int \frac{dx}{\sqrt{a^2 - x^2}} = \arcsin\frac{x}{a} + C`),
    f('Sustitución trigonométrica', R`\sqrt{a^2 - x^2}: x = a\sin\theta; \qquad \sqrt{a^2 + x^2}: x = a\tan\theta; \qquad \sqrt{x^2 - a^2}: x = a\sec\theta`),
  ],

  // ─────────────────────────────── Geometría analítica ───────────────────────────────
  line: [
    f('Distancia entre dos puntos', R`d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`),
    f('Punto medio y razón', R`M = \left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right), \qquad P = \left(\frac{x_1 + r x_2}{1 + r}, \frac{y_1 + r y_2}{1 + r}\right)`, '$P$ divide al segmento de modo que $\\overline{P_1P} : \\overline{PP_2} = r$.'),
    f('Pendiente', R`m = \frac{y_2 - y_1}{x_2 - x_1} = \tan\theta`),
    f('Formas de la ecuación', R`y - y_1 = m(x - x_1), \quad y = mx + b, \quad \frac{x}{a} + \frac{y}{b} = 1, \quad Ax + By + C = 0\ \left(m = -\frac{A}{B}\right)`),
    f('Paralelas y perpendiculares', R`m_1 = m_2, \qquad m_1\, m_2 = -1`),
    f('Distancia de un punto a una recta', R`d = \frac{|A x_0 + B y_0 + C|}{\sqrt{A^2 + B^2}}`),
    f('Ángulo entre dos rectas', R`\tan\theta = \left|\frac{m_2 - m_1}{1 + m_1 m_2}\right|`),
  ],
  circle: [
    f('Ecuación ordinaria', R`(x - h)^2 + (y - k)^2 = r^2`),
    f('Ecuación general', R`x^2 + y^2 + Dx + Ey + F = 0, \qquad C\left(-\frac{D}{2}, -\frac{E}{2}\right), \quad r = \frac{\sqrt{D^2 + E^2 - 4F}}{2}`, 'Si $D^2 + E^2 - 4F = 0$ es un punto; si es negativo, no hay lugar geométrico.'),
    f('Tangente en un punto', R`(x_1 - h)(x - h) + (y_1 - k)(y - k) = r^2`, 'Es perpendicular al radio que llega a $(x_1, y_1)$.'),
    t('Por tres puntos', 'Sustituye los tres puntos en la ecuación general y resuelve el sistema para $D$, $E$ y $F$.'),
    t('Posición de un punto o una recta', 'Compara la distancia al centro con $r$: menor, interior (o secante); igual, sobre la circunferencia (o tangente); mayor, exterior.'),
  ],
  parabola: [
    f('Eje vertical', R`(x - h)^2 = 4p\,(y - k), \qquad F(h,\, k + p), \quad \text{directriz } y = k - p`),
    f('Eje horizontal', R`(y - k)^2 = 4p\,(x - h), \qquad F(h + p,\, k), \quad \text{directriz } x = h - p`),
    t('Elementos', 'Vértice $(h, k)$; lado recto $|4p|$; abre hacia el foco ($p > 0$: arriba o derecha). Todo punto equidista del foco y de la directriz ($e = 1$).'),
    t('De la general a la ordinaria', 'Agrupa la variable al cuadrado y completa el cuadrado: $x^2 + Dx = \\left(x + \\tfrac{D}{2}\\right)^2 - \\tfrac{D^2}{4}$.'),
  ],
  conics: [
    f('Elipse (eje mayor horizontal)', R`\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1, \quad a > b, \quad c^2 = a^2 - b^2`, 'Vértices $(h \\pm a, k)$; focos $(h \\pm c, k)$; $e = c/a < 1$; lado recto $2b^2/a$. Con eje vertical, $a^2$ va bajo $(y - k)^2$.'),
    f('Hipérbola (eje transverso horizontal)', R`\frac{(x - h)^2}{a^2} - \frac{(y - k)^2}{b^2} = 1, \quad c^2 = a^2 + b^2`, 'Vértices $(h \\pm a, k)$; focos $(h \\pm c, k)$; asíntotas $y - k = \\pm\\tfrac{b}{a}(x - h)$; $e = c/a > 1$; lado recto $2b^2/a$.'),
    f('Ecuación general', R`Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0`, 'Con $B = 0$: $AC > 0$ elipse (circunferencia si $A = C$), $AC = 0$ parábola, $AC < 0$ hipérbola. En general, el signo de $B^2 - 4AC$: negativo elipse, cero parábola, positivo hipérbola.'),
    f('Excentricidad', R`e = \frac{c}{a}`),
  ],
  vectors: [
    f('Magnitud y vector unitario', R`\|\vec u\| = \sqrt{u_1^2 + u_2^2 + u_3^2}, \qquad \hat u = \frac{\vec u}{\|\vec u\|}`),
    f('Producto punto', R`\vec u \cdot \vec v = u_1 v_1 + u_2 v_2 + u_3 v_3 = \|\vec u\|\,\|\vec v\| \cos\theta`),
    f('Ángulo, ortogonales, paralelos', R`\cos\theta = \frac{\vec u \cdot \vec v}{\|\vec u\|\,\|\vec v\|}; \qquad \vec u \perp \vec v \iff \vec u \cdot \vec v = 0; \qquad \vec u \parallel \vec v \iff \vec u = \lambda \vec v`),
    f('Proyección', R`\operatorname{proy}_{\vec v} \vec u = \frac{\vec u \cdot \vec v}{\|\vec v\|^2}\, \vec v, \qquad \operatorname{comp}_{\vec v} \vec u = \frac{\vec u \cdot \vec v}{\|\vec v\|}`),
    f('Producto cruz', R`\vec u \times \vec v = \begin{vmatrix} \hat\imath & \hat\jmath & \hat k \\ u_1 & u_2 & u_3 \\ v_1 & v_2 & v_3 \end{vmatrix}`, 'Componentes: $x = u_2 v_3 - u_3 v_2$, $y = u_3 v_1 - u_1 v_3$, $z = u_1 v_2 - u_2 v_1$.'),
    f('Áreas y volumen', R`A_{\text{paralelogramo}} = \|\vec u \times \vec v\| = \|\vec u\|\,\|\vec v\| \sin\theta, \quad A_{\triangle} = \tfrac{1}{2}\|\vec u \times \vec v\|, \quad V = |\vec u \cdot (\vec v \times \vec w)|`),
    f('Cosenos directores', R`\cos\alpha = \frac{u_1}{\|\vec u\|}, \ \cos\beta = \frac{u_2}{\|\vec u\|}, \ \cos\gamma = \frac{u_3}{\|\vec u\|}, \qquad \cos^2\alpha + \cos^2\beta + \cos^2\gamma = 1`),
  ],
  parametric: [
    f('Recta', R`x = x_0 + a\,t, \qquad y = y_0 + b\,t`),
    f('Circunferencia', R`x = h + r\cos t, \qquad y = k + r\sin t, \qquad 0 \le t < 2\pi`),
    f('Elipse', R`x = h + a\cos t, \qquad y = k + b\sin t`),
    f('Hipérbola', R`x = h + a\sec t, \qquad y = k + b\tan t`),
    t('Eliminar el parámetro', 'Despeja $t$ de una ecuación y sustituye en la otra; con senos y cosenos usa $\\cos^2 t + \\sin^2 t = 1$ (y $\\sec^2 t - \\tan^2 t = 1$).'),
    f('Pendiente de la tangente', R`\frac{dy}{dx} = \frac{dy/dt}{dx/dt}`),
  ],
  line3d: [
    f('Ecuación vectorial y paramétricas', R`\vec r = \vec r_0 + t\,\vec v: \qquad x = x_0 + at, \quad y = y_0 + bt, \quad z = z_0 + ct`),
    f('Simétricas', R`\frac{x - x_0}{a} = \frac{y - y_0}{b} = \frac{z - z_0}{c}`, 'Si una componente es $0$, esa coordenada queda fija: por ejemplo $c = 0 \\Rightarrow z = z_0$.'),
    f('Por dos puntos', R`\vec v = \overrightarrow{P_1 P_2} = (x_2 - x_1,\ y_2 - y_1,\ z_2 - z_1)`),
    f('Ángulo entre rectas', R`\cos\theta = \frac{|\vec v_1 \cdot \vec v_2|}{\|\vec v_1\|\,\|\vec v_2\|}`),
    f('Distancia de un punto a una recta', R`d = \frac{\|\overrightarrow{P_0 Q} \times \vec v\|}{\|\vec v\|}`),
    f('Distancia entre rectas que se cruzan', R`d = \frac{|\overrightarrow{P_1 P_2} \cdot (\vec v_1 \times \vec v_2)|}{\|\vec v_1 \times \vec v_2\|}`),
    t('Posición relativa', 'Direcciones paralelas: coincidentes o paralelas. Si no: se cortan cuando $\\overrightarrow{P_1P_2} \\cdot (\\vec v_1 \\times \\vec v_2) = 0$ y se cruzan cuando no.'),
  ],
  plane: [
    f('Punto y normal', R`\vec n \cdot (\vec r - \vec r_0) = 0, \qquad a(x - x_0) + b(y - y_0) + c(z - z_0) = 0`),
    f('Ecuación general', R`ax + by + cz + d = 0, \qquad \vec n = (a, b, c)`),
    f('Por tres puntos', R`\vec n = \overrightarrow{P_1 P_2} \times \overrightarrow{P_1 P_3}`),
    f('Distancia de un punto a un plano', R`d = \frac{|a x_0 + b y_0 + c z_0 + d|}{\sqrt{a^2 + b^2 + c^2}}`),
    f('Ángulo entre planos', R`\cos\theta = \frac{|\vec n_1 \cdot \vec n_2|}{\|\vec n_1\|\,\|\vec n_2\|}`),
    f('Ángulo entre recta y plano', R`\sin\varphi = \frac{|\vec v \cdot \vec n|}{\|\vec v\|\,\|\vec n\|}`),
    t('Intersecciones', 'Dos planos no paralelos se cortan en una recta con dirección $\\vec n_1 \\times \\vec n_2$. Recta y plano: sustituye las paramétricas en el plano y despeja $t$.'),
    f('Planos paralelos', R`d = \frac{|d_1 - d_2|}{\sqrt{a^2 + b^2 + c^2}}`, 'Con la misma normal $(a, b, c)$ en las dos ecuaciones.'),
  ],
  quadrics: [
    f('Esfera', R`(x - h)^2 + (y - k)^2 + (z - l)^2 = r^2`),
    f('Elipsoide', R`\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1`),
    f('Hiperboloide de una hoja', R`\frac{x^2}{a^2} + \frac{y^2}{b^2} - \frac{z^2}{c^2} = 1`),
    f('Hiperboloide de dos hojas', R`-\frac{x^2}{a^2} - \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1`),
    f('Cono elíptico', R`\frac{x^2}{a^2} + \frac{y^2}{b^2} = \frac{z^2}{c^2}`),
    f('Paraboloides', R`\text{elíptico: } \frac{z}{c} = \frac{x^2}{a^2} + \frac{y^2}{b^2}; \qquad \text{hiperbólico: } \frac{z}{c} = \frac{y^2}{b^2} - \frac{x^2}{a^2}`),
    t('Cómo identificarlas', 'Cuenta los términos al cuadrado y sus signos; la variable con signo distinto (o la lineal) da el eje. Si falta una variable es un cilindro. Las trazas ($z = k$, $y = k$, $x = k$) son cónicas.'),
  ],
  polar: [
    f('Conversión', R`x = r\cos\theta, \quad y = r\sin\theta; \qquad r^2 = x^2 + y^2, \quad \tan\theta = \frac{y}{x}`, 'Elige $\\theta$ según el cuadrante de $(x, y)$.'),
    f('Circunferencias', R`r = a, \qquad r = 2a\cos\theta, \qquad r = 2a\sin\theta`, 'Centro en el origen; centro en $(a, 0)$; centro en $(0, a)$; las dos últimas pasan por el polo.'),
    f('Rosas', R`r = a\cos(n\theta), \quad r = a\sin(n\theta)`, '$n$ pétalos si $n$ es impar y $2n$ si es par.'),
    f('Caracoles y cardioide', R`r = a + b\cos\theta`, 'Cardioide si $|a| = |b|$; con lazo interior si $|a| < |b|$.'),
    f('Cónicas', R`r = \frac{e\,d}{1 \pm e\cos\theta}`, 'Con foco en el polo: $e < 1$ elipse, $e = 1$ parábola, $e > 1$ hipérbola.'),
    f('Distancia entre dos puntos', R`d^2 = r_1^2 + r_2^2 - 2 r_1 r_2 \cos(\theta_2 - \theta_1)`),
  ],
  coords3d: [
    f('Cilíndricas', R`x = r\cos\theta, \quad y = r\sin\theta, \quad z = z; \qquad r = \sqrt{x^2 + y^2}`),
    f('Esféricas', R`x = \rho\sin\varphi\cos\theta, \quad y = \rho\sin\varphi\sin\theta, \quad z = \rho\cos\varphi`, '$\\varphi$ se mide desde el eje $z$ positivo, $0 \\le \\varphi \\le \\pi$.'),
    f('De cartesianas a esféricas', R`\rho = \sqrt{x^2 + y^2 + z^2}, \qquad \cos\varphi = \frac{z}{\rho}, \qquad \tan\theta = \frac{y}{x}`),
    f('Entre cilíndricas y esféricas', R`r = \rho\sin\varphi, \quad z = \rho\cos\varphi; \qquad \rho = \sqrt{r^2 + z^2}`),
    t('Superficies coordenadas', '$r = c$: cilindro; $\\rho = c$: esfera; $\\varphi = c$: cono; $\\theta = c$: semiplano; $z = c$: plano horizontal.'),
  ],

  // ─────────────────────────────── Programación 1 ───────────────────────────────
  // ─────────────────────────── Introducción a la programación ───────────────────────────
  algorithms: [
    t('Algoritmo', 'Secuencia **finita** de pasos **precisos** y **ordenados** que resuelve un problema. Tiene entrada (datos), proceso y salida (resultado).'),
    t('Orden de los pasos', 'Un dato se debe **leer o calcular antes de usarse**, y el resultado se escribe **después** de calcularlo. Dos pasos que no dependen uno del otro pueden ir en cualquier orden.'),
    c('Pseudocódigo (PSeInt)', 'Algoritmo Area\n    Definir b, h, a Como Entero\n    Leer b, h\n    a <- b * h\n    Escribir "Área = ", a\nFinAlgoritmo', '`<-` es la asignación: guarda el valor de la derecha en la variable de la izquierda.'),
    c('Leer y Escribir', 'Leer n          // C: scanf("%d", &n);   C++: cin >> n;\n                // Java: n = sc.nextInt();   Python: n = int(input())\nEscribir n      // C: printf("%d\\n", n);   C++: cout << n << endl;'),
  ],
  numbers: [
    f('Valor posicional', R`d_{k}\dots d_1 d_0\ \text{en base } b \;=\; d_k\, b^{k} + \dots + d_1\, b + d_0`),
    f('Potencias de 2', R`2^0 = 1,\ 2^1 = 2,\ 2^2 = 4,\ 2^3 = 8,\ 2^4 = 16,\ 2^5 = 32,\ 2^6 = 64,\ 2^7 = 128,\ 2^8 = 256`),
    t('Decimal → base b', 'Divide entre $b$ hasta llegar a cociente $0$; los residuos, leídos **de abajo hacia arriba**, son los dígitos.'),
    t('Binario ↔ hexadecimal / octal', 'Cada dígito hexadecimal son **4 bits** ($\mathrm{F} = 1111$) y cada dígito octal **3 bits** ($7 = 111$): se agrupan los bits desde la derecha.'),
    t('Bits y bytes', '$1$ byte $= 8$ bits. Con $n$ bits hay $2^{n}$ valores: sin signo, de $0$ a $2^{n} - 1$ ($8$ bits: $0$ a $255$).'),
    t('Tipos de dato', '**Entero** (`int`): números sin punto. **Real** (`double`, `float`): con punto decimal. **Carácter** (`char`): una letra entre comillas simples. **Lógico** (`bool`): verdadero o falso. **Cadena** (`string`): texto entre comillas dobles.'),
  ],
  variables: [
    t('Variable', 'Un espacio de la memoria con **nombre** que guarda **un valor a la vez**. Se define con su tipo: `Definir x Como Entero` (también `Real`, `Caracter`, `Cadena`, `Logico`).'),
    c('Asignación', 'x <- 5        // x recibe 5\nx <- x + 1    // se calcula con el valor actual (5) y se guarda 6\ny <- x        // copia: si x cambia después, y no cambia', 'El valor anterior de la variable se pierde. En C, C++, Java, Python y Rust se escribe x = 5.'),
    c('Intercambio', 't <- a\na <- b\nb <- t', 'Sin la variable auxiliar t, a <- b y b <- a dejan las dos variables con el valor de b.'),
    c('Leer y Escribir', 'Leer x                     // el siguiente dato que escribe el usuario\nEscribir "x = ", x          // texto tal cual, luego el valor\nEscribir a, b               // pegados: 3 y 5 se ven 35\nEscribir "A" Sin Saltar     // no cambia de renglón'),
    t('Nombres de variables', 'Empiezan con una letra; después letras, números o `_`. Sin espacios, guiones ni símbolos, y sin palabras reservadas (`Leer`, `Si`…). Conviene evitar acentos y la ñ.'),
  ],
  operators: [
    c('Precedencia en pseudocódigo', '1. ( )   y funciones: trunc( ), raiz( )\n2. ^  (potencia: x^2)\n3. *   /   MOD\n4. +   -\n5. =   <>   <   <=   >   >=\n6. NO\n7. Y\n8. O', 'Entre operadores del mismo nivel, de izquierda a derecha: a / b * c es (a / b) * c.'),
    c('División entera y residuo', 'trunc(17 / 5)   // 3  (sin decimales; no redondea)\n17 MOD 5        // 2  (residuo)\n17 / 5          // 3.4 (en pseudocódigo / da decimales)', 'n MOD 10 es la última cifra de n y trunc(n / 10) la quita; n MOD 2 = 0 dice si n es par.'),
    c('Condiciones', 'a = b    a <> b    (igual, distinto)\np Y q    // verdadera si las dos lo son\np O q    // verdadera si al menos una lo es\nNO p     // la contraria', 'En C, C++ y Java: ==, !=, &&, ||, !. En Python: ==, !=, and, or, not.'),
    c('De la fórmula a una línea', '(a + b) / 2              // a + b sobre 2\na / (b * c)              // a sobre bc\nx^2 + y^2                // potencias\nraiz(b^2 - 4 * a * c)    // raíz cuadrada', 'El numerador y el denominador completos van entre paréntesis.'),
  ],
  flowcharts: [
    c('Símbolos', 'Óvalo           Inicio / Fin\nParalelogramo   Leer, Escribir (entrada y salida)\nRectángulo      x <- x + 1 (proceso)\nRombo           n > 0 ? (decisión: Sí / No)\nFlechas         el orden en que se ejecuta', 'Cada forma dice qué clase de paso es; el texto de adentro dice qué hace.'),
    c('Del diagrama al pseudocódigo', 'Si n > 0 Entonces     // el rombo\n    ...               // rama Sí\nSiNo\n    ...               // rama No\nFinSi                 // donde las flechas se juntan', 'Si las ramas se intercambian, la condición tiene que ser la contraria.'),
    c('Contar caminos', 'Decisiones en serie:   se multiplican (2 × 2 = 4)\nUna dentro de otra:    se suman las ramas (2 + 1 = 3)\nSegun con k casos:     k caminos', 'Una rama sin nada también cuenta como un camino.'),
  ],
  decisions: [
    c('Si, SiNo, FinSi', 'Si edad >= 18 Entonces\n    Escribir "Puede votar"\nSiNo\n    Escribir "No puede votar"\nFinSi', 'Se ejecuta solo una de las dos ramas. Sin SiNo, si la condición es falsa no se hace nada.'),
    c('Si anidados (cadena)', 'Si n < 0 Entonces\n    Escribir "Negativo"\nSiNo\n    Si n = 0 Entonces\n        Escribir "Cero"\n    SiNo\n        Escribir "Positivo"\n    FinSi\nFinSi', 'La segunda pregunta solo se hace cuando la primera fue falsa: ya se sabe que n >= 0.'),
    c('Segun', 'Segun dia Hacer\n    1: Escribir "Lunes"\n    6, 7: Escribir "Fin de semana"\n    De Otro Modo: Escribir "Entre semana"\nFinSegun', 'Compara una variable con valores exactos; De Otro Modo atrapa todos los demás.'),
    c('Contraria de una condición', 'NO (a >= b)       es   a < b\nNO (a = b)        es   a <> b\nNO (p Y q)        es   NO p O NO q\nNO (p O q)        es   NO p Y NO q', 'Leyes de De Morgan: al negar, cada parte se niega y Y se vuelve O (y al revés).'),
    c('Rangos y múltiplos', 'n >= 10 Y n <= 20    // n entre 10 y 20\nn < 10 O n > 20      // fuera de ese rango\nn MOD 3 = 0          // n es múltiplo de 3\nn MOD 2 <> 0         // n es impar'),
  ],
  repetition: [
    c('Mientras', 'i <- 1\nMientras i <= 5 Hacer\n    Escribir i\n    i <- i + 1\nFinMientras', 'Revisa la condición antes de cada vuelta: si es falsa desde el principio, no da ninguna. Algo dentro del ciclo debe hacerla falsa algún día.'),
    c('Repetir … Hasta Que', 'Repetir\n    Leer x\n    suma <- suma + x\nHasta Que x = 0', 'Revisa la condición al final y termina cuando es verdadera: siempre da al menos una vuelta.'),
    c('Para', 'Para i <- 1 Hasta 10 Hacer            // 1, 2, …, 10\nPara i <- 0 Hasta 20 Con Paso 5 Hacer  // 0, 5, 10, 15, 20\nPara i <- 9 Hasta 1 Con Paso -2 Hacer  // 9, 7, 5, 3, 1', 'Los dos extremos se incluyen. Con paso 1 da b − a + 1 vueltas; con paso k, trunc((b − a) / k) + 1.'),
    c('Contador y acumulador', 'cont <- 0       // contador: aumenta 1\nsuma <- 0       // acumulador de sumas\nprod <- 1       // acumulador de productos\n...\ncont <- cont + 1\nsuma <- suma + x\nprod <- prod * x', 'Se inicializan antes del ciclo y se actualizan dentro. Para el mayor, se empieza con el primer dato, no con 0.'),
    c('Ciclos anidados', 'Para i <- 1 Hasta 3 Hacer\n    Para j <- 1 Hasta 4 Hacer\n        Escribir "*" Sin Saltar\n    FinPara\n    Escribir ""\nFinPara', 'El de adentro da todas sus vueltas en cada vuelta del de afuera: 3 × 4 = 12 asteriscos.'),
  ],
  subprocesses: [
    c('Funcion', 'Funcion resultado <- area(base, alto)\n    resultado <- base * alto\nFinFuncion\n...\nx <- area(3, 4)    // x recibe 12', 'Regresa el valor de resultado, que ocupa el lugar de la llamada: se puede guardar, escribir o usar en una expresión.'),
    c('SubProceso', 'SubProceso linea(n)\n    Para k <- 1 Hasta n Hacer\n        Escribir "*" Sin Saltar\n    FinPara\n    Escribir ""\nFinSubProceso\n...\nlinea(5)            // se llama como una instrucción', 'No regresa nada: x <- linea(5) es un error.'),
    c('Parámetros y argumentos', 'Funcion resultado <- resta(a, b)    // a y b: parámetros\n...\nEscribir resta(10, 3)               // 10 y 3: argumentos -> 7\nEscribir resta(3, 10)               // -7', 'Se asignan por posición: el primer argumento al primer parámetro, aunque las variables se llamen distinto.'),
    t('Paso por valor', 'El parámetro recibe una **copia** del valor del argumento: si el subproceso cambia su parámetro, la variable del algoritmo principal no cambia. Las variables definidas dentro de un subproceso (locales) solo existen mientras se ejecuta.'),
  ],
  translate: [
    c('Escribir y Leer', 'Escribir "Total: ", t      // pseudocódigo\nprintf("Total: %d\\n", t);   // C\ncout << "Total: " << t << endl;   // C++\nSystem.out.println("Total: " + t);   // Java\nprint(f"Total: {t}")       # Python\nprintln!("Total: {}", t);  // Rust', 'Leer n: scanf("%d", &n); en C, cin >> n; en C++, n = sc.nextInt(); en Java (con un Scanner), n = int(input()) en Python.'),
    c('Asignación y operadores', 'x <- a + b      →  x = a + b;      (Python sin ;)\na MOD b         →  a % b\ntrunc(a / b)    →  a / b          (Python: a // b)\na = b           →  a == b\na <> b          →  a != b\nY, O, NO        →  &&, ||, !      (Python: and, or, not)'),
    c('Si y Mientras', 'Si x > 0 Entonces      Mientras n > 0 Hacer\n\nif (x > 0) {           while (n > 0) {        // C, C++, Java\nif x > 0:              while n > 0:           # Python\nif x > 0 {             while n > 0 {          // Rust', 'SiNo es else; en Python, un Si dentro del SiNo se escribe elif.'),
    c('Para', 'Para i <- 1 Hasta n Hacer\n\nfor (int i = 1; i <= n; i++) {   // C, C++, Java\nfor i in range(1, n + 1):        # Python\nfor i in 1..=n {                 // Rust', 'range se detiene antes del segundo número y a..b no incluye b: por eso n + 1 y ..= (el Hasta incluye el límite).'),
    t('Errores típicos', '`=` en lugar de `==` en una condición; olvidar el `;` (C, C++, Java, Rust) o los dos puntos `:` (Python); la sangría del bloque en Python; dejar `MOD`, `<>` o `<-` del pseudocódigo; `/` en Python (da decimales: la división entera es `//`); `scanf` sin `&`; mayúsculas (`System`, no `system`).'),
  ],
  firstprogs: [
    c('Una función', 'int area(int b, int h) {      // C, C++ (Java: static int …)\n    return b * h;\n}\ndef area(b, h):               # Python\n    return b * h\nfn area(b: i32, h: i32) -> i32 {   // Rust\n    b * h\n}', 'La firma ya viene en el editor: escribe el cuerpo y regresa el resultado con return.'),
    t('Plan para escribir un programa', '1) Lee bien qué entra (los parámetros) y qué sale (lo que se regresa o se escribe). 2) Resuelve a mano los ejemplos. 3) Escribe los pasos en pseudocódigo. 4) Tradúcelos línea por línea. 5) Prueba los casos extremos: 0, 1, el límite exacto.'),
    c('Acumular en un ciclo', 's = 0                       // suma: empieza en 0\nfor (int i = 1; i <= n; i++) s += i;\np = 1                       // producto: empieza en 1\nfor (int i = 1; i <= e; i++) p *= b;'),
    c('Cifras de un número', 'n % 10        // última cifra\nn / 10        // quita la última cifra (Python: n // 10)\nwhile (n > 0) { … n = n / 10; }   // recorre las cifras'),
  ],
  expressions: [
    c('Precedencia (de mayor a menor)', '1. ( )  [ ]  .\n2. unarios: !  -  ++  --  (tipo)\n3. *  /  %\n4. +  -\n5. <  <=  >  >=\n6. ==  !=\n7. &&\n8. ||\n9. ?:\n10. =  +=  -=  *=  /='),
    c('División entera', 'C, C++, Java, Rust:\n  7 / 2 == 3      7 / 2.0 == 3.5\nPython:\n  7 // 2 == 3     7 / 2 == 3.5', 'Entre enteros se trunca hacia cero (Python con // redondea hacia abajo).'),
    c('Residuo con negativos', 'C, C++, Java, Rust:\n  -7 % 2 == -1   (signo del dividendo)\nPython:\n  -7 % 2 == 1    (signo del divisor)'),
    c('Conversión de tipos', '(double) 7 / 2    // 3.5\n(double) (7 / 2)  // 3.0\n(int) 3.9         // 3', 'La conversión se aplica antes de dividir; con paréntesis, primero se divide entre enteros. Al pasar a entero se trunca.'),
    c('Incremento', 'int x = 5;\nint a = x++;   // a = 5, x = 6  (devuelve y luego suma)\nint b = ++x;   // b = 7, x = 7  (suma y luego devuelve)', 'Python y Rust no tienen ++: se escribe x += 1.'),
    c('Rangos de enteros', 'char / byte / i8:   -128 … 127\nshort / i16:        -32768 … 32767\nint / i32:          -2147483648 … 2147483647\nlong long / i64:    ±9.2 × 10^18'),
    t('Cortocircuito', 'En `a && b` no se evalúa `b` si `a` es falso; en `a || b`, si `a` es verdadero. En Python son `and`, `or` y `not`; la potencia es `**`.'),
  ],
  conditionals: [
    c('if / else if / else', 'if (x > 0) { … } else if (x == 0) { … } else { … }   // C, C++, Java\nif x > 0: …  elif x == 0: …  else: …                 # Python\nif x > 0 { … } else if x == 0 { … } else { … }      // Rust'),
    c('switch sin break', 'switch (n) {\n  case 1: printf("uno");\n  case 2: printf("dos"); break;   // con n = 1 imprime «unodos»\n  default: printf("otro");\n}', 'En C, C++ y Java la ejecución sigue al siguiente case hasta un break. Rust usa match y Python match (3.10+), sin cascada.'),
    c('Operador condicional', 'c ? a : b           // C, C++, Java\na if c else b       # Python\nif c { a } else { b }   // Rust'),
    c('Comparar cadenas', 'Java:   s.equals(t)          (== compara referencias)\nC:      strcmp(s, t) == 0\nC++, Python, Rust:  s == t'),
    f('De Morgan', R`\lnot(a \wedge b) = \lnot a \vee \lnot b, \qquad \lnot(a \vee b) = \lnot a \wedge \lnot b`),
  ],
  loops: [
    c('Número de vueltas', 'for (i = a; i < b; i++)    // b − a vueltas (si b ≥ a)\nfor (i = a; i <= b; i++)   // b − a + 1 vueltas\nfor (i = a; i < b; i += k) // ⌈(b − a) / k⌉ vueltas'),
    c('Rangos', 'Python:  range(a, b)      a, a+1, …, b−1     range(a, b, k) con paso k\nRust:    a..b  excluye b    a..=b  incluye b    (a..b).step_by(k)'),
    c('do-while', 'do { … } while (cond);   // el cuerpo se ejecuta al menos una vez', 'No existe en Python ni en Rust (en Rust: loop { …; if !cond { break; } }).'),
    t('Ciclos anidados', 'Si el exterior da $n$ vueltas y el interior $m$, el cuerpo se ejecuta $n \\cdot m$ veces; si el interior depende de $i$ (por ejemplo $j < i$), suma: $0 + 1 + \\dots + (n-1) = \\tfrac{n(n-1)}{2}$.'),
    t('break y continue', '`break` sale del ciclo más interno; `continue` salta al siguiente paso (en un for, ejecuta antes el incremento).'),
    t('Rastreo', 'Anota en una tabla el valor de cada variable al terminar cada vuelta; la condición se revisa antes de cada vuelta (y una última vez, la que sale).'),
  ],
  routines: [
    c('Paso por valor y por referencia', 'void f(int x)  { x = 9; }   // copia: no cambia el original\nvoid g(int *x) { *x = 9; }  // C: por dirección\nvoid h(int &x) { x = 9; }   // C++: por referencia', 'Java y Python pasan una copia de la referencia: se puede modificar el objeto o la lista, pero reasignar el parámetro no afecta al original. Rust: &mut x.'),
    c('Recursión', 'int fact(int n) {\n  if (n <= 1) return 1;       // caso base\n  return n * fact(n - 1);     // se acerca al caso base\n}'),
    t('Llamadas de Fibonacci', 'Con `fib(n) = fib(n−1) + fib(n−2)` y casos base $n < 2$, el número de llamadas es $L(n) = L(n-1) + L(n-2) + 1$, con $L(0) = L(1) = 1$.'),
    t('Pila de llamadas', 'Cada llamada tiene sus propias variables locales; al volver, se continúa justo después de la llamada con los valores de ese marco.'),
  ],
  arrays: [
    c('Índices y longitud', 'Índices válidos: 0 … n − 1\nC:      sizeof(a) / sizeof(a[0])   (solo con el arreglo, no con un parámetro)\nC++:    v.size()      Java: a.length   s.length()\nPython: len(a)        Rust: a.len()'),
    c('Recorrido al revés', 'for (int i = n - 1; i >= 0; i--)    // C, C++, Java\nfor i in range(n - 1, -1, -1):        # Python\nfor i in (0..n).rev()                 // Rust'),
    c('Cadenas en C', "char s[] = \"hola\";   // 5 bytes: 'h' 'o' 'l' 'a' '\\0'\nstrlen(s) == 4"),
    c('Caracteres como números', "'a' + 1 == 'b'      'A' == 65      'a' == 97\nc - '0'             // dígito → número: '7' - '0' == 7\nc - 'a' + 'A'       // minúscula → mayúscula"),
  ],
  matrices: [
    c('Recorrido por filas', 'for (int i = 0; i < F; i++)\n  for (int j = 0; j < C; j++)\n    m[i][j]   // fila i, columna j'),
    c('Diagonales (matriz n × n)', 'principal:   i == j\nsecundaria:  i + j == n - 1\narriba de la principal: j > i'),
    c('Transpuesta y producto', 't[j][i] = m[i][j];\nC[i][j] = Σ A[i][k] * B[k][j]   (k = 0 … n − 1; A es F×n, B es n×C)'),
    t('En memoria', 'En C y C++ la matriz se guarda por filas: el elemento $(i, j)$ de una matriz con $C$ columnas está en la posición $i \\cdot C + j$.'),
  ],
  pointers: [
    c('Dirección y valor', 'int x = 5;\nint *p = &x;   // p guarda la dirección de x\n*p = 7;        // cambia x\nint **q = &p;  // apuntador a apuntador: **q == 7'),
    c('Aritmética de apuntadores', 'a[i] == *(a + i)\np + k   // avanza k elementos (k · sizeof(tipo) bytes)\nq - p   // número de elementos entre los dos'),
    c('Referencias', 'int &r = x;    // C++: r es otro nombre de x\nlet r = &mut x; *r += 1;   // Rust', 'En Java y Python las variables de objetos y listas guardan referencias: `b = a` no copia la lista.'),
    c('Apuntador nulo', 'NULL (C)   nullptr (C++)   null (Java)   None (Python)   Option<&T> (Rust)'),
  ],
  structs: [
    c('Acceso a campos', 'struct Punto { int x, y; };\nstruct Punto p = {1, 2};\np.x           // con la variable\nptr->x        // con un apuntador: igual a (*ptr).x'),
    c('Copia', 'Punto b = a;   // C, C++, Rust (Copy): copia los campos\nPunto b = a;   // Java: copia la referencia (mismo objeto)\nb = a          # Python: mismo objeto; copy.copy(a) para copiar'),
    c('Clase en Java', 'class Punto { int x, y; Punto(int x, int y) { this.x = x; this.y = y; } }\nPunto p = new Punto(1, 2);'),
  ],
  sorting: [
    t('Búsqueda lineal', 'Hasta $n$ comparaciones: $O(n)$. No necesita el arreglo ordenado.'),
    c('Búsqueda binaria', 'lo = 0; hi = n - 1;\nwhile (lo <= hi) {\n  mid = (lo + hi) / 2;\n  if (a[mid] == x) return mid;\n  if (a[mid] < x) lo = mid + 1; else hi = mid - 1;\n}', 'Requiere el arreglo ordenado; a lo más $\\lfloor \\log_2 n \\rfloor + 1$ comparaciones: $O(\\log n)$.'),
    t('Burbuja', 'Compara vecinos e intercambia; tras la pasada $k$ los $k$ mayores quedan al final. $n - 1$ pasadas y $\\tfrac{n(n-1)}{2}$ comparaciones: $O(n^2)$.'),
    t('Selección', 'Busca el mínimo del resto y lo pone en su lugar: $\\tfrac{n(n-1)}{2}$ comparaciones y a lo más $n - 1$ intercambios.'),
    t('Inserción', 'Inserta cada elemento en la parte ya ordenada: $n - 1$ comparaciones si ya está ordenado y $\\tfrac{n(n-1)}{2}$ en el peor caso (orden inverso).'),
  ],
  writing: [
    c('Firmas para un arreglo', 'C:      int f(int a[], int n)\nC++:    int f(const vector<int>& a)\nJava:   static int f(int[] a)\nPython: def f(a):\nRust:   fn f(a: &[i32]) -> i32'),
    c('Firmas para cadenas y matrices', 'Cadena:  C char s[]   C++ string   Java String   Python str   Rust &str\nMatriz:  C/C++ int m[][C]   Java int[][]   Python lista de listas   Rust &[[i32; C]]'),
    t('Casos límite', 'Prueba el arreglo vacío o de un elemento, valores negativos, repetidos, el primero y el último, y el desbordamiento si los números crecen.'),
  ],

  // ─────────────────────────────── Programación 2 ───────────────────────────────
  dynmem: [
    c('Crear y liberar un nodo', 'C:      struct Nodo *p = malloc(sizeof(struct Nodo));   free(p);\nC++:    Nodo *p = new Nodo{3, nullptr};   delete p;\nJava:   Nodo p = new Nodo(3, null);   (el recolector lo libera)\nPython: p = Nodo(3, None)   (se libera solo)\nRust:   let p = Some(Box::new(Nodo { dato: 3, sig: None }));'),
    t('Fuga de memoria', 'Un nodo creado con malloc o new al que ya no apunta nada y que no se liberó: nadie puede usarlo ni liberarlo. Pasa al reasignar el único apuntador a un nodo (p = otro) o al salir de la función sin liberarlo.'),
    t('Apuntador colgante', 'Un apuntador a un nodo ya liberado: usarlo (p->dato) o liberarlo otra vez es un error. Después de free(p), toma lo que necesites antes, o haz p = NULL.'),
    t('NULL', 'NULL (nullptr en C++, null en Java, None en Python y Rust) no apunta a ningún nodo: p->dato con p == NULL detiene el programa. Revisa p != NULL antes de usarlo.'),
  ],
  linked: [
    c('Recorrer una lista', 'C/C++:  for (p = cab; p != NULL; p = p->sig) …\nJava:   for (Nodo p = cab; p != null; p = p.sig) …\nPython: p = cab; while p is not None: …; p = p.sig\nRust:   let mut p = &cab; while let Some(n) = p { …; p = &n.sig; }'),
    c('Insertar al inicio', 'cab = crearNodo(x, cab);   (C)\ncab = new Nodo{x, cab};   (C++)\nreturn new Nodo(x, cab);   (Java)'),
    t('Eliminar un nodo', 'Enlaza el anterior con el siguiente (ant->sig = p->sig) y después libera p. Si es la cabeza, la nueva cabeza es cab->sig. Guarda el enlace antes de free.'),
    t('La nueva cabeza', 'Una función que puede cambiar el primer nodo (insertar al inicio, eliminar el primero, invertir) regresa la nueva cabeza: cab = f(cab, …).'),
  ],

  // ─────────────────────────────── Teoría musical ───────────────────────────────
  reading: [
    t('Notas', 'Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = B. La octava cambia entre ⟪B⟫ y ⟪C⟫: ⟪B3⟫ → ⟪C4⟫. El Do central es ⟪C4⟫.'),
    t('Clave de sol', 'La 2.ª línea es ⟪G4⟫. Líneas: ⟪E4⟫, ⟪G4⟫, ⟪B4⟫, ⟪D5⟫, ⟪F5⟫; espacios: ⟪F4⟫, ⟪A4⟫, ⟪C5⟫, ⟪E5⟫.'),
    t('Clave de fa en 4.ª', 'La 4.ª línea es ⟪F3⟫. Líneas: ⟪G2⟫, ⟪B2⟫, ⟪D3⟫, ⟪F3⟫, ⟪A3⟫; espacios: ⟪A2⟫, ⟪C3⟫, ⟪E3⟫, ⟪G3⟫.'),
    t('Claves de do', 'La línea de la clave es ⟪C4⟫: en 3.ª línea, contralto (líneas ⟪F3⟫, ⟪A3⟫, ⟪C4⟫, ⟪E4⟫, ⟪G4⟫); en 4.ª línea, tenor (⟪D3⟫, ⟪F3⟫, ⟪A3⟫, ⟪C4⟫, ⟪E4⟫).'),
    t('Líneas adicionales', 'Cada línea o espacio sube una nota; el ⟪C4⟫ va en la primera línea adicional debajo de la clave de sol y arriba de la de fa.'),
  ],
  rhythm: [
    t('Figuras (en negras)', 'Redonda 4, blanca 2, negra 1, corchea 1/2, semicorchea 1/4, fusa 1/8, semifusa 1/16.'),
    t('Puntillo y ligadura', 'El puntillo suma la mitad de la figura (doble puntillo: la mitad y la cuarta parte); la ligadura suma las duraciones de las notas ligadas.'),
    t('Compás simple', 'Numerador 2, 3 o 4: número de pulsos; el pulso es la figura del denominador (4 = negra, 8 = corchea, 2 = blanca).'),
    t('Compás compuesto', 'Numerador 6, 9 o 12: pulsos = numerador ÷ 3, y el pulso es una figura con puntillo (en 6/8, dos pulsos de negra con puntillo).'),
    t('Tresillo', 'Tres figuras en el tiempo de dos iguales: tres corcheas de tresillo duran una negra.'),
    f('Duración en segundos', R`t = \frac{60}{\text{pulsos por minuto}} \cdot \text{pulsos}`),
  ],
  intervals: [
    t('Semitonos', '2m 1 · 2M 2 · 3m 3 · 3M 4 · 4J 5 · 4A o 5d 6 · 5J 7 · 6m 8 · 6M 9 · 7m 10 · 7M 11 · 8J 12.'),
    t('Calidad', 'Desde una justa: un semitono más, aumentada; uno menos, disminuida. Desde una mayor: uno menos, menor; dos menos, disminuida; uno más, aumentada.'),
    t('Inversión', 'El número suma 9 (2.ª ↔ 7.ª, 3.ª ↔ 6.ª, 4.ª ↔ 5.ª) y la calidad cambia: M ↔ m, A ↔ d; la justa sigue justa. Los semitonos suman 12.'),
    t('Compuestos', 'Mayores que la octava: se resta 7 al número para el simple (10.ª = 3.ª + 8.ª) y se suman 12 semitonos.'),
    t('Consonancia', 'Perfectas: unísono, 5.ª y 8.ª justas (la 4.ª justa depende del contexto). Imperfectas: 3.ª y 6.ª. Disonantes: 2.ª, 7.ª y los aumentados y disminuidos.'),
    f('Frecuencias', R`f = 440 \cdot 2^{(n - 69)/12}, \qquad \frac{f_2}{f_1} = 2^{k/12}, \qquad \text{cents} = 1200 \log_2 \frac{f_2}{f_1}`, '$n$ es el número MIDI (⟪A4⟫ = 69, ⟪C4⟫ = 60) y $k$ los semitonos.'),
  ],
  scales: [
    t('Mayor', 'T T S T T T S (tono, tono, semitono…). ⟪C⟫ mayor: ⟪C⟫ ⟪D⟫ ⟪E⟫ ⟪F⟫ ⟪G⟫ ⟪A⟫ ⟪B⟫.'),
    t('Menores', 'Natural: T S T T S T T. Armónica: sube el 7.º grado (S entre 7.º y 8.º, 1½ T entre 6.º y 7.º). Melódica: sube 6.º y 7.º al subir y baja como la natural.'),
    t('Grados', 'I tónica, II supertónica, III mediante, IV subdominante, V dominante, VI superdominante, VII sensible (a medio tono de la tónica) o subtónica (a un tono).'),
    t('Modos', 'Desde cada nota de la escala mayor: jónico (I), dórico (II), frigio (III), lidio (IV), mixolidio (V), eólico (VI), locrio (VII).'),
    t('Otras', 'Pentatónica mayor: grados 1, 2, 3, 5, 6. Cromática: los 12 semitonos. Escala de tonos enteros: 6 notas a distancia de tono.'),
  ],
  keys: [
    t('Orden de las alteraciones', 'Sostenidos: ⟪F⟫ ⟪C⟫ ⟪G⟫ ⟪D⟫ ⟪A⟫ ⟪E⟫ ⟪B⟫. Bemoles: ⟪B⟫ ⟪E⟫ ⟪A⟫ ⟪D⟫ ⟪G⟫ ⟪C⟫ ⟪F⟫ (el orden inverso).'),
    t('Tonalidad mayor con sostenidos', 'Un semitono arriba del último sostenido: con ⟪F#⟫ ⟪C#⟫ ⟪G#⟫ es ⟪A⟫ mayor.'),
    t('Tonalidad mayor con bemoles', 'El penúltimo bemol: con ⟪Bb⟫ ⟪Eb⟫ ⟪Ab⟫ es ⟪Eb⟫ mayor (un solo bemol: ⟪F⟫ mayor).'),
    t('Relativa menor', 'Tiene la misma armadura y su tónica está una 3.ª menor abajo (el VI grado): ⟪C⟫ mayor → ⟪A⟫ menor.'),
    t('Círculo de quintas', 'Cada 5.ª justa arriba agrega un sostenido (⟪C⟫, ⟪G⟫, ⟪D⟫, ⟪A⟫, ⟪E⟫, ⟪B⟫, ⟪F#⟫, ⟪C#⟫); cada 5.ª abajo, un bemol (⟪F⟫, ⟪Bb⟫, ⟪Eb⟫, ⟪Ab⟫, ⟪Db⟫, ⟪Gb⟫, ⟪Cb⟫).'),
    t('Homónima', 'Misma tónica, distinto modo: ⟪C⟫ mayor y ⟪C⟫ menor (tres bemoles de diferencia).'),
  ],
  chords: [
    t('Triadas', 'Mayor: 3M + 3m (0-4-7). Menor: 3m + 3M (0-3-7). Disminuida: 3m + 3m (0-3-6). Aumentada: 3M + 3M (0-4-8).'),
    t('Séptimas', 'Dominante: mayor + 7m (0-4-7-10). Mayor con 7M (0-4-7-11). Menor con 7m (0-3-7-10). Semidisminuido ø (0-3-6-10). Disminuido ° (0-3-6-9).'),
    t('Inversiones y cifrado', 'Triada: fundamental (5/3), 1.ª inversión (6), 2.ª inversión (6/4). Séptima: 7, 6/5, 4/3 y 4/2 (o 2). La inversión la da la nota del bajo.'),
    t('Triadas de la escala mayor', 'I, ii, iii, IV, V, vi, vii°: mayores en I, IV, V; menores en ii, iii, vi; disminuida en vii.'),
    t('Triadas de la menor armónica', 'i, ii°, III+, iv, V, VI, vii°.'),
  ],
  harmony: [
    t('Funciones', 'Tónica: I (también vi, iii). Subdominante: IV, ii. Dominante: V, vii°.'),
    t('Cadencias', 'Auténtica: V–I (perfecta si ambos en estado fundamental y la tónica arriba). Plagal: IV–I. Rota o deceptiva: V–vi. Semicadencia: termina en V.'),
    t('Conducción de voces', 'Evita 5.ªs y 8.ªs paralelas (y directas entre voces extremas); la sensible sube a la tónica; la 7.ª del acorde baja por grado conjunto; mueve las voces lo menos posible.'),
    t('Duplicación', 'En estado fundamental duplica la fundamental; nunca dupliques la sensible ni la 7.ª.'),
    t('Registros SATB', 'Soprano ⟪C4⟫–⟪G5⟫, contralto ⟪G3⟫–⟪D5⟫, tenor ⟪C3⟫–⟪G4⟫, bajo ⟪E2⟫–⟪C4⟫; entre soprano y contralto, y entre contralto y tenor, no más de una octava.'),
    t('6/4 cadencial', 'I6/4 sobre el V del bajo, antes del V: se trata como dominante (las voces de 6.ª y 4.ª bajan a 5.ª y 3.ª).'),
  ],
  chromatic: [
    t('Dominantes secundarias', 'V/x es el acorde mayor (o V7) una 5.ª justa arriba de x; vii°/x, la triada disminuida medio tono abajo de x. En ⟪C⟫ mayor: V/V = ⟪D⟫ mayor.'),
    t('Sexta napolitana', '♭II en 1.ª inversión (N6): en ⟪C⟫ mayor o menor, ⟪F⟫–⟪Ab⟫–⟪Db⟫ con ⟪F⟫ en el bajo; va al V (a menudo por el I6/4).'),
    t('Sextas aumentadas', 'Sobre ♭6 en el bajo, con ♯4: italiana (♭6, 1, ♯4), francesa (+ 2), alemana (+ ♭3). Resuelven al V abriendo la 6.ª aumentada a la 8.ª.'),
    t('Modulación', 'A tonalidades vecinas (dominante, subdominante y sus relativas) con un acorde pivote común a las dos y una cadencia en la nueva.'),
    t('Préstamo modal', 'Acordes de la homónima menor en modo mayor: iv, ♭VI, ♭VII, ii°.'),
  ],
  counterpoint: [
    t('Consonancias a dos voces', 'Perfectas: unísono, 5.ª y 8.ª justas. Imperfectas: 3.ª y 6.ª mayores y menores. Disonancias: 2.ª, 7.ª, 4.ª justa (a dos voces), y todo intervalo aumentado o disminuido.'),
    t('Movimientos', 'Paralelo (mismo intervalo), directo (misma dirección, otro intervalo), contrario y oblicuo. A una 5.ª u 8.ª justa se llega por movimiento contrario u oblicuo: nada de paralelas ni directas.'),
    t('Principio y final', 'Arriba del cantus se empieza en 8.ª, 5.ª o unísono; abajo, en 8.ª o unísono. Se termina en 8.ª o unísono sobre la tónica, con la sensible subiendo por grado conjunto.'),
    t('Especies', '1.ª: nota contra nota, todo consonante. 2.ª: dos blancas; la débil puede ser nota de paso. 3.ª: cuatro negras; nota de paso, bordadura o cambiata. 4.ª: síncopas; el retardo se prepara consonante y resuelve bajando un grado.'),
    t('Retardos', 'Arriba del cantus: 7-6, 4-3 y 9-8 (no 2-1). Abajo: 2-3 y 4-5 (no 7-8). La cadencia de la 4.ª especie arriba es un 7-6 sobre el 2.º grado.'),
    t('Melodía', 'Sin notas repetidas ni intervalos aumentados o disminuidos; sin 7.ªs ni saltos mayores que la 8.ª (6.ª solo menor ascendente); tras un salto grande, cambio de dirección; ámbito de una 10.ª como máximo.'),
  ],
  figured: [
    t('Cifras y su acorde', 'Sin cifras: 5/3 (estado fundamental). «6» = 6/3 (1.ª inversión); «6/4» (2.ª inversión). Con 7.ª: «7» = 7/5/3; «6/5» = 6/5/3; «4/3» = 6/4/3; «4/2» o «2» = 6/4/2.'),
    t('Alteraciones', 'Los números cuentan intervalos sobre el bajo con las notas de la armadura. ♯, ♭ o ♮ junto a un número alteran esa nota (♯6); una alteración sola se refiere a la 3.ª (en menor, el ♯ o ♮ del V: la sensible).'),
    t('Duplicaciones', 'De preferencia, la fundamental; en el 6/4, el bajo. Nunca la sensible ni la 7.ª. En un acorde mayor en estado fundamental no se duplica la 3.ª (salvo el VI de la cadencia rota).'),
    t('Disposición', 'Soprano–contralto y contralto–tenor a una octava o menos (el tenor puede alejarse más del bajo). Registros: tenor ⟪C3⟫–⟪G4⟫, contralto ⟪G3⟫–⟪D5⟫, soprano ⟪C4⟫–⟪A5⟫.'),
    t('Enlace', 'Notas comunes en la misma voz y las demás a la nota más cercana. Sin 5.ªs ni 8.ªs paralelas, ni directas entre bajo y soprano; la sensible sube a la tónica y la 7.ª baja por grado conjunto.'),
  ],
  form: [
    t('Frase y período', 'Semifrase (2 compases), frase (4), período = antecedente (termina en semicadencia) + consecuente (termina en cadencia auténtica).'),
    t('Formas', 'Binaria AB, ternaria ABA, rondó ABACA, tema con variaciones; sonata: exposición (tema 1 en la tónica, tema 2 en la dominante o la relativa), desarrollo y reexposición (todo en la tónica).'),
    t('Notas de adorno', 'De paso (entre dos notas por grado conjunto), bordadura (sale y vuelve), apoyatura (salto y resuelve por grado), retardo (preparación, suspensión, resolución), anticipación, escapada.'),
  ],
  ear: [
    t('Intervalos ascendentes', '2m: «Tiburón»; 2M: «Cumpleaños feliz» (2.ª nota a 3.ª); 4J: marcha nupcial; 4A: «Los Simpson»; 5J: «La guerra de las galaxias»; 8J: «Somewhere over the rainbow».'),
    t('Acordes', 'Mayor: brillante, estable. Menor: oscuro. Disminuido: tenso, pide resolver. Aumentado: suspendido, sin reposo. V7: pide ir a la tónica.'),
    t('Cadencias', 'Si el final suena conclusivo es auténtica (V–I) o plagal (IV–I, «amén»); si queda en suspenso, semicadencia; si sorprende, rota (V–vi).'),
    t('Dictado', 'Primero el pulso y el compás, luego el contorno (sube o baja), después las notas largas y los apoyos; canta la tónica como referencia.'),
  ],
};

/** Fórmulas de un tema. */
export const formulasOf = (t: Topic): readonly Formula[] => FORMULAS[t];
