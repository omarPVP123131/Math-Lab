# Arquitectura

Math Lab es una aplicación estática escrita en TypeScript estricto, sin framework de interfaz y sin dependencias de ejecución. Todo el cálculo se realiza en el cliente: en el navegador para la interfaz web y en Node.js para el modo sin interfaz.

## 1. Principios

1. **Exactitud.** Los ejercicios se generan y verifican con aritmética exacta. La comparación numérica es un último recurso explícito.
2. **Determinismo.** Un ejercicio queda definido por `tipo/dificultad/semilla`. La misma terna produce el mismo resultado en cualquier entorno.
3. **Separación por capas.** La lógica matemática no conoce la interfaz, y la interfaz no contiene lógica matemática. Las reglas de dependencia se verifican automáticamente.
4. **Una sola implementación.** La web, la CLI, el protocolo JSON-RPC y el servidor MCP comparten generadores, verificador y reglas de práctica.
5. **Coste de operación nulo.** Sitio estático sin servidor; KaTeX y MathLive se sirven desde el propio sitio con versión fija e integridad verificada.

## 2. Capas

```
                ┌──────────── app ────────────┐        ┌──── headless ────┐
                │ composición, store,         │        │ API, sesión,     │
                │ controlador, atajos         │        │ JSON-RPC, MCP,   │
                └──────┬───────────────┬──────┘        │ CLI (Node)       │
                       │               │               └────────┬─────────┘
                ┌──────▼──────┐  ┌─────▼──────┐                 │
                │     ui      │  │  services  │                 │
                │ componentes │  │ vendor,    │                 │
                │ adaptadores │  │ Storage,   │                 │
                └──────┬──────┘  │ router, SW │                 │
                       │         └─────┬──────┘                 │
                ┌──────▼───────────────▼────────────────────────▼─┐
                │                    checking                      │
                │      calificación, validación, normalización     │
                └──────────────────────────┬───────────────────────┘
                ┌──────────────────────────▼───────────────────────┐
                │                     domain                        │
                │  contratos, generadores, registro, campos de      │
                │  respuesta, reglas de práctica, RNG con semilla   │
                └──────────────────────────┬───────────────────────┘
                ┌──────────────────────────▼───────────────────────┐
                │                      core                         │
                │  racionales, radicales, complejos, conjuntos,     │
                │  tokenizador y parsers de LaTeX                   │
                └───────────────────────────────────────────────────┘
```

| Capa | Directorio | Puede importar | Restricciones adicionales |
|---|---|---|---|
| core | `src/core` | core | Sin APIs del navegador ni de Node |
| domain | `src/domain` | core, domain | Igual que core; determinista dada la semilla |
| checking | `src/checking` | core, domain, checking | Igual que core |
| services | `src/services` | domain, services | Única capa, junto con ui, que usa APIs del navegador |
| ui | `src/ui` | core, domain, checking, services, ui | Solo tipos de `app` |
| app | `src/app` | todas excepto headless | — |
| headless | `src/headless` | core, domain, checking, headless | Solo `cli.ts` usa APIs de Node |

El test `tests/layers.test.ts` analiza todas las importaciones y falla ante cualquier violación.

## 3. Módulos

### core

| Módulo | Responsabilidad |
|---|---|
| `numbers/rational.ts` | Racionales de precisión arbitraria sobre `BigInt`, siempre reducidos. |
| `numbers/poly.ts`, `numbers/ratfn.ts`, `numbers/expsum.ts`, `numbers/polyexp.ts` | Polinomios, cocientes de polinomios, sumas de exponenciales y sumas de polinomios por potencias (Σ pᵣ(n)·rⁿ, con desplazamiento n ↦ n + s) con coeficientes racionales exactos: las funciones de n de progresiones e inducción. `Poly` también divide (división euclídea exacta) y compone polinomios, para el tema de polinomios. |
| `numbers/surd.ts` | Números de la forma q₀ + Σ qₖ√mₖ con mₖ libre de cuadrados; aritmética cerrada para suma, producto y división por racionales. |
| `complex/complex.ts` | Complejos exactos con partes en `Surd`; seno y coseno exactos en múltiplos de π/12; forma polar. |
| `complex/evaluate.ts` | Evaluación de expresiones: valor exacto cuando existe y valor numérico de respaldo. |
| `sets/sets.ts` | Expresiones de conjuntos, tablas de pertenencia, equivalencia, conjuntos finitos, representación LaTeX y regiones de un diagrama de Venn (código, intersección y descripción en lenguaje llano). |
| `sets/intervals.ts` | Subconjuntos de ℝ como uniones finitas de intervalos con extremos racionales exactos: forma normal, unión, intersección, complemento, diferencia, igualdad, inclusión y representación LaTeX y en texto. |
| `parsing/*` | Tokenizador del subconjunto de LaTeX que produce MathLive y parsers de expresiones complejas, expresiones de conjuntos, conjuntos por extensión e intervalos (`intervals.ts`: ℝ, ∅, uniones, `\setminus` y puntos aislados). |

### domain

