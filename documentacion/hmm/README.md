# Modelos ocultos de Markov

La Parte 2 amplía Redes Bayesianas IDK con un segundo módulo probabilista. En `main`, la integración del PR #11 añadió los algoritmos de Francisco Rafael Hurtado Guzmán y su API. El PR #12 incorporó los modos de resolución y la presentación de resultados de Edson Alejandro Sáyago Morales. El selector inicial de Juan Alberto Garcia Chavez ya formaba parte de IDK desde el PR #8. [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) · [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12) · [Actividad 4 y capturas originales](actividad-4-selector.md)

## Fundamentos matemáticos

Sea $Q_t$ el estado oculto en el instante `t`. El modelo supone que el siguiente estado depende del anterior y que la observación de cada instante depende del estado de ese instante. Se parametriza con $\lambda=(\pi,A,B)$, una lista ordenada de estados $S$ y un alfabeto de observaciones $V$.

| Componente | Definición |
| --- | --- |
| Estado oculto $q_t\in S$ | Condición del proceso que se quiere inferir, como `Soleado` o `Lluvioso`. |
| Observación $o_t\in V$ | Símbolo medido en el instante $t$, como `Caminar`. |
| $\pi_i$ | $P(Q_1=i)$, probabilidad inicial del estado $i$. |
| $A_{ij}$ | $P(Q_{t+1}=j\mid Q_t=i)$, probabilidad de pasar del estado $i$ al $j$. |
| $B_i(v)$ | $P(O_t=v\mid Q_t=i)$, probabilidad de emitir $v$ desde $i$. |

Para una trayectoria $q=(q_1,\ldots,q_T)$ y una secuencia observada $O=(o_1,\ldots,o_T)$, la probabilidad conjunta es

$$
P(q,O\mid\lambda)=\pi_{q_1} B_{q_1}(o_1)
\prod_{t=2}^{T} A_{q_{t-1},q_t} B_{q_t}(o_t).
$$

En **Evaluación**, se suma esa probabilidad sobre todas las trayectorias para obtener $P(O\mid\lambda)$. En **Decodificación**, se encuentra la trayectoria que maximiza $P(q,O\mid\lambda)$. Si la secuencia observada tiene probabilidad positiva, maximizar la conjunta equivale a maximizar $P(q\mid O,\lambda)$ porque el denominador es el mismo para todas las trayectorias. IDK devuelve la probabilidad conjunta de la trayectoria elegida.

## Algoritmos implementados

Con $n$ estados y $T$ observaciones, los tres algoritmos tienen tiempo $O(Tn^2)$. Enumerar las trayectorias completas requiere considerar $n^T$ posibilidades. Las implementaciones de IDK conservan las tablas de pasos y Viterbi guarda además los predecesores, por lo que el almacenamiento de cálculo y resultados es $O(Tn)$, aparte del modelo de entrada.

### Forward

$\alpha_t(j)$ representa la probabilidad del prefijo observado hasta $t$ y de terminar ese prefijo en el estado $j$. La tabla se recorre de la primera observación a la última.

$$
\begin{aligned}
\alpha_1(j)&=\pi_j B_j(o_1),\\
\alpha_t(j)&=B_j(o_t)\sum_i \alpha_{t-1}(i)A_{ij} \qquad (2\le t\le T),\\
P(O\mid\lambda)&=\sum_j \alpha_T(j).
\end{aligned}
$$

[Implementación de Forward en Python](../../Backend/aplicacion/hmm/forward.py)

### Backward

$\beta_t(i)$ representa la probabilidad de observar el sufijo posterior a $t$ si el estado en $t$ es $i$. El caso final vale uno porque ya no quedan observaciones. Python calcula las filas de atrás hacia delante y las devuelve en orden cronológico.

$$
\begin{aligned}
\beta_T(i)&=1,\\
\beta_t(i)&=\sum_j A_{ij} B_j(o_{t+1})\beta_{t+1}(j) \qquad (T-1\ge t\ge 1),\\
P(O\mid\lambda)&=\sum_i \pi_i B_i(o_1)\beta_1(i).
\end{aligned}
$$

