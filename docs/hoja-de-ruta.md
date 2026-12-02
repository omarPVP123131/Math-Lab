# Hoja de ruta

Cada tema nuevo se publica en una versión propia, con sus generadores, su verificación, sus pruebas y su documentación. Ninguna versión mezcla varios temas nuevos, de modo que cada una pueda revisarse, probarse y, si fuera necesario, revertirse de forma independiente. Las mejoras que no son temas (robustez, presentación, accesibilidad) se publican como versiones de revisión (0.5.1, 0.5.2…), también separadas entre sí.

## Temas del programa

| Tema | Estado | Versión |
|---|---|---|
| Operaciones de conjuntos | Disponible | 0.1.0 |
| Cardinalidad | Disponible | 0.1.0 |
| Números complejos | Disponible | 0.1.0 |
| Rediseño de la interfaz (lectura, escritura y adaptación a pantallas) | Disponible | 0.4.0 |
| Conjuntos por extensión y por comprensión | Disponible | 0.5.0 |
| Uso sin conexión real, cabeceras de seguridad y manejo de errores | Disponible | 0.5.1 |
| Contenido sin JavaScript, metadatos para compartir y README | Disponible | 0.5.2 |
| Accesibilidad y pruebas de extremo a extremo | Disponible | 0.5.3 |
| Glosario de notación y abreviaturas ([#1](https://github.com/omarPVP123131/Math-Lab/issues/1)) | Disponible | 0.5.4 |
| Carga diferida del editor y respuesta en texto si no carga | Disponible | 0.5.5 |
| Diagramas de Venn (ejercicios nuevos) | Disponible | 0.6.0 |
| Menos bloqueo durante la carga y sin desplazamiento del ejercicio | Disponible | 0.6.1 |
| Exportar e importar el progreso, pistas en las estadísticas y repaso | Disponible | 0.6.2 |
| Funciones: inyectiva, sobreyectiva y biyectiva; dominio, codominio, rango e imagen | Disponible | 0.7.0 |
| Relaciones de equivalencia: propiedades reflexiva, simétrica y transitiva | Disponible | 0.8.0 |
| Panel de temas desplazable y pulido de la interfaz en teléfonos | Disponible | 0.8.1 |
| Progresión aritmética: término general, sumas y medios aritméticos | Disponible | 0.9.0 |
| Progresión geométrica: término general, sumas finitas e infinitas, medios y problemas | Disponible | 0.10.0 |
| Progresión armónica: término general, medias armónicas y sumas telescópicas | Disponible | 0.11.0 |
| Teorema del binomio | Planificado | 0.12.0 |
| Inducción matemática | Planificado | 0.13.0 |
| Polinomios | Planificado | 0.14.0 |

## Decisiones de orden y alcance

Revisión del 30 de noviembre de 2026.

- **Rango e imagen forman parte de Funciones.** Como versiones separadas habrían dado ejercicios casi idénticos. La versión 0.7.0 incluye dominio, codominio, rango (conjunto imagen) e imagen y preimagen de elementos y subconjuntos, junto con la clasificación en inyectiva, sobreyectiva y biyectiva.
- **Progresiones y binomio antes que inducción.** Los ejercicios habituales de inducción demuestran fórmulas de sumas y propiedades de los coeficientes binomiales, que se presentan antes en las progresiones y en el teorema del binomio.
- **Polinomios al final.** Reutiliza el motor de números complejos (raíces en ℂ, teorema fundamental del álgebra) y el teorema del binomio.
- **Diagramas de Venn como ejercicios nuevos.** Las soluciones ya incluyen diagramas generados desde la versión 0.1.0. La versión 0.6.0 añade ejercicios en los que el diagrama forma parte del enunciado o de la respuesta (véase más abajo).

## Diseño previsto de los temas con riesgos

### Diagramas de Venn (0.6.0, publicada)

Implementada como `s-vread`, `s-vshade` y `s-vcount` (véase el [catálogo](catalogo.md)).


1. **Leer una región:** dado un diagrama sombreado de dos o tres conjuntos, escribir la expresión de conjuntos que representa. Se verifica por tabla de pertenencia, como `setExpr`.
2. **Sombrear una expresión:** dada una expresión, seleccionar las regiones del diagrama. Requiere un tipo de respuesta nuevo, «regiones», con un diagrama interactivo que se pueda manejar con teclado y con lector de pantalla (cada región como casilla con su descripción).
3. **Contar por regiones:** dados cardinales parciales, completar las regiones y responder una cantidad. La respuesta es un entero exacto.

### Funciones (0.7.0, publicada)

Implementada como `f-range`, `f-img` y `f-class`, con el tipo de respuesta `interval` (véase el [catálogo](catalogo.md)).

Niveles básico e intermedio con dominios finitos (diagramas sagitales, tablas y conjuntos de pares), en los que inyectividad, sobreyectividad, rango e imagen se deciden de forma exacta por enumeración. El nivel avanzado usa funciones reales elementales (afines, cuadráticas y racionales simples) en intervalos, con justificaciones que el generador conoce de antemano (vértice, monotonía, asíntotas) y respuestas en forma de intervalo verificadas de forma exacta.

### Relaciones de equivalencia (0.8.0, publicada)

Implementada como `r-props`, `r-close` y `r-classes` (véase el [catálogo](catalogo.md)).

Conjuntos finitos en todos los niveles: matrices, grafos y conjuntos de pares. Se pide comprobar cada propiedad, señalar un contraejemplo cuando falla, completar una relación hasta hacerla de equivalencia y obtener las clases de equivalencia o el conjunto cociente.

### Progresión aritmética (0.9.0, publicada)

Implementada como `pa-term`, `pa-sum` y `pa-means` (véase el [catálogo](catalogo.md)).

Todo se calcula con racionales exactos, también con diferencias fraccionarias. Introduce tres tipos de respuesta que reutilizarán las versiones siguientes: número exacto con mensajes para errores típicos, expresión polinómica en n (comparada como polinomio, de modo que cualquier forma equivalente es correcta) y lista ordenada con calificación parcial. La comparación de polinomios es también la base prevista para el paso inductivo de la versión 0.13.0.

### Progresión geométrica (0.10.0, publicada)

Implementada como `pg-term`, `pg-sum`, `pg-means` y `pg-infinite` (véase el [catálogo](catalogo.md)), con problemas del nivel de un examen: términos a partir de otros dos no consecutivos, x para que tres expresiones estén en progresión (ecuación de segundo grado), cotas con logaritmos, a₁ y r a partir de dos sumas, suma infinita y suma de los cuadrados, decimales periódicos, series con Σ, interés compuesto, ahorro periódico, pelota que rebota, tres números con producto y suma dados y problemas mixtos con progresiones aritméticas.

Decisiones:

- **Nuevo tipo de respuesta `nexpr`** para expresiones con potencias de exponente dependiente de n (3·2ⁿ⁻¹, 5(1 − 3ⁿ)/(1 − 3)). Se evalúa con racionales exactos en n = 1, …, 10, 15 y 20; una respuesta razonable que coincide en esos doce valores es equivalente (véase [verificación](verificacion.md)).
- **Razones racionales** en todos los ejercicios. Las razones irracionales (√2) se dejan fuera: obligarían a comparar radicales anidados en potencias sin aportar nada al método.
- **Exponente par:** cuando el dato es r² = c (o r⁴ = c), hay dos progresiones reales. El enunciado indica el signo de la razón y la solución menciona la otra; cuando las dos son válidas (como en las razones a partir de S∞ y a₂), se piden ambas.

### Progresión armónica (0.11.0, publicada)

Implementada como `ph-term`, `ph-means` y `ph-sum` (véase el [catálogo](catalogo.md)), con problemas del nivel de un examen: término general como fracción en n, términos a partir de otros dos, la propiedad clásica aₚ = q, a_q = p ⇒ a_{p+q} = pq/(p + q), valores de x para que tres expresiones estén en progresión armónica (descartando los que anulan un término), el primer término por debajo de una cota, medios armónicos, los dos números a partir de sus medias aritmética y armónica, la relación A·H = G², la velocidad media, una cadena de progresiones aritmética, geométrica y armónica, sumas telescópicas escritas, con Σ y como expresión en n, la suma a₁a₂ + ⋯ + aₙ₋₁aₙ = (n − 1)a₁aₙ, series telescópicas y el menor n para el que el resto de la serie baja de una cota.

Decisiones:

- **Todo pasa por los recíprocos:** cada solución invierte, trabaja con la progresión aritmética de los recíprocos y vuelve a invertir. La progresión armónica no tiene fórmula de suma cerrada, así que las sumas del tema son las telescópicas, que es como aparece en los exámenes.
- **El tipo de respuesta `nexpr` admite fracciones:** la respuesta oficial puede ser un cociente de polinomios en n, y en ese caso la comparación en doce valores es una demostración de la equivalencia (véase [verificación](verificacion.md)). Si la expresión del estudiante divide entre cero para algún n natural, el mensaje lo indica.
- **Ningún término nulo:** los generadores descartan progresiones en las que algún recíproco se anula, y en los ejercicios con incógnita la solución explica por qué se descarta una raíz que anula un término.

### Inducción matemática (0.13.0)

Una demostración libre no puede calificarse con aritmética exacta. La versión usará un formato estructurado, verificable en cada parte:

1. **Caso base:** valor numérico de ambos lados para el primer índice.
2. **Hipótesis de inducción:** elección entre enunciados (P(k), P(k+1), «para todo n»…).
3. **Paso inductivo:** expresión de P(k+1) a partir de la hipótesis, verificada como identidad polinómica o racional en k mediante aritmética exacta de polinomios.
4. **Conclusión:** elección del enunciado que se ha demostrado.

## Mejoras transversales sin versión asignada

- **Idiomas:** la aplicación se mantiene solo en español por decisión actual.

## Criterios de cada versión de tema

1. Al menos tres tipos de ejercicio por tema, con tres niveles de dificultad.
2. Respuestas verificadas con aritmética exacta; cualquier comparación aproximada se indica explícitamente.
3. Pistas graduales y solución paso a paso.
4. Disponible por igual en la web y en el modo sin interfaz (CLI, JSON-RPC y MCP).
5. Pruebas automáticas: la respuesta oficial de cada ejercicio generado debe calificarse como correcta y todo su LaTeX debe compilar. En la integración continua se prueban 1 000 semillas por tipo y nivel de dificultad.
6. Prueba de extremo a extremo del tema: abrir un ejercicio, responderlo y ver la solución, también sin conexión.
7. Revisión de accesibilidad: el tema se puede usar solo con teclado y con lector de pantalla, sin infracciones de axe.
8. Catálogo regenerado y entrada propia en el registro de cambios.
9. Glosario actualizado: toda la notación nueva tiene significado, ejemplo y, si procede, escritura (lo comprueba `npm run test:glossary`).