| Módulo | Responsabilidad |
|---|---|
| `types.ts` | Áreas y temas (`Area`, `AREA_TOPICS`, `TOPIC_ORDER`, `areaOf`) y contratos: `Exercise` (con `figure`, `arrows` o `graph` opcionales: diagrama de Venn, sagital o grafo dirigido del enunciado), `AnswerSpec`, `Step`, `VennSpec`, `Generator`. |
| `rng.ts` | Generador pseudoaleatorio con semilla (`Rng`) y su variante inclinada hacia números chicos y las primeras opciones (`SimpleRng`), que usa el nivel Básico. |
| `levels.ts` | Los cuatro niveles: Normal, Intermedio y Difícil son los grados 1 a 3 de cada generador; Básico se arma del grado 1 (`generateAt`): las funciones que el generador marca con `basic`, o las clases de ejercicio de menor complejidad (según su enunciado), con `SimpleRng`. |
| `registry.ts` | Registro completo y síncrono de generadores y `makeExercise(tipo, dificultad, semilla)`: lo usan el modo sin interfaz, las pruebas, la documentación y la compilación. La web no lo importa. |
| `catalog.ts`, `catalog.gen.ts` | Metadatos de todos los tipos (id, tema, título, descripción, tipos de respuesta) sin el código de los generadores: barra lateral, progreso, práctica mixta y enrutado. `catalog.gen.ts` lo genera `npm run docs:catalog` y las pruebas comprueban que coincide con el registro. |
| `loader.ts` | Carga bajo demanda de los generadores de un tema (`loadTopic`, una sola descarga y reintentable) y `createExercise`, asíncrono, que produce exactamente el mismo ejercicio que `makeExercise` con la misma semilla. |
| `algebra/index.ts`, `algebra/loaders.ts` | Punto de entrada del área de Álgebra superior: todos sus generadores (síncrono) y un `import()` por tema (cada tema es un archivo aparte en la compilación). |
| `algebra/complex/*`, `algebra/sets/*`, `algebra/relations/*`, `algebra/functions/*`, `algebra/sequences/*`, `algebra/binomial/*`, `algebra/induction/*`, `algebra/polynomials/*` | Un generador por archivo; `sets/venn.ts` reúne los tres de diagramas de Venn. En relaciones, `shared.ts` modela las relaciones en un conjunto finito (propiedades, contraejemplos, clausuras, clases y representaciones) y `rules.ts` las definidas por una regla, cada una con la justificación general de las propiedades que cumple. En funciones, `shared.ts` modela las funciones finitas y sus diagramas sagitales, y `real.ts` las funciones reales afines, cuadráticas y racionales simples con imagen y preimagen exactas por tramos monótonos. |
| `answer-fields.ts` | Descripción de los campos de respuesta de cada `AnswerSpec` (etiquetas, ejemplos LaTeX, formato y ejemplos en texto plano); en una demostración (`proof`), un campo por parte (`answerKeys`, `proofPart`). |
| `glossary.ts` | Glosario de notación: símbolos por tema (significado, ejemplo, escritura y forma de detectarlos en un ejercicio), símbolos con varios significados y abreviaturas. Fuente única del diálogo *Notación*, del método `glossary`, de `docs/glosario.md` y de los atajos de escritura del editor. |
| `practice.ts` | Reglas de práctica: intentos, rachas, estadísticas (con pistas por tipo), historial e identificadores, y la conversión de datos de tres niveles (anteriores a la 0.35.0) a cuatro. Funciones puras. |
| `exam.ts` | Simulacro de examen (puro): configuración y su dirección (`encodeExam`, `parseExam`), plan de preguntas determinista (`planExam`: reparto entre temas, tipos distintos, niveles), sesión (respuestas, marcas, reloj, entrega), calificación de 0 a 10 por pregunta y por tema, registro del historial y validación de una sesión guardada (`parseSession`, que vuelve a planear las preguntas y descarta la sesión si el catálogo cambió). |
| `progress.ts` | Archivo de progreso (exportación e importación validada, compartida por la web y la terminal) y selección de los tipos para repasar. Funciones puras. |

### checking

| Módulo | Responsabilidad |
|---|---|
| `check.ts` | Calificación de una respuesta frente a su `AnswerSpec`; las demostraciones se califican parte por parte (`checkProof`), con calificación parcial. |
| `binomial.ts` | Detección de formas binómicas no simplificadas. |
| `validate.ts` | Validación sintáctica en vivo de un campo. |
| `regions.ts` | Lectura de una selección de regiones de un diagrama (códigos o intersecciones, una región por elemento). |
| `normalize.ts` | Traducción de texto plano y Unicode al LaTeX que entienden los parsers. |

### services

| Módulo | Responsabilidad |
|---|---|
| `vendor-manifest.ts` | Versiones, rutas en `/assets/vendor/`, hashes SRI y fuentes de KaTeX y MathLive, y la lista de archivos que la compilación copia de `node_modules` (módulo puro, compartido con la compilación y las pruebas). |
| `vendor.ts` | Carga de las bibliotecas con verificación de integridad y tiempo límite. |
| `storage.ts` | Preferencias, estadísticas, el simulacro en curso y el historial de simulacros en `localStorage`, con migración de claves de versiones anteriores y aviso si el almacenamiento está bloqueado o lleno. |
| `router.ts` | Enrutado por hash y enlaces compartibles; informa de las partes no válidas de un enlace. |
| `routes.ts` | Direcciones de las páginas de inicio (`#inicio` o sin hash), de materia (`#materia/calculo`, …) y del simulacro (`#simulacro`, `#simulacro/<materia>?…` y `#simulacro/imprimir/<materia>?…`); módulo puro. |
| `schedule.ts` | Reparto del trabajo de arranque en tareas cortas (`nextTask`) y trabajo diferido a los ratos libres del navegador (`whenIdle`). |
| `offline.ts` | Registro del service worker en producción y notificación de disponibilidad sin conexión y de versiones nuevas. |