[Implementación de Backward en Python](../../Backend/aplicacion/hmm/backward.py)

### Viterbi

$\delta_t(j)$ guarda el peso de la mejor trayectoria que llega a $j$ en $t$. Para cada destino se registra el origen que produjo el máximo. Tras elegir $q_T^*$ en la última fila, se siguen los predecesores hasta $q_1^*$ y se invierte la lista.

$$
\begin{aligned}
\delta_1(j)&=\pi_j B_j(o_1),\\
\delta_t(j)&=B_j(o_t)\max_i\{\delta_{t-1}(i)A_{ij}\} \qquad (2\le t\le T),\\
\psi_t(j)&=\operatorname*{arg\,max}_i\{\delta_{t-1}(i)A_{ij}\},\\
q_T^*&=\operatorname*{arg\,max}_j\{\delta_T(j)\},\qquad
q_t^*=\psi_{t+1}(q_{t+1}^*).
\end{aligned}
$$

El peso de la trayectoria devuelta es $\max_j \delta_T(j)$. Los empates se resuelven por el orden de los estados de la solicitud. Si todas las trayectorias son imposibles, se devuelve una lista vacía. [Implementación de Viterbi en Python](../../Backend/aplicacion/hmm/viterbi.py)

### Escala logarítmica

Las recurrencias se calculan con logaritmos naturales. Los productos se convierten en sumas y los términos de probabilidad cero se representan internamente como $-\infty$. En Forward y Backward, para términos $l_i$ en escala logarítmica y $m=\max_i l_i$ finito, la suma se evalúa mediante $m+\ln\sum_i \exp(l_i-m)$. Si todos los términos son imposibles, el resultado también es $-\infty$. Viterbi compara directamente las sumas logarítmicas y guarda la mejor.

Los valores logarítmicos de cada paso se conservan desde el cálculo hasta la respuesta. La conversión final a probabilidad lineal puede producir `0.0` por subdesbordamiento incluso si el logaritmo sigue siendo finito. Un resultado imposible lleva `log_probabilidad: null` y, en las tablas, las celdas imposibles también usan `null`, que la interfaz muestra como `−∞`.

## Ejercicios de las notas del profesor

El selector de ejemplos incluye **Ejercicio 7 (actividad física)**, **Ejercicio 8 (voz, Viterbi)** y **Ejercicio 9 (solo evaluación de sus parámetros iniciales)**, tomados del capítulo 3 de las notas de clase. El botón `Cargar ejercicio` actualiza automáticamente las matrices y observaciones, y selecciona el objetivo de evaluación o decodificación. El ejercicio 9 no ejecuta aprendizaje Baum-Welch.

El catálogo, la enumeración matemática independiente y las limitaciones de los ejercicios 10 a 12 están documentados en [Ejemplos HMM de las notas](ejemplos-notas.md).

## Integración con IDK

