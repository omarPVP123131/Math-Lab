# Verificación matemática

Este documento describe cómo Math Lab representa los números, cómo interpreta las respuestas y con qué criterio las califica. Las reglas son idénticas en la interfaz web y en el modo sin interfaz.

## 1. Representación exacta

| Objeto | Representación | Módulo |
|---|---|---|
| Racional | Par de enteros `BigInt` reducido, con denominador positivo | `core/numbers/rational.ts` |
| Radical | q₀ + Σ qₖ√mₖ con qₖ racionales y mₖ enteros libres de cuadrados distintos | `core/numbers/surd.ts` |
| Complejo | Parte real e imaginaria de tipo radical | `core/complex/complex.ts` |
| Ángulo | Múltiplo racional de π; seno y coseno exactos en múltiplos de π/12 | `core/complex/complex.ts` |
| Conjunto finito | Lista canónica ordenada y sin repetidos; admite números, pares ordenados y conjuntos anidados | `core/sets/sets.ts` |
| Expresión de conjuntos | Árbol con unión, intersección, diferencia, diferencia simétrica y complemento | `core/sets/sets.ts` |

Los generadores solo producen ejercicios cuya respuesta se expresa exactamente con estas estructuras.

## 2. Interpretación de la respuesta

1. **Normalización** (solo en el modo sin interfaz): el texto plano y los símbolos Unicode se traducen a LaTeX (véase [Modo sin interfaz, sección 7](headless.md#7-escritura-de-respuestas)). La transformación es idempotente sobre LaTeX válido; el test `tests/headless.test.ts` comprueba que la respuesta oficial de miles de ejercicios sigue siendo correcta tras normalizarla.
2. **Tokenización** del subconjunto de LaTeX que produce MathLive: números, `i`, `\pi`, `e`, `\frac`, `\sqrt`, potencias, `\cos`, `\sin`, `\operatorname{cis}`, `\exp`, módulo, conjugado, `\pm`, grados, operadores de conjuntos, llaves y pares ordenados.
3. **Análisis sintáctico** a un árbol de expresión. Un error de sintaxis produce el estado `error`, con un mensaje que indica el problema, y no cuenta como intento.

## 3. Evaluación

Cada expresión compleja se evalúa en paralelo de dos maneras:

- **Exacta**, con la aritmética de la sección 1, siempre que todas las operaciones la admitan (por ejemplo, potencias enteras, raíces cuadradas de racionales, cos y sen de múltiplos de π/12, exponenciales de argumento imaginario notable).
- **Numérica**, en coma flotante de doble precisión, como respaldo.

Si existe valor exacto, la comparación es exacta y el resultado se marca como tal (`exact: true`). En caso contrario, se compara el valor numérico con tolerancia relativa de 10⁻⁹ (`exact: false`).

## 4. Criterios por tipo de respuesta

### Número complejo (`complex`)

1. Se compara el valor con la respuesta esperada. Si no coincide: `wrong`.
2. Si el ejercicio pide forma binómica, se analiza la estructura de la expresión: debe haber como máximo una parte real y una parte imaginaria; la unidad imaginaria debe aparecer una sola vez como factor y nunca en un denominador; no puede haber funciones sin evaluar (cos, sen, exponencial, módulo, conjugado). Si el valor es correcto pero la forma no: `partial`, con una indicación concreta.
3. En otro caso: `correct`.

### Lista de complejos (`complexList`)

Las soluciones se comparan como multiconjunto. `±` se expande en dos soluciones. Todas presentes y ninguna sobrante: `correct` (o `partial` si alguna no está en forma binómica). Algunas correctas: `partial`, indicando cuántas faltan o sobran. Ninguna: `wrong`.

### Forma polar (`polar`)

El módulo se compara por valor. El argumento debe ser real y se compara módulo 2π con tolerancia de 10⁻⁹ sobre el ángulo; se aceptan radianes y grados. Módulo y argumento correctos: `correct`. Solo uno de los dos: `partial`.

### Raíces n-ésimas (`roots`)

Se comparan el módulo común y el multiconjunto de argumentos, cada uno módulo 2π. El mensaje indica si el módulo es correcto y cuántos argumentos faltan o no corresponden a ninguna raíz.

### Conjunto por extensión (`setLiteral`)

El conjunto se lleva a forma canónica (elementos ordenados, sin repetidos, recursivamente en conjuntos anidados) y se compara con la respuesta. Si no coincide, el mensaje indica cuántos elementos faltan y cuántos sobran.

### Expresión de conjuntos (`setExpr`)

1. Solo se admiten las variables del ejercicio.
2. La equivalencia se decide por **tabla de pertenencia**: se evalúan ambas expresiones en las 2ⁿ combinaciones de pertenencia de las n variables. Es un procedimiento de decisión completo para el álgebra de conjuntos generada por ∪, ∩, ∖, △ y complemento.
3. Si es equivalente, se cuenta el número de apariciones de variables. Si supera al de la forma mínima de referencia: `partial` («todavía se puede simplificar»). En otro caso: `correct`.

### Número entero (`integer`)

Se exige un entero y se compara exactamente.

### Número racional (`number`)

Entero, fracción o decimal finito, convertidos a un racional exacto y comparados con el valor oficial. Un decimal que solo aproxima una fracción periódica no es correcto (se pide el valor exacto). Los errores habituales previstos por el generador (trampas) tienen un mensaje propio.

### Expresión polinómica (`poly`)

Un polinomio en n (progresiones), en x (desarrollos del binomio) o en el índice i (términos de una suma de Riemann; la i se lee como índice y no como unidad imaginaria). La respuesta se convierte en un polinomio con coeficientes racionales y se compara coeficiente a coeficiente, de modo que cualquier forma equivalente es correcta. Si no coincide, el mensaje da el primer valor de la variable en el que difieren o la diferencia de grado. Cuando el ejercicio pide el desarrollo (opción `expanded`), además se rechaza cualquier respuesta con un paréntesis que contenga la variable, como `(x + 1)^3` o `(x + 1)(x^2 + 2x + 1)`: el valor sería correcto, pero no es lo que se pide. En texto plano, un exponente de varias cifras se toma completo: `x^10` es x¹⁰.

### Expresión en n con potencias o fracciones (`nexpr`)

Para el término general y la suma de una progresión geométrica (3·2ⁿ⁻¹, 5(1 − 3ⁿ)/(1 − 3)) y para el término general de una progresión armónica o una suma telescópica, que tienen n en el denominador (6/(3n − 1), n/(4n + 16)). La respuesta puede combinar números, n, operaciones, fracciones y potencias cuyo exponente depende de n, y se evalúa con racionales exactos en n = 1, …, 10, 15 y 20; es correcta si coincide en los doce valores. Cuando la respuesta oficial es un cociente de polinomios de grado a lo sumo 1, como en la progresión armónica, la comprobación es una demostración: dos cocientes de polinomios de grado pequeño que coinciden en doce valores son la misma función, porque su diferencia, con denominador común, es un polinomio de grado a lo sumo 2 con doce raíces. En las potencias no es un procedimiento de decisión completo: la respuesta oficial es una suma de a lo sumo dos exponenciales c·bⁿ, y una respuesta razonable (otra combinación de unas pocas exponenciales y polinomios en n) que coincide con ella en doce valores es la misma expresión. Solo una expresión construida a propósito para coincidir en esos doce valores podría pasar sin ser equivalente. Si en algún valor la expresión divide entre cero o no coincide, el mensaje indica el primero.

### Función de x (`fx`)

Para derivadas y primitivas (también en la variable n, para la suma de Riemann Rₙ). La respuesta es una función real de x con números, operaciones, potencias, raíces (`\sqrt[3]{…}` incluida, también de negativos), e, ln y funciones trigonométricas; `log` se rechaza con un aviso para que no se confunda con el logaritmo decimal. Se compara en coma flotante con la respuesta oficial en los puntos del ejercicio, todos dentro del dominio (entre 8 y 12 valores sencillos como ±0.25, ±0.5, 1, 1.5, 2…, que no son extremos del dominio; con logaritmos, solo puntos donde el argumento es positivo, con cuartos si el dominio es estrecho), con tolerancia relativa 10⁻⁸. Si la respuesta oficial no está definida en un punto, ese punto no cuenta. Es correcta si coincide en todos; si no, el mensaje da un contraejemplo concreto («en x = 1 tu expresión vale 80.3421, pero f′(1) = 100.4277») o el primer punto del dominio donde la expresión del alumno no está definida. Antes se prueban las trampas del ejercicio (olvidar la regla de la cadena, (uv)′ = u′v′, el orden del numerador en la regla del cociente, el factor ln a…), cada una con su mensaje. No es un procedimiento de decisión: una expresión construida a propósito para coincidir en esos puntos podría pasar, pero dos funciones elementales razonables distintas no coinciden en ocho o más puntos a 10⁻⁸. Con `upToConstant` (primitivas) basta con que la diferencia sea la misma constante en todos los puntos, y se admite «+ C» al final.

### Lista ordenada (`sequence`)

Números exactos separados por comas, punto y coma o espacios, comparados posición a posición. Con algunos números bien, o todos en otro orden, la respuesta es parcialmente correcta y el mensaje señala la primera posición que falla.

### Opción múltiple (`choice`)

Se compara el identificador de la opción. El modo sin interfaz acepta también la etiqueta y equivalentes habituales (`true`, `false`, `verdadero`, `falso`).

### Demostración por partes (`proof`)

Cada parte se califica con el criterio de su propio tipo (número, entero, polinomio, expresión en k u opción múltiple). En el paso inductivo, la expresión en k se evalúa en k = 1, …, 10, 15 y 20 como en `nexpr`; cuando la respuesta oficial es un polinomio o un cociente de polinomios de grado pequeño, la coincidencia en doce valores es una demostración de la identidad. La demostración es correcta si lo son todas las partes y parcialmente correcta si lo son algunas. Una parte vacía o ilegible se señala sin calificar el resto.

`tests/induction.test.ts` comprueba, sin usar las fórmulas exactas de los generadores, que el enunciado mostrado es verdadero y que las respuestas oficiales son las que corresponden: suma término a término el término general escrito y lo compara con la fórmula escrita, comprueba la divisibilidad para n = 1…30 y la identidad g(k + 1) = b·g(k) + m·h(k) con la respuesta oficial, busca por fuerza bruta el primer n₀ de cada desigualdad y comprueba que la diferencia del paso no es negativa desde n₀, comprueba que la fórmula de cada recurrencia la cumple y evalúa cada paso intermedio de las soluciones.

### Respuestas por partes con varios resultados (`proof` con `multi`)

Igual que una demostración por partes, pero para varios resultados de un mismo ejercicio (cociente y residuo, parámetros, un número y una lista de raíces). Las partes pueden ser también listas de raíces.

### Listas de raíces exactas (`complexList` con forma libre)

Cada valor se evalúa de forma exacta (fracciones, radicales y complejos) y se empareja con una raíz de la respuesta oficial. Un valor correcto escrito dos veces se señala como repetido, sin contarlo como incorrecto.

`tests/polynomials.test.ts` comprueba los cinco tipos sin usar las funciones de los generadores:

- **División:** lee dividendo y divisor del enunciado y comprueba que dividendo = divisor · cociente + residuo, con el residuo de grado menor. Comprueba también que el mensaje para un residuo incorrecto («compruébalo con R = P(a)») da de verdad el residuo oficial.
- **Residuos y parámetros:** sustituye los parámetros de la respuesta en el polinomio escrito y hace su propia división larga, con un lector de polinomios dispersos para exponentes de hasta 60.
- **Raíces:** evalúa el polinomio en cada raíz de forma exacta (radicales y complejos). Calcula todas las raíces numéricas con el método de Durand-Kerner para comprobar que no falta ninguna.
- **Cardano-Vieta:** calcula cada expresión con las raíces numéricas.
- **Raíces conjugadas:** comprueba el grado mínimo y la raíz doble con la derivada.
- **Variedad:** más del 60 % de enunciados distintos por tipo y nivel.

### Dominio y límites

`tests/limits.test.ts` lee la función del enunciado y la evalúa con aritmética de coma flotante propia, sin usar los generadores:

- **Dominio:** en 241 puntos entre −10 y 10 (con denominadores 2, 3, 4 y 6, de modo que caen en los extremos fraccionarios), la función está definida (raíces de números no negativos, logaritmos de positivos, sin dividir entre 0) si y solo si el punto pertenece al conjunto de la respuesta. También comprueba que la respuesta escrita en texto plano (`ℝ \ {3}`, `[1/2, ∞) - {3}`) se acepta.
- **Límites 0/0:** al sustituir x = a la expresión no está definida, y la media de f(a − h) y f(a + h) con h = 10⁻⁴ coincide con el valor oficial. Cada error habitual previsto (responder 0 o 1, sustituir −a, olvidar el 2 del conjugado) produce su propio mensaje.
- **Derivada por definición:** la diferencia centrada (f(a + h) − f(a − h)) / 2h coincide con el valor oficial.

### Reglas de derivación

`tests/derivatives.test.ts` lee la función del enunciado y la deriva numéricamente con una diferencia centrada, sin usar los generadores:

- **Derivada:** en los puntos del ejercicio, (f(x + h) − f(x − h)) / 2h coincide con la respuesta oficial (al menos cuatro puntos útiles por ejercicio).
- **Pasos intermedios:** cada igualdad «f′(x) = A = B …» de la solución paso a paso se acepta como correcta, de modo que no solo el resultado final es correcto.
- **Dominio** (logaritmo con raíces y cocientes): en 241 puntos entre −10 y 10, la función está definida si y solo si el punto pertenece al dominio de la respuesta.
- **Trampas y mensajes:** cada ejercicio tiene al menos tres errores habituales con mensaje propio, distintos entre sí y de la respuesta; una respuesta incorrecta cualquiera recibe un contraejemplo.

### Aplicaciones de la derivada

`tests/applications.test.ts` rehace cada ejercicio a partir del enunciado, sin usar las fórmulas de los generadores (150 semillas por tipo y nivel):

- **Recta tangente y normal:** la recta de la respuesta pasa por (a, f(a)) y su pendiente coincide con la derivada numérica (f(a + h) − f(a − h)) / 2h de la función del enunciado; la de la normal es −1 entre esa pendiente.
- **Puntos críticos:** f′ vale 0 en cada punto de la respuesta y en ningún otro (cambios de signo en una malla fina entre −12 y 12, desplazada para no caer en los propios puntos). Cada punto se clasifica según el signo de f′ a ambos lados: los máximos y mínimos de la respuesta son exactamente los cambios de signo, y los puntos críticos sin cambio de signo no aparecen como extremos. Los puntos de inflexión son exactamente los cambios de signo de f″, y los intervalos de crecimiento y de concavidad coinciden punto a punto con el signo de f′ y f″.
- **Optimización:** del enunciado se leen el volumen, las unidades, la forma de la base, si el tanque es abierto o cerrado, los pesos por unidad de área o si es un cilindro; la función objetivo se minimiza numéricamente (búsqueda de la sección áurea) y el mínimo coincide con las dimensiones y el valor de la respuesta.
- **Listas de números reales:** casos sueltos del corrector: orden indiferente, «±», «ninguno», unidades, valores que faltan o sobran (calificación parcial) y decimales aproximados («Casi»).

### Integral definida

`tests/integrals.test.ts` rehace cada ejercicio a partir del enunciado, sin usar las fórmulas de los generadores (100 semillas por tipo y nivel):

- **Sumas de Riemann:** Δx, cada punto xᵢ, cada término f(xᵢ)Δx y el valor de la suma se comparan con la suma calculada término a término. Con n cualquiera, la fórmula de Rₙ coincide con la suma directa para varios valores de n, y su límite con la integral calculada por la regla de Simpson.
- **Integral definida:** el valor coincide con la regla de Simpson (también con valor absoluto, partiendo en los cambios de signo, que se buscan en una malla fina). La derivada numérica de la primitiva de la respuesta da el integrando.
- **Teorema fundamental:** se calcula F(x) con la regla de Simpson y su derivada con una diferencia centrada con extrapolación de Richardson (error del orden de δ⁴, necesario para integrandos que oscilan rápido como cos(u²)). Debe coincidir con la respuesta en los puntos del ejercicio.
- **Área entre curvas:** los cortes se buscan por bisección, la curva de arriba se comprueba en un punto intermedio y el área es ∫|f − g| con la regla de Simpson. Cuando las curvas se cruzan, la integral con signo y el área total se calculan aparte, y el área supera al valor absoluto de la integral.
- **Trampas:** cada error habitual previsto (extremos izquierdos en lugar de derechos, olvidar Δx o la regla de la cadena, el área bajo una sola curva, la integral con signo en lugar del área…) recibe su propio mensaje.
- **Exámenes:** los cinco ejercicios del segundo parcial de Cálculo integral que cubre el tema se abren con su semilla. Se comprueba que el enunciado es el del examen y que el corrector acepta las respuestas del examen escritas a mano.

### Técnicas de integración

`tests/techniques.test.ts` rehace cada ejercicio a partir del enunciado (150 semillas por tipo y nivel):

- **Primitivas:** se lee el integrando del enunciado y la primitiva de la respuesta; la derivada numérica de la primitiva (diferencias centradas de cuarto orden) debe coincidir con el integrando en todos los puntos de comprobación del ejercicio. La primitiva se acepta con otra constante, y el integrando escrito como respuesta se rechaza.
- **Integrales definidas:** el valor exacto (con raíces, e, ln y π) coincide con la regla de Simpson sobre el integrando; una aproximación decimal no basta. Los valores no superan 500 en valor absoluto.
- **Cambio de límites:** los nuevos límites son u(a) y u(b), evaluando la sustitución u del enunciado de la parte.
- **Método:** cada ejercicio pide la u, la elección de u y dv o la estrategia; las opciones son distintas y la correcta existe.
- **Trampas:** cada error habitual (olvidar el factor de du, derivar en lugar de integrar, dejar el factor que forma du, el signo al integrar sen u o con exponente negativo, solo uv sin restar ∫v du, signos no alternos en el método tabular, los límites en x tras cambiar de variable, tan⁵x/5 para ∫tan⁴x dx…) recibe su propio mensaje.
- **Exámenes:** los ejercicios 3, 5, 6, 7 y 9 del segundo parcial de Cálculo integral se abren con su semilla; se comprueba el enunciado y que el corrector acepta las respuestas del examen escritas a mano, en varias formas equivalentes.

### Programación 1

Las respuestas de Programación 1 salen de ejecutar el programa con un intérprete propio (`src/domain/programming/lang.ts`) que sigue la semántica común a C, C++ y Java: la división entera trunca hacia cero, el residuo lleva el signo del dividendo, `&&` y `||` hacen cortocircuito, y `switch` continúa en los siguientes `case` hasta un `break`. Para que la respuesta sea la misma en los tres lenguajes, el intérprete rechaza los programas con comportamiento no definido o distinto entre ellos (una variable modificada con `++` y usada en la misma instrucción, desbordamiento de `int`, división entre cero, condiciones no booleanas, imprimir un `double`), y los generadores descartan esos casos.

La versión en Python (desde 0.29.0) solo se muestra si da la misma salida: el intérprete la ejecuta con `pyCheck`, que rechaza toda división o residuo con negativos cuyo resultado cambiaría en Python (donde `//` y `%` redondean hacia abajo), y `npm run verify:programs` la ejecuta con `python3` y compara la salida con la respuesta oficial. El código que el alumno escribe en Python se ejecuta con las reglas de Python.

La versión en Rust (desde 0.30.0) solo se muestra si el emisor puede escribirla sin cambiar el significado y sin lo que el verificador de préstamos rechazaría; `npm run verify:programs` la compila con `rustc --edition 2021` sin optimizar (el desbordamiento de `i32` detiene el programa, como el intérprete) y compara la salida, o los valores finales (se imprimen al final de `main` como números), con la respuesta oficial. En Rust, `/` y `%` truncan hacia cero como en C, así que no hace falta una comprobación como la de Python. El código que el alumno escribe en Rust se ejecuta con las reglas de C, después de revisar lo que el compilador de Rust rechazaría (condiciones que no son `bool`, modificar una variable sin `let mut`, escribir en un `&[i32]`, pasar un arreglo sin `&mut`).

- **Compiladores reales:** `npm run verify:programs` (`scripts/verify-programs.ts`) compila con gcc (`-std=c99 -Wall`), g++ (`-std=c++17 -Wall`) y javac los programas de todos los tipos y niveles, los ejecuta y compara la salida con la respuesta oficial. En los ejercicios de valores finales, se agregan al final de `main` impresiones de cada variable preguntada y cada condición de las partes «verdadera o falsa»; en los ejercicios de completar el hueco, la opción correcta en el espacio en blanco debe producir la salida del enunciado (desde 0.36.0 también en Python y Rust, con la opción escrita en ese lenguaje). Un aviso del compilador (salvo variables sin usar y paréntesis alrededor de `&&` dentro de `||`, que son justamente lo que se pregunta) o un carácter no ASCII en un programa también es un fallo. La integración continua lo ejecuta con 30 semillas por tipo y nivel (26 tipos: 7 020 programas). Así se encontró que un ciclo anidado leía `j` sin inicializar después del ciclo, algo que C acepta pero Java no compila.
- **Funciones:** el intérprete da a cada llamada sus propias variables (los parámetros reciben copias) y rechaza lo que cambiaría la salida entre lenguajes: dos llamadas en una misma expresión cuando alguna imprime (en C el orden de los operandos y de los argumentos no está definido), una función que imprime llamada dentro de una impresión (en C++, `cout << "a" << f(x)` imprime «a» antes de llamar a `f`; en C y en Java, `f` se ejecuta primero), una función que termina sin `return` (Java no la compila) y la recursión que no termina. `g(f(x))` sí se admite: los argumentos se evalúan antes de la llamada en los tres lenguajes. La trampa de «Paso por valor» se calcula ejecutando el mismo programa con los argumentos por referencia.
- **Intérprete:** `tests/programming.test.ts` comprueba la semántica con casos fijos (división y residuo con negativos, conversiones, incrementos, cortocircuito, `switch` con `default` en medio, valor final del contador de un `for`, `do-while` y detección de ciclos infinitos).
- **Salida escrita:** se compara línea por línea; no cuentan los espacios al final de cada línea, los saltos de línea finales ni `\r\n`. Si solo fallan los espacios o los saltos de línea (los mismos caracteres visibles en el mismo orden), la respuesta es parcial; si no, el mensaje señala la primera línea distinta o si faltan o sobran líneas.
- **Trampas:** evaluar de izquierda a derecha sin precedencia, división real entre enteros, división «hacia abajo» con negativos, contar una vuelta de más en un ciclo, evaluar el lado derecho de `&&` o `||` sin cortocircuito, entre otras, tienen su propio mensaje.

### Teoría musical

Los ejercicios de música dependen de que el pentagrama dibujado, el audio y la respuesta oficial digan lo mismo. Tres comprobaciones independientes lo vigilan (desde 0.38.1):

- **Lectura del pentagrama:** `tests/staff-reader.ts` lee el SVG dibujado como lo leería un músico (claves, armadura, compás, posición de cada cabeza sobre líneas y espacios, alteraciones con su vigencia en el compás, figuras, puntillos y silencios), sin usar el código que lo dibuja. `tests/music-render.test.ts` dibuja los pentagramas de todos los tipos de música en los 4 niveles y exige que lo leído sea exactamente lo que el generador pidió dibujar; también recorre las 15 armaduras en las 8 claves.
- **Revisión visual del dibujo (desde 0.39.1):** `tests/staff-lint.ts` revisa cada pentagrama como lo revisaría un grabador: nada fuera del dibujo (claves, alteraciones de la armadura, plicas, textos), cabezas encimadas, alteraciones que se tocan entre sí o con cabezas y plicas, puntillos sobre otra figura, plicas que atraviesan una cabeza ajena, barras de corcheas sobre cabezas y textos encimados. `music-render.test.ts` lo aplica a todos los pentagramas y, además, los parte en renglones angostos (como en un teléfono) y exige que cada renglón se lea igual, repita clave y armadura, termine en barra y quepa en el ancho.
- **Oráculo de respuestas:** `tests/music-oracle.test.ts` recalcula la respuesta de cada ejercicio a partir de lo que ve y oye el alumno (el enunciado, el pentagrama y los eventos del audio) con una teoría mínima propia: semitonos, intervalos, escalas, armaduras, acordes y sus inversiones, grados y cifrados, cadencias, notas de adorno, conducción de voces, modulación, transformaciones de motivos, formas y compases por sus acentos. Falla si la respuesta oficial no coincide, si **más de una** opción es correcta o si queda algún ejercicio sin oráculo. Por omisión revisa 30 semillas por tipo y nivel; `N=150` revisa unas 28 000 preguntas en pocos segundos.
- **Contrapunto florido (desde 0.54.0):** el oráculo toma el ritmo de lo que ve el alumno: en «Escribe el contrapunto», del enunciado (compás por compás; cada compás tiene que sumar cuatro tiempos y cada ligadura, continuar en el siguiente); en «Encuentra el error», del pentagrama (figuras y ligaduras). Con él aplica las reglas de cada figura con su propio análisis (primer tiempo atacado, blanca de paso, negras como en la tercera especie, blanca ligada como en la cuarta, quintas u octavas entre primeros tiempos). Se comprobó que detecta errores introducidos a propósito (negras disonantes sin tratar en el calificador, ligaduras omitidas en el pentagrama).
- **Bajo cifrado (desde 0.53.0):** el oráculo lee el bajo y sus cifras del pentagrama y deduce los acordes con su propia tabla de cifrados (números sobre el bajo con la armadura; una alteración sola altera la 3.ª), el papel de cada uno (sensible, séptima, dominantes secundarias) y las faltas de una realización. En «Encuentra el error» la realización tiene que tener exactamente una falta, la de la respuesta. En «Realiza el bajo cifrado» la realización modelo tiene que estar libre de faltas y, como cualquier realización correcta vale, se prueban 12 variantes de cada solución (una voz movida a otra nota) y la calificación tiene que coincidir con el análisis del oráculo («correcto» si y solo si no hay faltas). Se comprobó que el oráculo detecta errores introducidos a propósito (acorde equivocado, alteraciones del cifrado omitidas).
- **En el navegador:** `tests/e2e/musica-pentagramas.spec.ts` abre cada tipo en los 4 niveles, lee el pentagrama del enunciado en la página y lo compara con el del generador; escribe una respuesta equivocada (no debe pasar) y la correcta, con nombres Do Re Mi y C D E, comprueba que la vista previa dibuja exactamente lo escrito y pulsa «Siguiente» para repetir con el ejercicio nuevo sin recargar. También resuelve simulacros de Teoría musical (cada pregunta con su pentagrama y su respuesta, calificación 10) y comprueba que un clic en el pentagrama de respuesta respeta la armadura.

Reglas de teoría que se imponen al generar: solo se piden y se ofrecen tonalidades reales (hasta 7 alteraciones); en los acordes de séptima a cuatro voces solo se omite una 5.ª justa; las quintas u octavas por movimiento contrario no se llaman «paralelas»; en una tonalidad menor, los acordes de la menor natural (v, VII) también cuentan como diatónicos al buscar un acorde pivote; la cadencia frigia y la semicadencia no aparecen juntas como opciones; y una transformación de motivo solo se pregunta si no admite otra lectura.

**Octavas (desde 0.39.0).** Toda respuesta que se escribe con notas pide la octava (índice científico, do central = Do4) y se califica por altura exacta, no solo por nombre. Para que la altura sea única, el enunciado fija el punto de partida y la regla de colocación: las escalas ascendentes parten de la tónica en la octava 4 y las descendentes de la tónica en la 5; los acordes se escriben en posición cerrada (cada nota, la más cercana por encima de la anterior) desde la octava que indica el enunciado; y las alteraciones de una armadura van en la línea o el espacio donde se graban (Fa♯5, Do♯5, Sol♯5… y Si♭4, Mi♭5, La♭4… en clave de sol; dos octavas abajo en clave de fa, salvo el Fa♭3). En una escala ascendente se acepta añadir la tónica al final solo una octava arriba. El nombre correcto en otra octava es «parcialmente correcto» con la explicación. El oráculo calcula las octavas por su cuenta (apilando por nombre de nota y con una tabla propia de posiciones de armadura) y falla si alguna respuesta con notas no pide octava.

### Conjuntos definidos por comprensión

Los ejercicios de extensión y comprensión (`s-ext`, `s-comp`, `s-rel`) dependen de que la extensión calculada sea exactamente el conjunto descrito. Para ello:

1. Cada descripción se genera junto con su predicado, evaluado con aritmética entera exacta sobre un dominio explícito: ℕ = {1, 2, 3, …} (convención que se indica en el enunciado) o ℤ.
2. Todas las descripciones son finitas por construcción: cotas explícitas, divisores, raíces enteras de ecuaciones o inecuaciones con coeficiente principal positivo, o imágenes de un intervalo finito.
3. Las opciones incorrectas de `s-comp` se aceptan solo si su extensión difiere de la correcta, de modo que existe una única respuesta válida.
4. `tests/comprehension.test.ts` evalúa el predicado de cada descripción generada en un intervalo veinte veces mayor que el de búsqueda y exige que el resultado coincida con la extensión declarada, ordenada y sin repetidos.

## 5. Garantías y límites

- Toda respuesta oficial generada se acepta como correcta: lo comprueba `tests/generators.test.ts` sobre 150 semillas por tipo y nivel (181 200 ejercicios: 302 tipos en 4 niveles; 1 000 semillas en la integración continua), además de compilar con KaTeX todo el LaTeX producido.
- La comparación exacta no tiene error de redondeo. La comparación numérica puede, en teoría, aceptar valores distintos a menos de 10⁻⁹ de la respuesta; solo se usa cuando la expresión del usuario no admite evaluación exacta, y la interfaz lo señala.
- La comprobación de forma binómica es estructural: no exige que las fracciones estén reducidas ni que los radicales estén simplificados, siempre que el valor sea exacto y la estructura sea a + bi.
- La minimalidad de las expresiones de conjuntos se mide por número de apariciones de variables respecto a una forma de referencia; no se exige una forma concreta entre las equivalentes de igual tamaño.
