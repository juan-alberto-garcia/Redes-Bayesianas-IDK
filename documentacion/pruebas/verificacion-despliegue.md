# Verificación del despliegue unificado

**12 de diciembre de 2026 · Rama `docs/docker-unificado-idk`**

La revisión partió de `217a791`, con los PR #11 y #12 ya integrados. Se probó la imagen de `a618f3d` en Docker Desktop con motor Linux 29.9.2, Compose 5.6.1 y Python 3.12.16 en el contenedor. Las suites locales se ejecutaron en Windows con Python 3.13 y Node.js 22.19.0. Los resultados de esta revisión se registran por separado de la [segunda auditoría de HMM](informe-correcciones-entrega.md) y de las [pruebas históricas de la Parte 1](../pruebas.md).

## Construcción y funcionamiento

Se validó primero `docker compose config` con el puerto predeterminado 8082. El puerto ya estaba asignado a otro contenedor, por lo que se usó el proyecto `idk-entrega-unificada-verify` en 18082. Los servicios existentes siguieron en ejecución. Estos fueron los comandos de Compose, desde la raíz del repositorio en PowerShell.

```powershell
docker compose config
$env:IDK_PORT = '18082'
docker compose -p idk-entrega-unificada-verify config
docker compose -p idk-entrega-unificada-verify --progress plain build
docker compose -p idk-entrega-unificada-verify up --build -d
docker compose -p idk-entrega-unificada-verify ps
docker compose -p idk-entrega-unificada-verify logs --no-color servidor
docker compose -p idk-entrega-unificada-verify down
Remove-Item Env:IDK_PORT
```

Compose reportó un solo servicio en ejecución, `servidor`, publicado en `127.0.0.1:18082->8000/tcp`. La inspección mediante `docker compose exec -T servidor python` confirmó Uvicorn como PID 1 y la presencia de `aplicacion/main.py` y `frontend/index.html` en la imagen. Node.js y npm quedaron en la etapa de construcción. `npm ci` instaló 84 paquetes dentro de la etapa Linux y el build de Vite transformó 208 módulos. Uvicorn inició sin errores críticos y los logs registraron respuestas 200, 304 por caché y los 4xx esperados de las pruebas negativas. [Inspección del contenedor](evidencias/despliegue-2026-12-12/compose-runtime.log.txt) · [Arquitectura](../arquitectura/despliegue-unificado.md)

## Pruebas ejecutadas

| Comprobación | Salida observada | Evidencia |
|---|---|---|
| `python -B -m pytest -q -p no:cacheprovider` desde `Backend`, sin la variable de estáticos, con las dependencias de `requirements.txt`. | `63 passed in 1.03s`. | [Backend](evidencias/despliegue-2026-12-12/backend-pytest-final.log.txt) |
| `npm ci --no-audit --no-fund` y `npm test` desde `Frontend`. | Instalación limpia de 81 paquetes en Windows. Cinco pruebas aprobadas y cero fallidas. | [Regresiones del frontend](evidencias/despliegue-2026-12-12/frontend-test.log.txt) |
| `npm run build` y `npm run lint` desde `Frontend`. | TypeScript y Vite terminaron correctamente. Lint completó con las seis advertencias preexistentes de React. | [Build](evidencias/despliegue-2026-12-12/frontend-build.log.txt) · [Lint](evidencias/despliegue-2026-12-12/frontend-lint.log.txt) |
| Repetición de controles HTTP con TestClient y con solicitudes HTTP al contenedor. | 52/52 en cada transporte con la interfaz compilada configurada, incluyendo 44 controles de la auditoría, seis combinaciones HMM y dos comprobaciones de rutas estáticas. Las respuestas para `NaN` y los errores de esquema conservaron HTTP 422. | [Controles HTTP contra el contenedor](evidencias/despliegue-2026-12-12/backend-http-contenedor.jsonl.txt) |
| Rutas públicas y recursos. | Portada HTML, `/estado`, `/docs`, `/openapi.json` y recursos JS y CSS sirvieron HTTP 200. Los recursos JS y CSS contenían 479432 y 58020 bytes. Las rutas de API y archivos inexistentes devolvieron HTTP 404. | [Controles HTTP contra el contenedor](evidencias/despliegue-2026-12-12/backend-http-contenedor.jsonl.txt) |
| Repetición de Playwright en Edge 159.0.4402.55 contra 18082. | Pasaron 27/27 controles de borde, 66/66 del recorrido HMM y 9/9 controles complementarios de Bayes y mensajes de error. El recorrido comprobó los tres objetivos automáticos y los tres modos manuales, la actividad 4 con teclado y con interacción táctil simulada, y el estado al cambiar de módulo. | [Resultados de navegador](evidencias/despliegue-2026-12-12/resultados-navegador.json) |
| Recarga y navegación. | La portada volvió a abrir con sus archivos estáticos. La consulta bayesiana reapareció en el historial. No hubo errores de JavaScript de página ni fallos de transporte. | [Manual y capturas](../entregables/manual-aplicacion-integrada.md) · [Resultados de navegador](evidencias/despliegue-2026-12-12/resultados-navegador.json) |
| Desarrollo con Uvicorn y Vite en puertos temporales 18083 y 15173. | La raíz de FastAPI conservó el JSON de inicio. Vite sirvió HTML y reenvió `/estado`, la inferencia bayesiana y Forward. | [Flujo de desarrollo](evidencias/despliegue-2026-12-12/desarrollo-verificacion.log.txt) |
| `python -B -m verificador_independiente.pruebas_motor` desde la raíz. | Código de salida 0 y mensaje `Todas las pruebas terminaron`. | [Verificador independiente](evidencias/despliegue-2026-12-12/verificador-independiente.log.txt) |

