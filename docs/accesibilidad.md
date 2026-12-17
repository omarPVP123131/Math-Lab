# Accesibilidad

Math Lab tiene como objetivo cumplir el nivel AA de las Pautas de Accesibilidad para el Contenido Web (WCAG 2.2). Este documento describe cómo se usa la aplicación con teclado y con lector de pantalla, qué decisiones de diseño lo hacen posible y cómo se comprueba.

## 1. Uso con teclado

Todas las funciones están disponibles sin ratón ni pantalla táctil.

| Tecla | Acción |
|---|---|
| Tab / Mayús+Tab | Recorre los controles en el orden visual. El primero es el enlace *Saltar al ejercicio*. |
| Enter (en el editor) | Verifica la respuesta. |
| Alt+H | Muestra la siguiente pista. |
| Alt+S | Muestra la solución. |
| Alt+N | Ejercicio siguiente. |
| Alt+1, Alt+2, Alt+3, Alt+4 | Cambia la dificultad (Básico, Normal, Intermedio, Difícil). |
| Alt+K | Abre o cierra el teclado virtual. |
| Alt+M | Activa o desactiva la práctica mixta. |
| Alt+P | Abre el progreso y el historial. |
| Alt+G | Abre la notación y las abreviaturas del tema. |
| Alt+C | Abre la calculadora; el foco va a la línea de la operación. |
| Alt+F | Abre el formulario del tema; el foco va al selector de tema. |
| ? | Abre la ayuda. |
| Escape | Cierra el diálogo o el panel lateral abierto. |

- **Teclado virtual.** Las pestañas siguen el patrón de pestañas de WAI-ARIA: un único punto de tabulación y las flechas, Inicio y Fin para cambiar de pestaña. En pantallas estrechas la barra de pestañas se desplaza en horizontal y muestra siempre la seleccionada; el botón de cerrar queda fijo a la derecha. Las respuestas de Cálculo abren el grupo «Funciones (Cálculo)» (ln, eˣ, raíces, seno, coseno, tangente, secante y la constante C); las que piden números reales (puntos críticos, dimensiones óptimas) abren «Números reales» (fracción, raíces cuadrada, cúbica y n-ésima, π, e, ln, la coma para separar valores, ± y «Ninguno»). En un ejercicio por partes el grupo cambia al pasar el foco a cada campo. Cada tecla es un botón y se pulsa con Enter o con la barra espaciadora.
- **Dificultad.** Los cuatro niveles son botones de alternancia (`aria-pressed`). No se usa un grupo de opciones con flechas, porque cambiar de nivel genera un ejercicio nuevo y no debe ocurrir al desplazarse.
- **Fórmulas anchas.** Las fórmulas que no caben en pantalla se desplazan horizontalmente. Cuando hay desbordamiento, la región recibe el foco para poder desplazarla con las flechas.
- **Foco tras cada acción.** Al mostrar la solución, el foco pasa a ella. *Siguiente paso* lo mantiene en el botón y, en el último paso, lo lleva a la respuesta final. *Mostrar todo* lo lleva al primer paso nuevo. El foco nunca queda en un control que desaparece.
- **Panel lateral en pantallas estrechas.** Se comporta como un diálogo modal: el resto de la página queda inerte (`inert`), el foco pasa al buscador (en pantallas táctiles, al ejercicio actual, para no abrir el teclado del sistema) y, al cerrarlo con Escape, vuelve al botón de menú. Solo queda desplegado el tema actual; los demás se ven como encabezados.

## 2. Lectores de pantalla

