# Registro de pruebas — Redes Bayesianas IDK

**Materia:** Modelos Probabilistas  
**Equipo:** Juan Alberto, Edson, Obed y Paco  
**Fecha:** 3 de noviembre de 2026

Las secciones 1 a 19 conservan el registro de la entrega inicial. La sección 20 recoge las comprobaciones efectuadas durante la revisión del 9 de diciembre de 2026.

## 1. Objetivo

Realizamos pruebas durante cada etapa para comprobar que la aplicación continuara funcionando después de incorporar nuevas herramientas.

Utilizamos compilaciones, pruebas automatizadas, consultas matemáticas y verificaciones manuales desde el navegador.

En este registro distinguimos los resultados obtenidos realmente de las comprobaciones que quedaron pendientes.

## 2. Resumen

| Área | Resultado |
|---|---|
| C01 — Docker | 4/4 |
| C02 — API y frontend | 6/6 |
| C03 — Editor gráfico | 12/12 |
| C04 — Consultas conjuntas | 9/9 |
| C05 — Estados y JSON | 9 funcionales y compilación |
| C06 — Ejemplos, historial y reportes | 19/19 |
| C07 — Infraestructura | 5/5 |
| C07 — API e inferencia | 5/5 |
| C07 — Regresiones de interfaz | 5/5 |
| C07 — Android | 9/9 |
| Backend — unittest | 32/32 |
| Reporte A4 | 10 páginas revisadas |

Estos totales se presentan por área; no los sumamos como si fueran pruebas totalmente distintas porque algunas corresponden a regresiones.

## 3. Pruebas de Docker

Comprobamos la configuración de Compose, la construcción de la imagen, el estado del contenedor y la respuesta del servidor.

El endpoint `/estado` devolvió:

```json
{
  "estado": "correcto",
  "aplicacion": "IDK"
}
```

**Resultado: 4/4.**

## 4. Comunicación frontend-backend

Realizamos pruebas con una red pequeña de tres nodos.

Comprobamos la conexión del navegador con FastAPI, la validación y la inferencia.

Resultados registrados:

- P(B=Sí)=0.6.
- P(A=Sí | B=Sí)=0.8.
- P(A=No | B=Sí)=0.2.

**Resultado: 6/6.**

## 5. Editor gráfico

Probamos estas operaciones:

1. Compilación.
2. Inicio de Vite.
3. Conexión con FastAPI.
4. Visualización de nodos.
5. Movimiento de nodos.
6. Creación de conexiones.
7. Rechazo de ciclos.
8. Eliminación de conexiones.
9. Edición de CPT.
10. Validación de redes.
11. Importación y exportación JSON.
12. Inferencia.

**Resultado: 12/12.**

## 6. Consultas conjuntas y evidencias

Realizamos pruebas con varias variables de consulta y con dos evidencias.

Una consulta conjunta produjo:

| B | C | Probabilidad |
|---|---|---:|
| Sí | Sí | 0.164 |
| Sí | No | 0.246 |
| No | Sí | 0.236 |
| No | No | 0.354 |

La distribución suma 1.

También registramos:

- P(A=Sí | B=Sí,C=No)=0.6585365854.
- P(A=No | B=Sí,C=No)=0.3414634146.
- P(B=Sí,C=No)=0.246.

**Resultado: 9/9.**

## 7. Estados y JSON

Durante C05 comprobamos:

- Edición de estados.
- Variables con tres estados.
- Reconstrucción de CPT.
- Rechazo de estados duplicados.
- Cancelación de cambios.
- Exportación JSON.
- Importación JSON.
- Rechazo de datos inválidos.
- Conservación de otras funcionalidades.

**Resultado: nueve pruebas funcionales y compilación aprobadas.**

## 8. Ejercicios del maestro

Cargamos, validamos y consultamos las cinco redes oficiales.

| Prueba | Ejercicio | Nodos | Estado |
|---|---|---:|---|
| C06-01 | Ciberseguridad | 3 | Aprobada |
| C06-02 | Mundial | 4 | Aprobada |
| C06-03 | Videojuegos | 5 | Aprobada |
| C06-04 | Ransomware | 6 | Aprobada |
| C06-05 | Octavos | 10 | Aprobada |

**Resultado: 5/5.**

## 9. Ejemplos de Obed

| Prueba | Ejemplo | Estado |
|---|---|---|
| C06-06 | Lluvia y Aspersor | Aprobada |
| C06-07 | Alarma de Terremoto y Robo | Aprobada |
| C06-08 | Diagnóstico Médico | Aprobada |
| C06-09 | Calidad de Software | Aprobada |
| C06-10 | Tráfico Urbano | Aprobada |
| C06-11 | Rendimiento Académico | Aprobada |
| C06-12 | Sistema Financiero | Aprobada |

