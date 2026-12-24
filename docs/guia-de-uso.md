# Guía de uso de la aplicación web

Este documento describe el funcionamiento de la interfaz web de Math Lab. Para el uso desde la terminal o por agentes de IA, consulte [Modo sin interfaz](headless.md).

## 1. Flujo de trabajo

### Materias y página de inicio

Los ejercicios se organizan por materias: **Álgebra superior**, **Cálculo**, **Geometría analítica**, **Programación 1** y **Teoría musical**. En los ejercicios de Geometría analítica el teclado en pantalla abre la capa «xyz» (variables, $\hat{i}, \hat{j}, \hat{k}$, raíces y funciones trigonométricas); los vectores se escriben `(2, 3, -1)`, `<2, 3, -1>` o `2i + 3j - k`, las ecuaciones en cualquier forma equivalente y las paramétricas como `x = 1 + 2t, y = 3 - t` (también se acepta `sen`).

- La **página de inicio** (la dirección principal, el logotipo o «Inicio» en la barra lateral) presenta las materias con su progreso, el acceso al simulacro y, antes de las materias, **Continuar donde te quedaste** (si ya se ha practicado), que abre un ejercicio nuevo del último tipo. La primera vez, en su lugar, aparece **Cómo se usa, en tres pasos** (elegir materia, elegir tema y responder); *Entendido* la cierra para siempre y desaparece sola tras el primer ejercicio.
- En cada tarjeta de tema, **Empezar** (o **Seguir practicando**) abre el primer tipo del tema que aún no tiene ningún ejercicio resuelto, y **Mezclar** activa la práctica mixta de ese tema.
- La **página de una materia** (`#materia/algebra`, `#materia/calculo`, `#materia/programacion`, `#materia/teoria-musical`, `#materia/geometria`) muestra sus temas, agrupados por unidad, con todos sus tipos de ejercicio. Se abre desde las pestañas de la barra superior (en pantallas anchas), desde el selector de materia del panel de temas (en pantallas angostas, donde la barra superior no tiene pestañas; en las anchas, el panel muestra el nombre de la materia de la lista) o desde la ruta que aparece sobre el título de cada ejercicio («Álgebra superior › Polinomios»).
- El botón **Atrás** del navegador recorre las páginas y los ejercicios visitados.

### Práctica