### ui

Componentes funcionales que crean DOM con un pequeño ayudante (`dom.ts`) y se suscriben a claves concretas del store: cabecera (con las pestañas de materia), barra lateral, páginas de inicio y de materia (`home.ts`: tarjetas de materias y de temas, «Continuar donde te quedaste» y materias sin temas como «Próximamente»), panel de ejercicio, campos de respuesta, solución, teclado matemático, diálogos de ayuda, de progreso y de notación, notificaciones, diagramas de Venn en SVG (`venn.ts`, con una descripción textual de regiones y contenido), diagramas sagitales (`sagittal.ts`, con la lista de flechas como nombre accesible), grafos dirigidos de relaciones (`digraph.ts`, con lazos, arcos de ida y vuelta y la lista de pares como nombre accesible) el diagrama interactivo de las respuestas de tipo regiones (`venn-input.ts`: clic sobre el dibujo y lista de casillas sincronizada, que es el control accesible) y el simulacro de examen (`exam.ts`: configuración, instrucciones, examen con reloj, resultados con la revisión de cada pregunta y versión para imprimir, con su hoja de estilos `styles/exam.css` y reglas `@media print`; reutiliza `statement.ts`, el enunciado, y los campos de respuesta con `snapshot` y `restore`). Los adaptadores (`adapters/katex.ts`, `adapters/mathfield.ts`) aíslan las bibliotecas externas. Los iconos son SVG en línea (`icons.ts`).

### app

`main.ts` es el punto de entrada y se mantiene pequeño (unos 10 kB comprimido): aplica el tema, muestra la pantalla de acceso si no hay sesión y pide en paralelo lo que necesita el primer ejercicio: la interfaz completa (`shell.ts`), KaTeX y el tema del ejercicio de la ruta. Con la sesión abierta, el script en línea de `index.html` pide además KaTeX y sus dos fuentes más usadas en cuanto se pinta la portada; sin sesión, todo se descarga en un rato libre mientras se escribe en el formulario. `shell.ts` (`startApp`) es la raíz de composición: crea el store y el controlador, compone el ejercicio, la cabecera y el panel lateral en tareas cortas y separadas, y sustituye la portada de una vez. El teclado en pantalla se construye cuando se pide, y los diálogos de ayuda, progreso y notación (con el glosario) son archivos aparte que se preparan en los ratos libres. MathLive, que pesa unas tres veces más que KaTeX, no retrasa el primer ejercicio: se pide con `<link rel="preload">` en cuanto KaTeX está listo y se ejecuta después del primer pintado. Hasta entonces, cada campo de respuesta es un marcador que `answer-fields.ts` sustituye por el editor; si la descarga falla, por un campo de texto plano cuya entrada pasa por `normalizeInput`, como en el modo sin interfaz. `store.ts` es un contenedor de estado observable por claves. `controller.ts` implementa los casos de uso (abrir, verificar, pista, solución, práctica mixta, preferencias) sin tocar el DOM; abrir un ejercicio es asíncrono porque puede descargar su tema, y una apertura posterior anula la anterior. `shortcuts.ts` registra los atajos globales (en el simulacro solo los que no abren ni resuelven ejercicios). `exam-runner.ts` implementa los casos de uso del simulacro (abrir o reanudar, empezar, responder, marcar, entregar y calificar, registrar en las estadísticas y en el historial); se descarga, junto con su página, la primera vez que se abre un simulacro.

### headless

`api.ts` construye vistas serializables; `session.ts` mantiene el estado de práctica; `protocol.ts` declara cada operación una sola vez con su esquema JSON y deriva de esa tabla el despachador JSON-RPC; `mcp.ts` adapta las mismas operaciones a MCP; `markdown.ts` produce la salida legible; `cli.ts` gestiona argumentos, archivos y stdio. Véase [Modo sin interfaz](headless.md).

## 4. Flujo de datos en la web

1. El router lee la dirección. `#tipo/dificultad/semilla` llama a `controller.open()`; la página de inicio (sin hash o `#inicio`) y las de materia (`#materia/<materia>`) llaman a `controller.show()`, que guarda la página en `view` (el panel del ejercicio y el teclado se ocultan) sin descargar ningún tema.
2. El controlador genera el ejercicio con `createExercise()` (que descarga el tema si aún no está) y actualiza el store.
3. Los componentes suscritos a `exercise` se vuelven a dibujar.
4. Al verificar, el panel lee los campos y llama a `controller.submit()`, que califica con `check()` y aplica `applySubmit()` (reglas de práctica).
5. El store notifica `attempt` y `stats`; los componentes afectados se actualizan y las estadísticas se guardan.