| Componente | Función |
| --- | --- |
| [`App.tsx`](../../Frontend/src/App.tsx) | Abre ambos módulos desde la portada y mantiene montado cada módulo después de la primera visita. Alternar de módulo o ir a la portada conserva el estado en memoria. Recargar la página reinicia el formulario HMM. |
| [`ModuloHmm.tsx`](../../Frontend/src/modulos/hmm/ModuloHmm.tsx) y [`seleccionProblema.ts`](../../Frontend/src/modulos/hmm/seleccionProblema.ts) | Presentan las tarjetas de la actividad 4, los modos y los objetivos. La selección efectiva determina la tarjeta y el tipo de ejecución. |
| [`EditorModeloHmm.tsx`](../../Frontend/src/modulos/hmm/EditorModeloHmm.tsx) y [`modeloEditable.ts`](../../Frontend/src/modulos/hmm/modeloEditable.ts) | Permiten añadir y editar estados y símbolos, ajustar $\pi$, $A$ y $B$, y cargar un ejercicio de las notas por su selector. La secuencia se captura en el formulario, con un símbolo por línea. |
| [`clienteApi.ts`](../../Frontend/src/servicios/clienteApi.ts) | Cliente compartido por Redes Bayesianas y HMM. Convierte la representación editable en JSON, envía rutas relativas al mismo origen y adapta la respuesta para React. Vite reenvía la API durante el desarrollo. |
| [`rutas.py`](../../Backend/aplicacion/hmm/rutas.py), [`modelos.py`](../../Backend/aplicacion/hmm/modelos.py) y [`validacion.py`](../../Backend/aplicacion/hmm/validacion.py) | FastAPI valida el contrato HTTP, prepara el modelo y ejecuta los algoritmos. El router HMM comparte la aplicación FastAPI con el [router de Redes Bayesianas](../../Backend/aplicacion/redes_bayesianas/rutas.py). |
| [`ResultadoHmm.tsx`](../../Frontend/src/modulos/hmm/ResultadoHmm.tsx) | Muestra el algoritmo usado, el motivo de selección, la probabilidad y su logaritmo. En Decodificación muestra la trayectoria. Las tablas plegables de cálculo se paginan de 25 pasos. |

### Selección automática y manual

Primero se elige **Evaluación** o **Decodificación** para abrir el formulario. El modo predeterminado es automático. En él, pulsar una tarjeta establece su objetivo, y cambiar el objetivo actualiza la tarjeta activa. En manual, el modo fija el algoritmo. Volver a automático recupera el último objetivo automático. Backward pertenece a la tarjeta Evaluación.

| Modo enviado | Objetivo enviado | Tarjeta activa | Algoritmo usado |
| --- | --- | --- | --- |
| `auto` | `probabilidad_secuencia` | Evaluación | `forward_backward` |
| `auto` | `secuencia_estados` | Decodificación | `viterbi` |
| `auto` | `backward` | Evaluación | `backward` |
| `evaluacion` | Sin campo `objetivo` | Evaluación | `forward_backward` |
| `decodificacion` | Sin campo `objetivo` | Decodificación | `viterbi` |
| `backward` | Sin campo `objetivo` | Evaluación | `backward` |

## API de resolución

`POST /api/hmm/resolver` admite dos contratos. Los dos validan el modelo antes de ejecutar un algoritmo y responden con HTTP 422 al recibir una solicitud inválida.

### Contrato de la interfaz React

Los estados se envían en el orden de las columnas de las tablas calculadas. `pi` usa nombres de estado como claves. `transicion` usa primero el nombre del estado origen y después el destino. `emision` usa primero el estado y después el símbolo, y sus claves definen el alfabeto. Todas las filas de emisión deben cubrir el mismo alfabeto.

El siguiente cuerpo procede de `crear_solicitud_api(["Caminar", "Comprar"])` en las pruebas HTTP. Guárdalo como `hmm-api.json` y envíalo con `curl -H "Content-Type: application/json" --data-binary "@hmm-api.json" http://localhost:8082/api/hmm/resolver`.

```json
{
  "estados": ["Soleado", "Lluvioso"],
  "pi": {"Soleado": 0.6, "Lluvioso": 0.4},
  "transicion": {
    "Soleado": {"Soleado": 0.7, "Lluvioso": 0.3},
    "Lluvioso": {"Soleado": 0.4, "Lluvioso": 0.6}
  },
  "emision": {
    "Soleado": {"Caminar": 0.8, "Comprar": 0.2},
    "Lluvioso": {"Caminar": 0.3, "Comprar": 0.7}
  },
  "observaciones": ["Caminar", "Comprar"],
  "modo": "evaluacion"
}
```

Evaluación responde con `algoritmo_usado: "forward_backward"` y un objeto `resultados` con `forward` y `backward`. Cada resultado tiene `probabilidad`, `log_probabilidad` y `tabla_log`. En el ejemplo, la probabilidad es aproximadamente `0.228` en ambos cálculos. Las filas de `tabla_log` corresponden a la secuencia original y las columnas a `estados`, en el orden enviado.