**Resultado: 7/7.**

## 10. Historial y reportes

| Prueba | Operación | Estado |
|---|---|---|
| C06-13 | Guardar consultas | Aprobada |
| C06-14 | Conservar historial tras F5 | Aprobada |
| C06-15 | Recuperar consulta | Aprobada |
| C06-16 | Comparar resultados | Aprobada |
| C06-17 | Eliminar y vaciar historial | Aprobada |
| C06-18 | Imprimir reporte A4 | Aprobada |
| C06-19 | Regresión del catálogo | Aprobada |

**Resultado: 7/7.**

**Total C06: 19/19 pruebas funcionales aprobadas.**

## 11. Pruebas automatizadas del backend

Ejecutamos las pruebas desde `Backend` con el entorno virtual activado:

```powershell
python -m unittest discover -s pruebas -p "test_*.py" -v
```

La salida final fue:

```text
Ran 32 tests in 0.739s

OK
```

Las pruebas incluyeron:

- API.
- Modelos.
- Validación.
- Factores.
- Inferencia.
- Evidencias inválidas.
- Consultas inexistentes.
- Normalización.
- Detección de ciclos.
- Tablas incompletas.
- Consultas múltiples.

**Resultado: 32/32.**

En una ejecución anterior aparecieron cinco errores de importación porque utilizamos un Python sin las dependencias del entorno virtual. Repetimos la prueba con `.venv` activado y todas las pruebas aprobaron.

## 12. Compilación de frontend

Ejecutamos:

```powershell
npm --prefix .\Frontend run build
```

Resultado registrado:

- Vite 8.3.5.
- 194 módulos transformados.
- Compilación sin errores.
- Tiempo observado: 232 ms.

Después de corregir el reporte se realizó otra compilación satisfactoria.

## 13. Pruebas de API en C07

Probamos una red con una variable de tres estados.

Resultados:

| Estado | Probabilidad posterior |
|---|---:|
| Bajo | 0.0333333333 |
| Medio | 0.3000000000 |
| Alto | 0.6666666667 |

La suma es 1.

La probabilidad de evidencia registrada fue 0.36.

También comprobamos una consulta conjunta con P(A=Alto,B=Sí)=0.4 y rechazo de solicitudes inválidas mediante HTTP 422.

**Resultado: 5/5.**

## 14. Regresiones de interfaz C07

Comprobamos:

1. Agregar y conectar nodos.
2. Modificar estados y CPT.
3. Ejecutar consultas conjuntas.
4. Exportar e importar JSON.
5. Rechazar ciclos.

**Resultado: 5/5.**

## 15. Pruebas Android

Ejecutamos estas nueve comprobaciones:

| ID | Operación | Estado |
|---|---|---|
| M01 | Acceso y conexión FastAPI | Aprobada |
| M02 | Selector de doce redes | Aprobada |
| M03 | Zoom y desplazamiento del grafo | Aprobada |
| M04 | Estados y CPT | Aprobada |
| M05 | Consulta conjunta y evidencias | Aprobada |
| M06 | Importación y exportación JSON | Aprobada |
| M07 | Historial | Aprobada |
| M08 | Resultados y reporte | Aprobada |
| M09 | Adaptación visual | Aprobada |

**Resultado: 9/9.**

## 16. Reportes PDF

Probamos la generación de un reporte de diez nodos.

La primera versión produjo 152 páginas porque mostraba las tablas intermedias como JSON.

Después de modificar el componente de impresión obtuvimos una versión de once páginas.

Finalmente corregimos los caracteres especiales y revisamos un PDF de diez páginas.

En el reporte de prueba, la consulta P(Le) produjo:

| Estado | Probabilidad |
|---|---:|
| Le=1 | 0.20 |
| Le=0 | 0.80 |

La suma es 1.

El documento contiene grafo, CPT, consulta, resultados y procedimiento resumido.

**Resultado: reporte A4 aprobado.**

## 17. Referencias matemáticas de los cinco ejercicios

Realizamos cálculos independientes por enumeración utilizando las CPT de referencia.

| Ejercicio | Resultado |
|---|---:|
| Ciberseguridad | 83.74 % |
| Mundial | 43.80 % |
| Videojuegos | 56.16 % |
| Ransomware | 98.98 % |
| Octavos | 38.70 % |

Estas referencias se documentan para contrastarlas con las consultas correspondientes en IDK.