1. **Elegir un tipo de ejercicio** en una tarjeta de tema o en la barra lateral, que muestra la materia actual (se cambia con el selector de arriba) con sus tipos agrupados por unidad y por tema en secciones plegables. La búsqueda abarca todas las materias y encuentra por nombre del tipo, del tema o de la materia (sin distinguir tildes; Enter abre el primer resultado); solo se muestran las materias con coincidencias. Fuera de una materia (inicio, calculadora, graficadora) y sin ejercicios hechos, el panel no muestra ninguna lista: invita a elegir una materia. En pantallas angostas el panel se abre con el botón **Temas** de la barra superior. También puede activarse la **práctica mixta** para recibir tipos aleatorios.
2. **Elegir la dificultad** junto al título del ejercicio: Básico, Normal, Intermedio o Difícil. Básico tiene los casos más directos (números chicos, pocos pasos); Normal, un solo procedimiento; Intermedio combina ideas o tiene trampas; Difícil, problemas de examen exigentes. Al pasar el puntero por un nivel se ve esta descripción.
3. **Leer el enunciado.** Los datos (conjuntos, valores, condiciones) aparecen agrupados en un recuadro, uno por línea; debajo figuran la pregunta y, si la hay, la expresión principal destacada. Si algún símbolo no resulta familiar, el botón **Notación** (con icono de libro, junto al selector de dificultad, o Alt+G) explica su significado; véase [Notación](#notación).
4. **Escribir la respuesta** en el editor matemático. Bajo cada campo se indican el formato esperado, ejemplos válidos y, en tiempo real, si la escritura es correcta.
5. **Verificar** con el botón correspondiente o con la tecla Enter. La retroalimentación explica el resultado e indica si la comparación fue exacta o numérica.
6. Si es necesario, **solicitar pistas**, que son graduales (el botón indica cuántas quedan), o **consultar la solución** paso a paso.
7. Pasar al **siguiente ejercicio**.

### Teoría musical

- El **pentagrama** del enunciado se dibuja con su clave, armadura y compás. Si es más ancho que la pantalla, se desplaza de lado (también con las flechas del teclado).
- Las **notas** se escriben separadas por espacios, con nombres latinos o con letras: `Do# Mi Sol#`, `C# E G#`, `Fa sostenido`, `Sib`. Toda nota escrita lleva su octava, pegada al nombre (índice científico): el do central es `Do4` (`C4`) y la octava cambia en cada Do (`Si3`, `Do4`). En escalas y acordes el enunciado indica dónde empieza (por ejemplo, «desde Re4» o «con el bajo en la octava 4») y las demás notas se escriben en posición cerrada, cada una la más cercana por encima de la anterior; en una armadura, cada alteración va con la octava de la línea o el espacio donde se escribe (Fa♯5, Do♯5… en clave de sol). También pueden tocarse en la **botonera** (primero la alteración, luego la nota; con − y + se cambia la octava) o con un **clic en el pentagrama** de la respuesta, que además dibuja lo escrito para revisarlo antes de verificar.
- La ortografía cuenta: `Reb` no es lo mismo que `Do#` aunque suenen igual. Una nota enarmónica, la octava equivocada o el orden cambiado cuentan como parcialmente correctos, con la explicación.
- El botón **Do / C**, junto a la dificultad, cambia los nombres de las notas en todo el ejercicio y la solución; la elección se recuerda.
- En el **entrenamiento auditivo**, el botón **Escuchar** reproduce el fragmento las veces que haga falta (Detener lo corta). El pentagrama aparece en la solución.

Cada ejercicio queda identificado en la dirección de la página (`#tipo/dificultad/semilla`). El botón **Compartir**, junto al selector de dificultad, copia un enlace (en dispositivos táctiles abre el menú de compartir del sistema) que reproduce exactamente el mismo ejercicio en cualquier dispositivo.

## 2. Resultados de la verificación

| Resultado | Significado |
|---|---|
| Correcto | El valor es correcto y está expresado en la forma solicitada. |
| Parcialmente correcto | El valor es correcto pero no está en la forma pedida (por ejemplo, sin simplificar o sin racionalizar), o falta alguna solución de una lista. |
| Incorrecto | El valor no coincide. Reinicia la racha. |
| No se pudo calificar | La expresión contiene un error de sintaxis o el campo está vacío. No cuenta como intento. |

La etiqueta **exacta** indica una comparación simbólica con aritmética exacta. La etiqueta **numérica** indica una comparación en coma flotante con tolerancia relativa de 10⁻⁹, que solo se utiliza cuando la expresión del usuario contiene funciones sin forma exacta conocida.

### Ejercicios con diagramas de Venn

- **Leer un diagrama:** se escribe una expresión de conjuntos que describa la región sombreada. Se acepta cualquier expresión equivalente; si existe una más breve, el mensaje la muestra.
- **Sombrear un diagrama:** se seleccionan las regiones que forman el conjunto, con un clic (o toque) sobre cada región del diagrama o con la lista de casillas que lo acompaña («Solo en A», «En A y B, fuera de C»…). Ambos controles están sincronizados; la lista se usa con el teclado y con lector de pantalla. Al verificar, el mensaje indica cuántas regiones sobran o faltan.
- **Contar con un diagrama:** el diagrama indica el número de elementos de cada región; las regiones desconocidas aparecen como x o y y se deducen de los totales dados. La respuesta es un número entero.

### Convenciones de notación

- ℕ = {1, 2, 3, …}: el cero no se considera natural. Cuando un ejercicio usa ℕ, el enunciado lo recuerda.
- En los conjuntos por extensión, el orden de los elementos y las repeticiones no importan: {3, −1, 0} y {−1, 0, 3} son la misma respuesta.
- ⊊ indica inclusión estricta: A ⊊ B significa que todo elemento de A está en B y que A ≠ B.

### Notación

El botón **Notación y abreviaturas** (o Alt+G) abre una referencia rápida del tema del ejercicio:

- **En este ejercicio:** los símbolos que aparecen en el enunciado, las pistas o la solución del ejercicio actual. Al pulsar uno se muestra su descripción.
- **Símbolos del tema y notación común:** cada símbolo con su nombre, su significado, un ejemplo y, si puede formar parte de una respuesta, cómo escribirlo (palabra que se convierte al teclearla o tecla del teclado matemático).
- **Símbolos con varios significados:** por ejemplo, las barras indican la cardinalidad en |A|, el valor absoluto en |x − a| y el módulo en |z|.
- **Abreviaturas:** cis, Re, Im, mod, cuadrantes I a IV, prefijos de los identificadores, etc.

Los botones de la parte superior permiten consultar la notación de otro tema. El [glosario completo](glosario.md) reúne todos los temas.

### Calculadora y formulario

La **calculadora** (enlace *Calculadora* del menú, o el botón de la calculadora junto a la dificultad, o Alt+C) da resultados exactos mientras se puede: `1/3 + 1/6` da `1/2`, `sqrt(12)` da `2√3`, `(2+3i)(1-i)` da `5 + i`, `asin(1/2)` da `30` en grados o `π/6` en radianes; siempre muestra también el decimal. Se escribe con `*`, `/`, `^`, `sqrt( )`, `sen( )`, `log(b, x)`, `nCr(n, r)`, `n!`, `|x|`, `i`, `pi`; los puntos y vectores entre paréntesis, `(1, 2, 3)`, con `·` para el producto punto y `cruz(u, v)` o `x` para el cruz. `a = 2/3` guarda una variable y `ans` es el último resultado; la flecha ↑ recupera la operación anterior y «Copiar» copia el resultado en texto para pegarlo en una respuesta. El botón **DEG / RAD** elige la unidad de los ángulos; `30°` siempre son grados.

Debajo están las **herramientas por materia** (en un ejercicio se abren las de su materia): raíces de un polinomio, límites por tabla, sistemas de ecuaciones, operaciones con vectores, división entera en cada lenguaje, bases numéricas, frecuencias de notas e intervalos, entre otras. Sirven para comprobar un paso hecho a mano; los ejercicios se califican con su propio método exacto.

El **formulario** (botón Σ o Alt+F) muestra las fórmulas y reglas del tema del ejercicio; se puede cambiar de materia y de tema. También está en la página de la calculadora.

## 3. Editor matemático

El editor es [MathLive](https://cortexjs.io/mathlive/). Además de la escritura habitual (`/` crea una fracción, `^` un exponente), reconoce las siguientes palabras, que se sustituyen automáticamente:

| Escriba | Obtiene | Escriba | Obtiene |
|---|---|---|---|
| `sqrt` | √ | `cup`, `union` | ∪ |
| `pi` | π | `cap`, `inter` | ∩ |
| `pm` | ± | `menos`, `setminus` | ∖ |
| `cis` | cis | `delta` | △ |
| `conj` | conjugado | `comp` | complemento |
| | | `vacio`, `empty` | ∅ |

El editor se descarga después de mostrar el enunciado, de modo que en conexiones lentas el ejercicio puede leerse antes de que el campo esté listo; mientras tanto, el campo indica «Cargando el editor…». Las preguntas de opción múltiple no lo necesitan.

### Teclado matemático

El botón **Teclado**, situado junto a la etiqueta del campo de respuesta (o Alt+K), muestra un teclado virtual con cuatro capas:

- **123**: dígitos, operaciones, paréntesis, potencias, raíces, i, π, ±, grados y llaves.
- **ℂ**: unidad imaginaria, π, exponencial, coseno, seno, cis, módulo, conjugado, raíces y fracciones.
- **∪ ∩**: operaciones de conjuntos, variables A, B, C, complemento, llaves, pares ordenados y producto cartesiano.
- **abc**: letras.

La capa adecuada se selecciona automáticamente según el ejercicio. Las teclas no retiran el foco del campo, de modo que pueden combinarse con el teclado físico. En dispositivos táctiles, mientras el teclado virtual está abierto no aparece el teclado del sistema, y la página reserva el espacio necesario para que no oculte el contenido.

## 4. Práctica mixta

En la parte superior de la barra lateral, el selector **Práctica mixta** permite elegir entre todo el catálogo, un único tema o el **repaso**, que solo propone los tipos con menor precisión (véase la sección 5). Con la práctica mixta activa, cada ejercicio nuevo es de un tipo elegido al azar dentro del conjunto (sin repetir el tipo inmediatamente anterior). Seleccionar un tipo concreto en la barra lateral desactiva la práctica mixta. El atajo Alt+M la activa o desactiva.

## 5. Progreso e historial

El indicador de progreso de la cabecera, que muestra los ejercicios resueltos, la racha actual y la precisión (o Alt+P), abre un panel con:

- resumen: resueltos, intentados, precisión, racha actual y mejor racha;
- **Para repasar:** hasta tres tipos con al menos dos intentos y menos del 80 % de precisión, del peor al mejor, cada uno con un botón *Practicar*. El botón *Repaso mixto* activa la práctica mixta con esos tipos (hasta cinco); cuando ninguno queda por debajo del 80 %, el repaso se desactiva solo;
- desglose **por materia**, en secciones plegables con su resumen (tipos resueltos y precisión): abiertas la materia actual y las que tienen ejercicios intentados. Dentro, cada tipo por tema, con acceso directo y el número de pistas vistas;
- historial de los últimos ejercicios, con su estado (resuelto, solución consultada o intentado), número de respuestas y pistas. Cada entrada abre de nuevo el ejercicio.

Los datos se guardan exclusivamente en el almacenamiento local del navegador. El mismo panel permite reiniciarlos y **exportarlos e importarlos**:

- *Exportar* descarga un archivo `math-lab-progreso-AAAA-MM-DD.json` con las estadísticas, las pistas y el historial.
- *Importar…* lee un archivo exportado (en este u otro navegador, o en la terminal con `math-lab export`), muestra su contenido y, tras confirmar, **sustituye** el progreso del navegador. Las entradas dañadas se descartan y se indica cuántas.

Reglas de las estadísticas:

- Un ejercicio cuenta como intento con la primera respuesta calificada o al consultar su solución.
- Un ejercicio cuenta como resuelto si se responde correctamente antes de consultar la solución.
- La racha aumenta con cada ejercicio resuelto y se reinicia con una respuesta incorrecta o al consultar la solución de un ejercicio no resuelto.
- Ver una pista no cuenta como intento, pero se suma a las pistas del tipo; si el ejercicio ya estaba en el historial, su entrada se actualiza.

## 6. Atajos de teclado

| Atajo | Acción |
|---|---|
| Enter | Verificar la respuesta (dentro de un campo) |
| Alt+N | Nuevo ejercicio |
| Alt+H | Mostrar una pista |
| Alt+S | Ver la solución |
| Alt+K | Mostrar u ocultar el teclado matemático |
| Alt+M | Activar o desactivar la práctica mixta |
| Alt+P | Progreso e historial |
| Alt+G | Notación y abreviaturas del tema |
| Alt+C | Calculadora (con las herramientas de la materia del ejercicio) |
| Alt+F | Formulario del tema |
| Alt+1, Alt+2, Alt+3, Alt+4 | Cambiar la dificultad |
| Flechas, Inicio, Fin | Cambiar de pestaña en el teclado matemático (con el foco en una pestaña) |
| ? | Ayuda |
| Esc | Cerrar diálogos y el menú lateral |

## 7. Apariencia y accesibilidad

- **Tema:** el botón de tema alterna entre automático (según el sistema), claro y oscuro. La preferencia se aplica antes del primer pintado, sin parpadeo.
- **Diseño adaptable:** la interfaz se ha verificado desde 320 px de ancho hasta escritorio, en vertical y en horizontal. Por debajo de 960 px, la barra lateral se convierte en un panel desplegable desde el botón **Temas**; por debajo de 640 px, los botones de acción se reorganizan en una cuadrícula, los diálogos ocupan toda la pantalla y las expresiones largas se desplazan horizontalmente sin desbordar la página. En pantallas bajas (móvil en horizontal) el teclado matemático se compacta, y al abrirlo el campo activo se desplaza para quedar visible.
- **Tipografía:** los números aislados del enunciado se componen con la fuente del texto, y las fórmulas, con KaTeX a mayor tamaño que el texto.
- **Accesibilidad:** navegación completa por teclado, con un enlace para saltar al ejercicio; anuncio de resultados, pistas y pasos para lectores de pantalla; lectura en español de las fórmulas; y objetivos táctiles de al menos 44 px en pantallas táctiles. Los detalles están en [Accesibilidad](accesibilidad.md).

## 8. Uso sin conexión e instalación

Tras la primera visita, la aplicación funciona sin conexión: un *service worker* guarda la página, los recursos de la aplicación, las bibliotecas KaTeX y MathLive y sus fuentes. Cuando la copia está lista, aparece el aviso «Math Lab ya está disponible sin conexión». En el teléfono, los avisos salen arriba, bajo la barra, y un toque los cierra; en escritorio salen abajo. En navegadores compatibles puede instalarse como aplicación desde el menú del navegador.

Cuando se publica una versión nueva, aparece el aviso «Hay una versión nueva de Math Lab» con el botón *Actualizar*. Hasta pulsarlo se sigue usando la versión anterior, de modo que un ejercicio en curso nunca se interrumpe.

### Avisos y errores

- **Enlace no válido.** Si un enlace no corresponde a ningún tipo de ejercicio o tiene una dificultad o semilla incorrectas, se abre un ejercicio equivalente y un aviso lo indica.
- **Progreso no guardado.** En modo privado, con el almacenamiento bloqueado o lleno, la aplicación funciona con normalidad, pero un aviso indica que el progreso no se conservará.
- **Bibliotecas no disponibles.** Si KaTeX no puede cargarse (sin conexión en la primera visita, por ejemplo), una pantalla explica la causa y ofrece reintentar.
- **Editor no disponible.** Si solo falla MathLive, los campos pasan a ser de texto plano y se responde escribiendo, por ejemplo, `sqrt(3)`, `pi/6`, `2+3i`, `{1, 2}` o `A union B` (la misma escritura que acepta el [modo sin interfaz](headless.md)). El teclado virtual se oculta, porque no hay editor en el que insertar.