- **Anuncios.** El resultado de cada verificación, cada pista y cada paso de la solución se anuncian mediante dos regiones vivas permanentes, `polite` y `assertive`, ocultas visualmente. Las respuestas incorrectas usan la región `assertive`. Las regiones existen desde el inicio, porque una región viva que aparece al mismo tiempo que su contenido no siempre se anuncia.
- **Fórmulas.** Las fórmulas de enunciados, pistas, soluciones y etiquetas se leen en español (por ejemplo, «A igual a llave menos 5, 0 llave»). KaTeX genera además MathML para los lectores que lo interpretan.
- **Editor matemático.** Cada campo tiene un nombre accesible derivado de su etiqueta («Módulo común r», «Argumentos theta sub k»). El estado de la escritura («Escritura correcta» o la descripción del error de sintaxis) está asociado al campo y solo se anuncia cuando cambia.
- **Carga del editor.** Mientras se descarga MathLive, cada campo es una región de estado con el texto «Cargando el editor…». Si el editor no llega a cargarse, el campo de texto plano que lo sustituye conserva la etiqueta y la descripción, y añade una indicación de cómo escribir.
- **Diagramas de Venn.** Cada diagrama tiene un nombre accesible que describe las regiones sombreadas y el contenido de cada región («solo en A: 5; en A y B: x»). En los ejercicios de sombrear, el control accesible es la lista de casillas «Regiones del diagrama», una por región; el dibujo, que responde al clic, se oculta a las tecnologías de apoyo para no duplicarla.
- **Grafos de relaciones.** Cada grafo dirigido tiene un nombre accesible con el conjunto y la lista de flechas («1 a 2; lazo en 3»), y en las soluciones, los pares o elementos resaltados. Los colores no son la única pista: el texto del paso nombra los mismos pares.
- **Diagramas del rastreo.** Desde 0.63.0, el diagrama de flujo que acompaña al rastreo paso a paso tiene como nombre accesible su descripción en texto, símbolo por símbolo y con sangría por rama (la misma de `flowText`), y el árbol de llamadas dice cuántas llamadas hay; una línea oculta enumera las llamadas hechas hasta el paso actual con lo que devolvió cada una. Cada paso se sigue anunciando con su nota, así que el diagrama no es la única fuente: el símbolo resaltado corresponde a la línea marcada en el código. Las vistas «Lado a lado» y «Pestañas» son botones de alternancia (`aria-pressed`); las pestañas Código, Diagrama de flujo y Árbol de llamadas siguen el patrón de WAI-ARIA (flechas, Inicio y Fin), y en ellas y en los diagramas desplazables las flechas no mueven el rastreo.
- **Contadores e iconos.** Los iconos decorativos están ocultos para las tecnologías de apoyo y los contadores numéricos tienen una descripción textual.

## 3. Presentación

- **Contraste.** Los textos y los indicadores de estado cumplen el contraste mínimo de 4,5:1 en los temas claro y oscuro.
- **Objetivos táctiles.** Con un puntero impreciso (pantallas táctiles), botones, pestañas, teclas y campos miden al menos 44 × 44 px. En pantallas de poca altura, como un teléfono en horizontal, el teclado virtual conserva el tamaño compacto para no tapar el ejercicio.
- **Movimiento reducido.** Con `prefers-reduced-motion` se suprimen las transiciones y los desplazamientos animados.
- **Ampliación.** La interfaz se adapta a anchos de 320 px sin desplazamiento horizontal, lo que equivale a una ampliación del 400 % en una pantalla de 1280 px.

## 4. Comprobación

La prueba `tests/e2e/accesibilidad.spec.ts` se ejecuta en la integración continua en un navegador de escritorio y en uno móvil emulado. Comprueba:

- que axe (reglas WCAG 2.0, 2.1 y 2.2 de nivel A y AA) no informa de ninguna infracción en los estados principales: ejercicio inicial, respuesta verificada, teclado virtual abierto, solución completa, opción múltiple, campos múltiples, diálogos de ayuda y de progreso y panel lateral móvil, en los temas claro y oscuro;
- el flujo completo con teclado: enlace de salto, respuesta, pista, solución y teclado virtual;
- los anuncios y los nombres accesibles de los campos;
- el comportamiento modal del panel lateral móvil.

