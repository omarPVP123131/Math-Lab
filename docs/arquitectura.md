# Arquitectura

Math Lab es una aplicación estática escrita en TypeScript estricto, sin framework de interfaz y sin dependencias de ejecución. Todo el cálculo se realiza en el cliente: en el navegador para la interfaz web y en Node.js para el modo sin interfaz.

## 1. Principios

1. **Exactitud.** Los ejercicios se generan y verifican con aritmética exacta. La comparación numérica es un último recurso explícito.
2. **Determinismo.** Un ejercicio queda definido por `tipo/dificultad/semilla`. La misma terna produce el mismo resultado en cualquier entorno.
3. **Separación por capas.** La lógica matemática no conoce la interfaz, y la interfaz no contiene lógica matemática. Las reglas de dependencia se verifican automáticamente.
4. **Una sola implementación.** La web, la CLI, el protocolo JSON-RPC y el servidor MCP comparten generadores, verificador y reglas de práctica.
5. **Coste de operación nulo.** Sitio estático sin servidor; las bibliotecas externas se cargan desde una CDN pública con versión fija e integridad verificada.

## 2. Capas

```
                ┌──────────── app ────────────┐        ┌──── headless ────┐
                │ composición, store,         │        │ API, sesión,     │
                │ controlador, atajos         │        │ JSON-RPC, MCP,   │
                └──────┬───────────────┬──────┘        │ CLI (Node)       │
                       │               │               └────────┬─────────┘
                ┌──────▼──────┐  ┌─────▼──────┐                 │
                │     ui      │  │  services  │                 │
                │ componentes │  │ CDN, local │                 │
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
| `numbers/surd.ts` | Números de la forma q₀ + Σ qₖ√mₖ con mₖ libre de cuadrados; aritmética cerrada para suma, producto y división por racionales. |
| `complex/complex.ts` | Complejos exactos con partes en `Surd`; seno y coseno exactos en múltiplos de π/12; forma polar. |
| `complex/evaluate.ts` | Evaluación de expresiones: valor exacto cuando existe y valor numérico de respaldo. |
| `sets/sets.ts` | Expresiones de conjuntos, tablas de pertenencia, equivalencia, conjuntos finitos, representación LaTeX y regiones de un diagrama de Venn (código, intersección y descripción en lenguaje llano). |
| `sets/intervals.ts` | Subconjuntos de ℝ como uniones finitas de intervalos con extremos racionales exactos: forma normal, unión, intersección, complemento, diferencia, igualdad, inclusión y representación LaTeX y en texto. |
| `parsing/*` | Tokenizador del subconjunto de LaTeX que produce MathLive y parsers de expresiones complejas, expresiones de conjuntos, conjuntos por extensión e intervalos (`intervals.ts`: ℝ, ∅, uniones, `\setminus` y puntos aislados). |

### domain

| Módulo | Responsabilidad |
|---|---|
| `types.ts` | Contratos: `Exercise` (con `figure`, `arrows` o `graph` opcionales: diagrama de Venn, sagital o grafo dirigido del enunciado), `AnswerSpec`, `Step`, `VennSpec`, `Generator`. |
| `rng.ts` | Generador pseudoaleatorio con semilla. |
| `registry.ts` | Registro único de generadores y `makeExercise(tipo, dificultad, semilla)`. |
| `complex/*`, `sets/*`, `relations/*`, `functions/*` | Un generador por archivo; `sets/venn.ts` reúne los tres de diagramas de Venn. En relaciones, `shared.ts` modela las relaciones en un conjunto finito (propiedades, contraejemplos, clausuras, clases y representaciones) y `rules.ts` las definidas por una regla, cada una con la justificación general de las propiedades que cumple. En funciones, `shared.ts` modela las funciones finitas y sus diagramas sagitales, y `real.ts` las funciones reales afines, cuadráticas y racionales simples con imagen y preimagen exactas por tramos monótonos. |
| `answer-fields.ts` | Descripción de los campos de respuesta de cada `AnswerSpec` (etiquetas, ejemplos LaTeX, formato y ejemplos en texto plano). |
| `glossary.ts` | Glosario de notación: símbolos por tema (significado, ejemplo, escritura y forma de detectarlos en un ejercicio), símbolos con varios significados y abreviaturas. Fuente única del diálogo *Notación*, del método `glossary`, de `docs/glosario.md` y de los atajos de escritura del editor. |
| `practice.ts` | Reglas de práctica: intentos, rachas, estadísticas (con pistas por tipo), historial e identificadores. Funciones puras. |
| `progress.ts` | Archivo de progreso (exportación e importación validada, compartida por la web y la terminal) y selección de los tipos para repasar. Funciones puras. |

### checking

| Módulo | Responsabilidad |
|---|---|
| `check.ts` | Calificación de una respuesta frente a su `AnswerSpec`. |
| `binomial.ts` | Detección de formas binómicas no simplificadas. |
| `validate.ts` | Validación sintáctica en vivo de un campo. |
| `regions.ts` | Lectura de una selección de regiones de un diagrama (códigos o intersecciones, una región por elemento). |
| `normalize.ts` | Traducción de texto plano y Unicode al LaTeX que entienden los parsers. |

### services

| Módulo | Responsabilidad |
|---|---|
| `cdn-manifest.ts` | Versiones, URL, hashes SRI y fuentes de KaTeX y MathLive (módulo puro, compartido con la compilación y las pruebas). |
| `cdn.ts` | Carga de las bibliotecas con verificación de integridad y tiempo límite. |
| `storage.ts` | Preferencias y estadísticas en `localStorage`, con migración de claves de versiones anteriores y aviso si el almacenamiento está bloqueado o lleno. |
| `router.ts` | Enrutado por hash y enlaces compartibles; informa de las partes no válidas de un enlace. |
| `schedule.ts` | Reparto del trabajo de arranque en tareas cortas (`nextTask`) y trabajo diferido a los ratos libres del navegador (`whenIdle`). |
| `offline.ts` | Registro del service worker en producción y notificación de disponibilidad sin conexión y de versiones nuevas. |

### ui

Componentes funcionales que crean DOM con un pequeño ayudante (`dom.ts`) y se suscriben a claves concretas del store: cabecera, barra lateral, panel de ejercicio, campos de respuesta, solución, teclado matemático, diálogos de ayuda, de progreso y de notación, notificaciones, diagramas de Venn en SVG (`venn.ts`, con una descripción textual de regiones y contenido), diagramas sagitales (`sagittal.ts`, con la lista de flechas como nombre accesible), grafos dirigidos de relaciones (`digraph.ts`, con lazos, arcos de ida y vuelta y la lista de pares como nombre accesible) y el diagrama interactivo de las respuestas de tipo regiones (`venn-input.ts`: clic sobre el dibujo y lista de casillas sincronizada, que es el control accesible). Los adaptadores (`adapters/katex.ts`, `adapters/mathfield.ts`) aíslan las bibliotecas externas. Los iconos son SVG en línea (`icons.ts`).

### app

`main.ts` es la raíz de composición: carga KaTeX, crea el store y el controlador y monta los componentes. MathLive, que pesa unas tres veces más que KaTeX, no retrasa el primer ejercicio: se pide con `<link rel="preload">` en cuanto KaTeX está listo y se ejecuta después del primer pintado. Hasta entonces, cada campo de respuesta es un marcador que `answer-fields.ts` sustituye por el editor; si la descarga falla, por un campo de texto plano cuya entrada pasa por `normalizeInput`, como en el modo sin interfaz. `store.ts` es un contenedor de estado observable por claves. `controller.ts` implementa los casos de uso (abrir, verificar, pista, solución, práctica mixta, preferencias) sin tocar el DOM. `shortcuts.ts` registra los atajos globales.

### headless

`api.ts` construye vistas serializables; `session.ts` mantiene el estado de práctica; `protocol.ts` declara cada operación una sola vez con su esquema JSON y deriva de esa tabla el despachador JSON-RPC; `mcp.ts` adapta las mismas operaciones a MCP; `markdown.ts` produce la salida legible; `cli.ts` gestiona argumentos, archivos y stdio. Véase [Modo sin interfaz](headless.md).

## 4. Flujo de datos en la web

1. El router lee `#tipo/dificultad/semilla` y llama a `controller.open()`.
2. El controlador genera el ejercicio con `makeExercise()` y actualiza el store.
3. Los componentes suscritos a `exercise` se vuelven a dibujar.
4. Al verificar, el panel lee los campos y llama a `controller.submit()`, que califica con `check()` y aplica `applySubmit()` (reglas de práctica).
5. El store notifica `attempt` y `stats`; los componentes afectados se actualizan y las estadísticas se guardan.

## 5. Generación de ejercicios

Los generadores trabajan en sentido inverso: eligen primero una solución con valores adecuados para la dificultad y construyen después el enunciado. Así se garantiza que las respuestas sean expresables de forma exacta y que los números sean razonables. Cada generador devuelve el enunciado, la expresión principal, la especificación de respuesta (`AnswerSpec`), las pistas graduales y los pasos de la solución, que pueden incluir diagramas de Venn descritos como datos (`VennSpec`).

## 6. Dependencias externas

| Biblioteca | Uso | Carga |
|---|---|---|
| KaTeX 0.19.1 | Composición tipográfica de fórmulas | jsDelivr con SRI |
| MathLive 0.111.4 | Editor matemático | jsDelivr con SRI, después del primer pintado |

Las dependencias de desarrollo son Vite, TypeScript, tsx, `@types/node` y KaTeX (para comprobar en los tests que todo el LaTeX generado compila). El modo sin interfaz no utiliza ninguna biblioteca externa.

## 7. Pruebas

| Prueba | Contenido |
|---|---|
| `tests/layers.test.ts` | Reglas de dependencia entre capas y uso de APIs de plataforma. |
| `tests/parser.test.ts` | Casos de entrada representativos de MathLive y su calificación esperada. |
| `tests/generators.test.ts` | Genera N ejercicios por tipo y dificultad (150 por defecto; 1 000 en la integración continua), compila todo su LaTeX con KaTeX y comprueba que la respuesta oficial se califica como correcta. |
| `tests/comprehension.test.ts` | Descripciones de conjuntos por comprensión: cada una define exactamente el conjunto esperado. |
| `tests/headers.test.ts` | La CSP de `vercel.json` permite exactamente los orígenes de la CDN e incluye el hash del script en línea. |
| `tests/glossary.test.ts` | Toda la notación de los ejercicios generados tiene entrada en el glosario de su tema; cada entrada aparece en algún ejercicio; el LaTeX compila; las formas en texto plano se aceptan y `docs/glosario.md` está actualizado. |
| `tests/headless.test.ts` | Normalización, ejemplos documentados, reglas de práctica, sesión, JSON-RPC, MCP y la CLI como proceso real. |
| `tests/e2e/*.spec.ts` | Pruebas de extremo a extremo con Playwright sobre la compilación de producción servida por `vite preview` (con las mismas cabeceras que Vercel), en escritorio y en móvil emulado: flujo de práctica, uso sin conexión, accesibilidad con axe, uso con teclado y adaptación a pantallas. |

`npm run check` ejecuta las pruebas y la compilación, igual que la integración continua. Las pruebas de extremo a extremo se ejecutan aparte con `npm run test:e2e`, después de `npm run build`; la integración continua las ejecuta en un trabajo propio. Los detalles de accesibilidad están en [accesibilidad.md](accesibilidad.md).
