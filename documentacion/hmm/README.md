# Modelos ocultos de Markov

La Parte 2 amplía IDK con una interfaz HMM integrada en el frontend. Permite seleccionar **Evaluación** o **Decodificación** y configurar los estados ocultos, los símbolos de observación, la distribución inicial π, la matriz de transición A, la matriz de emisión B y la secuencia de observaciones. [Módulo HMM en el frontend](../../Frontend/src/modulos/hmm/ModuloHmm.tsx)

La conexión con la API de IDK sigue pendiente. Al pulsar **Resolver problema**, la interfaz muestra un aviso. El backend HMM y sus pruebas todavía deben integrarse. La propuesta de Francisco Rafael Hurtado Guzmán (`halo1234345`) incorpora algoritmos, modelos y pruebas en la rama `feat/algoritmos-hmm` y continúa en revisión. [PR #7](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/7)

La actividad 4 documenta la contribución de Juan Alberto al selector visual, su integración en la navegación y las comprobaciones de ambas opciones. [Actividad 4 — Selección del tipo de problema HMM](actividad-4-selector.md)