`tests/e2e/notacion.spec.ts` comprueba el diálogo de notación: apertura con el botón y con Alt+G, salto del foco desde «En este ejercicio» a la entrada correspondiente, cambio de tema, cierre con Escape con retorno del foco y ausencia de infracciones de axe en ambos temas.

`tests/e2e/calculadora.spec.ts` comprueba la calculadora (resultados, errores con `role="alert"`, historial, botonera y herramientas), su apertura y la del formulario desde un ejercicio con el botón y con Alt+C y Alt+F, el retorno del foco al cerrar y la ausencia de infracciones de axe en ambos temas. Cada resultado se anuncia en la región de avisos con su lectura («Resultado: 5 raíz cuadrada de 2, aproximadamente 7.071067812.»).

`tests/e2e/venn.spec.ts` comprueba los tres tipos de diagramas de Venn, la selección de regiones con casillas y con clic, la descripción accesible de los diagramas del enunciado y la ausencia de infracciones de axe en ambos temas.

`tests/e2e/relaciones.spec.ts` comprueba la descripción accesible del grafo, las respuestas de pares y de clases con sus mensajes y la ausencia de infracciones de axe en ambos temas, también con la solución completa desplegada.

`tests/e2e/materias.spec.ts` comprueba la página de inicio y las de materia: encabezados y regiones con nombre, la ruta (`nav` «Ruta», con la página actual marcada con `aria-current`), las pestañas de materia de la barra superior (`aria-current` en la materia actual), el foco que pasa al título al cambiar de página, la navegación con Atrás y la ausencia de infracciones de axe en el inicio, en Álgebra superior, en Cálculo y en una materia «Próximamente», en ambos temas.

`tests/e2e/aplicaciones.spec.ts` comprueba las respuestas por partes de «Aplicaciones de la derivada» (listas de números reales con calificación parcial, «ninguno», decimales aproximados), que el teclado abre «Números reales» y cambia de grupo con el campo enfocado, y la ausencia de infracciones de axe con la solución abierta (tablas de signos, optimización y recta tangente).

`tests/e2e/integrales.spec.ts` comprueba «Integral definida»: mensajes de las trampas de las sumas de Riemann, del teorema fundamental y del área; formas equivalentes aceptadas; que la tecla de variable del teclado escribe i en los puntos xᵢ; y la ausencia de infracciones de axe con la solución abierta en los cuatro tipos. Las fórmulas se leen en voz alta con su sentido: «integral de 0 a 2 de…», «suma desde i igual a 1 hasta n de…», «límite cuando n tiende a infinito de…» y «[F] evaluado entre a y b». Lo comprueba `tests/speech.test.ts`.

`tests/e2e/tecnicas.spec.ts` comprueba «Técnicas de integración» con los ejercicios 3, 5, 6, 7 y 9 del parcial: mensajes de las trampas (el factor de du, los límites en x), formas equivalentes aceptadas y la ausencia de infracciones de axe con la solución abierta, incluida la tabla del método tabular. Las opciones que son solo una fórmula («u = x⁴, dv = e²ˣ dx») tienen como nombre accesible su lectura hablada, y el valor absoluto se lee «logaritmo natural de valor absoluto de coseno de x» en lugar de «barra».

`tests/e2e/programacion.spec.ts` comprueba Programación 1: las pestañas de lenguaje siguen el patrón de pestañas de ARIA (`tablist`, `tab` con `aria-selected` y un solo elemento en el orden de tabulación, flechas izquierda y derecha, Inicio y Fin) y el listado es un `tabpanel` enfocable y desplazable; la salida se escribe en un área de texto con etiqueta, donde Enter agrega una línea y Ctrl + Enter verifica; el teclado matemático no se ofrece porque no sirve para escribir texto; y no hay infracciones de axe con la solución abierta (tablas de rastreo y, desde 0.22.0, tablas de llamadas de funciones, con encabezados `th scope="col"`). El código entre comillas invertidas se lee tal cual y no como fórmula. En móvil, las pestañas miden al menos 44 px.

