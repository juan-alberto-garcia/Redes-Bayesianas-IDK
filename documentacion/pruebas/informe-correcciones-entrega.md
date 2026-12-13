# Informe de correcciones finales de Redes Bayesianas IDK

**Verificación** · 12 de diciembre de 2026, Ciudad de México

**Referencia de auditoría** · integración provisional `5c27fb9`

La verificación partió de la integración provisional `5c27fb90854c03e42b7477bc4f122a21d0f05867`, recuperada de la copia local de la segunda auditoría. Su backend coincide con `aa4f132` del PR #11 de Francisco y su frontend con `111ef86` del PR #12 de Edson. El historial de Git conserva la trazabilidad auditada, incluida la autoría de los commits de Edson y sus referencias a `4acc802` y `111ef86`. Las correcciones de código se registraron en `510312b` y `df95a1d`. [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) · [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12)

## Correcciones

| Hallazgo | Corrección y motivo | Archivos |
|---|---|---|
| Exceso acumulado de probabilidad | Los dos formatos del endpoint HMM validan con `math.fsum` y preparan una copia normalizada de π, A y B antes de calcular. El redondeo de la normalización se absorbe en la entrada mayor y los ceros se conservan. Así se corrige la masa de entrada que se propagaba entre pasos. | `Backend/aplicacion/hmm/validacion.py`, `Backend/aplicacion/hmm/rutas.py`, `Backend/pruebas/hmm/test_api_hmm.py` |
| Pérdida del detalle HTTP 422 | Las rutas de Redes Bayesianas devuelven `loc`, `msg` y `type` por error, con campos serializables. El caso HMM con `NaN` conserva el 422 genérico. | `Backend/aplicacion/main.py`, `Backend/pruebas/integracion/test_api.py` |
| Tarjeta y objetivo incoherentes | Una sola selección efectiva determina la tarjeta visible y el problema enviado. Backward se muestra bajo Evaluación. En automático, pulsar la tarjeta repone su objetivo correspondiente. En manual, elegir la otra tarjeta cambia el modo manual y la selección automática se conserva al volver. | `Frontend/src/modulos/hmm/ModuloHmm.tsx`, `Frontend/src/modulos/hmm/seleccionProblema.ts` |
| Colisión de símbolos de emisión | El cliente recorta los espacios de los nombres y comprueba su unicidad antes de convertir las columnas en un mapa. Un duplicado muestra un mensaje e impide el envío. Se comprobó también que dos símbolos distintos conservan los valores de ambas columnas. | `Frontend/src/servicios/clienteApi.ts`, `Frontend/pruebas/hmm.test.mjs`, `Frontend/package.json` |

## Resultados de la verificación

Las pruebas se ejecutaron con Python 3.13.7, FastAPI 0.168.0, Node.js 22.19.0, TypeScript 7.0.2 y Vite 8.3.5. El recorrido de Edge utilizó FastAPI y el proxy local de Vite.