## 5. Generación de ejercicios

Los generadores trabajan en sentido inverso: eligen primero una solución con valores adecuados para la dificultad y construyen después el enunciado. Así se garantiza que las respuestas sean expresables de forma exacta y que los números sean razonables. Cada generador devuelve el enunciado, la expresión principal, la especificación de respuesta (`AnswerSpec`), las pistas graduales y los pasos de la solución, que pueden incluir diagramas de Venn descritos como datos (`VennSpec`).

## 6. Dependencias externas

| Biblioteca | Uso | Carga |
|---|---|---|
| KaTeX 0.19.1 | Composición tipográfica de fórmulas | Propio sitio (`/assets/vendor/`) con SRI |
| MathLive 0.111.4 | Editor matemático | Propio sitio (`/assets/vendor/`) con SRI, después del primer pintado |

Ambas se instalan como dependencias de desarrollo con versión exacta; la compilación copia sus archivos (comprobando el hash) y el sitio no pide nada a otros dominios. Las demás dependencias de desarrollo son Vite, TypeScript, tsx, `@types/node`, Playwright y axe (KaTeX sirve además para comprobar en los tests que todo el LaTeX generado compila). El modo sin interfaz no utiliza ninguna biblioteca externa.

## 7. Pruebas

| Prueba | Contenido |
|---|---|
| `tests/layers.test.ts` | Reglas de dependencia entre capas y uso de APIs de plataforma. |
| `tests/parser.test.ts` | Casos de entrada representativos de MathLive y su calificación esperada. |
| `tests/generators.test.ts` | Genera N ejercicios por tipo y dificultad (150 por defecto; 1 000 en la integración continua), compila todo su LaTeX con KaTeX y comprueba que la respuesta oficial se califica como correcta. |
| `tests/comprehension.test.ts` | Descripciones de conjuntos por comprensión: cada una define exactamente el conjunto esperado. |
| `tests/headers.test.ts` | La CSP de `vercel.json` no permite orígenes externos e incluye el hash del script en línea; la precarga de `index.html` coincide con `vendor-manifest.ts`. |
| `tests/subjects.test.ts` | Materias (cada tema en una sola) y direcciones de las páginas de inicio y de materia. |
| `tests/limits.test.ts` | Dominio y límites: cada respuesta se verifica evaluando la función del enunciado (dominios punto a punto, límites y derivadas numéricamente). |
| `tests/derivatives.test.ts` | Reglas de derivación: derivada numérica de la función del enunciado, igualdades de los pasos intermedios, dominio punto a punto y trampas. |
| `tests/applications.test.ts` | Aplicaciones de la derivada: tangente y normal con derivada numérica, puntos críticos, extremos, inflexión e intervalos en una malla fina, y optimización rehecha desde el enunciado con búsqueda numérica. |
| `tests/integrals.test.ts` | Integral definida: sumas de Riemann término a término, integrales y áreas con la regla de Simpson, el teorema fundamental con diferencias centradas, cortes por bisección, trampas y los ejercicios del examen con su semilla. |
| `tests/programming.test.ts` | Programación 1: semántica del intérprete común a C, C++ y Java (división entera, residuo, conversiones, incrementos, cortocircuito, switch, ciclos), rechazo de programas con comportamiento no definido, listados en los tres lenguajes y verificación de la salida escrita. |
| `scripts/verify-programs.ts` | `npm run verify:programs`: compila con gcc, g++ y javac los programas de los ejercicios de Programación 1 en los tres lenguajes, los ejecuta y compara lo que imprimen con la respuesta oficial (trabajo propio en la integración continua). |
| `tests/speech.test.ts` | Lectura hablada de fórmulas (`src/ui/speech.ts`, sin DOM): integrales, sumas, límites y evaluaciones. |
| `tests/glossary.test.ts` | Toda la notación de los ejercicios generados tiene entrada en el glosario de su tema; cada entrada aparece en algún ejercicio; el LaTeX compila; las formas en texto plano se aceptan y `docs/glosario.md` está actualizado. |
| `tests/format.test.ts` | Presentación de las fórmulas en Álgebra superior y Cálculo: sin coeficiente 1 delante de una variable o una función, sin enteros positivos entre paréntesis bajo un exponente o tras una función, sin «+ -4» ni exponente 1 sobre una variable (con exclusiones para las sustituciones que se muestran a propósito). |
| `tests/exam.test.ts` | Simulacro de examen: dirección (ida y vuelta, valores no válidos), plan de preguntas en todas las materias (determinista, reparto parejo, tipos distintos, orden del programa, niveles), sesión, reloj, calificación, historial y validación de lo guardado. |
| `tests/headless.test.ts` | Normalización, ejemplos documentados, reglas de práctica, sesión, JSON-RPC, MCP y la CLI como proceso real. |
| `tests/e2e/*.spec.ts` | Pruebas de extremo a extremo con Playwright sobre la compilación de producción servida por `vite preview` (con las mismas cabeceras que Vercel), en escritorio y en móvil emulado: flujo de práctica, uso sin conexión, accesibilidad con axe, uso con teclado y adaptación a pantallas. |

