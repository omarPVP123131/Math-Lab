# Temario de Geometría analítica

Licenciatura en Ingeniería en Computación (plan 2019), UAEMéx — Centro Universitario UAEM Valle de Chalco, 1.er semestre.
Se armó con tres fuentes:

- **Guía pedagógica oficial** de la unidad de aprendizaje *Geometría Analítica* (UAEMéx; 3 h teóricas + 1 h práctica, 7 créditos; consecuente: Cálculo II).
- **Primer examen parcial** (agosto–septiembre de 2026): recta, circunferencia y parábola, con gráficas en GeoGebra.
- **Segundo examen parcial** (semestre 2026B, 120 min, 5 ejercicios de 20 puntos): recta en el espacio, producto cruz, plano, planos paralelos y cónicas en $\mathbb{R}^3$.

Objetivo de la materia (guía oficial): analizar curvas y superficies en el plano y en el espacio, en distintos sistemas de coordenadas, con las formas cartesiana y vectorial.

Las marcas indican de dónde viene cada tema: **[P1]** primer parcial, **[P2]** segundo parcial, **[G]** solo la guía oficial (todavía no ha salido en un examen).

## Unidad 1. Conceptos básicos: el plano cartesiano

En Math Lab: temas **La recta**, **La circunferencia**, **La parábola** y **Elipse, hipérbola y ecuación general**.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 1.1–1.3 | Geometría euclidiana, sistema cartesiano, problema fundamental (de la ecuación a la gráfica y de la gráfica a la ecuación) | Distancia entre dos puntos, punto medio y división de un segmento **[P1]** |
| 1.4 | Ecuaciones cartesianas de la recta | Pendiente, ángulo de inclinación ($\tan^{-1} m$), recta por dos puntos, punto-pendiente, forma general, rectas paralelas y perpendiculares **[P1]** |
| 1.4 | Triángulo con vértices dados | Ecuaciones de los lados, longitudes, perímetro, área y ángulos interiores **[P1]** |
| 1.4 / 1.7 | Distancias, ángulos e intersecciones de rectas | Distancia de un punto a una recta, ángulo entre dos rectas, intersección de dos rectas **[G]** |
| 1.5 | Circunferencia | Centro y radio ⇄ ecuación ordinaria y general (completar cuadrados), circunferencia por tres puntos, área y perímetro **[P1]** |
| 1.5 / 1.7 | Circunferencia y recta | Circunferencia tangente a una recta, intersección recta-circunferencia **[G]** |
| 1.5 | Parábola | Vértice, foco, lado recto y directriz a partir de la ecuación; ecuación a partir de sus elementos; forma ordinaria ⇄ general **[P1]** |
| 1.5 | Elipse e hipérbola | Centro, vértices, focos, ejes, excentricidad, lado recto y asíntotas; ecuación a partir de sus elementos **[G]** |
| 1.6 | Ecuación general de segundo grado | Identificar la cónica con el discriminante $B^2 - 4AC$; ángulo de rotación que elimina el término $xy$ **[G]** |
| 1.8 | Software (GeoGebra) | Cada ejercicio trae su gráfica en la solución |

## Unidad 2. Álgebra vectorial

En Math Lab: tema **Vectores**.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 2.1 | Suma, producto por escalar, producto punto y producto cruz | Operaciones, magnitud y producto punto **[G]**; producto cruz **[P2]** |
| 2.2 | Posiciones relativas | Vectores paralelos y perpendiculares, ángulo entre vectores **[G]** |
| 2.4 | Vector unitario, ángulos directores, proyección ortogonal y componente | **[G]** |
| 2.5 | Área de triángulo y paralelogramo, volumen de paralelepípedo | Área con $\lVert \vec{AB} \times \vec{AC} \rVert$ **[P2]**; volumen con el triple producto escalar **[G]** |

## Unidad 3. Ecuaciones paramétricas de curvas en el plano

En Math Lab: tema **Ecuaciones paramétricas**.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 3.1 | Ecuaciones paramétricas y vectoriales de la recta | De dos puntos a paramétricas y de paramétricas a cartesiana **[G]** |
| 3.2 | Ecuaciones paramétricas y vectoriales de las cónicas | Eliminar el parámetro (circunferencia, elipse, parábola, hipérbola) y parametrizar una cónica; circunferencia en un plano $z = k$ y parábola $x = t,\ y = t^2,\ z = 0$ en $\mathbb{R}^3$ **[P2]** |
| 3.3 | Cicloides | Ecuaciones de la cicloide, punto para un valor del parámetro, altura máxima y ancho de un arco **[G]** |

## Unidad 4. Recta y plano en el espacio

