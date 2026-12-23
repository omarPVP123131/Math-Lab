# Math Lab

[![CI](https://github.com/omarPVP123131/Math-Lab/actions/workflows/ci.yml/badge.svg)](https://github.com/omarPVP123131/Math-Lab/actions/workflows/ci.yml)
![Versión](https://img.shields.io/badge/versión-0.88.0-4f46e5)
![Licencia](https://img.shields.io/badge/licencia-AGPL--3.0-blue)
[![Sitio](https://img.shields.io/website?url=https%3A%2F%2Fmath-lab-iota.vercel.app&label=sitio&up_message=en%20l%C3%ADnea&down_message=sin%20servicio)](https://math-lab-iota.vercel.app)

**Abrir la aplicación: [math-lab-iota.vercel.app](https://math-lab-iota.vercel.app)**

<p align="center">
  <img src="docs/img/captura-escritorio.png" alt="Math Lab en escritorio: ejercicio «De comprensión a extensión» resuelto, con la respuesta calificada como correcta" width="68%" />
  &nbsp;
  <img src="docs/img/captura-movil.png" alt="Math Lab en un teléfono, con tema oscuro: ejercicio de raíces n-ésimas" width="24%" />
</p>

**Math Lab es una plataforma libre y gratuita para practicar materias de bachillerato y universidad:** matemáticas, programación, música y más. Genera ejercicios ilimitados en cuatro niveles, califica las respuestas al instante con aritmética exacta (o compilando y ejecutando el código) y explica cada ejercicio con pistas graduales y soluciones paso a paso. Funciona en el navegador, sin cuenta y sin conexión, y también desde la terminal o un agente de IA.

Materias disponibles (el contenido detallado está en [Contenido](#contenido) y la lista completa de tipos de ejercicio, en el [catálogo](docs/catalogo.md), que se genera a partir del código):

| Materia | Qué se practica |
|---|---|
| [Álgebra superior](#álgebra-superior) | Conjuntos, relaciones, funciones, progresiones, binomio de Newton, inducción, números complejos y polinomios |
| [Cálculo](#cálculo) | Dominio, límites, derivadas y sus aplicaciones, integrales y técnicas de integración |
| [Geometría analítica](#geometría-analítica) | Recta, circunferencia y cónicas, vectores, recta y plano en el espacio, superficies y otros sistemas de coordenadas |
| [Introducción a la programación](#introducción-a-la-programación) | Programar desde cero con pseudocódigo: algoritmos, datos, decisiones, ciclos y subprocesos |
| [Programación 1](#programación-1) | Leer y escribir programas en C, C++, Java, Python y Rust |
| [Programación 2](#programación-2) | Estructuras de datos y programación orientada a objetos en los mismos cinco lenguajes |
| [Programación 3](#programación-3) | Orientación a objetos avanzada (clases abstractas e interfaces, excepciones, genéricos, listas, mapas y conjuntos, patrones de diseño) y estructuras de datos avanzadas (complejidad de algoritmos, tablas hash, montículos, grafos y ordenamientos avanzados) |
| [Teoría musical](#teoría-musical) | Lectura, ritmo, intervalos, escalas, acordes, armonía y oído, con pentagrama y sonido |

Además: simulacro de examen, calculadora exacta, graficadora compatible con GeoGebra, formulario y glosario de notación. Es software libre (AGPL-3.0), sin servidor ni anuncios.

**Para quién es:** estudiantes que preparan un examen o aprenden por su cuenta, desde quien nunca ha programado hasta quien estudia una carrera; docentes que necesitan ejercicios con solución para clase o tareas (cada ejercicio tiene un enlace reproducible); y agentes de IA que necesitan ejercicios verificables.

Funciona por completo en el cliente: la versión web es un sitio estático, sin servidor ni cuentas reales (el inicio de sesión es una demostración, véase más abajo), y el [modo sin interfaz](#modo-sin-interfaz) permite que personas, scripts y agentes de inteligencia artificial utilicen todas sus funciones desde la terminal, mediante JSON-RPC o a través del Model Context Protocol (MCP).

## Características

- **Organizada por materias**, con una página de inicio breve (materias con su progreso, «Continuar donde te quedaste» y el simulacro), una página por materia con sus temas agrupados por unidad, un panel lateral con la materia actual (y búsqueda en todas) y la ruta de cada ejercicio.
- **Simulacro de examen:** preguntas de varios temas con tiempo límite, sin pistas ni soluciones hasta entregar, calificación de 0 a 10 con la revisión de cada pregunta, historial y versión para imprimir o guardar en PDF con su clave de respuestas. El enlace determina el examen, así que se puede compartir.
- **Ejercicios ilimitados y reproducibles.** Cada ejercicio se determina por la terna `tipo/dificultad/semilla`, que forma parte de la dirección y puede compartirse.
- **Verificación exacta.** Racionales de precisión arbitraria, radicales y ángulos notables. La comparación numérica solo se utiliza cuando no existe forma exacta, y la interfaz lo indica.
- **Retroalimentación precisa.** Distingue entre respuestas correctas, correctas en una forma no pedida, incompletas e incorrectas, y explica el motivo.
- **Glosario de notación** por tema, con los símbolos del ejercicio actual destacados, los símbolos que cambian de significado según el tema y las abreviaturas; también en el modo sin interfaz y en [docs/glosario.md](docs/glosario.md).
- **Programación en C, C++, Java, Python y Rust:** el mismo programa en cada lenguaje, con pestañas y resaltado de sintaxis (Python y Rust, cuando significan lo mismo); la salida se escribe tal cual y se califica línea por línea, la solución incluye tablas de rastreo y un rastreo paso a paso como en un depurador (la línea que se ejecuta, la pila de llamadas, los arreglos, los apuntadores y la salida, con barras animadas en los ordenamientos) junto al diagrama de flujo del programa y el árbol de llamadas, que siguen la ejecución, y las funciones que escribe el alumno se califican con casos de prueba. Las respuestas se comprueban compilando y ejecutando los programas con gcc, g++, Java, python3 y rustc.
- **Teoría musical con pentagrama y sonido:** pentagramas dibujados en SVG (las ocho claves, armaduras, compases, figuras, acordes y líneas adicionales), un campo de notas con botonera, clic en el pentagrama o un teclado de piano que dibuja lo escrito, una página de instrumentos (piano que escribe en el pentagrama, intervalos para oír y afinar, metrónomo con acentos por compás), audio sintetizado en el navegador para el entrenamiento auditivo y los nombres de las notas a elección: Do, Re, Mi… o C, D, E…
- **Calculadora y formulario:** calculadora exacta (`#calculadora`, o Alt+C desde un ejercicio) con fracciones, radicales, complejos, múltiplos de π, grados o radianes, vectores y variables, más herramientas por materia (raíces de polinomios, límites por tabla, sistemas de ecuaciones, bases y desbordamiento, frecuencias de notas…); y un formulario con las fórmulas de cada tema (Alt+F).
- **Graficadora propia** (`#graficadora`) con sintaxis compatible con GeoGebra: funciones, ecuaciones en x, y, puntos que se arrastran, deslizadores, vectores, curvas paramétricas, rectas y planos en el espacio, tangentes, derivadas, extremos, raíces, intersecciones, integrales y sumas de Riemann. Botones «Abrir en GeoGebra» y «Copiar para GeoGebra» (copian los comandos; no se incluye código de GeoGebra) y «Abrir en la graficadora» en cada gráfica de las soluciones.
- **Ejercicios en los que se grafica:** arrastrar los puntos de una recta, circunferencia o parábola, esbozar f′ o f, trazar tangentes, marcar extremos y dibujar sumas de Riemann, calificados con crédito parcial; y leer ecuaciones a partir de una gráfica.
- **Diagramas de Venn interactivos:** leer la región sombreada, sombrear una expresión con clic o con casillas accesibles y contar elementos por regiones.
- **Relaciones de equivalencia** con grafos dirigidos: propiedades con contraejemplos, clausuras explicadas paso a paso, clases y conjunto cociente.
- **Funciones** con diagramas sagitales y respuestas en forma de intervalo, comparadas de forma exacta: (−∞, 1) ∪ (1, ∞) y ℝ ∖ {1} valen lo mismo.
- **Soluciones paso a paso** con revelado progresivo y diagramas de Venn, grafos y diagramas sagitales generados.
- **Editor matemático** con validación de sintaxis en tiempo real y un teclado virtual propio que funciona en dispositivos táctiles y dentro de marcos incrustados.
- **Práctica mixta, repaso de los tipos con más fallos, progreso e historial**, almacenados únicamente en el navegador y exportables a un archivo que también lee el modo sin interfaz.
- **Modo sin interfaz** para terminal, JSON-RPC 2.0 y MCP, en un único archivo sin dependencias.
- **Páginas de ejercicios resueltos** por tema (`/ejercicios/`), estáticas y generadas en la compilación con un ejemplo resuelto de cada tipo, para buscadores y para compartir; incluidas en `sitemap.xml`.
- **Medición anónima de visitas** con Vercel Web Analytics (sin cookies ni datos personales; respeta «No rastrear»), solo en el sitio publicado.
- **Uso sin conexión** desde la primera visita (incluidas las bibliotecas y sus fuentes), aviso de versiones nuevas e instalación como aplicación web progresiva.
- **Cabeceras de seguridad** con una política de contenido (CSP) limitada al propio sitio: no se carga nada de otros dominios.
- **Accesible** con teclado y con lector de pantalla: anuncios de resultados, pistas y pasos, lectura en español de las fórmulas, objetivos táctiles de 44 px y cero infracciones de axe (WCAG 2.2 AA). Véase [accesibilidad](docs/accesibilidad.md).
- **Vistas previas al compartir** (Open Graph y Twitter) y contenido legible sin JavaScript, con la lista de temas generada a partir del catálogo.
- **Coste de operación nulo:** sin dependencias de ejecución; KaTeX y MathLive se sirven desde el propio sitio con integridad verificada.

## Contenido

### Álgebra superior

| Tema | Tipos de ejercicio |
|---|---|
| Números complejos | Operaciones en forma binómica, división, potencias de i, forma polar y exponencial, potencias (De Moivre), raíces n-ésimas, ecuaciones en ℂ; en el plano complejo (respuesta graficada): conjugado, sumas y productos, forma polar con cuadrícula polar y las raíces como polígono regular |
| Álgebra de conjuntos | Conjuntos por extensión y por comprensión (conversión en ambos sentidos, igualdad e inclusión), operaciones con conjuntos, simplificación con leyes, identidades, diagramas de Venn (leer, sombrear y contar por regiones), cardinalidad e inclusión-exclusión, producto cartesiano y conjunto potencia |
| Relaciones de equivalencia | Propiedades reflexiva, simétrica y transitiva (con grafos, matrices, pares y reglas), clausuras (pares mínimos que faltan), clases de equivalencia y conjunto cociente |
| Progresiones | Progresión aritmética: término general, posición de un término, sumas, número de términos, medios e incógnitas. Progresión geométrica: término general con potencias de n, términos a partir de otros dos, cotas con logaritmos, sumas finitas e infinitas, decimales periódicos, series con Σ, medios geométricos, interés compuesto, ahorro periódico, pelota que rebota y problemas mixtos con progresiones aritméticas. Progresión armónica: término general como fracción en n, términos a partir de otros dos, la propiedad aₚ = q, a_q = p, incógnitas, cotas, medios armónicos, medias aritmética, geométrica y armónica, velocidad media, sumas telescópicas y series |
| Teorema del binomio | Números combinatorios (valores, regla de Pascal, ecuaciones con factoriales y con números combinatorios, sumas de filas y columnas del triángulo, identidades, coeficientes consecutivos en una razón), término general (un término concreto, el coeficiente de una potencia de x, término independiente, términos centrales, productos de binomios, el mayor coeficiente), desarrollos completos (también con raíces y valores exactos como 99⁵) y problemas (suma de coeficientes, restos y últimas cifras, coeficientes en progresión aritmética, incógnitas en el binomio) |
| Inducción matemática | Demostraciones por partes (caso base, hipótesis, paso inductivo y conclusión, con calificación parcial): fórmulas de sumas (potencias, geométricas, con i·rⁱ, telescópicas), divisibilidad (aⁿ + cn + e, dos bases, nᵖ − n), desigualdades con el primer n desde el que se cumplen (2ⁿ > n², n! > aⁿ, Bernoulli) y sucesiones recurrentes de primer y segundo orden (inducción fuerte) |
| Polinomios | División (Ruffini, división larga, divisores no mónicos, coeficientes para que sea exacta), teoremas del residuo y del factor (exponentes grandes, parámetros, residuos entre divisores de grado 2), raíces racionales y factorización (raíces fraccionarias, irracionales, complejas y múltiples), relaciones de Cardano-Vieta (expresiones simétricas, raíces en progresión, raíces transformadas) y raíces complejas conjugadas (completar raíces, polinomio de menor grado, coeficientes desconocidos) |
| Funciones | Dominio, codominio y rango; imagen y preimagen de elementos, subconjuntos e intervalos; inyectiva, sobreyectiva y biyectiva. Funciones finitas (diagramas sagitales, tablas y pares) y funciones reales afines, cuadráticas y racionales |

### Cálculo

| Tema | Tipos de ejercicio |
|---|---|
| Dominio y límites | Dominio natural (raíces cuadradas, denominadores y logaritmos; desigualdades lineales, tablas de signos y uniones de intervalos), límites 0/0 por factorización (Ruffini, diferencias de potencias, raíces dobles), límites 0/0 con radicales (conjugado en el numerador, en el denominador o en ambos) y derivada en un punto por definición (polinomios, funciones racionales y raíces) |
| Reglas de derivación | Regla del producto con exponenciales p(x)·e^{g(x)}, regla del cociente con ln x (incluidos cocientes donde los logaritmos se cancelan), regla de la cadena en potencias con exponente entero, negativo o fraccionario (raíces), exponenciales de base a (2^{x² − x}, bases fraccionarias, a^{√(x² + k)}) y logaritmos de productos, cocientes y raíces con su dominio. Las respuestas son funciones de x, aceptadas en cualquier forma equivalente; esbozar la gráfica de f′ a partir de la de f (se colocan sus alturas) |
| Aplicaciones de la derivada | Recta tangente (y normal) a polinomios, productos con eˣ y ln x, raíces y cocientes; puntos críticos con su clasificación (máximos, mínimos y puntos críticos que no son extremos), intervalos de crecimiento y concavidad y puntos de inflexión en cúbicas, bicuadradas y polinomios con raíces dobles; optimización de tanques abiertos o cerrados de base cuadrada o rectangular, con volumen fijo y mínimo material o mínimo peso con chapas de distinto peso, y de tanques cilíndricos abiertos, con resultados exactos con raíces cúbicas simplificadas; trazar en la gráfica la recta tangente o la normal y marcar los máximos, mínimos y la inflexión; leer la gráfica de f′ (crecimiento, extremos, concavidad e inflexiones de f, con f′ polinómica o formada por segmentos) |
| Integral definida | Sumas de Riemann de polinomios con extremos derechos, izquierdos o puntos medios (Δx, los puntos xᵢ en función de i, cada término, la suma con Σ y su valor exacto) y, con n cualquiera, Rₙ cerrada con las fórmulas de Σi, Σi², Σi³ y su límite; integrales definidas de polinomios, raíces y potencias negativas, 1/x (con ln), exponenciales y valores absolutos partidos en sus raíces; derivada de una integral con el teorema fundamental (límite superior x, una función de x o los dos límites variables, con la regla de la cadena); área entre dos curvas con sus puntos de corte (enteros o irracionales), la curva de arriba y, cuando se cruzan, el área total frente a la integral con signo; dibujar los rectángulos de una suma de Riemann colocando sus alturas y esbozar f a partir de la gráfica de f′ y un punto (con f′ polinómica o formada por segmentos, con áreas con signo); integrales definidas leídas en la gráfica de f con áreas de trapecios, triángulos y semicírculos (con signo, área total, límites invertidos y linealidad) |
| Técnicas de integración | Sustitución en integrales indefinidas (potencias enteras, negativas y fraccionarias de u, 1/u con ln, e^u, cos u y sen u; u polinómica, ln x, cos x, sen x o eˣ + b) y definidas con cambio de límites; integración por partes (polinomio por exponencial, seno o coseno, repetida y con el método tabular; polinomio por ln x; e^{ax}·sen bx y e^{ax}·cos bx, donde la integral reaparece; definidas en [0, 1] y [1, e]); potencias de tangente y secante (tanⁿx·sec²x, secⁿx·tan x, tanⁿx con la identidad tan²x = sec²x − 1, tanᵐx·secⁿx con potencia par de la secante o impar de la tangente, y definidas en [0, π/4] y [0, π/3]). Cada ejercicio pide también el método: la u, la elección de u y dv o la estrategia |

Con este tema, todas las preguntas de los tres exámenes de Cálculo tienen ejercicios (véase la [hoja de ruta](docs/hoja-de-ruta.md#cálculo-y-geometría)).

### Introducción a la programación

Para quien empieza desde cero, antes de Programación 1. Los algoritmos se escriben en **pseudocódigo** (`Algoritmo`, `Definir`, `Leer`, `Escribir`, `<-`), con pestañas que muestran el mismo programa en C, C++, Java, Python y Rust; el pseudocódigo y las cinco versiones salen del mismo programa, el que se ejecuta para calificar. El temario completo está en el [temario de la Introducción](docs/temario-introduccion.md).

| Tema | Tipos de ejercicio |
|---|---|
| Algoritmos | Entrada, proceso y salida de un problema de la vida diaria (qué dato sobra o falta, qué algoritmo lo resuelve); ordenar las líneas revueltas de un algoritmo (vale cualquier orden que funcione, y si no, se explica qué regla rompe); seguir un algoritmo con los datos que teclea el usuario, con tabla de valores y rastreo paso a paso |
| Datos y sistemas numéricos | Conversiones entre binario, octal, decimal y hexadecimal; bits y bytes (cuántos valores caben, valor máximo, complemento a dos); tipos de dato y caracteres ASCII |
| Variables, asignación, entrada y salida | El valor final de cada variable después de una serie de asignaciones (contadores, acumuladores, intercambio con variable auxiliar, datos leídos del teclado); qué escribe exactamente el programa en pantalla; errores típicos (nombres inválidos, tipos que no corresponden, la línea con el error) |
| Operadores y expresiones | Evaluar una expresión una operación a la vez (precedencia, paréntesis, división entera con `trunc` y residuo con `MOD`); condiciones verdaderas o falsas con `Y`, `O` y `NO` y la condición que dice una frase; escribir una fórmula en una sola línea y al revés |
| Diagramas de flujo | Los símbolos (óvalo, paralelogramo, rectángulo y rombo), cuál está mal dibujado y cuántos caminos tiene un diagrama; qué escribe el algoritmo de un diagrama con los datos dados (la solución resalta el camino recorrido); del diagrama al pseudocódigo: el símbolo vacío, cada rama del Si, la condición contraria y huecos con decisiones anidadas |
| Decisiones | Qué escribe un algoritmo con `Si`, `SiNo`, `Si` anidados y `Segun`, decisión por decisión y con el camino resaltado en el diagrama de flujo; con qué datos se llega a una rama (y la condición equivalente); completar la condición que hace lo que se pide (límites, `MOD`, rangos con `Y` y `O`, año bisiesto, desigualdad del triángulo, De Morgan) |
| Estructuras de repetición | Cuántas vueltas da un ciclo `Para`, `Mientras` o `Repetir` (límites, `Con Paso`, ciclos anidados); qué escribe un ciclo con los datos dados, con su prueba de escritorio; completar un contador o un acumulador, su valor inicial, la condición o el límite |
| Subprocesos | Qué escribe un algoritmo con funciones y subprocesos, con la tabla de llamadas; qué valor recibe cada parámetro (por posición, paso por valor) y cuál llamada está bien escrita; completar la fórmula, la llamada o el ciclo de un subproceso |
| Del pseudocódigo al lenguaje | En el lenguaje que se elija (las opciones cambian con la pestaña): la línea que traduce una instrucción del pseudocódigo (`Escribir`, `Leer`, condiciones, el encabezado de un `Para`); la línea con el error típico de cada lenguaje (`=` por `==`, el `;` o los dos puntos, la sangría en Python, `/` en Python, `scanf` sin `&`); traducir una función, con lo que falta como comentarios en la plantilla |
| Primeros programas | Escribir funciones cortas con una fórmula, con decisiones y con ciclos en el lenguaje que se elija, calificadas con casos de prueba; la plantilla trae los pasos (Básico y Normal), una pista (Intermedio) o solo la firma (Difícil) |

### Programación 1

Cada ejercicio muestra el mismo programa en C, C++ y Java (con pestañas; la elección se recuerda) y su salida es la misma en los tres; desde 0.29.0 también en Python y desde 0.30.0 en Rust cuando el programa da la misma salida y compila (si no, la pestaña explica por qué). Desde 0.36.0, en los ejercicios de completar el hueco (el encabezado de un ciclo, el caso base, la condición) las opciones, el listado y la solución también se escriben en el lenguaje de la pestaña. Los programas se compilan y ejecutan con gcc, g++, Java, python3 y rustc en la integración continua para comprobar las respuestas.

| Tema | Tipos de ejercicio |
|---|---|
| Tipos, operadores y expresiones | Evaluar expresiones enteras (precedencia, división entera y residuo con negativos, paréntesis), tipos y conversiones (`int` y `double`, `(int)`, división entera antes de guardar en un `double`) y asignaciones e incrementos (`+=`, `x++` frente a `++x`, intercambios) |
| Estructuras de decisión | if, else if y else (cadenas con ramas inalcanzables, ifs separados que modifican variables, anidados con `&&`, `\|\|` y `!`), operadores lógicos (verdadera o falsa por condición, precedencia de `&&` sobre `\|\|`, De Morgan, cortocircuito con `++` dentro de la condición) y switch (con y sin break, etiquetas agrupadas, `default` en medio, dentro de un `for`) |
| Ciclos | Conteo de iteraciones (paso constante, ciclos que bajan, multiplican o dividen, anidados con límites que dependen del externo), rastreo de algoritmos (sumas parciales, factoriales, dígitos, Euclides, Collatz, potencias, do-while, break y continue), ciclos anidados que dibujan patrones y completar el encabezado de un for entre errores típicos |
| Funciones y recursión | Llamadas y valor de retorno (funciones con y sin ciclos, llamadas anidadas, funciones que llaman a otras, void), paso por valor y alcance (el intercambio que no intercambia, variables locales con el mismo nombre), recursión (valor devuelto con tabla de llamadas, imprimir antes o después de la llamada, dos llamadas recursivas) y completar una función (caso base o paso recursivo) |
| Arreglos y cadenas | Recorridos de arreglos (suma, máximo, sumas acumuladas, invertir en el lugar, una pasada de burbuja) con el arreglo rastreado vuelta a vuelta, índices válidos (elegir el encabezado del for; índices fuera de rango en cada lenguaje), arreglos como parámetros (se modifican, a diferencia de los int) y cadenas y caracteres (longitud, palíndromos, cifrado César, dígitos a número, frecuencias) |
| Matrices | Llenar matrices (fórmulas, identidad, triangulares, Pascal, caminos), recorridos (filas y columnas, diagonales, triángulos, transponer, producto, rotar), condiciones sobre índices (elegir la que dibuja una figura) y matrices como parámetros (`int m[][3]` frente a `int[][] m`) |
| Apuntadores y referencias | Apuntadores (`*p`, cambiar a dónde apunta, comparar e intercambiar apuntadores, `*(p + i)`) con tabla de memoria, paso por referencia (`int *x` en C, `int &x` en C++, arreglo de un elemento en Java: intercambio, dos resultados, alias), arreglos y alias (asignar no copia, reasignar un parámetro) y funciones con arreglos y resultados por referencia |
| Estructuras y clases | Copia y alias de estructuras (`struct Punto q = p;` copia; `Punto q = p;` en Java no), con tabla de objetos; arreglos de estructuras (aprobados y promedio, máximo de `precio * cantidad`, ordenar registros completos), estructuras como parámetros (por valor frente a por referencia) y clases con métodos (cuentas con depósitos, retiros y transferencias; contadores) |
| Búsqueda y ordenamiento | Búsqueda lineal (con y sin `break`, funciones que devuelven −1, el `else return -1` dentro del ciclo, arreglos ordenados con cortocircuito), búsqueda binaria con la tabla de `lo`, `mid` y `hi` (valor ausente y dónde iría, primera aparición con repetidos), ordenamiento paso a paso (burbuja, selección e inserción; salida temprana, arreglos paralelos) y completar el algoritmo (la comparación, la condición del `while` de la inserción, una línea de la búsqueda binaria) |
| Escritura de programas | El alumno escribe la función en C, C++, Java, Python o Rust y se ejecuta con casos de prueba en el navegador, sin servidor: funciones numéricas (mayor, año bisiesto, dígitos, factorial, MCD, primos, números perfectos, Fibonacci, Collatz, capicúas, combinaciones), patrones impresos (tablas, triángulos, pirámides, cuadrados huecos, tablero, X, triángulo de Floyd), funciones con arreglos (suma, máximo, promedio, posición del máximo, ¿está ordenado?, invertir y rotar en el lugar, ordenar, segundo mayor, el más frecuente, búsqueda binaria, suma consecutiva máxima), funciones con cadenas (contar letras, vocales o dígitos, primera y última posición, palíndromo, palabras, convertir a entero, anagramas, comparar como `strcmp`), funciones con matrices (sumas por renglón y columna, máximo, traza y diagonales, borde, multiplicar, simétrica, triangular, cuadrado mágico, transponer, puntos silla), funciones con estructuras (por valor, por referencia y arreglos de estructuras: área, horas, mover un punto, aprobados, inventario, el mejor alumno, buscar por código, ordenar por nota) y funciones recursivas (factorial, potencia, dígitos, MCD, Fibonacci, binario, sobre arreglos, palíndromos, combinaciones, Torres de Hanói; se exige la recursión) |

Las respuestas son la salida exacta del programa (los espacios al final de una línea no cuentan; si solo fallan espacios o saltos de línea, la respuesta es parcial), los valores finales de las variables o una opción, con tablas de rastreo y de llamadas en la solución y el rastreo paso a paso del programa: avanzar, retroceder o reproducir instrucción por instrucción viendo la línea actual, los marcos de la pila, los arreglos y las referencias. Junto al código, el diagrama de flujo de la función que se ejecuta (escrito con las líneas del lenguaje elegido) resalta el símbolo actual y la rama que se toma, y con varias llamadas el árbol de llamadas crece paso a paso y muestra lo que devuelve cada una; se ven lado a lado o en pestañas.

En **Escritura de programas** la respuesta es código: un editor con la firma ya escrita en cada lenguaje (Tab sangra, Enter conserva la sangría y Ctrl + Enter verifica). El código se analiza y se ejecuta con todos los casos de prueba; un error de compilación se indica con su línea y columna, y una prueba que falla muestra la llamada, el resultado esperado y el obtenido (también para los ciclos que no terminan, los índices fuera del arreglo y la recursión sin caso base). Se admite el subconjunto común de los lenguajes: `int` y `boolean`/`bool`, arreglos y matrices de `int` (`int m[][C]`, `int[][]`, listas de listas, `&[[i32; C]]`), cadenas que se leen carácter por carácter (`char s[]`, `string`, `String`, `str`, `&str`) y variables `char`, `if`, `while`, `do-while`, `for`, funciones auxiliares, recursión e impresión con `printf`, `cout` o `System.out`.

### Programación 2

Sigue a Programación 1 con estructuras de datos y, después, programación orientada a objetos; una unidad por versión, de la 1 a la 7, donde se cierra (temario y decisiones en el [temario de Programación 2](docs/temario-programacion2.md)). Lo que sigue está en Programación 3. Cada programa está en C, C++, Java y Python y, cuando el código es idiomático, en Rust con `Option<Box<Nodo>>` (si no, la pestaña explica por qué). En la solución y en el rastreo paso a paso, el **montón** se dibuja como cajas (los nodos) y flechas (los enlaces y los apuntadores), con las fugas en rojo y los apuntadores colgantes aparte; los árboles se dibujan como árbol y, en un recorrido, se marcan el nodo de la llamada actual, las llamadas que esperan y el orden de visita. Con archivos, cada archivo se muestra como una hoja con sus renglones, el que sigue al leer, lo que espera en el búfer y quién lo tiene abierto; un archivo binario, como una tabla con un renglón por registro (sus bytes y sus campos) y la posición de quien lo lee.

| Tema | Tipos de ejercicio |
|---|---|
| Memoria dinámica | Qué imprime un programa que crea nodos, copia apuntadores y cambia datos o enlaces (alias: dos apuntadores al mismo nodo); cómo queda la memoria después de unas instrucciones (a qué apunta cada apuntador y qué nodos ya no tienen ninguno), con trampas como olvidar que el nodo viejo sigue ahí; qué error de memoria tiene un programa: ninguno, usar un nodo liberado, liberar dos veces, una fuga o leer un campo con `NULL` |
| Listas enlazadas | Recorrer una lista (imprimir, sumar, contar, funciones que la leen o cambian cada nodo, comparar con el siguiente, buscar la posición, insertar después de la cabeza); operaciones que regresan la nueva cabeza (insertar al inicio, al final y en orden, eliminar el primero o un dato, invertir), con la trampa de cada error típico; escribir funciones sobre listas (longitud, suma, contiene, máximo, contar, posición, sumar a todos, insertar al inicio y al final, eliminar, invertir…) calificadas con casos de prueba |
| Pilas y colas | Qué imprime un programa con una pila o una cola hecha con arreglo, circular o con lista enlazada (convertir a binario con una pila, pasar una pila a otra); completar la línea que falta en `push`, `pop`, `encolar` o `desencolar`, con las opciones escritas en el lenguaje de la pestaña; escribir funciones de pilas y colas enlazadas (cima, tamaño, pop, encolar, fondo, vaciar…) |
| Aplicaciones de pilas y colas | Símbolos balanceados (el primer error y por qué), evaluar notación posfija y pasar de infija a posfija, simular una fila (cajero en orden de llegada y planificación por turnos con quantum) |
| Recursión en listas | Qué imprime una función recursiva sobre una lista (antes o después de la llamada), completar la línea que falta y escribir funciones recursivas sobre listas |
| Divide y vencerás y vuelta atrás | Búsqueda binaria, máximo y suma por mitades, potencia rápida, mergesort y quicksort con la tabla de llamadas; cadenas, subconjuntos, permutaciones y combinaciones por vuelta atrás; escribir la función recursiva |
| Árboles binarios | Recorridos (preorden, inorden, posorden, por niveles) y funciones que cuentan, suman o miden el árbol; completar la función y escribir funciones con árboles |
| Árboles binarios de búsqueda | Insertar, buscar y eliminar (por el sucesor) con el árbol después de cada operación; completar la función y escribirla |
| Archivos de texto | Qué imprime un programa que lee un archivo (con la cantidad en el primer renglón, hasta el final, registros de varios números, escribir y volver a leer); qué contiene un archivo al terminar (`"w"` y `"a"`, copiar algunos registros, varias aperturas); qué error tiene un programa con archivos (un archivo que no existe, leer de más, leer antes de cerrar, borrar con `"w"`); registros con un nombre y calificaciones (filtrar, buscar un nombre sin confundirlo con otro que empieza igual, la mayor calificación con empate, escribir promedios); escribir funciones que leen y escriben archivos, calificadas con casos de prueba que crean los archivos (sumar, copiar los que cumplen una condición, los nombres de los aprobados, agregar al final con `"a"`, repartir en dos archivos) |
| Archivos binarios | Solo C y C++: escribir y leer estructuras completas con `fwrite` y `fread`, leer un registro con `fseek`, modificarlo en su lugar con `"r+b"` y la trampa de `while (!feof(f))`; `sizeof`, `ftell`, `SEEK_SET`, `SEEK_CUR` y `SEEK_END`, y un `fseek` a la mitad de un registro; qué error tiene un programa (falta `sizeof`, no regresar antes de escribir, borrar con `"wb"`, `feof`) |
| Clases y objetos | Clases con constructor propio y métodos en C++, Java, Python y Rust (`struct` con `impl`; C no tiene clases y la pestaña lo explica): qué imprime un programa con objetos (cuentas, tanques, contadores, rectángulos), referencias al mismo objeto (`Cuenta &r = a;`, `r = a`) frente a otro objeto creado con el constructor, y métodos que reciben otro objeto; cómo quedan los atributos de cada objeto; qué error tiene un programa (falta `this` en el constructor, un atributo sin valor, un método con `null`, dos variables que son el mismo objeto) |
| Encapsulamiento | Un atributo privado con getter y un setter que valida, en C++ (`private:`), Java (`private int`), Python (`self.__saldo`, con una nota sobre lo que hace Python y `@property`) y Rust (la estructura en un `mod`, con `pub` en lo que se usa desde fuera): qué imprime un programa cuyo setter rechaza los valores no válidos (cuentas, termostatos, calificaciones, volúmenes), con el constructor y los métodos usando el setter; la instrucción que falta en el setter, su condición o un método; qué error tiene un programa (usa el atributo privado fuera de la clase, el setter no valida, el constructor se salta el setter, falta `this` en el setter) |
| Herencia | Una clase base con atributos protegidos y clases hijas que llaman a su constructor y redefinen un método, en C++ (`: public`, `virtual`, `Cuenta::retira`), Java (`extends`, `super`, `@Override`) y Python (`class Ahorro(Cuenta)`, `super()`): qué imprime un programa con cuentas, empleados o contadores, con métodos heredados y redefinidos y un método de la base que llama al redefinido (enlace dinámico); la llamada que falta a la base o a su constructor; qué error tiene un programa (el método se llama a sí mismo, usa un atributo privado de la base, no redefine por otro nombre, el constructor no llama al de la base) |
| Polimorfismo | Referencias del tipo de la base a objetos de las hijas, en C++ (`Cuenta &x`, `Cuenta *p = &b;`, `Cuenta *cs[] = {&a, &b};`), Java y Python: qué imprime un programa con una función, una variable y un arreglo de la base; de qué clase es la versión que se ejecuta en cada llamada; y lo propio de C++: un método sin `virtual` y un objeto que se pasa por valor y pierde la parte de la hija; escribir una clase hija (su constructor con la base y el método redefinido) en C++, Java o Python, calificada con pruebas que usan variables de la base |

Los programas en C y C++ de este tema se verifican además con AddressSanitizer: sin errores de memoria y, salvo donde la fuga es parte del ejercicio, sin fugas.

### Programación 3

Sigue a Programación 2: primero orientación a objetos avanzada y después estructuras de datos avanzadas, una unidad por versión (temario y decisiones en el [temario de Programación 3](docs/temario-programacion3.md)). Los programas están en C++, Java, Python y Rust cuando tiene la construcción (un `trait` es su interfaz); si no, su pestaña explica por qué (Rust no tiene excepciones: usa `Result`), y la de C (que no tiene clases, excepciones, funciones genéricas, listas, mapas ni conjuntos) muestra el programa en C++. En Python no se declaran tipos: los programas con un error de tipos (que no compilan en C++, Java ni Rust) no tienen versión en Python, y su pestaña lo explica.

| Tema | Tipos de ejercicio |
|---|---|
| Clases abstractas e interfaces | Una interfaz (`Figura`, `Descuento`) o una clase abstracta (`Empleado`, cuyo `cobra()` llama al abstracto `pago()`), en C++ (`virtual int area() = 0;`), Java (`interface`, `implements`, `abstract class`), Python (`ABC`, `@abstractmethod`) y Rust (`trait`, `impl Figura for Cuadrado`, `&dyn Figura`): qué imprime un programa con una función, una variable y un arreglo de la interfaz; de cuáles clases se pueden crear objetos (no de la interfaz, de la clase abstracta ni de la hija a la que le falta un método o que lo escribe con otro nombre; sí de la nieta que lo completa); y qué error tiene un programa |
| Excepciones | Una función que lanza excepciones de dos clases hijas de una base (`ErrorBanco`, `ErrorInventario`, `ErrorNota`), en C++ (`throw`, `catch (const X &e)`, `throw;`), Java (`throw new`, `catch`, `finally`) y Python (`raise`, `except`, `finally`): qué imprime un programa (con funciones de en medio, `finally` y volver a lanzar); qué `catch` atrapa la excepción, o si nadie la atrapa y el programa se detiene; y qué error tiene un programa que procesa una lista (falta un `catch`, el `try` encierra todo el ciclo, el `catch` de la base va antes que el de la hija) |
| Genéricos y plantillas | Funciones genéricas (`mayor`, `menor`, `limita`, `mayorDe3`) con `int`, `double` y `char`, en C++ (`template <typename T>`), Java (`<T extends Comparable<T>>`, `compareTo`), Python (sin tipos) y Rust (`<T: PartialOrd + Copy>`): qué imprime un programa (con llamadas anidadas y una genérica que llama a otra); qué tipo toma `T` en una llamada, o si no compila porque mezcla dos tipos (`c + 1` es `int`, `4.0` es `double`); y cuántas versiones genera C++ (una por tipo, no por llamada) |
| Colecciones: listas | Listas que crecen y se encogen en C++ (`vector<int>`, `push_back`, `insert`, `erase`, `at`), Java (`ArrayList<Integer>`, `add`, `remove`, `set`), Python (`append`, `insert`, `del`) y Rust (`Vec<i32>`, `push`, `insert`, `remove`): qué imprime un programa (al insertar o quitar, los de después se recorren; quitar dentro de un ciclo sin saltarse ninguno); cómo queda la lista después de varias operaciones por posición; y qué error tiene un ciclo que la recorre con índices (llega a la posición del tamaño y se detiene, no procesa la posición 0, se salta elementos al quitar) |
| Colecciones: mapas y conjuntos | Mapas y conjuntos ordenados en C++ (`map<int, int>`, `set<int>`, `m[k]++`, `at`, `count`), Java (`TreeMap`, `TreeSet`, `put`, `getOrDefault`, `containsKey`), Python (`dict`, `set`, `sorted`) y Rust (`BTreeMap`, `BTreeSet`, `entry().or_insert(0)`): qué imprime un programa (los repetidos cuentan una vez, guardar en una clave que ya está reemplaza su valor, se recorre de la clave menor a la mayor; contar, los repetidos, la última posición); cómo queda un mapa después de guardar, quitar y contar; y qué error tiene un programa que cuenta o suma por clave (lee una clave que todavía no está y se detiene, reemplaza en vez de sumar, empieza en 0) |
| Patrones de diseño | La estrategia (una clase guarda en un atributo una referencia a un objeto de la interfaz y le pasa el trabajo: `Descuento *desc;`, `desc->aplica(p)`, `cambia(otro)`; `&'a dyn Descuento` en Rust) y la fábrica (una función que crea un objeto de una de las clases según un código y lo regresa como la interfaz: `return new Monto(x);` y `delete` en C++, `Box<dyn Descuento>` en Rust): qué imprime un programa, qué patrón usa (estrategia, fábrica, los dos o ninguno) y qué error tiene (el atributo o la variable de una clase concreta, una clase que no implementa la interfaz, el constructor que no guarda la estrategia, la fábrica que crea un objeto de la interfaz) |
| Patrón observador | Un sujeto (`Termometro`, `Producto`) con una lista de referencias a observadores de una interfaz (`vector<Observador *>`, `ArrayList`, `list`, `Vec<&dyn>`) a los que avisa cada cambio: qué imprime con suscripciones entre los cambios, un objeto suscrito dos veces, dos sujetos y un sujeto que solo avisa si el valor cambia; contar llamadas, renglones y avisos, y encontrar el error (lista de una clase concreta, clase que no implementa la interfaz, avisar antes de guardar, suscribir tarde) con el programa corregido. C no tiene clases: su pestaña lo explica |
| Complejidad de algoritmos | Contar las operaciones de una función `cuenta(n)` (cuántas veces se ejecuta `cont++`): qué imprime, la fórmula exacta $T(n)$ como polinomio en $n$ y su orden, con ciclos seguidos, anidados, que dependen del externo ($0 + 1 + \dots + (n - 1)$) y tres ciclos; elegir el orden en notación O grande, de $O(1)$ a $O(2^n)$ (ciclos que duplican o parten a la mitad, $i \cdot i \le n$, recursión, $n + n/2 + n/4 + \dots$), con la tabla de cómo crece; y comparar algoritmos: cuánto tarda con más datos, cuántos datos procesa en un tiempo dado y desde qué $n$ uno es mejor que otro. En los cinco lenguajes (C también) |
| Tablas hash | Qué imprime un programa con una tabla hash en un arreglo (`-1` es una casilla vacía): insertar con sondeo lineal (una colisión, rachas y la vuelta a la casilla 0), buscar contando las casillas revisadas o regresando la casilla, y sondeo cuadrático o doble hash; dónde queda cada clave con encadenamiento, sondeo lineal, cuadrático o doble hash; y el costo: factor de carga, promedio de comparaciones y rehash al primer primo desde $2m$. En los cinco lenguajes (C también) |
| Montículos y colas de prioridad | Qué imprime un programa con un montículo en un arreglo: insertar subiendo la clave (de mínimos o de máximos), sacar la raíz bajando la última clave y construirlo de abajo hacia arriba; con el arreglo, el padre, los hijos y el nivel de una clave, dónde queda al insertar y al sacar la raíz y cómo queda al construirlo; y el costo: niveles, peor caso al insertar, sacar y construir, e intercambios de heapsort. La solución dibuja el montículo como árbol. En los cinco lenguajes (C también) |
| Grafos | Qué imprime un programa con la matriz de adyacencia `g` de un grafo: los vecinos de cada vértice en un grafo dirigido, el recorrido en profundidad recursivo, el recorrido en anchura con una cola, las distancias desde un vértice y las componentes conexas; con la lista de aristas o la matriz, los grados (de entrada y de salida), las aristas, lo que ocupan la matriz y las listas, los caminos de dos flechas ($A^2$) y los vértices alcanzables; y la búsqueda: distancias y capas del recorrido en anchura, el lugar y el padre de un vértice en cada recorrido, y Dijkstra con pesos. El grafo se dibuja con o sin flechas, y con sus pesos |
| Ordenamientos avanzados | Qué imprime un programa que mezcla dos arreglos ordenados contando comparaciones, mergesort de abajo hacia arriba (pasadas con `w = 1, 2, 4, …`), quicksort con el pivote del centro y dos índices que se cruzan, y radix sort por dígitos con un conteo estable; a mano, la mezcla, las mezclas y comparaciones de mergesort, una partición y el ordenamiento por conteo con sumas acumuladas; y el costo: cotas de la mezcla, el peor caso de mergesort ($n \log_2 n - n + 1$), el de quicksort con un arreglo ya ordenado ($\frac{n(n-1)}{2}$) y radix contra mergesort. Programación 2 ya rastrea mergesort y quicksort recursivos |

### Teoría musical

Del pentagrama a la armonía, con el nivel de los exámenes de ingreso a la Facultad de Música (UNAM) y a los conservatorios. Los nombres de las notas se eligen con el botón «Do / C» del ejercicio; las respuestas se escriben en cualquiera de los dos sistemas (`Fa#4`, `F#4`, `Sib`, `Bb`), con la botonera, haciendo clic en el pentagrama o tocándolas en el piano «🎹 Piano» (con la octava y la escritura de las negras, ♯ o ♭, a elegir). La ortografía cuenta: una nota enarmónica (Re♭ en lugar de Do♯) es parcial y se explica por qué.

La página **Piano y metrónomo** (`#instrumentos`) reúne un piano de dos octavas que escribe las notas tocadas en el pentagrama con su frecuencia, un afinador de intervalos (toca dos teclas o construye uno desde una nota y escúchalo melódico o armónico, con su inversión, consonancia y enarmónico) y un metrónomo de 30 a 240 pulsos con compases simples y compuestos, término de tempo y marcar el tempo con golpes.

| Tema | Tipos de ejercicio |
|---|---|
| Lectura en claves | Nombrar notas en el pentagrama (clave de sol en Básico; fa, do en 3.ª línea y, en Difícil, las ocho claves, con líneas adicionales y alteraciones), ubicar una nota (línea o espacio), cambio de clave e índices acústicos (científico y de Helmholtz) |
| Figuras, compases y ritmo | Valor de las figuras (puntillo, doble puntillo, ligaduras, tresillos), clasificar el compás (binario, ternario o cuaternario; simple o compuesto; unidad de tiempo y de compás) y completar un compás con la figura que falta |
| Intervalos | Clasificar intervalos melódicos y armónicos (número y especie, ascendentes y descendentes, compuestos en Difícil), construirlos desde cualquier nota e invertirlos con sus semitonos, consonancia y enarmonía |
| Escalas y grados | Escribir escalas mayores y menores natural, armónica y melódica (modos y la melódica descendente en Difícil), reconocerlas y nombrar o encontrar los grados (tónica, dominante, sensible…) |
| Armaduras y tonalidades | Leer una armadura (mayor y relativa menor), escribirla y tonalidades relativas, homónimas, vecinas, de la dominante y la subdominante y enarmónicas |
| Acordes | Clasificar tríadas y séptimas (de dominante, semidisminuido, disminuido…), construirlas, estado, inversión y cifrado del bajo (6, 6/4, 6/5, 4/3, 4/2) y acordes de la tonalidad con su número romano |
| Armonía diatónica | Grado, cifrado y función tonal de un acorde a cuatro voces, cadencias (auténtica perfecta e imperfecta, plagal, semicadencia, rota y frigia), notas de adorno (de paso, bordadura, apoyatura, retardo, anticipación, escapada) y errores de conducción de voces (quintas y octavas paralelas, directas, cruzamiento, separación, sensible y 7.ª sin resolver) |
| Armonía cromática y modulación | Dominantes secundarias (V/x, V7/x, vii°7/x: escribirlas, reconocerlas y resolverlas), sexta napolitana y sextas aumentadas italiana, francesa y alemana, y modulación (reconocer la tonalidad nueva en un fragmento a cuatro voces, encontrar el acorde pivote y modular por el séptimo disminuido enarmónico) |
| Contrapunto por especies | Contrapunto a dos voces de primera a quinta especie (el florido, con el ritmo dado), arriba o abajo de un cantus firmus, en mayor y en menor: intervalos y movimientos, enlaces con quintas u octavas paralelas o directas, papel de una disonancia (nota de paso, bordadura, cambiata), retardos 7-6, 4-3, 9-8, 2-3 y su resolución, encontrar el error de un contrapunto y **escribir el contrapunto**, calificado con las reglas de la especie (cualquier solución correcta vale; si hay faltas, se dice en qué compás y por qué) |
| Bajo cifrado | Leer el cifrado (5/3, 6, 6/4, 7, 6/5, 4/3, 4/2, con sus alteraciones) y escribir el acorde con su grado, encontrar el error de una realización a cuatro voces (nota ajena al cifrado o que falta, paralelas y directas, duplicaciones, separación, sensible o séptima sin resolver) y **realizar el bajo cifrado**, calificado con las reglas de la armonía (cualquier realización correcta vale; si hay faltas, se dice en qué acorde y por qué); de I–IV–V en mayor a la menor, el seis-cuatro cadencial, las inversiones del V7 y las dominantes secundarias |
| Forma y análisis | Transformaciones de un motivo (transposición tonal y real, inversión, retrogradación, aumentación y disminución; reconocerlas y escribirlas), formas (binaria, ternaria, rondó, variaciones, binaria redondeada), frase y periodo, y procedimientos (repetición, secuencia, ostinato, nota pedal) |
| Entrenamiento auditivo | Intervalos, acordes (M, m, aum, dim, V7 y más) y escalas al oído; cadencias, grados después de una cadencia, compás por sus acentos, comparar una melodía escrita con la que suena y dictado melódico escrito (después del acorde de tónica, todas las notas con su octava; en menor, con la sensible) |

### Geometría analítica

Las seis unidades de la guía oficial de Geometría Analítica (UAEMéx, Ingeniería en Computación), con el nivel de los exámenes parciales. Cada solución trae su gráfica (en el plano o en perspectiva caballera para el espacio). Las respuestas son ecuaciones en cualquier forma equivalente (se comparan como conjuntos de puntos), vectores y puntos (también con $\hat{i}, \hat{j}, \hat{k}$), ecuaciones paramétricas (cualquier parametrización válida) y números exactos o con dos decimales.

| Tema | Tipos de ejercicio |
|---|---|
| La recta | Distancia, punto medio, división en una razón, pendiente y ángulo de inclinación; ecuación por dos puntos, punto-pendiente, simétrica y general, paralelas y perpendiculares, mediatriz y altura; triángulo con vértices dados (lados, perímetro, ángulos interiores y área); intersección, distancia de un punto a una recta, entre paralelas y ángulo entre rectas; graficar la recta arrastrando dos de sus puntos (pendiente-ordenada, forma general, paralelas, perpendiculares, mediatriz y tangente) |
| La circunferencia | Ecuación ordinaria y general desde el centro y el radio, un punto o un diámetro; centro y radio desde la ecuación general (completando cuadrados); por tres puntos e intersección con una recta; graficarla colocando el centro y un punto |
| La parábola | Vértice, foco, directriz, eje y lado recto desde la ecuación; ecuación desde sus elementos, con vértice fuera del origen; graficarla colocando el vértice y el foco |
| Elipse, hipérbola y ecuación general | Elementos de la elipse y de la hipérbola (centro, vértices, focos, ejes, lado recto, excentricidad, asíntotas) y sus ecuaciones; identificar la cónica de una ecuación general de segundo grado con el discriminante y el ángulo de rotación; escribir la ecuación de una recta, circunferencia, parábola, elipse o hipérbola a partir de su gráfica |
| Vectores | Suma, producto por escalar, magnitud, unitarios, producto punto, ángulo entre vectores y ángulos directores; proyección ortogonal y componente; producto cruz, área del triángulo y del paralelogramo y volumen del paralelepípedo (triple producto escalar) |
| Ecuaciones paramétricas | Recta en forma vectorial y paramétrica; parametrizar cónicas y eliminar el parámetro (también curvas en un plano de $\mathbb{R}^3$); la cicloide |
| Recta en el espacio | Ecuaciones vectorial, paramétricas y simétricas; posición relativa (se cortan, paralelas, se cruzan), ángulo, distancia entre rectas y de un punto a una recta |
| El plano | Ecuación general y paramétricas por un punto y una normal o por tres puntos, distancia de un punto a un plano; planos paralelos (distancia) y secantes (recta de intersección, ángulo) e intersección de recta y plano |
| Superficies cuádricas | Identificar la cuádrica por su ecuación (también completando cuadrados): eje, semiejes, centro o vértice y trazas; puntos donde una recta la corta y curva en que se cortan dos superficies; superficies de revolución (de la generatriz a la ecuación y al revés), cilindros y conos a partir de su directriz; parametrizar curvas y superficies, también con coordenadas cilíndricas y esféricas |
| Coordenadas polares | Puntos polares ⇄ cartesianos (con $r < 0$ y ángulos no notables), distancia entre puntos polares y área del triángulo con vértice en el polo; ecuaciones polares ⇄ cartesianas y cónicas con foco en el polo; tabular $r = f(\theta)$ y ubicar los puntos en la cuadrícula polar (también las intersecciones de dos curvas); identificar rosas, cardioides, caracoles y lemniscatas con sus simetrías, pétalos y distancia máxima al polo |
| Coordenadas cilíndricas y esféricas | Puntos cartesianos ⇄ cilíndricos ⇄ esféricos; cilindros, conos, paraboloides, esferas y planos de cilíndricas o esféricas a cartesianas y al revés; esferas fuera del origen |

Cada tipo dispone de cuatro niveles de dificultad: **Básico** (los casos más directos, con números chicos), **Normal** (un solo procedimiento), **Intermedio** (combinan ideas o tienen trampas) y **Difícil** (problemas de examen exigentes). El [catálogo](docs/catalogo.md) incluye ejemplos de Básico y de Difícil.

## Inicio de sesión (demostración)

La aplicación web pide usuario y contraseña antes de mostrar los ejercicios: usuario **OI** (sin distinguir mayúsculas) y contraseña **cux**. Es un acceso **simulado**, sin valor de seguridad: los datos se comprueban en el propio navegador (cualquiera puede leerlos en el código) y la sesión se guarda en `localStorage` hasta pulsar *Cerrar sesión*. El progreso no depende del usuario. El modo sin interfaz no pide inicio de sesión.

## Inicio rápido

Requisitos: Node.js 20 o posterior.

```bash
npm install
npm run dev            # aplicación web en http://localhost:5173
npm test               # pruebas
npm run test:e2e       # pruebas de extremo a extremo (tras npm run build)
npm run build          # compilación en dist/ y bin/math-lab.mjs
```

### Modo sin interfaz

```bash
node bin/math-lab.mjs new --topic complex --difficulty 2
node bin/math-lab.mjs check "2 ± 3i"
node bin/math-lab.mjs solution
```

Como servidor MCP para un agente de IA:

```json
{
  "mcpServers": {
    "math-lab": { "command": "node", "args": ["/ruta/a/math-lab.mjs", "mcp"] }
  }
}
```

La referencia completa de comandos, del protocolo JSON-RPC y de las herramientas MCP está en [docs/headless.md](docs/headless.md).

## Documentación

| Documento | Contenido |
|---|---|
| [Guía de uso](docs/guia-de-uso.md) | Funcionamiento de la aplicación web, teclado matemático, atajos, práctica mixta y progreso |
| [Modo sin interfaz](docs/headless.md) | CLI, JSON-RPC, MCP, modelo de datos y recomendaciones para agentes de IA |
| [Verificación matemática](docs/verificacion.md) | Representación exacta, criterios de calificación, garantías y límites |
| [Accesibilidad](docs/accesibilidad.md) | Uso con teclado y lector de pantalla, decisiones de diseño y comprobación |
| [Arquitectura](docs/arquitectura.md) | Capas, módulos, flujo de datos y pruebas |
| [Glosario de notación](docs/glosario.md) | Símbolos y abreviaturas de cada tema, con su significado y su escritura (generado automáticamente) |
| [Catálogo de ejercicios](docs/catalogo.md) | Tipos de ejercicio con ejemplos (generado automáticamente) |
| [Despliegue](docs/despliegue.md) | Compilación, Vercel, otros proveedores, bibliotecas y uso sin conexión |
| [Contribuir](CONTRIBUTING.md) | Entorno de desarrollo, convenciones y procedimientos |
| [Hoja de ruta](docs/hoja-de-ruta.md) | Temas planificados, uno por versión |
| [Registro de cambios](CHANGELOG.md) | Historial de versiones |

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de tipos y compilación de la web y del modo sin interfaz |
| `npm run build:cli` | Solo el modo sin interfaz (`bin/math-lab.mjs`) |
| `npm run cli -- <args>` | Ejecuta la CLI desde el código fuente |
| `npm run typecheck` | Comprobación de tipos |
| `npm test` | Todas las pruebas |
| `npm run test:e2e` | Pruebas de extremo a extremo y de accesibilidad con Playwright sobre `dist/` (requiere `npm run build` y `npx playwright install chromium`) |
| `npm run check` | Pruebas y compilación (equivalente a la integración continua) |
| `npm run docs:catalog` | Regenera `docs/catalogo.md` y `docs/glosario.md` |
| `npm run verify:programs` | Compila y ejecuta con gcc, g++ y Java los programas de Programación 1 y los compara con las respuestas (requiere los tres compiladores) |

## Estructura del proyecto

```
src/
  core/        Aritmética exacta, conjuntos y parsers de LaTeX
  domain/      Contratos, generadores, campos de respuesta y reglas de práctica
  checking/    Calificación, validación y normalización de respuestas
  services/    bibliotecas (KaTeX, MathLive), almacenamiento local, enrutado y service worker
  ui/          Componentes (también el pentagrama y el sintetizador), adaptadores de KaTeX y MathLive, iconos y estilos
  app/         Composición, estado, controlador y atajos
  headless/    API, sesión, JSON-RPC, MCP y CLI
tests/         Pruebas de capas, parser, generadores y modo sin interfaz
  e2e/         Pruebas de extremo a extremo y de accesibilidad (Playwright)
docs/          Documentación
public/        Service worker, manifiesto e iconos
```

## Licencia

Math Lab © 2026 omarPVP123131. Es software libre bajo la [GNU AGPL versión 3 o posterior](LICENSE), con un término adicional de atribución (véase [NOTICE](NOTICE)):

- Puede usarlo, estudiarlo, modificarlo y compartirlo, también con fines comerciales.
- Toda copia o versión modificada, **incluida una publicada como sitio web**, debe conservar el crédito «Basado en Math Lab, © 2026 omarPVP123131» y publicar su código fuente completo bajo la misma licencia.

Las versiones 0.39.1 y anteriores se publicaron bajo la licencia MIT y la 0.39.2 con todos los derechos reservados.