`npm run check` ejecuta las pruebas y la compilación, igual que la integración continua. Las pruebas de extremo a extremo se ejecutan aparte con `npm run test:e2e`, después de `npm run build`; la integración continua las ejecuta en un trabajo propio. Los detalles de accesibilidad están en [accesibilidad.md](accesibilidad.md).

## 8. Añadir temas a una materia

El código de los ejercicios está separado por materias (áreas). Álgebra superior, Cálculo, Programación 1, Teoría musical y Geometría están declaradas en `src/domain/types.ts` (`Area`, `AREA_LABEL`, `AREA_SHORT`, `AREA_SLUG`, `AREA_BLURB`, `AREA_ORDER`, y `AREA_UNITS`, que agrupa los temas en unidades para el panel lateral y la página de la materia). Teoría musical (desde 0.37.0) tiene su núcleo de teoría en `src/core/music/theory.ts` (alturas, intervalos, escalas, armaduras, acordes y la lectura de notas escritas), sus generadores en `src/domain/music/`, el verificador de notas en `src/checking/notes.ts` y, en la interfaz, el pentagrama SVG (`ui/components/staff.ts`), el campo de notas (`notes-input.ts`) y el sintetizador Web Audio (`ui/audio.ts`). Los textos marcan las notas como `⟪C#4⟫` y la interfaz las muestra en el sistema elegido. Cálculo tiene sus temas en `src/domain/calculus/` (desde 0.16.0: «Dominio y límites» y, desde 0.17.0, «Reglas de derivación», con respuestas de tipo función `fx`, desde 0.18.0 «Aplicaciones de la derivada», con listas de números reales exactos `reals`, desde 0.19.0 «Integral definida» y desde 0.20.0 «Técnicas de integración»); Programación 1, desde 0.21.0, en `src/domain/programming/` (véase más abajo); Geometría analítica, desde 0.41.0, en `src/domain/geometry/` (un directorio por tema; ayudas comunes en `shared.ts`), con su núcleo en `src/core/geometry/geo.ts` (lectura de vectores, ecuaciones y paramétricas, y muestreo de puntos), los verificadores en `src/checking/geometry.ts` (respuestas `vector`, `eq` y `param`: las ecuaciones se comparan como conjuntos de puntos y las paramétricas por pertenencia y rango) y las gráficas SVG en `ui/components/plot.ts` (2D y perspectiva caballera para 3D, a partir del `plot` de cada paso). En cuanto una materia tiene un tema, aparece como disponible sin más cambios en la interfaz. Para añadir temas (el primero de Cálculo, «Dominio y límites», sirve de ejemplo):

1. **Tipos** (`src/domain/types.ts`): los temas en `CalculusTopic` o `GeometryTopic`, sus etiquetas en `TOPIC_LABEL`, la lista en orden en `AREA_TOPICS` y el resumen de la materia en `AREA_BLURB`. `TOPIC_ORDER` y `areaOf` se derivan solos. (Para una materia nueva, añádala también a `Area` y a las tablas de etiquetas.)
2. **Carpeta** `src/domain/<área>/`: una subcarpeta por tema con un generador por archivo, más
   - `index.ts`, que exporta todos sus generadores (como `algebraGenerators`);
   - `loaders.ts`, con un `import()` por tema (como `algebraLoaders`).
3. **Registro y carga**: añadir los generadores del área al array de `registry.ts` y sus cargadores al objeto `LOADERS` de `loader.ts`.
4. **Interfaz**: el símbolo de cada tema en `TOPIC_ICON` (`src/ui/topic-icons.ts`). El inicio, la página de la materia, la barra lateral y la práctica mixta muestran los temas nuevos sin más cambios. Actualice `tests/subjects.test.ts`, que comprueba los temas de cada materia.
5. **Notación**: las entradas del glosario de cada tema (`src/domain/glossary.ts`); la prueba del glosario exige que toda la notación de los ejercicios tenga entrada.
6. **Generar y comprobar**: `npm run docs:catalog` regenera el catálogo de la web y la documentación; después, `npm run check`. Las pruebas de generadores recorren todos los tipos del registro y comprueban que el catálogo y la carga por tema coinciden con él.

### Programación 1

