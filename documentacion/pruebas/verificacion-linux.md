# Verificación funcional de Redes Bayesianas IDK en GNU/Linux

- **Fecha de verificación** · 13 de diciembre de 2026, hora de Ciudad de México
- **Entrega académica** · 14 de diciembre de 2026
- **Revisión funcional** · [`fb1f5c397e3811f45c462754f449d94e61311dec`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/fb1f5c397e3811f45c462754f449d94e61311dec)

## 1. Objetivo

Comprobar que la versión oficial de IDK inicia en GNU/Linux con Docker Compose, sirve la interfaz y la API desde el mismo origen, resuelve los casos de referencia de Redes Bayesianas y HMM y rechaza entradas inválidas. El informe distingue las comprobaciones registradas en el entorno de verificación, el arranque efectuado en la terminal local y las actividades pendientes.

## 2. Entorno e inspección del repositorio

| Elemento | Valor comprobado |
|---|---|
| Distribución | KDE neon User Edition 24.04, base Ubuntu Noble (`/etc/os-release`). |
| Sistema | Linux `7.0.0-38-generic`, `x86_64` (`uname -srmo`). |
| Docker | Cliente y motor Docker Engine 29.10.2. El cliente se comprobó con `docker --version` y el motor con el registro de `docker.service`. |
| Docker Compose y runtime | Compose v5.8.1 (`docker compose version`). Paquete `containerd.io` 2.4.3 (`dpkg-query`). |
| Herramientas del host | Git 2.43.0, Python 3.12.3, `uv` 0.13.5, Node.js 24.22.3 y curl 8.5.0. `npm` no estaba disponible en el `PATH` del host. |
| Git antes de editar | `git status --short --branch` mostró `## main...origin/main` sin cambios. `HEAD` y el `main` de GitHub coincidían en la revisión indicada. Las notas se trabajaron en una copia aislada, en la rama `docs/verificacion-linux`. |

`Backend/` contiene FastAPI, los motores de ambos módulos y sus pruebas. `Frontend/` contiene React, TypeScript y Vite, los catálogos de ejercicios y la suite HMM. `verificador_independiente/` implementa la enumeración bayesiana de contraste. `documentacion/` agrupa guías, resultados y entregables. `compose.yaml` y `Backend/Dockerfile` definen la ejecución local. `Dockerfile.vercel` y `vercel.json` corresponden al despliegue público.

## 3. Requisitos y dependencias

- **Aplicación integrada.** Docker Engine y Docker Compose con acceso al daemon. El puerto 8082 debe estar disponible en el equipo. El contenedor ejecuta Uvicorn en el puerto 8000 y Compose lo publica en `127.0.0.1:8082`.
- **Construcción en Docker.** `Backend/Dockerfile` declara `node:22-bookworm-slim` para `npm ci` y el build de TypeScript/Vite según `Frontend/package-lock.json`. La imagen de ejecución usa `python:3.12-slim` y las dependencias de `Backend/requirements-runtime.txt`, FastAPI y Uvicorn. Las etiquetas de las imágenes base describen el Dockerfile. Las versiones exactas de npm y de las bibliotecas dentro de la imagen no se midieron.
- **Pruebas fuera del contenedor.** Se preparó un entorno temporal con `uv` y se instalaron las dependencias de `Backend/requirements.txt`. Las versiones resueltas para la prueba local fueron FastAPI 0.168.0, Uvicorn 0.56.0, Pydantic 2.14.4, HTTPX 0.29.0 y pytest 9.2.0. Para la suite de frontend se usó directamente el runner de Node.js del host.

## 4. Procedimiento de ejecución utilizado

Los siguientes comandos se ejecutaron desde la raíz del proyecto en Konsole. El servicio publicado por el contenedor se comprobó mediante solicitudes HTTP y pruebas desde el navegador.

```bash
sudo docker compose up --build -d
sudo docker compose ps
```

