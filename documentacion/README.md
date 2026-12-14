# Documentación de Redes Bayesianas IDK

**Entrega original** · 3 de noviembre de 2026

**Revisión documental de la Parte 1** · 9 de diciembre de 2026

**Integración y verificación de la Parte 2** · 12 de diciembre de 2026

**Revisión de despliegue unificado** · 12 de diciembre de 2026

**Publicación de Vercel y ejemplos HMM de las notas** · 12 de diciembre de 2026 (13 de diciembre UTC)

**Verificación en GNU/Linux con Docker Compose** · 13 de diciembre de 2026

**Entrega de la Parte 2** · 16 de diciembre de 2026

| Documento o sección | Contenido |
|---|---|
| [README principal](../README.md) · [Frontend](../Frontend/README.md) | Requisitos, instalación, puertos y uso de la aplicación integrada. |
| [Redes Bayesianas](redes_bayesianas/README.md) | Arquitectura, eliminación de variables, API y evolución de las funciones de la Parte 1. |
| [Arquitectura](arquitectura/README.md) · [Despliegue unificado](arquitectura/despliegue-unificado.md) · [Publicación en Vercel](arquitectura/despliegue-vercel.md) | Organización de ambos módulos, ejecución Docker local, dominio público y comprobaciones remotas realizadas/pendientes. |
| [Modelos ocultos de Markov](hmm/README.md) · [Ejercicios de las notas](hmm/ejemplos-notas.md) · [Actividad 4](hmm/actividad-4-selector.md) | Fundamentos, algoritmos, contrato HTTP, modos y ejemplos 7, 8 y 9 de las notas, con límites documentados. |
| [Organización de pruebas](pruebas/README.md) · [Registro histórico](pruebas.md) · [Auditoría HMM](pruebas/informe-correcciones-entrega.md) · [Verificación del despliegue](pruebas/verificacion-despliegue.md) · [Verificación en GNU/Linux](pruebas/verificacion-linux.md) | Evidencias por fecha y resultados funcionales de ambos módulos con Docker Compose. |
| [Verificador independiente](../verificador_independiente/README.md) | Contraste de la eliminación de variables con enumeración exhaustiva. |
| [Contribuciones y trazabilidad](contribuciones.md) | Autoría, cambios, commits, pull requests y evidencias. |
| [Manual de la aplicación integrada](entregables/manual-aplicacion-integrada.md) · [Entregables académicos](entregables/README.md) | Guía de ambos módulos con capturas del contenedor e índice de las dos entregas. |
| Parte 2 · [Memoria técnica de HMM](entregables/Memoria_Tecnica_IDK_Parte_2.pdf) y [manual de usuario de HMM](entregables/Manual_Usuario_IDK_Parte_2.pdf) | Implementación, validación y uso del módulo HMM. |
| Archivo histórico de la Parte 1 · [Memoria técnica](entregables/Memoria%20T%C3%A9cnica.pdf) y [manual de usuario](entregables/Manual%20de%20Usuario.pdf) | Documentación académica de Redes Bayesianas. |

## Estado de la evolución

| Etapa | Estado |
|---|---|
| Parte 1 original | Motor de eliminación de variables, validación de DAG y CPT, editor de nodos e integración inicial de React con FastAPI. |
| Integración de la Parte 1 | Corrección de Compose y del proxy de Vite. El editor gráfico incorpora consultas conjuntas, edición de estados, gestión JSON, ejemplos, historial y reportes. |
| Reorganización modular | Backend, frontend, pruebas y documentación se agruparon por dominio en `c187f7b`. |
| Interfaz integrada | El PR #8, integrado en `55bf542`, incorporó la portada y la navegación entre módulos. La aplicación conserva el estado al alternarlos. |
| Modelos ocultos de Markov | Integrados en los PR #11 y #12: captura de π, A, B y observaciones, selección automática o manual, Forward, Backward y Viterbi mediante `/api/hmm/resolver`, tablas logarítmicas y validación de entradas. Correcciones finales verificadas en `documentacion/pruebas/informe-correcciones-entrega.md`. |
| Despliegue unificado | Compose reúne la interfaz compilada y FastAPI en un servicio. El navegador accede a ambos módulos y a la API desde el puerto 8082. |
| Publicación Vercel | PR #14 y #15 fusionados. La versión de aplicación `491ad9b` se publicó en producción con estado READY; 9/9 pruebas HMM aprobadas durante el build. El dominio oficial es [redes-bayesianas-idk.vercel.app](https://redes-bayesianas-idk.vercel.app). |

[PR #14](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/14) · [PR #15](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/15) · [Revisión de los PDF (`c60594e`)](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c60594e) · [Reorganización (`c187f7b`)](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c187f7b) · [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8) · [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) · [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12)