Los ejercicios de Programación 1 se construyen como programas, no como texto: `src/domain/programming/lang.ts` define un árbol de sintaxis pequeño (declaraciones `int` y `double`, asignaciones simples y compuestas, `++`/`--`, `if`/`else`, `switch`, `while`, `do-while`, `for`, `break`, `continue`, impresión y, desde 0.22.0, funciones con parámetros por valor, `return` y recursión: un `Program` con `funcs` y `main`; desde 0.23.0, `char`, arreglos de `int` y cadenas de solo lectura; desde 0.24.0, matrices de `int`), un intérprete con la semántica común a C, C++ y Java, y un emisor que escribe el mismo programa en los tres lenguajes (`printf`, `cout` y `System.out`). El intérprete rechaza lo que no se comportaría igual en los tres: comportamiento no definido en C (una variable modificada con `++` y usada en la misma instrucción), desbordamiento de `int`, división entre cero, condiciones que no son booleanas (no compilan en Java), asignar un `double` a un `int` sin conversión e imprimir un `double` (cada lenguaje lo formatea distinto); con funciones, también dos llamadas en la misma expresión si alguna imprime, una función que imprime dentro de una impresión, una función que termina sin `return` y la recursión que no termina. El intérprete registra cada llamada (`RunResult.calls`) para las tablas de llamadas de las soluciones, y la opción `byRef` simula el paso por referencia para calcular la trampa de quien lo supone. Desde 0.23.0, un arreglo pasado a una función es el mismo objeto (como en los tres lenguajes) y `copyArrays` simula la copia; los índices fuera de rango se rechazan, y la longitud de una cadena solo puede guardarse en un `int` para que gcc y g++ no avisen de comparaciones con signo. Las matrices se comparten igual; cada índice se revisa con su límite (fila y columna por separado) y el parámetro matriz guarda su número de columnas para escribir `int m[][3]` en C y C++. Desde 0.25.0 hay variables compartidas (`box`: `int a` en C y C++, `int[] a = {5}` en Java), apuntadores a ellas y a arreglos (`ptr`, `deref`, `peq`) y parámetros por referencia (`int&`: `int *x` en C, `int &x` en C++, `int[] x` en Java, con `rvar` y `rarg` para el uso y la llamada); `refAsValue` simula el `&` olvidado y `RunResult.mem` guarda la memoria tras cada instrucción de main. Desde 0.26.0 hay estructuras y clases (`Program.structs`, `StructDef` con campos de tipo `int` y, si es clase, métodos): declarar con valores (`sdecl`) o en arreglo (`sarr`), campos (`fld`, `fset`, `fstep`) de un objeto, de un elemento del arreglo, por apuntador o referencia (`optr`: `r->x` en C, `r.x` en C++ y Java) o desde un método (`oself`: `self->x` en C, el campo solo en C++ y Java), copias (`scopy`; en Java, `new S(…)`), alias (`salias`: `struct S *r = &a`, `S &r = a`, `S r = a`), intercambio de registros (`sswap`) y parámetros `S` (por valor), `S&` y `S[]`. En C los métodos son funciones con `struct S *self` y se llaman `m(&c, …)`. El intérprete rechaza reemplazar o intercambiar un objeto al que se refiere un alias vivo y una llamada que modifica un objeto que la misma instrucción lee; `copyStructs` y `shareStructs` calculan las trampas de tomar un alias por copia y una copia por alias, y `MemSnap.objs` guarda cada objeto tras cada instrucción. Desde 0.27.0, `src/domain/programming/sorting/lib.ts` escribe los algoritmos clásicos (burbuja, selección, inserción y búsqueda binaria) como programas con piezas intercambiables (la comparación, la condición del `while`, una actualización de `lo` o `hi`): las trampas y las opciones de «Completar el algoritmo» son el mismo programa con otra pieza, ejecutado con el intérprete (un ciclo que no termina o un índice fuera de rango se informan como tales), y sus versiones en TypeScript dan las tablas de pasadas de las soluciones; las pruebas comprueban que ambas coinciden. La expresión `code(e, lang)` depende del lenguaje en las cadenas (`s[i]` o `s.charAt(i)`, `strlen(s)` o `s.length()`) y en los apuntadores y referencias (`*p` o `p[0]`, `*x`, `x` o `x[0]`, `&a` o `a`). Cada ejercicio lleva su listado en `Exercise.code` (`CodeListing`), y las tablas de rastreo de la solución van en `Step.table`. Las respuestas son de tipo `output` (la salida exacta, comparada línea por línea en `src/checking/output.ts`), números, o partes por respuesta.

Desde 0.28.0, en «Escritura de programas» la respuesta es de tipo `code` (`CodeSpec`: nombre, tipo devuelto y parámetros de la función, modo `ret`, `out` o `arr` según se compare lo que devuelve, lo que imprime o cómo deja un arreglo, los casos de prueba y el código inicial de cada lenguaje). `src/domain/programming/parse.ts` lee el código del alumno en C, C++ o Java (el subconjunto común: `int`, `bool`/`boolean`, arreglos de `int`, `if`, ciclos, `break`, `continue`, funciones auxiliares, recursión, `? :` como valor completo de una asignación o un `return`, e impresión con `printf`, `puts`, `putchar`, `cout` o `System.out`) y lo convierte en el mismo árbol de sintaxis; los errores (`CodeError`) llevan línea y columna, y lo que el lenguaje elegido no compilaría también es un error (una condición entera en Java, `cout` sin `using namespace std`). `harness.ts` arma, para cada prueba, el `main` que llama a la función, y `src/checking/code.ts` ejecuta la solución oficial (estricta) y la del alumno (con el intérprete en modo permisivo, un millón de pasos y 300 llamadas anidadas) y compara: si solo difieren los espacios, la respuesta es parcial; si se exige recursión y la función no se llama a sí misma, también. El verificador de código se descarga solo al abrir uno de estos ejercicios (`setCodeChecker`). La solución oficial se escribe con el árbol de sintaxis y se emite en los tres lenguajes; las pruebas comprueban que su texto, leído de nuevo por el analizador, pasa todas las pruebas, y `verify:programs` la compila con un `main` de prueba.