El verificador automático auxiliar no terminó su ejecución debido a errores al cargar herramientas de TypeScript. Por ello no registramos como aprobada una comparación automatizada final de esas cinco consultas contra FastAPI.

## 18. Pruebas pendientes

Identificamos dos comprobaciones que no debemos presentar como terminadas:

- Comparación automática final de las cinco consultas oficiales contra el backend.
- Verificación completa en GNU/Linux.

Estas pendientes no cambian los resultados de las pruebas que sí ejecutamos y registramos.

## 19. Conclusión

Las pruebas nos ayudaron a comprobar que el sistema conserva su funcionamiento al integrar componentes.

Verificamos el motor mediante pruebas automatizadas y realizamos comprobaciones manuales de editor, consultas, JSON, ejemplos, historial, reportes y Android.

El registro conserva tanto los resultados aprobados como las limitaciones y pruebas pendientes.

## 20. Verificación del 9 de diciembre de 2026

Se verificó en Windows la revisión [`c60594e`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c60594e) de IDK.

| Área | Comando desde la raíz | Resultado de esta revisión |
|---|---|---|
| Suite del backend | `cd Backend`, luego `python -m unittest discover -s pruebas -p 'test_*.py' -v` en el entorno virtual | 32 de 32 pruebas aprobadas en 0,486 s con Python 3.13.7, FastAPI 0.162.0 y Uvicorn 0.54.0. |
| Instalación limpia del backend | `cd Backend`, crear y activar un entorno virtual, luego `python -m pip install -r requirements.txt` y ejecutar la suite | Instalación aprobada. Se repitieron las 32 pruebas y todas pasaron en 0,265 s con FastAPI 0.166.0, Uvicorn 0.56.0 y httpx2 2.18.1. |
| Compilación del frontend | `npm --prefix Frontend run build` | 195 módulos transformados y compilación aprobada en 1,32 s con Node.js 22.19.0, npm 11.21.1 y Vite 8.3.5. |
| Instalación limpia del frontend | `npm --prefix Frontend install` y luego `npm --prefix Frontend run build` | 81 paquetes instalados en una copia temporal. Compilación aprobada con 195 módulos en 814 ms. `npm ci` rechazó el archivo de bloqueo de esta revisión por faltar React Flow 11.11.4 y sus dependencias. |
| Arranque local y proxy | Uvicorn y Vite con las dependencias limpias, luego `GET /estado` y `POST /api/inferir` a través de Vite | HTTP 200 en ambas rutas. La consulta del ejercicio 1 devolvió `0,837399960960`. Se usaron los puertos temporales 18083 (FastAPI) y 15173 (Vite) para verificar el flujo en paralelo al entorno de captura. |
| Verificador matemático independiente | `python -B -m verificador_independiente.pruebas_motor` | Todos los casos terminaron correctamente. Se reprodujeron, entre otros resultados, las distribuciones `b1 = 0,7`, `b2 = 0,3` y `b1 = 0,5857142857`, `b2 = 0,4142857143`. |
| Configuración de contenedor | `docker compose config` | Configuración válida. Compose construye el backend desde `Backend/` y publica el puerto 8000 del contenedor en `127.0.0.1:8082`. El frontend se ejecuta por separado con Vite en el puerto 5173. |
| Ejecución del contenedor | `docker compose up --build -d`, `docker compose ps` y `GET /estado` | Construcción, arranque y respuesta `{"estado":"correcto","aplicacion":"IDK"}` verificados en Docker Desktop. Se usó una copia temporal de Compose con puerto local 18082 para conservar el servidor existente en 8082. |

La suite incluye pruebas de API, modelos, validación, factores e inferencia en [`Backend/pruebas/`](../Backend/pruebas/). El verificador tiene su propia implementación y sus casos están en [`verificador_independiente/pruebas_motor.py`](../verificador_independiente/pruebas_motor.py).

### 20.1. Comparación de los cinco ejercicios obligatorios

Se cargaron las redes directamente del catálogo de la revisión `c60594e`. Se enviaron las cinco redes a `POST /api/validar` y las cinco consultas a `POST /api/inferir` mediante `TestClient` de FastAPI. Los resultados coincidieron con el enumerador independiente con una tolerancia absoluta de `1e-12` y con las referencias históricas al redondear a dos decimales porcentuales. [Catálogo de esa revisión](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/blob/c60594ea981507bb8dd3a8d06cc7b882cb26398b/Frontend/src/ejemplos/redesMaestroOficial.ts) · [Enumerador independiente](../verificador_independiente/enumeracion.py)

