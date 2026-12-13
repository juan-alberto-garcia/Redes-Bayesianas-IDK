# Ejemplos HMM tomados de las notas de clase

**Fuente:** *Modelos Probabilísticos en el Tiempo*, capítulo 3, apartado 3.4, **Ejercicios resueltos 7 a 12**, páginas impresas 35 a 54 (páginas 36 a 55 del archivo PDF `prueba_notas_locals.pdf`). Los parámetros fueron transcritos de la fuente; no se completaron valores faltantes ni se normalizaron modelos defectuosos de manera arbitraria.

## Ejemplos precargados

| Ejercicio de la fuente | Objetivo original | Uso disponible en IDK | Estados | Observaciones |
| --- | --- | --- | --- | --- |
| **7. Actividad física** | Evaluación (Forward) | Forward y Backward; también Viterbi si se cambia el modo | 5 | Media, Baja, Alta, Media |
| **8. Reconocimiento de voz** | Decodificación (Viterbi) | **Viterbi**, recomendado automáticamente al cargar | 6 | O3, O1, O4, O2 |
| **9. Modelo uniforme** | Aprendizaje (Baum-Welch, una iteración) | Solo **evaluación** de los parámetros **iniciales**, no reestimación | 7 | O1, O2, O3, O1, O2 |

La interfaz permite elegir y cargar cualquiera de los tres modelos. Se restauran la distribución inicial `π`, las matrices `A` y `B`, los nombres de estados, el alfabeto y la secuencia; también se selecciona automáticamente el objetivo correcto para 7 y 8. Cualquier edición manual posterior mantiene el funcionamiento habitual del editor.

**Advertencia visible para el ejercicio 9:** cargar sus matrices iniciales y obtener la probabilidad de la secuencia **no** resuelve el objetivo de la guía (reestimar las matrices con Baum-Welch). No presentar esta evaluación como entrenamiento.

## Resultados matemáticos de referencia

Se enumeraron de forma independiente **todas** las trayectorias ocultas de cada ejemplo, sin usar el motor FastAPI, para verificar las probabilidades de evaluación y la trayectoria de máxima probabilidad.

| Ejercicio | Trayectorias enumeradas | P(observaciones) | Viterbi |
| --- | ---: | ---: | --- |
| 7 | 625 = 5⁴ | **0.00909798** | Caminando → Caminando → Corriendo → Corriendo; **0.0002304** |
| 8 | 1,296 = 6⁴ | **0.00352208991** | S1 → S1 → S1 → S1; **0.0001125** |
| 9 (solo parámetros iniciales) | 16,807 = 7⁵ | **1/243 ≈ 0.00411522633745** | No es el objetivo del ejercicio |

### Discrepancia identificada en el ejercicio 7

Las notas muestran `P(O|λ) = 0.011730` en la página impresa 38, pero las **matrices A y B y la distribución π impresas en la página 35**, procesadas por enumeración exhaustiva, dan `0.00909798`. La misma evaluación fue verificada durante la auditoría previa de IDK. No se cambia ninguna matriz para forzar que coincida con el resultado desarrollado en el PDF. En la aplicación se conservan los **parámetros originales del enunciado**.

El ejercicio 8 sí coincide con el valor y la trayectoria de Viterbi escritos en las notas (página impresa 46).

## Ejercicios del capítulo no incluidos como problemas resueltos

| Ejercicio | Razón técnica |
| --- | --- |
| **9** | El objetivo completo exige Baum-Welch, algoritmo de aprendizaje no incluido entre las funciones implementadas de esta entrega. Solo se ofrece el modelo inicial como ejemplo de evaluación. |
| **10** | Proporciona vectores `α₃` y `β₃` ya calculados para obtener la distribución posterior `γ₃`; no proporciona el HMM completo `π, A, B` para usar el editor actual. |
| **11** | La especificación impresa de `B` no define distribuciones de emisión válidas: para estados 1–5, `0.25 + 4×0.15 = 0.85`; para estados 6–9, `5×0.125 = 0.625`. Además, la solución usa un `α₅(9)` introducido como supuesto. No se inventaron probabilidades faltantes. |
| **12** | Las reglas de la matriz `A` requieren ajustes de borde no detallados, y `B` presenta filas que no suman uno (`0.55 + 7×0.1 = 1.25` para estados 1–8 y `8×0.1 = 0.8` en los restantes). No se fabricó un modelo distinto al de las notas. |

Estos ejemplos podrían ampliarse **si** se autoriza implementar algoritmos nuevos o si se corrigen y confirman los datos de las notas; no se hacen correcciones silenciosas.

## Pruebas y aceptación

- `Frontend/pruebas/hmm.test.mjs` incluye comprobación de tamaño, alfabeto, rangos y suma de cada distribución, además de enumeración independiente de los ejercicios 7, 8 y 9.
- La implementación conservó el endpoint `/api/hmm/resolver` y los tres algoritmos existentes (Forward, Backward, Viterbi).
- El `Dockerfile.vercel` ejecuta explícitamente `npm test -- pruebas/hmm.test.mjs` durante la construcción. En el build de producción de la versión [`491ad9b`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/491ad9b6e90eca3af91740663631acf4e976350d), Vercel registró **9 pruebas aprobadas y ninguna fallida**, además de compilar correctamente React/TypeScript.
- **Verificación manual del ejercicio 8:** en la vista previa, el usuario cargó el ejemplo y obtuvo Viterbi = `0.0001125` y trayectoria `S1 → S1 → S1 → S1`, coincidentes con la referencia.
- **Pendiente:** aceptar en navegador el ejercicio 9 y repetir las consultas representativas directamente contra el dominio final de producción. No se afirma que Baum-Welch haya sido implementado ni que la matriz HTTP completa de producción haya sido probada.
- Las capturas de comprobación compartidas durante la revisión no se incorporaron automáticamente como archivos al repositorio. [Estado del despliegue público y pruebas restantes](../arquitectura/despliegue-vercel.md).