`tests/e2e/calculo.spec.ts` comprueba la página de Cálculo, los dominios escritos como unión de intervalos, los mensajes de los errores habituales en los límites y la ausencia de infracciones de axe con la solución abierta (tabla de signos y derivada por definición).

`tests/e2e/geometria.spec.ts` comprueba la página de Geometría analítica, respuestas de tipo vector, ecuación y paramétricas escritas en formas equivalentes, que el teclado en pantalla abra la capa «xyz» en esos campos y la ausencia de infracciones de axe con la solución abierta. Cada gráfica es un `svg` con `role="img"` y un `aria-label` que nombra sus elementos y las coordenadas de los puntos rotulados.

`tests/e2e/adaptacion.spec.ts` comprueba la ausencia de desplazamiento horizontal entre 320 y 1366 px y el tamaño de los objetivos táctiles.

Las pruebas automáticas no sustituyen a la revisión manual. Antes de publicar cambios en la interfaz conviene recorrer el flujo con NVDA o VoiceOver.

### Revisión manual con lector de pantalla

Combinaciones recomendadas: NVDA con Firefox o Chrome en Windows, y VoiceOver con Safari en macOS e iOS. En cada versión que cambie la interfaz, recorra la lista con un ejercicio de respuesta escrita (`#s-ops/2/5`), uno de opción múltiple (`#s-comp/3/1`) y uno de campos múltiples (`#c-roots/3/11`).

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Cargar la página y pulsar Tab | Se anuncia «Saltar al ejercicio»; al activarlo, el foco pasa al ejercicio. |
| 2 | Recorrer el enunciado con las flechas | Las fórmulas se leen en español («A unión B», «llave 1, 2 llave»), no como código. |
| 3 | Llegar al campo de respuesta | Se anuncia la etiqueta («Resultado», «Módulo común r») y la ayuda de formato. |
| 4 | Escribir una respuesta mal formada y esperar | Se anuncia una sola vez la descripción del error de escritura. |
| 5 | Pulsar Intro con una respuesta incorrecta | El resultado se anuncia de inmediato, interrumpiendo la lectura. |
| 6 | Pedir una pista (Alt+H) | Se anuncia «Pista 1 de N» seguida del texto. |
| 7 | Abrir la solución y avanzar paso a paso | Cada paso se anuncia; el foco va al paso nuevo y, al final, a la respuesta. |
| 8 | Abrir el teclado virtual (Alt+K) | Las pestañas se anuncian por nombre («Números complejos») y se recorren con las flechas. |
| 9 | Abrir *Notación* (Alt+G) | Se anuncia el diálogo; «En este ejercicio» lleva a cada entrada; Escape devuelve el foco al botón. |
| 10 | Elegir una opción en una pregunta de opción múltiple | Se anuncia como botón de alternancia pulsado y después el resultado. |
| 11 | Leer el diagrama de `#s-vcount/4/5` y marcar regiones en `#s-vshade/4/4` | El diagrama se describe por regiones; cada casilla se anuncia con su región («En A y B, fuera de C») y su estado. |
| 12 | Leer el grafo de `#r-props/2/1` y responder `#r-close/2/1` | El grafo se lee como lista de flechas; un par sobrante se anuncia como «sobra 1 par». |
| 13 | En móvil, abrir el menú de temas | El resto de la página queda inerte; al cerrar, el foco vuelve al botón de menú. |

Anote cualquier discrepancia en una incidencia con el lector, su versión, el navegador y el ejercicio (`#tipo/nivel/semilla`).

## 5. Limitaciones conocidas

- La lectura de la fórmula que se está escribiendo depende de MathLive y usa sus propias reglas, que no siempre coinciden con la lectura de las fórmulas del enunciado.
- La lectura en español del resto de fórmulas cubre la notación de los temas actuales (conjuntos, números complejos, fracciones, potencias, raíces y ángulos). Una notación nueva requiere ampliar `texToSpeech` en `src/ui/a11y.ts`.