La salida de Docker Compose mostró `redes-bayesianas-idk-servidor-1` en estado `Up` y el mapeo `127.0.0.1:8082->8000/tcp`. El registro del daemon corroboró el inicio de Docker, la actividad de construcción y la incorporación del contenedor a la red de Compose. La [portada](http://127.0.0.1:8082/), el [estado](http://127.0.0.1:8082/estado) y la [documentación interactiva](http://127.0.0.1:8082/docs) se publicaron en el mismo origen.

## 5. Pruebas realizadas y comandos empleados

| Entorno de verificación | Comprobación | Comando o procedimiento utilizado |
|---|---|---|
| Terminal local (Konsole) | Instalación y arranque | `sudo docker run --rm hello-world`, seguido del arranque de IDK con `sudo docker compose up --build -d` y la revisión con `sudo docker compose ps`. |
| Consola de verificación | Configuración y servicio | `docker compose config --quiet`, `journalctl -b -u docker.service` y `curl --fail http://127.0.0.1:8082/estado`. |
| Consola de verificación | Suite de backend | Desde `Backend`, `python -B -m pytest -q -p no:cacheprovider` con el intérprete del entorno temporal preparado desde `requirements.txt`. |
| Consola de verificación | Suite HMM del frontend | Desde `Frontend`, `node --experimental-strip-types --test --test-isolation=none pruebas/hmm.test.mjs`. |
| Consola de verificación | Enumeración bayesiana independiente | Desde la raíz, `python3 -B -m verificador_independiente.pruebas_motor`. |
| Entorno de verificación | HTTP desde el host | Se ejecutó con `python -B` el procedimiento del [registro de los cinco ejercicios](../pruebas.md#201-comparación-de-los-cinco-ejercicios-obligatorios) y se reutilizaron casos de [integración bayesiana](../../Backend/pruebas/integracion/test_api.py) y [API HMM](../../Backend/pruebas/hmm/test_api_hmm.py). Para dirigirlos al contenedor se usó `httpx.Client(base_url="http://127.0.0.1:8082", trust_env=False)` en lugar de `TestClient`. |
| Navegador de verificación | Pruebas de interfaz | Apertura de la portada, consulta de Ciberseguridad, selección y carga de los ejercicios HMM 7, 8 y 9, ejecución de sus modos y uso de Swagger para repetir los casos HTTP de secuencia válida, observación desconocida y secuencia vacía. |

## 6. Resultados obtenidos

La suite de backend aprobó **63 pruebas**, con una advertencia de deprecación de Starlette sobre `httpx` en `TestClient`. El runner de Node aprobó **9 pruebas** de HMM, incluidas las referencias por enumeración, los modos y el rechazo de símbolos duplicados. El verificador bayesiano independiente terminó correctamente y detectó los errores esperados de CPT, ciclos, consultas y evidencia.

`GET /`, `GET /estado`, `GET /docs` y `GET /openapi.json` devolvieron HTTP 200. La interfaz mostró **Backend conectado**. `/estado` respondió `{"estado":"correcto","aplicacion":"IDK"}` y el caso **Ciberseguridad** mostró **83.74 %** y **16.26 %** como probabilidades de los dos estados. La consulta se ejecutó desde el frontend contra el backend del mismo contenedor.

### Redes Bayesianas

`POST /api/validar` y `POST /api/inferir` devolvieron HTTP 200 para los cinco ejercicios del catálogo. Cada distribución coincidió con la enumeración independiente con tolerancia absoluta de `1e-12`, sumó uno dentro de esa tolerancia y coincidió con la referencia del catálogo al redondear.

| Ejercicio | Probabilidad posterior del estado consultado | Referencia redondeada |
|---|---:|---:|
| 1 · Ciberseguridad | `0.837399960960` | 83,74 % |
| 2 · Mundial de fútbol | `0.438000000000` | 43,80 % |
| 3 · Videojuegos | `0.561611374408` | 56,16 % |
| 5 · Ransomware | `0.989776896743` | 98,98 % |
| 10 · Octavos de final | `0.387000000000` | 38,70 % |

### Modelos Ocultos de Markov

Se seleccionaron los tres modelos en **Ejercicios de las notas** y se pulsó **Cargar ejercicio**. En cada caso ejecutó la evaluación. En el 7 también ejecutó Backward manual por separado. En el 7 y el 8 ejecutó Decodificación. Los resultados visibles fueron los siguientes. [Parámetros y referencias por enumeración](../hmm/ejemplos-notas.md)

| Ejercicio | Forward y Backward | Viterbi |
|---|---:|---|
| 7 · Actividad física | `0.00909798` en ambos, incluido Backward manual | `0.0002304` · Caminando → Caminando → Corriendo → Corriendo |
| 8 · Reconocimiento de voz | `0.00352208991` en ambos | `0.0001125` · S1 → S1 → S1 → S1 |
| 9 · Parámetros iniciales | `0.004115226337` en pantalla, compatible con `1/243` | La comprobación se limitó a la evaluación indicada para este ejemplo. |

En el ejercicio 7 se usó la referencia de enumeración a partir de π, A y B de las notas. El `0.011730` impreso en el desarrollo de las notas difiere de la evaluación de esos mismos parámetros. Para el ejercicio 9, la interfaz mostró la advertencia de que el entrenamiento Baum-Welch queda fuera de la funcionalidad implementada.

### Manejo de errores

La interfaz HMM mostró `La observación 'SIMBOLO_NO_DECLARADO' no pertenece al modelo.` al resolver con ese único símbolo. Con los casos existentes, la API HMM devolvió HTTP 422 para la observación `Desconocida`, la secuencia vacía y la solicitud incompleta. Swagger también mostró HTTP 200 para `Caminar`, `Comprar` con Forward y `probabilidad: 0.228`. La API bayesiana devolvió HTTP 422 para el padre inexistente, la variable de consulta que no existe y la solicitud incompleta.

## 7. Evidencias disponibles

| Origen | Evidencia conservada |
|---|---|
| Registros de ejecución en consola | [Extracto de la ejecución](evidencias/verificacion-linux-2026-12-13/resultados.txt) con versiones, salidas de pytest y Node, enumeración y códigos HTTP del contenedor. Se abreviaron las rutas temporales en la advertencia de pytest. |
| Verificación en navegador | Se transcribieron las probabilidades, trayectorias, alerta de entrada y respuestas de Swagger observadas en la sección de resultados. |
| Terminal local (Konsole) | Transcripciones de `Hello from Docker!` y del servicio `servidor` en `Up`, compartidas en la sesión de verificación del 13 de diciembre. |
| Repositorio | [Casos de backend](../../Backend/pruebas/), [pruebas HMM del frontend](../../Frontend/pruebas/hmm.test.mjs), [referencias bayesianas](../pruebas.md#201-comparación-de-los-cinco-ejercicios-obligatorios) y [referencias HMM](../hmm/ejemplos-notas.md). El [registro de despliegue del 12 de diciembre](verificacion-despliegue.md) queda como antecedente. |

## 8. Problemas encontrados y soluciones aplicadas

| Hallazgo | Diagnóstico y resolución |
|---|---|
| `permission denied` en `/var/run/docker.sock` | El usuario ejecutó Compose con `sudo` en Konsole. El intento con `sudo` reveló un problema posterior con el daemon. |
| Docker descargó `hello-world`, pero después Compose ya no pudo conectarse al daemon | En la migración de `docker.io` a Docker CE, `dpkg` quedó con paquetes pendientes. `docker-compose-v2` y `docker-compose-plugin` intentaron instalar `/usr/libexec/docker/cli-plugins/docker-compose` y quedó un socket de systemd sin descriptor activo. Se indicaron `sudo systemctl stop docker.socket`, `sudo apt-get install docker-compose-plugin docker-compose-v2-` y `sudo systemctl start docker.service` en Konsole. `dpkg-query` y el registro de systemd corroboraron la migración completada y el inicio de Docker. El servicio de IDK quedó activo después de resolver el conflicto de paquetes. |
| El intérprete global incluía Pydantic 1.10.14 | Las pruebas bayesianas requieren `model_validate` de Pydantic 2. Se instaló el conjunto declarado de dependencias de `requirements.txt` en un entorno Python temporal y se ejecutó pytest con ese intérprete. |
| Advertencia de `TestClient` | Se registró la deprecación que emite Starlette con HTTPX. Las 63 pruebas pasaron. |

## 9. Limitaciones y comprobaciones pendientes

- **Requiere ejecución local o manual.** El flujo nativo completo con Vite y Uvicorn en dos procesos queda pendiente, así como la reproducción en otras distribuciones, arquitecturas y navegadores de Linux. La verificación del 13 de diciembre cubrió el contenedor en KDE neon 24.04 y el navegador utilizado para las comprobaciones.
- El arranque y la compilación con permisos administrativos se realizaron desde la terminal local. Las consultas HTTP y de los registros de systemd se efectuaron en el entorno de verificación. No pudo completarse la inspección del digest ni de las versiones instaladas dentro del contenedor por restricciones de permisos.
- La comprobación de Vercel y del dominio público queda fuera de esta revisión local. Los resultados de las notas del ejercicio 9 se limitan a la evaluación de los parámetros iniciales.

## 10. Conclusiones

La versión oficial de IDK funcionó en KDE neon 24.04 mediante Docker Compose. Se comprobaron el servicio, la comunicación entre la interfaz y FastAPI, los cinco resultados bayesianos del catálogo, Forward, Backward y Viterbi sobre los ejercicios de referencia, la carga de los ejercicios HMM 7, 8 y 9 y el rechazo de entradas inválidas. Los resultados sustentan la compatibilidad con el entorno Linux y el método de ejecución aquí descritos.