Desde 0.29.0, Python es el cuarto lenguaje. `CodeListing` tiene `py` (opcional) o `noPy` (la razón de que no haya versión). `src/domain/programming/python.ts` (`emitPython`) escribe el árbol de sintaxis en Python y lanza `NoPython` con lo que no tiene equivalente (`++` dentro de una expresión, `switch` con fall-through, `continue` en un `do-while`); `pyVersion` (lang.ts) además ejecuta el programa con `pyCheck`, que rechaza toda división o residuo cuyo resultado cambiaría con el redondeo hacia abajo de Python. (Hasta 0.35.0, los generadores de «completar» no tenían versión en Python ni en Rust; ver 0.36.0.) Para la escritura de programas, `src/domain/programming/parse-py.ts` (`parsePython`) lee el código del alumno en Python (sangría con símbolos INDENT/DEDENT, tipos de los parámetros tomados de la tarea, variables declaradas al inicio de la función) y lo convierte en el mismo árbol; el intérprete lo ejecuta con `py` (`//` y `%` redondean hacia abajo). Las variables de texto se guardan como una lista de piezas con su longitud y se imprimen con un ciclo. Un ejercicio de escritura no se ofrece en Python si la solución oficial, ejecutada con `py`, da otra salida en alguna prueba. `verify:programs` ejecuta cada versión en Python con `python3`.

Desde 0.30.0, Rust es el quinto lenguaje: `CodeListing` tiene `rs` o `noRs`. `src/domain/programming/rust.ts` (`emitRust`) escribe el árbol en Rust: `int`, `double` y `char` son `i32`, `f64` y `char`, con conversiones explícitas (`as`); un índice se convierte a `usize` (salvo los contadores de un `for` con límites fijos que solo se usan como índices, que Rust deduce como `usize`); `for` con contador como rango (`0..n`, `(a..=b).rev()`, `.step_by(k)`); `do-while` como `loop` con `break`; `switch` como `match`; un arreglo como `&[i32]` o `&mut [i32]`, un `int` por referencia como `&mut i32` y una estructura como `struct` con `#[derive(Clone, Copy)]` y sus métodos en un `impl` (`&self` o `&mut self`). Un análisis de punto fijo decide qué variables llevan `mut` y qué parámetros y métodos modifican lo que reciben. Lo que no tiene equivalente o no compilaría lanza `NoRust`: `++` dentro de una expresión, `switch` con caídas, `continue` en un `do-while`, aritmética de apuntadores sobre una variable, reasignar un apuntador y, sobre todo, lo que el verificador de préstamos rechaza (usar una variable mientras otro nombre para ella la modifica, pasar dos veces lo mismo cuando uno de los argumentos es `&mut`). La división entera y el residuo truncan hacia cero como en C, así que `rsVersion` (lang.ts) no necesita una ejecución aparte. `src/domain/programming/parse-rs.ts` (`parseRust`) lee el código del alumno en Rust (`let`/`let mut` con sombreado, `i32`, `bool`, `&[i32]`, `&mut [i32]`, `[0; N]`, `vec![0; n]`, `if` como valor y la expresión final sin `return`, `while`, `loop`, `for` sobre rangos o sobre `a.iter()`, `a.swap(i, j)`, `x.abs()`, `max`, `min`, `len()`, `i32::MAX`, `print!` y `println!` con `{}` y `{nombre}`, `"*".repeat(n)`), revisa lo que el compilador revisaría (condiciones `bool`, `let mut`, `&mut` en la firma y en la llamada) y lo convierte en el mismo árbol, que se ejecuta con las reglas de C. `verify:programs` compila cada versión en Rust con `rustc` (sin optimizar, para que el desbordamiento detenga el programa como en el intérprete).

Desde 0.36.0, los cinco tipos de «completar el hueco» (`pl-complete`, `pf-complete`, `po-complete`, `pa-bounds`, `pm-cond`) tienen versión en Python y Rust, y `pp-alias` en Rust en su nivel Normal. `src/domain/programming/blanks.ts` (`otherVersions`) escribe el programa completo con cada opción en Python y en Rust y lo compara con el de la opción correcta: las líneas que cambian (a lo más tres, por ejemplo el valor inicial, la condición y el cambio de un ciclo que en Python es un `while`) son el hueco, y su texto es la opción en ese lenguaje (`ChoiceOption.langLabel`; con varios huecos, las partes van en orden, separadas por «; », y un comentario al inicio del listado lo dice). Cada generador pasa `describe`, que dice lo que hace un programa: se ejecuta cada opción con las reglas de Python (`py` y `pyIndex`: `//` y `%` redondean hacia abajo y `a[-1]` es el último elemento, no un error) y la correcta debe seguir dando la salida pedida y ninguna otra; si no, ese ejercicio no tiene versión en Python y el listado dice por qué. Los pasos de la solución llevan su texto y su tabla en cada lenguaje (`Step.byLang`), y la interfaz repinta las opciones, la tabla y la respuesta al cambiar de pestaña (también en el simulacro). `verify:programs` llena el hueco con la opción correcta escrita en Python y en Rust y ejecuta esos programas con `python3` y `rustc`.