Con el mismo modelo y `"modo": "backward"`, la API devuelve la probabilidad y la tabla de Backward como campos de nivel superior. Con `"modo": "decodificacion"`, devuelve además `trayectoria: ["Soleado", "Lluvioso"]`, de probabilidad conjunta aproximada `0.1008`. Los tres modos incluyen `seleccion_automatica` y `motivo_seleccion`. Los campos opcionales que no correspondan al modo se devuelven como `null`. Si se usa `auto` sin objetivo en este contrato, el backend elige `probabilidad_secuencia`.

### Contrato con el modelo anidado

Los clientes que usan el contrato inicial pueden enviar `modelo` y especificar `algoritmo`, `objetivo` y `mostrar_pasos`. Aquí, `auto` con objetivo `probabilidad` elige Forward, y `auto` con `secuencia_mas_probable` elige Viterbi. Backward se solicita con `"algoritmo": "backward"` y `"objetivo": "probabilidad"`. El ejemplo corresponde a `crear_solicitud(["Caminar", "Comprar"])` de la misma suite.

```json
{
  "modelo": {
    "estados_ocultos": ["Soleado", "Lluvioso"],
    "observaciones_posibles": ["Caminar", "Comprar"],
    "probabilidades_iniciales": {"Soleado": 0.6, "Lluvioso": 0.4},
    "probabilidades_transicion": {
      "Soleado": {"Soleado": 0.7, "Lluvioso": 0.3},
      "Lluvioso": {"Soleado": 0.4, "Lluvioso": 0.6}
    },
    "probabilidades_emision": {
      "Soleado": {"Caminar": 0.8, "Comprar": 0.2},
      "Lluvioso": {"Caminar": 0.3, "Comprar": 0.7}
    }
  },
  "observaciones": ["Caminar", "Comprar"],
  "algoritmo": "auto",
  "objetivo": "probabilidad",
  "mostrar_pasos": false
}
```

La respuesta contiene `algoritmo`, `objetivo`, `probabilidad`, `log_probabilidad`, `secuencia_estados` y `pasos`. En este caso devuelve Forward, la probabilidad aproximada `0.228` y ambos arreglos vacíos. Con `mostrar_pasos: true`, cada paso incluye la observación y probabilidades por estado en escalas lineal y logarítmica. [Datos de prueba y comprobaciones del contrato](../../Backend/pruebas/hmm/test_api_hmm.py)

### Validación y correcciones finales

La interfaz verifica que las celdas introducidas sean números finitos en $[0,1]$. También recorta los nombres y las observaciones introducidos en el editor. Antes de convertir la matriz B en un objeto, verifica que cada símbolo recortado aparezca una sola vez. FastAPI verifica la estructura completa, la cobertura de estados y símbolos, el rango y la finitud de los parámetros, y que la secuencia sea no vacía y solo use símbolos definidos.

Una distribución se admite cuando `math.isclose(math.fsum(valores), 1.0, rel_tol=1e-12, abs_tol=1e-12)`. El backend divide cada entrada por la suma calculada y asigna a la entrada de mayor peso el residuo que deja la suma del resto, calculado con `math.fsum`. La normalización se aplica a una copia de $\pi$ y de cada fila de $A$ y $B$ en ambos contratos, y conserva los ceros. Esa corrección elimina el exceso de masa desde la entrada. La tolerancia de admisión se usa para diferencias de representación en coma flotante. Un modelo con filas fuera de tolerancia recibe HTTP 422.

