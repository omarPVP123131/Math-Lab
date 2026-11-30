# Guía de uso de la aplicación web

Este documento describe el funcionamiento de la interfaz web de Math Lab. Para el uso desde la terminal o por agentes de IA, consulte [Modo sin interfaz](headless.md).

## 1. Flujo de trabajo

1. **Elegir un tipo de ejercicio** en la barra lateral, o activar la **práctica mixta** para recibir tipos aleatorios.
2. **Elegir la dificultad**: Básico, Intermedio o Avanzado.
3. **Escribir la respuesta** en el editor matemático. Bajo cada campo se indica en tiempo real si la expresión es sintácticamente válida.
4. **Verificar** con el botón correspondiente o con la tecla Enter. La retroalimentación explica el resultado e indica si la comparación fue exacta o numérica.
5. Si es necesario, **solicitar pistas**, que son graduales, o **consultar la solución** paso a paso.
6. Pasar al **siguiente ejercicio**.

Cada ejercicio queda identificado en la dirección de la página (`#tipo/dificultad/semilla`). El botón **Compartir** copia un enlace que reproduce exactamente el mismo ejercicio en cualquier dispositivo.

## 2. Resultados de la verificación

| Resultado | Significado |
|---|---|
| Correcto | El valor es correcto y está expresado en la forma solicitada. |
| Parcialmente correcto | El valor es correcto pero no está en la forma pedida (por ejemplo, sin simplificar o sin racionalizar), o falta alguna solución de una lista. |
| Incorrecto | El valor no coincide. Reinicia la racha. |
| No se pudo calificar | La expresión contiene un error de sintaxis o el campo está vacío. No cuenta como intento. |

La etiqueta **exacta** indica una comparación simbólica con aritmética exacta. La etiqueta **numérica** indica una comparación en coma flotante con tolerancia relativa de 10⁻⁹, que solo se utiliza cuando la expresión del usuario contiene funciones sin forma exacta conocida.

## 3. Editor matemático

El editor es [MathLive](https://cortexjs.io/mathlive/). Además de la escritura habitual (`/` crea una fracción, `^` un exponente), reconoce las siguientes palabras, que se sustituyen automáticamente:

| Escriba | Obtiene | Escriba | Obtiene |
|---|---|---|---|
| `sqrt` | √ | `cup`, `union` | ∪ |
| `pi` | π | `cap`, `inter` | ∩ |
| `pm` | ± | `menos` | ∖ |
| `cis` | cis | `delta` | △ |
| `conj` | conjugado | `comp` | complemento |
| | | `vacio` | ∅ |

### Teclado matemático

El botón de teclado de la cabecera (o Alt+K) muestra un teclado virtual con cuatro capas:

- **123**: dígitos, operaciones, paréntesis, potencias, raíces, i, π, ±, grados y llaves.
- **ℂ**: unidad imaginaria, π, exponencial, coseno, seno, cis, módulo, conjugado, raíces y fracciones.
- **∪ ∩**: operaciones de conjuntos, variables A, B, C, complemento, llaves, pares ordenados y producto cartesiano.
- **abc**: letras.

La capa adecuada se selecciona automáticamente según el ejercicio. Las teclas no retiran el foco del campo, de modo que pueden combinarse con el teclado físico. En dispositivos táctiles, mientras el teclado virtual está abierto no aparece el teclado del sistema, y la página reserva el espacio necesario para que no oculte el contenido.

## 4. Práctica mixta

En la parte superior de la barra lateral, **Práctica mixta** ofrece tres conjuntos: todo el catálogo, solo números complejos o solo conjuntos. Con la práctica mixta activa, cada ejercicio nuevo es de un tipo elegido al azar dentro del conjunto (sin repetir el tipo inmediatamente anterior). Seleccionar un tipo concreto en la barra lateral desactiva la práctica mixta. El atajo Alt+M la activa o desactiva.

## 5. Progreso e historial

El botón de progreso de la cabecera (o Alt+P) abre un panel con:

- resumen: resueltos, intentados, precisión, racha actual y mejor racha;
- desglose por tipo de ejercicio, con acceso directo a cada tipo;
- historial de los últimos ejercicios, con su estado (resuelto, solución consultada o intentado), número de respuestas y pistas. Cada entrada abre de nuevo el ejercicio.

Los datos se guardan exclusivamente en el almacenamiento local del navegador. El mismo panel permite reiniciarlos.

Reglas de las estadísticas:

- Un ejercicio cuenta como intento con la primera respuesta calificada o al consultar su solución.
- Un ejercicio cuenta como resuelto si se responde correctamente antes de consultar la solución.
- La racha aumenta con cada ejercicio resuelto y se reinicia con una respuesta incorrecta o al consultar la solución de un ejercicio no resuelto.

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
| Alt+1, Alt+2, Alt+3 | Cambiar la dificultad |
| ? | Ayuda |
| Esc | Cerrar diálogos y el menú lateral |

## 7. Apariencia y accesibilidad

- **Tema:** el botón de tema alterna entre automático (según el sistema), claro y oscuro. La preferencia se aplica antes del primer pintado, sin parpadeo.
- **Diseño adaptable:** por debajo de 920 px de ancho, la barra lateral se convierte en un menú desplegable.
- **Accesibilidad:** controles con etiquetas accesibles, grupos de opciones con semántica de radio, retroalimentación anunciada mediante regiones `aria-live` y navegación completa por teclado.

## 8. Uso sin conexión e instalación

Tras la primera visita, la aplicación funciona sin conexión: un *service worker* conserva la página, los recursos de la aplicación y las bibliotecas de la CDN. En navegadores compatibles puede instalarse como aplicación desde el menú del navegador.
