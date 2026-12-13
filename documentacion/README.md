# Documentación de Redes Bayesianas IDK

**Entrega original** · 3 de noviembre de 2026

**Revisión documental de la Parte 1** · 9 de diciembre de 2026

**Integración y verificación de la Parte 2** · 12 de diciembre de 2026

| Documento o sección | Contenido |
|---|---|
| [README principal](../README.md) · [Frontend](../Frontend/README.md) | Requisitos, instalación, puertos y uso de la aplicación integrada. |
| [Redes Bayesianas](redes_bayesianas/README.md) | Rutas del módulo de la Parte 1 y documentación del editor, las consultas y los reportes. |
| [Arquitectura de la reorganización](arquitectura/README.md) | Puntos de entrada, comunicación y preparación de módulos en `c187f7b`. |
| [Modelos ocultos de Markov](hmm/README.md) · [Actividad 4](hmm/actividad-4-selector.md) | Estado de HMM, desarrollo del selector de Evaluación y Decodificación y evidencias de la interfaz. |
| [Organización de pruebas](pruebas/README.md) · [Registro de pruebas](pruebas.md) · [Informe de correcciones finales](pruebas/informe-correcciones-entrega.md) | Cobertura de la Parte 1 y segunda auditoría de HMM con resultados reproducibles de backend, frontend y navegador. |
| [Verificador independiente](../verificador_independiente/README.md) | Contraste de la eliminación de variables con enumeración exhaustiva. |
| [Contribuciones y trazabilidad](contribuciones.md) | Autoría, cambios, commits, pull requests y evidencias. |
| [Entregables](entregables/README.md) · [Memoria Técnica.pdf](entregables/Memoria%20T%C3%A9cnica.pdf) · [Manual de Usuario.pdf](entregables/Manual%20de%20Usuario.pdf) | Fundamentos, arquitectura, ejercicios y cálculos de referencia, contribuciones e instrucciones de uso con capturas. Ambos PDF corresponden a la revisión de la Parte 1 en `c60594e`. |

## Estado de la evolución

| Etapa | Estado |
|---|---|
| Parte 1 original | Motor de eliminación de variables, validación de DAG y CPT, editor de nodos e integración inicial de React con FastAPI. |
| Integración de la Parte 1 | Corrección de Compose y del proxy de Vite. El editor gráfico incorpora consultas conjuntas, edición de estados, gestión JSON, ejemplos, historial y reportes. |
| Reorganización modular | Backend, frontend, pruebas y documentación se agruparon por dominio en `c187f7b`. |
| Interfaz integrada | El PR #8, integrado en `55bf542`, incorporó la portada y la navegación entre módulos. La aplicación conserva el estado al alternarlos. |
| Modelos ocultos de Markov | Integrados en los PR #11 y #12: captura de π, A, B y observaciones, selección automática o manual, Forward, Backward y Viterbi mediante `/api/hmm/resolver`, tablas logarítmicas y validación de entradas. Correcciones finales verificadas en `documentacion/pruebas/informe-correcciones-entrega.md`. |

[Revisión de los PDF (`c60594e`)](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c60594e) · [Reorganización (`c187f7b`)](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c187f7b) · [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8) · [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) · [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12)