| Hallazgo de integración | Causa y corrección | Trazabilidad |
| --- | --- | --- |
| Subdesbordamiento en tablas logarítmicas | Recuperar el logaritmo a partir del valor ya convertido a escala lineal perdía información al redondear a cero. Los algoritmos conservan el logaritmo de cada estado y la API forma las tablas con esos valores. | [`aa4f132`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/aa4f132) |
| Probabilidad superior a uno | Un pequeño exceso dentro de la tolerancia de la fila se acumulaba a cada transición. Con filas `[0.5, 0.5000000000005]` durante 5,000 observaciones se obtuvo `1.0000000024997222`. La prueba de regresión de ambos algoritmos de evaluación exige `1.0` y logaritmo `0.0` para esa entrada ya normalizada. | [`f395929`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/f395929) |
| HTTP 500 ante `NaN` | El error de esquema podía incluir el valor no finito al intentar serializar la respuesta. El manejador de FastAPI devuelve un detalle serializable. Para errores de esquema HMM, el mensaje es `La solicitud contiene datos inválidos.`. Los errores de dominio HMM, como una observación desconocida, conservan su explicación. | [`aa4f132`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/aa4f132) |
| Pérdida de campos en HTTP 422 bayesiano | El manejo genérico ocultaba el campo concreto con error. `/api/validar` y `/api/inferir` ahora incluyen `loc`, `msg` y `type` por error de esquema, excluyendo la entrada y el contexto de Pydantic, que pueden contener valores no serializables. | [`f395929`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/f395929) |
| Objetivo y tarjeta activa incoherentes | El modo y el objetivo podían cambiar de forma independiente de la tarjeta. Una función resuelve el problema y la tarjeta a partir del modo y el objetivo, y el mismo resultado alimenta la solicitud y la vista. | [`75f793f`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/75f793f) |
| Símbolos duplicados en B | Al usar los nombres de símbolo como claves, dos columnas podían convertirse en una. El cliente rechaza duplicados después de quitar espacios en los extremos, muestra el nombre repetido y bloquea el envío. | [`75f793f`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/75f793f) |

## Pruebas y evidencias históricas

La auditoría del 12 de diciembre de 2026 partió de `5c27fb9`, la integración provisional de los PR #11 y #12. Se aplicaron las correcciones de `510312b` y `df95a1d`. En `main` quedaron como `f395929` y `75f793f`. La base documental `217a791` tiene el mismo contenido de `Backend/` y `Frontend/` que el árbol auditado `df95a1d`. Los resultados siguientes corresponden a esa ejecución previa documentada. [Informe de auditoría y correcciones](../pruebas/informe-correcciones-entrega.md)

| Comprobación histórica | Resultado reportado |
| --- | --- |
| Suite completa de backend | 63 aprobadas y una advertencia de TestClient. |
| Matriz HTTP | 44/44 con TestClient y 44/44 con Uvicorn. |
| Regresiones del frontend | 5/5 con `npm test`. |
| Controles de borde en navegador | 27/27 en el árbol corregido. |
| TypeScript y build de producción | Ambos terminaron con código 0. Vite transformó 208 módulos. |
| Ejercicio 7, cinco estados y cuatro observaciones | Se enumeraron 625 trayectorias. Forward y Backward dieron aproximadamente `0.00909798`. Viterbi devolvió `Caminando → Caminando → Corriendo → Corriendo`, con probabilidad conjunta aproximada `0.0002304`. |

La suite de backend conserva una prueba independiente del ejercicio 7 y pruebas HTTP de ambos formatos, secuencias largas, probabilidad imposible, tolerancias y entradas inválidas. Las regresiones del cliente cubren la selección efectiva y la detección de símbolos duplicados. [Pruebas matemáticas](../../Backend/pruebas/hmm/test_hmm.py) · [Pruebas HTTP](../../Backend/pruebas/hmm/test_api_hmm.py) · [Regresiones del cliente](../../Frontend/pruebas/hmm.test.mjs)

### Comprobación de los ejemplos de esta revisión

El 12 de diciembre se extrajeron los dos cuerpos JSON de este documento y se comprobó que coincidieran con los datos de la prueba automatizada. En TestClient se obtuvieron cuatro respuestas HTTP 200. El primer formato devolvió Forward y Backward en Evaluación, Backward en su modo independiente y Viterbi en Decodificación. El formato anidado ejecutó Forward. Las probabilidades coincidieron con los valores indicados arriba y la trayectoria de Viterbi fue **Soleado → Lluvioso**.