En Math Lab: temas **Recta en el espacio** y **El plano**.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 4.2 | Ecuaciones de la recta | Vectorial, paramétricas y simétricas por dos puntos **[P2]** |
| 4.3 / 4.4 | Rectas en el espacio | Posición relativa (paralelas, se cortan, se cruzan), punto de intersección, distancia de un punto a una recta y entre rectas que se cruzan **[G]** |
| 4.1 | Ecuaciones del plano | Plano por un punto y un vector normal (general y paramétricas), plano por tres puntos **[P2]** |
| 4.4 | Distancia de un punto a un plano | **[P2]** |
| 4.3 / 4.4 | Planos paralelos | Normales, comprobar el paralelismo y distancia entre ellos **[P2]** |
| 4.3 | Intersecciones | Ángulo entre planos, recta de intersección de dos planos, punto de intersección de una recta y un plano **[G]** |

## Unidad 6. Sistemas de referencia curvilíneos

En Math Lab (0.46.0): temas **Coordenadas polares** y **Coordenadas cilíndricas y esféricas**. Se adelantó a la unidad 5 porque las superficies se describen mejor una vez que se conocen estas coordenadas.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 6.1 | Coordenadas polares | Polares ⇄ cartesianas (ángulos notables, cuadrantes, representaciones con $r < 0$), distancia entre dos puntos polares (ley de cosenos) y área del triángulo con vértice en el polo **[G]** |
| 6.1 | Ecuaciones polares | Polar ⇄ cartesiana (rectas, circunferencias, cónicas), identificar la cónica, cónicas con foco en el polo $r = \frac{ed}{1 \pm e\cos\theta}$ **[G]** |
| 6.1 | Gráficas polares | Tabular $r = f(\theta)$ y ubicar los puntos en la cuadrícula polar; puntos de intersección de dos curvas polares; identificar rosas, cardioides, caracoles y lemniscatas, con sus simetrías, pétalos y distancia máxima al polo **[G]** |
| 6.2 | Coordenadas cilíndricas y esféricas | Conversión de puntos cartesianas ⇄ cilíndricas ⇄ esféricas **[G]** |
| 6.2 | Superficies en cilíndricas y esféricas | Cilindros, conos, paraboloides, esferas y planos: de cilíndricas o esféricas a cartesianas y al revés; esferas fuera del origen (centro y radio) **[G]** |

## Unidad 5. Superficies y curvas en el espacio

En Math Lab (0.47.0): tema **Superficies cuádricas**, en la unidad «Superficies en el espacio» (antes de las coordenadas curvilíneas en la página de la materia, después de ellas en la guía). Incluye la parametrización de curvas y superficies con coordenadas cilíndricas y esféricas que quedaba pendiente de la unidad 6.

| Guía | Contenido | En Math Lab |
| --- | --- | --- |
| 5.1 | Superficies cuádricas | Identificar esferas, elipsoides, hiperboloides de una y dos hojas, conos, paraboloides elípticos e hiperbólicos y cilindros por su ecuación (canónica, con coeficientes enteros o general, completando cuadrados): eje, semiejes o radio, centro o vértice, y la curva que deja el corte con un plano (traza) **[G]** |
| 5.2 | Cilindros, conos y superficies de revolución | Ecuación de la superficie que genera una curva al girar alrededor de un eje, y al revés (eje y generatriz); cilindros oblicuos y conos a partir de su directriz y su vértice o la dirección de sus generatrices **[G]** |
| 5.3 | Intersecciones | Trazas con planos paralelos a los coordenados; puntos donde una recta corta a una cuádrica; curva en que se cortan dos superficies (plano, radio y proyección sobre el plano $xy$) **[G]** |
| 5.2 / 6.3 | Parametrización | Elipses de un plano, cilindros y gráficas $z = f(x, y)$; esferas, elipsoides, conos y paraboloides con coordenadas esféricas o cilíndricas; la curva en que se cortan dos superficies **[G]** |

No están 3.4–3.6 (reducción de la ecuación general con vectores, reparametrizaciones y parametrización de regiones), 4.5 (reparametrización de rectas y planos) ni la parametrización de sólidos de la unidad 5.

## Bibliografía de la guía oficial

Básica: Arcos (2011), *Geometría analítica para estudiantes de ingeniería*; Larson (2014), *Cálculo, tomo II*; Lehmann (2013), *Geometría analítica*; Schaum (2013), *Fórmulas y tablas de matemática aplicada*; Stewart (2016), *Cálculo de una variable*.
Complementaria: Haaser, LaSalle y Sullivan (1979), *Análisis matemático 1 y 2*; Lehmann (2015), *Geometría analítica*; Khan Academy.
