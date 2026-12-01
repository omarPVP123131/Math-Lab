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
| Alt+1, Alt+2, Alt+3 | Cambia la dificultad. |
| Alt+K | Abre o cierra el teclado virtual. |
| Alt+M | Activa o desactiva la práctica mixta. |
| Alt+P | Abre el progreso y el historial. |
| Alt+G | Abre la notación y las abreviaturas del tema. |
| ? | Abre la ayuda. |
| Escape | Cierra el diálogo o el panel lateral abierto. |

- **Teclado virtual.** Las pestañas siguen el patrón de pestañas de WAI-ARIA: un único punto de tabulación y las flechas, Inicio y Fin para cambiar de pestaña. Cada tecla es un botón y se pulsa con Enter o con la barra espaciadora.
- **Dificultad.** Los tres niveles son botones de alternancia (`aria-pressed`). No se usa un grupo de opciones con flechas, porque cambiar de nivel genera un ejercicio nuevo y no debe ocurrir al desplazarse.
- **Fórmulas anchas.** Las fórmulas que no caben en pantalla se desplazan horizontalmente. Cuando hay desbordamiento, la región recibe el foco para poder desplazarla con las flechas.
- **Foco tras cada acción.** Al mostrar la solución, el foco pasa a ella. *Siguiente paso* lo mantiene en el botón y, en el último paso, lo lleva a la respuesta final. *Mostrar todo* lo lleva al primer paso nuevo. El foco nunca queda en un control que desaparece.
- **Panel lateral en pantallas estrechas.** Se comporta como un diálogo modal: el resto de la página queda inerte (`inert`), el foco pasa al buscador y, al cerrarlo con Escape, vuelve al botón de menú.

## 2. Lectores de pantalla

- **Anuncios.** El resultado de cada verificación, cada pista y cada paso de la solución se anuncian mediante dos regiones vivas permanentes, `polite` y `assertive`, ocultas visualmente. Las respuestas incorrectas usan la región `assertive`. Las regiones existen desde el inicio, porque una región viva que aparece al mismo tiempo que su contenido no siempre se anuncia.
- **Fórmulas.** Las fórmulas de enunciados, pistas, soluciones y etiquetas se leen en español (por ejemplo, «A igual a llave menos 5, 0 llave»). KaTeX genera además MathML para los lectores que lo interpretan.
- **Editor matemático.** Cada campo tiene un nombre accesible derivado de su etiqueta («Módulo común r», «Argumentos theta sub k»). El estado de la escritura («Escritura correcta» o la descripción del error de sintaxis) está asociado al campo y solo se anuncia cuando cambia.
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

`tests/e2e/adaptacion.spec.ts` comprueba la ausencia de desplazamiento horizontal entre 320 y 1366 px y el tamaño de los objetivos táctiles.

Las pruebas automáticas no sustituyen a la revisión manual. Antes de publicar cambios en la interfaz conviene recorrer el flujo con NVDA o VoiceOver.

## 5. Limitaciones conocidas

- La lectura de la fórmula que se está escribiendo depende de MathLive y usa sus propias reglas, que no siempre coinciden con la lectura de las fórmulas del enunciado.
- La lectura en español del resto de fórmulas cubre la notación de los temas actuales (conjuntos, números complejos, fracciones, potencias, raíces y ángulos). Una notación nueva requiere ampliar `texToSpeech` en `src/ui/a11y.ts`.
