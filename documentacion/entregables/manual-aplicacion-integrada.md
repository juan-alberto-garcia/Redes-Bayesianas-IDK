# Manual de usuario — Aplicación integrada

**Redes Bayesianas IDK · Modelos Probabilistas · Diciembre de 2026**

Esta guía cubre el uso de las dos partes desde la misma aplicación. La [memoria técnica](Memoria%20T%C3%A9cnica.pdf) y el [manual de la Parte 1](Manual%20de%20Usuario.pdf) se conservan como documentos de aquella entrega.

Las capturas se tomaron en Edge el 12 de diciembre de 2026 con la aplicación ejecutándose en el contenedor de verificación. [Comprobaciones del despliegue](../pruebas/verificacion-despliegue.md)

## Abrir IDK

Con el motor Docker iniciado, ejecuta este comando en una terminal desde la raíz del repositorio.

```bash
docker compose up --build -d
```

Abre [IDK](http://localhost:8082) en el navegador. Desde la portada puedes entrar a **Redes Bayesianas** o a **Modelos Ocultos de Markov**. Después de abrir un módulo, usa la barra superior para cambiar de módulo o selecciona la marca **Redes Bayesianas IDK** para volver a la portada. El trabajo de los módulos abiertos se conserva al alternar entre ellos durante la sesión. Para conservar una red bayesiana editable fuera de esa sesión, expórtala a JSON.

![Portada de IDK con las tarjetas de Redes Bayesianas y Modelos Ocultos de Markov](evidencias/despliegue/portada.png)

Para comprobar que el servicio está disponible, abre [Estado de IDK](http://localhost:8082/estado). Para consultar las rutas de FastAPI, abre [Documentación interactiva](http://localhost:8082/docs). Consulta la [guía de despliegue](../arquitectura/despliegue-unificado.md) para revisar los logs o detener el contenedor.

## Redes Bayesianas

### Cargar o construir una red

1. Entra a **Redes Bayesianas**. Para explorar una red completa, abre **Redes de ejemplo**, elige un ejercicio del maestro o un ejemplo adicional y pulsa **Cargar red de ejemplo**. Al confirmar, la red seleccionada reemplaza la actual y se asignan su consulta y sus evidencias iniciales.
2. En **Red bayesiana**, usa **+ Agregar nodo** para incorporar una variable y **Renombrar** para cambiar su nombre visible. Puedes mover los nodos en el lienzo. Para eliminar un nodo que sea padre de otros, retira primero sus conexiones salientes.
3. Crea una relación desde el nodo padre hacia el nodo hijo en el lienzo. También puedes seleccionar un padre y pulsar **Conectar** en la lista de nodos. El editor rechaza las relaciones que introducen ciclos. Revisa las tablas después de cambiar los padres de un nodo.
4. Configura los estados de cada variable en el editor de estados. Cada nodo requiere al menos dos estados con nombres distintos. Al cambiar los estados, revisa las CPT afectadas, incluidas las de los hijos.
5. Configura las probabilidades en **Editor de probabilidades (CPT)**. Para cada combinación de estados de los padres, introduce una probabilidad por estado del nodo, con valores entre 0 y 1 y una suma por fila igual a 1. Guarda la tabla y pulsa **Validar red**. Una red válida admite entre tres y diez nodos.

![Módulo bayesiano con el grafo y las herramientas de edición](evidencias/despliegue/redes-bayesianas.png)

### Ejecutar una consulta y guardar el resultado

1. En **Consulta probabilística**, elige **Individual** para consultar una variable o **Conjunta** para consultar varias. Selecciona las variables que quieres calcular.
2. En **Evidencias observadas**, fija el estado de cada variable cuyo valor conozcas. Deja **Sin evidencia** en las demás.
3. Pulsa **Calcular probabilidades**. En **Resultados de inferencia**, revisa la probabilidad de cada asignación y la probabilidad de la evidencia. Abre **Mostrar procedimiento de eliminación de variables** para examinar los factores y el orden de eliminación.
4. Para conservar un informe, pulsa **Imprimir reporte / Guardar PDF** y selecciona Guardar como PDF en el diálogo de impresión del navegador. El informe A4 incluye el modelo, la consulta, el resultado y el procedimiento resumido.

![Consulta de Lluvia con la evidencia Césped Mojado y resultados de inferencia](evidencias/despliegue/consulta-bayesiana.png)

Para un primer cálculo, carga **Ciberseguridad** y conserva la consulta y evidencia propuestas por el ejemplo. El resultado de referencia para el estado consultado en $P(P=1\mid A=1)$ es **83,74 %**. La [documentación de Redes Bayesianas](../redes_bayesianas/README.md) reúne los resultados de los cinco ejercicios obligatorios.

### Intercambiar redes y recuperar consultas

- Pulsa **Exportar JSON** para descargar el modelo con sus nodos, posiciones, relaciones, estados y CPT. Usa el control de importación JSON para volver a abrir el archivo y confirma el reemplazo de la red. IDK valida el modelo antes de cargarlo.
- **Historial de consultas** guarda hasta 30 resultados en el navegador. Pulsa **Recuperar** en un registro para restaurar su consulta y confirma el cambio si pertenece a otra red. Marca **Comparar** en dos registros que compartan red y variables consultadas para examinar cómo cambian las probabilidades según la evidencia.
- El historial pertenece a la dirección desde la que abriste IDK. El historial de `localhost:5173` durante el desarrollo y el de `localhost:8082` con Docker se guardan por separado.

![Historial de consultas bayesianas en IDK](evidencias/despliegue/historial.png)

## Modelos Ocultos de Markov

### Elegir el problema y preparar el modelo

1. Entra a **Modelos Ocultos de Markov**. Elige **Evaluación** si buscas la probabilidad de observar una secuencia dada o **Decodificación** si buscas la trayectoria de estados ocultos más probable. La elección abre el formulario.
2. En **Modelo HMM**, agrega y nombra los estados ocultos y los símbolos observables. Usa un nombre distinto para cada símbolo, incluso después de quitar los espacios al inicio y al final.
3. Completa **Distribución inicial π** con las probabilidades de empezar en cada estado. En **Matriz de transición A**, cada fila es un estado de origen y cada columna un estado de destino. En **Matriz de emisión B**, cada fila es un estado oculto y cada columna un símbolo observable. π y cada fila de A y B deben sumar 1.
4. En **Secuencia de observaciones**, escribe un símbolo del modelo por línea y conserva su orden temporal.
5. Elige el **Modo de resolución** y pulsa **Resolver problema**. Si aparece un error, revisa la parte del modelo señalada en el mensaje y vuelve a resolver.

![Selector inicial de Evaluación y Decodificación del módulo HMM](evidencias/despliegue/hmm-selector.png)

### Seleccionar un modo e interpretar el cálculo

| Modo | Operación y resultado |
|---|---|
| **Automático (según objetivo)** | Elige un objetivo. **Probabilidad de la secuencia (Forward)** muestra la evaluación completa, con Forward y Backward. **Secuencia oculta más probable (Viterbi)** muestra la trayectoria. **Cálculo inverso (Backward)** muestra el cálculo inverso. La tarjeta activa acompaña al objetivo. |
| **Manual: Evaluación (Forward)** | Muestra la probabilidad de las observaciones calculada con Forward y Backward, junto con las tablas por estado y paso. |
| **Manual: Decodificación (Viterbi)** | Muestra la trayectoria de estados ocultos más probable, su probabilidad conjunta con las observaciones y la tabla de mejores trayectorias parciales. |
| **Manual: Backward** | Presenta la probabilidad de las observaciones y la tabla Backward. |

El panel presenta la probabilidad y su logaritmo cuando está disponible. Las tablas de cálculo usan la escala logarítmica. Una probabilidad muy pequeña puede mostrarse como cero en escala ordinaria y conservar un logaritmo finito. El panel distingue ese caso de una secuencia que el modelo considera imposible.

### Probar el ejercicio 7

En el selector **Ejercicios de las notas**, elige **Ejercicio 7 - Actividad física** y pulsa **Cargar ejercicio**. Esta acción rellena el formulario con cinco estados ocultos, tres símbolos y las observaciones `Media`, `Baja`, `Alta`, `Media` en ese orden.

En **Evaluación**, Forward y Backward producen **0,00909798** como probabilidad de la secuencia. En **Decodificación**, Viterbi muestra **Caminando → Caminando → Corriendo → Corriendo** y **0,0002304** como probabilidad conjunta de esa trayectoria con las observaciones. Consulta el [desarrollo y las pruebas de HMM](../hmm/README.md) para revisar las ecuaciones y el contraste por enumeración.

![Resultados de la evaluación del ejercicio 7 con Forward y Backward](evidencias/despliegue/hmm-evaluacion.png)

![Resultados de la decodificación del ejercicio 7 con Viterbi](evidencias/despliegue/hmm-decodificacion.png)