| Comprobación | Resultado observado |
|---|---|
| Suite completa de backend (`python -B -m pytest -q -p no:cacheprovider`, desde `Backend/`) | **63 aprobadas**. Una advertencia preexistente sobre `httpx` en TestClient. |
| Matriz HTTP de la segunda auditoría | **44/44 con TestClient y 44/44 con Uvicorn**. La ejecución de referencia en `5c27fb9` reprodujo 38/44. |
| Exceso de masa con 5,000 observaciones | Ambas filas `[0.5, 0.5000000000005]` de la matriz de transición producían `1.0000000024997222`. La misma petición devuelve HTTP 200, `1.0` y logaritmo `0.0` tanto en Forward como en Backward. |
| Errores de esquema y `NaN` | Cinco errores de esquema bayesiano volvieron a identificar los campos. El cuerpo original del caso HMM con `NaN` produjo HTTP 422. Las pruebas cubren también la proyección segura del detalle para una entrada bayesiana no finita. |
| TypeScript, build y lint | `npm.cmd exec -- tsc -b --force`, `npm.cmd run build` y `npm.cmd run lint` terminaron con código 0. El build transformó 208 módulos. Lint conservó seis advertencias bayesianas preexistentes. |
| Regresiones de frontend (`npm.cmd test`, desde `Frontend/`) | **5/5** para selección y envío, incluidos nombres duplicados exactos y con espacios. |
| Bordes de navegador de la segunda auditoría | **27/27**, frente a **23/27** reproducidos en la base. Pasaron los siete controles de sincronización, los dieciséis de secuencias largas, los tres de probabilidad imposible y el de símbolos duplicados. |
| Recorrido completo y comprobaciones complementarias | **66/66** en el recorrido verificado, **62/62** al repetir el guion histórico, **9/9** en los controles complementarios y **10/10** al comprobar tarjetas y transiciones de modo. |
| Redes Bayesianas y actividad 4 | En Edge, la consulta bayesiana de control mostró `35.77 %` y `64.23 %`, con historial operativo. El selector HMM mantuvo la apertura del formulario tras elegir, el manejo por teclado y la conservación del modelo y las observaciones al cambiar de tarjeta o módulo. El navegador registró el 422 inducido y cero errores JavaScript o de transporte. |

### Ejercicio 7

El verificador independiente enumeró las **625 trayectorias** de cinco estados y cuatro observaciones con aritmética racional. Contrastó las probabilidades y las 60 celdas logarítmicas con las respuestas de la API. El mayor error absoluto de las celdas fue `1.7763568394002505e-15`.

| Algoritmo | Referencia por enumeración | Resultado HTTP |
|---|---:|---:|
| Forward | `0.00909798` | `0.009097979999999999` |
| Backward | `0.00909798` | `0.009097979999999999` |
| Viterbi | `0.0002304` | `0.00023039999999999975` |

La trayectoria de Viterbi **Caminando → Caminando → Corriendo → Corriendo** coincidió con el máximo único del enumerador.

### Modos de resolución

| Selección en IDK | Parámetros enviados a FastAPI | Algoritmo observado |
|---|---|---|
| Automático para probabilidad | `auto`, `probabilidad_secuencia` | `forward_backward` |
| Automático para trayectoria | `auto`, `secuencia_estados` | `viterbi` |
| Manual Evaluación | `evaluacion` | `forward_backward` |
| Manual Backward | `backward` | `backward` |
| Manual Decodificación | `decodificacion` | `viterbi` |
| Automático Backward, control adicional | `auto`, `backward` | `backward` |

Los seis escenarios devolvieron HTTP 200 y la tarjeta activa correspondió al problema efectivo.

## Registros y estado de entrega

Las salidas completas están en la carpeta `evidencias/` de la verificación. `backend-base-5c27fb9.jsonl` conserva la reproducción del defecto. `backend-testclient.jsonl` y `backend-uvicorn.jsonl` registran las 44 entradas, respuestas y resultados del enumerador. `backend-pytest.log` y los cuatro registros `frontend-*.log` contienen las salidas de las suites. `navegador/comparacion-27-controles.txt` muestra el contraste caso por caso y `navegador/corregido/` conserva las solicitudes y capturas de Edge.

El control decimal largo conserva un residuo de redondeo de hasta aproximadamente `6.24e-13`, dentro de la tolerancia `1e-12` de la segunda auditoría. El README principal todavía describe el estado anterior a la integración y su comando `unittest` cubre solo las pruebas bayesianas. Este informe registra el comando `pytest` que cubre también HMM. Queda pendiente alinear el README con la versión que se apruebe para entrega.

La rama está técnicamente lista para revisión e integración. La publicación y la entrega quedan sujetas a la revisión del equipo. `git diff --check` pasó. La revisión local conserva la configuración de Docker, `main` y las referencias de los PR de origen.
