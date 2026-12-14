# Introducción a la programación — temario y diseño

Materia para quien **nunca ha programado**: empieza en «qué es un algoritmo» y termina con programas cortos
escritos en un lenguaje real, listos para pasar a Programación 1. Propuesta del asistente (2026-12-11), a
pedido del usuario: «Programación 1 es muy avanzado para el nuevo»; «los mismos 5 lenguajes y pseudocódigo,
tú elige dónde va cada uno, haciendo que el usuario aprenda de verdad». Arranca desde cero absoluto.

## Dónde va cada lenguaje

| Etapa | Qué ve el alumno | Por qué |
|---|---|---|
| Unidades 1–4 | **Pseudocódigo** (estilo PSeInt: `Algoritmo`, `Leer`, `Escribir`, `Si … Entonces`, `Mientras … Hacer`, `Para … Hasta`) y **diagramas de flujo**. En cada programa, pestañas con el **mismo programa en C, C++, Java, Python y Rust** | La lógica se aprende sin pelear con la sintaxis; las pestañas muestran desde el primer día que la idea es la misma en todos los lenguajes |
| Unidad 5 | **El lenguaje que elija el alumno** (C, C++, Java, Python o Rust): traducir pseudocódigo, encontrar errores de sintaxis típicos y escribir programas cortos que se califican con casos de prueba | El paso al lenguaje real se hace cuando la lógica ya está clara |

El pseudocódigo **no se escribe a mano por ejercicio**: sale del mismo árbol de sintaxis que ya escribe los
programas de Programación 1 en los cinco lenguajes y que el intérprete ejecuta. Así el pseudocódigo, el
diagrama, las cinco versiones y la respuesta oficial siempre dicen lo mismo.

Convenciones del pseudocódigo: asignación `<-`; comparación `=` y `<>`; `Y`, `O`, `NO`; `MOD`; la división
entre enteros se escribe `trunc(a / b)` (en PSeInt `/` siempre da decimales); tipos `Entero`, `Real`,
`Caracter`, `Logico`, `Cadena`; `Escribir … Sin Saltar` cuando no se cambia de renglón.

## Unidades y temas

Cada tema tiene tres tipos de ejercicio con los cuatro niveles (Básico, Normal, Intermedio, Difícil).

### Unidad 1. Cómo piensa una computadora
1. **Algoritmos** (`algorithms`): ordenar los pasos de un algoritmo en pseudocódigo; entrada, proceso y salida
   de un problema; seguir un algoritmo con datos dados.
2. **Datos y sistemas numéricos** (`numbers`): binario, octal, decimal y hexadecimal; bits, bytes y cuántos
   valores caben (con signo en complemento a dos en Difícil); tipos de dato y caracteres (ASCII).

### Unidad 2. Variables y expresiones
3. **Variables, asignación, entrada y salida** (`variables`): rastrear asignaciones (intercambio con
   temporal), `Leer`/`Escribir` con entradas dadas, tipo adecuado de cada variable.
4. **Operadores y expresiones** (`operators`): precedencia, `trunc` y `MOD`, operadores lógicos, evaluar paso a
   paso, de una fórmula matemática a una expresión.

### Unidad 3. Diagramas de flujo y decisiones
5. **Diagramas de flujo** (`flowcharts`): símbolos, leer un diagrama, diagrama ↔ pseudocódigo.
6. **Decisiones** (`decisions`): `Si`, `SiNo`, anidadas y `Segun`; qué imprime con una entrada, qué entradas
   llegan a una rama, completar la condición.

### Unidad 4. Ciclos y subprocesos
7. **Ciclos** (`repetition`): `Mientras`, `Repetir … Hasta Que`, `Para`; cuántas vueltas, tabla de rastreo,
   contadores y acumuladores.
8. **Subprocesos** (`subprocesses`): funciones con parámetros y valor de regreso, en pseudocódigo.

### Unidad 5. Del pseudocódigo al lenguaje
9. **Traducción** (`translate`): la línea equivalente en el lenguaje elegido, errores típicos (`=` contra `==`,
   división entera, punto y coma, sangría en Python).
10. **Primeros programas** (`firstprogs`): escribir programas cortos en el lenguaje elegido, calificados con
    casos de prueba, con plantilla guiada.

## Publicaciones

| Versión | Contenido |
|---|---|
| 0.55.0 | Materia nueva, escritor de pseudocódigo e instrucción `Leer` (en los seis lenguajes) y Unidad 1 |
| 0.56.0 | Unidad 2 (y corrección de los paréntesis de `trunc( )` en el pseudocódigo) |
| 0.57.0 | Unidad 3 (diagramas de flujo dibujados del mismo árbol) |
| 0.58.0 | Unidad 4 (tabla de rastreo de ciclos y tabla de llamadas) |
| 0.59.0 | Unidad 5 (opciones y plantillas en el lenguaje elegido) |

Después sigue **Programación 2**: primero estructuras de datos (memoria dinámica, listas enlazadas, pilas,
colas, recursión, árboles, archivos) y luego programación orientada a objetos.