Para comprobar HTTP sin el navegador, una vez arrancado Compose consulta `/`, `/estado`, `/docs` y `/openapi.json` en el origen publicado. Las solicitudes y respuestas de ejemplo de HMM están en la [guía del módulo](../hmm/README.md) y el contrato bayesiano está en la [guía de la Parte 1](../redes_bayesianas/README.md). El recorrido de Edge resolvió ambos módulos en ese mismo origen; los errores 422 visibles corresponden a casos negativos deliberados.

## Repetición matemática

Los cinco ejercicios oficiales de Redes Bayesianas se cargaron desde el catálogo TypeScript. Se enviaron a `/api/validar` y `/api/inferir` del contenedor. Una enumeración independiente multiplicó las CPT para cada asignación y acumuló las que satisfacían la evidencia. La distribución completa y la probabilidad de la evidencia coincidieron con la API a tolerancia absoluta de `1e-12` en los cinco casos. La tabla muestra el posterior evaluado y la evidencia, con doce decimales.

| Ejercicio | Probabilidad del estado consultado | Probabilidad de la evidencia |
|---|---:|---:|
| 1 · Ciberseguridad | 0,837399960960 | 0,102460000000 |
| 2 · Mundial de fútbol | 0,438000000000 | 0,500000000000 |
| 3 · Videojuegos | 0,561611374408 | 0,474750000000 |
| 5 · Ransomware | 0,989776896743 | 0,096947666000 |
| 10 · Octavos | 0,387000000000 | 0,060000000000 |

Para el ejercicio 7 de HMM se enumeraron las 625 trayectorias de cuatro pasos sobre cinco estados ocultos. Se calculó el producto de la distribución inicial, las transiciones y las emisiones como fracciones, se sumó la masa y se identificó el máximo. También se contrastaron 60 celdas logarítmicas de las tablas. El error absoluto máximo fue `1.7763568394002505e-15`. [Detalle de la comprobación](evidencias/despliegue-2026-12-12/backend-http-contenedor.jsonl.txt)

| Algoritmo | Referencia exacta | Resultado HTTP |
|---|---:|---:|
| Forward | 454899/50000000 | `0.009097979999999999` |
| Backward | 454899/50000000 | `0.009097979999999999` |
| Viterbi | 18/78125 | `0.00023039999999999975` |

La trayectoria óptima fue única, **Caminando → Caminando → Corriendo → Corriendo**. La prueba de regresión de distribuciones casi unitarias devolvió probabilidad 1,0 en 5000 observaciones. Las pruebas de secuencias largas distinguieron el subdesbordamiento en escala ordinaria de la probabilidad imposible.

## Alcance de la verificación

Se retiró el proyecto temporal al cerrar el recorrido. Esta revisión cubre el contenedor Linux en Docker Desktop y el desarrollo en Windows. Quedan fuera de este corte la ejecución nativa en GNU/Linux y macOS y una nueva ejecución de CI en GitHub. Los dos PDF académicos conservaron sus SHA-256 de `217a791`. Las capturas nuevas pertenecen al manual integrado.