Las 68 filas de las tablas CPT de los cinco ejercicios del manual original coinciden con el catálogo, incluidas las condiciones de los padres y las probabilidades de ambos estados.

| Ejercicio | Nodos | Consulta | Probabilidad posterior de la API y por enumeración | Probabilidad de la evidencia en la API | Referencia |
|---|---:|---|---:|---:|---:|
| 1. Ciberseguridad | 3 | P(P=1 \| A=1) | 0,837399960960 | 0,102460000 | 83,74 % |
| 2. Mundial de fútbol | 4 | P(G=1 \| R=1) | 0,438000000000 | 0,500000000 | 43,80 % |
| 3. Videojuegos | 5 | P(R=1 \| K=1) | 0,561611374408 | 0,474750000 | 56,16 % |
| 5. Ransomware | 6 | P(I=1 \| T=1, L=1) | 0,989776896743 | 0,096947666 | 98,98 % |
| 10. Octavos de final | 10 | P(G=1 \| Le=1, Cl=1) | 0,387000000000 | 0,060000000 | 38,70 % |

Para repetir la comparación desde la raíz en PowerShell, use Node.js 22 y las dependencias de Python instaladas en `Backend/.venv`. El bloque carga el catálogo TypeScript desde su ruta modular, pasa las CPT al enumerador y prueba la API en el propio proceso. [Catálogo actual de IDK](../Frontend/src/modulos/redes_bayesianas/ejemplos/redesMaestroOficial.ts)

```powershell
@'
import json
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path('Backend').resolve()))
from aplicacion.main import aplicacion
from fastapi.testclient import TestClient
from verificador_independiente.enumeracion import enumerar
from verificador_independiente.modelos import Nodo, RedBayesiana
from verificador_independiente.validacion import validar_red

codigo = (
    "import {redesMaestro} from './Frontend/src/modulos/redes_bayesianas/ejemplos/redesMaestroOficial.ts';"
    "console.log(JSON.stringify(redesMaestro));"
)
comando = ['node', '--experimental-strip-types', '--input-type=module', '-e', codigo]
ejercicios = json.loads(subprocess.check_output(comando))
assert [len(caso['red']['nodos']) for caso in ejercicios] == [3, 4, 5, 6, 10]

with TestClient(aplicacion) as cliente:
    for caso in ejercicios:
        red = caso['red']
        red_independiente = RedBayesiana()
        for nodo in red['nodos']:
            padres = nodo['padres']
            cpt = {
                tuple(fila['condiciones'][padre] for padre in padres) + (estado,): valor
                for fila in nodo['tabla']
                for estado, valor in fila['probabilidades'].items()
            }
            red_independiente.agregar_nodo(Nodo(nodo['id'], nodo['estados'], padres, cpt))

        assert not validar_red(red_independiente)
        assert cliente.post('/api/validar', json=red).json()['valida']
        consulta, estado = caso['consulta'], caso['estadoConsulta']
        evidencia = caso['evidencias']
        distribucion = enumerar(red_independiente, consulta, evidencia)
        respuesta = cliente.post('/api/inferir', json={
            'red': red, 'variables_consulta': [consulta], 'evidencia': evidencia,
            'mostrar_pasos': True,
        })
        respuesta.raise_for_status()
        datos = respuesta.json()
        api = {fila['asignacion'][consulta]: fila['probabilidad']
               for fila in datos['distribucion']}
        assert api.keys() == distribucion.keys()
        assert all(abs(api[s] - distribucion[s]) <= 1e-12 for s in api)
        assert abs(sum(api.values()) - 1) <= 1e-12
        assert round(api[estado], 4) == caso['resultadoEsperado']
        print(f"Ejercicio {caso['ejercicio']}: {api[estado]:.12f}")
'@ | & '.\Backend\.venv\Scripts\python.exe' -B -
```

### 20.2. Alcance pendiente

En esta revisión se verificaron el entorno local de Windows y el backend en Docker Desktop. La compatibilidad de la aplicación completa en GNU/Linux y macOS y las comprobaciones manuales en Android quedan fuera de la ejecución de esta revisión. El apartado 15 conserva los resultados históricos de Android.

Al corte de `c60594e`, los modelos ocultos de Markov y sus pruebas independientes de Forward, Backward y Viterbi estaban pendientes. La navegación y la conservación del estado entre módulos también quedaban fuera de esa revisión. La interfaz HMM se incorporó después mediante el PR #8 y muestra un aviso al intentar resolver mientras siga pendiente su integración con la API de IDK. [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8)