Desde 0.32.0, un parámetro de la función pedida puede ser una cadena (`CodeParam` de tipo `string`; en las pruebas, un argumento `string`), que la función solo lee. `harness.ts` la declara en el `main` de cada prueba (`texto`, `textob`…), `callText` la muestra entre comillas y el código inicial añade `string.h` (C) o `string` (C++). Los tres analizadores la convierten en las mismas expresiones del árbol (`chr`, `len`) con el tipo de parámetro `string`: en C y C++ `s[i]` lleva la marca `nul`, con la que el intérprete devuelve 0 en `s[longitud]` (el `'\0'`); un carácter es un `char` del intérprete, y las funciones de `ctype.h`, `Character`, los métodos de Python (`c.isdigit()`) y los de Rust (`c.is_ascii_digit()`) se escriben como comparaciones (`charFn` en `parse.ts`, que solo acepta argumentos sin efectos, porque se evalúan dos veces). `parse-py.ts` distingue el texto que se imprime (`str`), la cadena (`text`) y un carácter (`char`), deduce de su uso los parámetros carácter y cadena de las funciones auxiliares, y convierte `c in "aeiou"` en comparaciones. `parse-rs.ts` añade los tipos `char`, `u8`, `text` (`&str`) y `bytes` (`s.as_bytes()`), con las reglas de `rustc`: un `u8` se compara con `b'a'`, solo un `u8` se convierte con `as char` y los caracteres no se suman sin `as i32`; en el intérprete, un `u8` es un número. La regla de guardar la longitud en un `int` antes de usarla (`lenUse`) solo se aplica a los programas generados, no al código del alumno.

Desde 0.33.0, un parámetro también puede ser una matriz de enteros (`CodeParam` de tipo `int[][]` con sus columnas, `cols`; en las pruebas, un argumento `number[][]`). Cada ejercicio fija las columnas, porque C y C++ las exigen en la firma (`int m[][3]`); en Java (`int[][]`) y Python no se escriben, y en Rust van en el tipo (`&[[i32; 3]]`, `&mut` si se modifica). `harness.ts` declara la matriz de prueba (`matriz`, `matriz1`…) con la instrucción `mat` del árbol, la imprime renglón por renglón en el modo `arr` y `callText` la muestra con llaves anidadas. Los tres analizadores convierten `m[i][j]` en las expresiones `idx2`, `mset` y `mstep` que ya usaba el rastreo de matrices; la firma del alumno se compara con las columnas (salvo en Java y Python, donde el intérprete no revisa las columnas porque el parámetro no las lleva), y `len(m)` y `m.len()` usan `alen`, que con una matriz da sus renglones. `parse-py.ts` reconoce un parámetro matriz de una función auxiliar porque se indexa dos veces. Un índice fuera de rango dice si fue el del renglón o el de la columna.

Desde 0.34.0, un parámetro también puede ser una estructura: `CodeParam` de tipo `S` (por valor), `S&` (por referencia: un apuntador en C, una referencia en C++, el objeto en Java y Python, `&mut` en Rust) o `S[]` (un arreglo de estructuras), con el nombre de la estructura en `st`; `CodeSpec.structs` da sus campos (todos `int`), y en las pruebas una estructura es un `number[]` con sus campos en orden. `structText` antepone la definición al código inicial de cada lenguaje (en Rust con `#[derive(Clone, Copy)]`), y el verificador exige que el alumno la conserve con los mismos campos en el mismo orden. `harness.ts` declara los objetos de prueba con `sdecl` y `sarr` (`punto1`, `alumnos1`…) y los pasa con `sval` o `sref`; en el modo `arr` imprime los campos, y el mensaje los muestra como `{id = 2, nota = 50}`. Los cinco analizadores traducen los campos a `fld`, `fset` y `fstep`, y las copias y asignaciones de estructuras a `scopy` y `sdecl`; Java y Python se ejecutan con `shareStructs` (asignar un objeto comparte la referencia, como en el lenguaje real), y Rust exige `Copy` para copiar y `&mut` para modificar. En la solución oficial, `solFuncs` reescribe el intercambio de dos estructuras en tres asignaciones como `sswap`, que en Java y Python se lista como intercambio de referencias.

En la interfaz, `src/ui/components/code-view.ts` muestra el listado con pestañas C, C++, Java, Python y Rust (la elección se guarda en `Prefs.lang`) y un resaltado de sintaxis sencillo; el código entre comillas invertidas se muestra en letra monoespaciada en todo el texto (`rich`) y se lee tal cual en voz alta. La respuesta de tipo `output` se escribe en un área de texto (Enter agrega una línea y Ctrl + Enter verifica), sin teclado matemático. La de tipo `code`, en `src/ui/components/code-editor.ts`: pestañas de lenguaje (la misma preferencia), números de línea, un borrador por lenguaje, «Código inicial», Tab y Mayús + Tab para la sangría, Enter que la conserva, Ctrl + Enter para verificar y Esc seguido de Tab para salir del editor.

`npm run verify:programs` compila con gcc, g++, javac y rustc (y ejecuta con python3) los programas de todos los tipos y los compara con el intérprete; cualquier diferencia, aviso del compilador o programa que no compile es un fallo.

Las capas no cambian: el área nueva pertenece a `domain` y solo puede depender de `core` y de `domain`. Si necesita aritmética o representaciones nuevas (por ejemplo, vectores o límites), van en `src/core/`, con sus pruebas.
