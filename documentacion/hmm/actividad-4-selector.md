# Actividad 4 — Selección del tipo de problema HMM

**Responsable** · Juan Alberto Garcia Chavez

Esta ficha conserva el alcance y los resultados del selector en el PR #8. Para el funcionamiento incorporado con los PR #11 y #12, consulta la [documentación del módulo HMM integrado](README.md).

Juan Alberto adaptó el selector visual de **Evaluación** y **Decodificación** e integró su acceso en la navegación principal de Redes Bayesianas IDK. El cambio se implementó en `af64716` y entró en `main` con la integración del PR #8 en `55bf542`. La revisión documental toma como base `84fbb21`, que incorpora el PR #9. [Implementación](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/af64716) · [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8) · [Integración](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/55bf542) · [PR #9](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/9)

## Objetivo y justificación

En un modelo oculto de Markov, una misma matriz de transición, matriz de emisión y secuencia observada permiten formular dos preguntas distintas. Una pregunta busca la probabilidad de observar la secuencia completa dado el modelo. La otra busca la trayectoria de estados ocultos que mejor explica esas observaciones. El selector presenta las dos preguntas antes de abrir el formulario, de modo que el usuario pueda identificar qué resultado espera sin tener que conocer los nombres de los algoritmos.

| Opción | Pregunta que plantea | Algoritmos asociados |
|---|---|---|
| **Evaluación** | ¿Cuál es la probabilidad de la secuencia observada dado el modelo? | Forward y Backward. |
| **Decodificación** | ¿Cuál es la secuencia de estados ocultos más probable dadas las observaciones y el modelo? | Viterbi. |

## Implementación de la interfaz

Al abrir HMM por primera vez, `problema` vale `null` y las dos tarjetas aparecen sin selección. Al pulsar una tarjeta, `ModuloHmm` actualiza `problema` a `evaluacion` o `decodificacion`, marca la tarjeta activa mediante `aria-pressed` y muestra el formulario. Las dos opciones comparten el editor de estados ocultos, símbolos y probabilidades, además del campo de observaciones. Las tarjetas permanecen visibles para que el usuario pueda cambiar de problema.

Al cambiar de opción, el módulo limpia el aviso y cualquier resultado previo y conserva el modelo y la secuencia introducida. `App` mantiene montados los módulos visitados y oculta el que queda fuera de vista. Por eso se puede volver a HMM durante la misma sesión y encontrar los datos editados.

| Archivo | Función en el flujo |
|---|---|
| [App.tsx](../../Frontend/src/App.tsx) | Abre HMM desde la portada o la navegación principal y conserva su estado al alternar módulos durante la sesión. |
| [ModuloHmm.tsx](../../Frontend/src/modulos/hmm/ModuloHmm.tsx) | Renderiza las tarjetas, gestiona la selección y presenta el formulario cuando se elige una opción. Las tarjetas están definidas dentro de este componente. |
| [EditorModeloHmm.tsx](../../Frontend/src/modulos/hmm/EditorModeloHmm.tsx) | Edita estados ocultos, símbolos, distribución inicial π y matrices A y B. El campo para escribir las observaciones pertenece a `ModuloHmm`. |
| [tipos.ts](../../Frontend/src/modulos/hmm/tipos.ts) · [ResultadoHmm.tsx](../../Frontend/src/modulos/hmm/ResultadoHmm.tsx) | Definen los tipos de problema y la presentación prevista cuando el módulo reciba una respuesta. |
| [App.css](../../Frontend/src/App.css) · [hmm.css](../../Frontend/src/modulos/hmm/hmm.css) | Aplican el estilo de la tarjeta activa y adaptan la distribución de las opciones al ancho de pantalla. |

## Flujo de interacción

1. Abre **Modelos Ocultos de Markov** en la portada de IDK.
2. Lee la descripción de cada tarjeta y elige **Evaluación** o **Decodificación**.
3. Configura el modelo y escribe la secuencia de observaciones, con un símbolo por línea.
4. Si quieres plantear la otra pregunta con los mismos datos, selecciona la otra tarjeta. El formulario conserva sus valores.
5. Al pulsar **Resolver problema**, IDK muestra el aviso de integración pendiente de la API.

## Relación con la actividad 5 en la revisión del PR #8

La actividad 4 recoge la elección del usuario y la expresa en el estado de la interfaz. Según la distribución de responsabilidades del equipo, la selección automática y la ejecución de los algoritmos corresponden a la **actividad 5**, asignada a **Edson Alejandro Sáyago Morales** y **Obed Alberto González Robledo**. La aportación de Juan Alberto se centra en el selector visual y su integración en la navegación de IDK.

En la revisión del PR #8, el enlace de `ModuloHmm` con un servicio de resolución estaba pendiente y **Resolver problema** mostraba un aviso. La primera propuesta de algoritmos, modelos y pruebas de Francisco Rafael Hurtado Guzmán quedó registrada en el PR #7. La integración posterior de los algoritmos y los modos se realizó en los PR #11 y #12. [PR #7](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/7) · [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) · [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12)

## Evidencia de la interfaz

El archivo de revisión del PR #8 conserva dos capturas de IDK relevantes para esta actividad. La primera muestra las dos opciones al entrar en HMM. La segunda muestra el editor y las matrices del formulario compartido, cuyo encuadre comienza debajo de las tarjetas. [Selector inicial del PR #8](evidencias/actividad-4/selector-inicial-pr8.png) · [Formulario del PR #8](evidencias/actividad-4/formulario-hmm-pr8.png)

Quedó pendiente una captura histórica del PR #8 que identificara cada opción activa. Las dos imágenes siguientes se tomaron en una comprobación posterior del frontend oficial de IDK sobre `84fbb21`. Muestran el cambio de selección con el mismo modelo de ejemplo y la misma secuencia de observaciones.

**Evaluación seleccionada**

![Captura de IDK con la tarjeta Evaluación activa y el formulario HMM visible](evidencias/actividad-4/evaluacion-seleccionada.png)

**Decodificación seleccionada**

![Captura de IDK con la tarjeta Decodificación activa y el mismo formulario HMM visible](evidencias/actividad-4/decodificacion-seleccionada.png)

## Comprobaciones de la actividad 4

El recorrido se comprobó en Microsoft Edge con Vite local, en tamaños de escritorio de 1440 × 1000 y móvil de 390 × 844.

| Comprobación | Resultado observado |
|---|---|
| Entrada al módulo | Las dos tarjetas aparecieron con `aria-pressed="false"` y el formulario apareció solo tras elegir una opción. |
| Selección en escritorio | Se activó Evaluación con Enter y Decodificación con un clic. En cada caso, solo la opción elegida quedó marcada y se mostró el formulario con los parámetros y la secuencia. |
| Cambio de opción y navegación | Al cambiar entre las tarjetas, se conservaron el modelo de ejemplo y las observaciones y se limpió el aviso previo. Al ir a Redes Bayesianas y volver, se conservaron la opción y los datos de trabajo. |
| Solicitud de resolución | Ambos modos mostraron el aviso de integración pendiente. Se registraron cero solicitudes HMM y cero errores de JavaScript de página en el recorrido de escritorio. |
| Selección en móvil | El formulario se mostró tras tocar una tarjeta. Se comprobó la selección de ambas opciones y el aviso al solicitar la resolución. |

Estas comprobaciones corresponden al selector y su navegación en `84fbb21`. La selección automática y la ejecución de algoritmos se documentan con las verificaciones de la aplicación integrada.
