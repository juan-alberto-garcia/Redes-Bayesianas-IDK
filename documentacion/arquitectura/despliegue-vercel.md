# Despliegue público de Redes Bayesianas IDK en Vercel

**Estado al cierre del 12 de diciembre de 2026 (hora de México; 13 de diciembre UTC):** desplegado en producción con estado **READY**. La compilación y la asignación del dominio están verificadas; las comprobaciones funcionales no ejecutadas expresamente se conservan como pendientes.

## Identificación de la versión publicada

| Dato | Referencia |
| --- | --- |
| Aplicación pública | [https://redes-bayesianas-idk.vercel.app](https://redes-bayesianas-idk.vercel.app) |
| Repositorio oficial | [juan-alberto-garcia/Redes-Bayesianas-IDK](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK) |
| Proyecto de Vercel | `redes-bayesianas-idk`, equipo UMSNH |
| Versión funcional de referencia | [`491ad9b`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/491ad9b6e90eca3af91740663631acf4e976350d) en `main` |
| Despliegue de producción asociado | [`dpl_GVossdFnD6v3mFnxy3e1kGAdLagk`](https://vercel.com/umsnh/redes-bayesianas-idk/GVossdFnD6v3mFnxy3e1kGAdLagk), **READY** |
| Integración de configuración | [PR #14](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/14), fusionado |
| Integración de ejemplos HMM | [PR #15](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/15), fusionado |
| Acceso | Vercel Authentication limitada a vistas previas; el usuario confirmó que el enlace público no exige inicio de sesión |

**Nota de trazabilidad:** el SHA `491ad9b` es la revisión de código cuyo despliegue y build se verificaron. Los cambios documentales posteriores no modifican los algoritmos; Git puede iniciar otro despliegue automático por cada nuevo commit de `main`.

## Arquitectura y coexistencia con Docker local

Vercel Container Runtime ejecuta la imagen OCI construida desde `Dockerfile.vercel`. La arquitectura conserva un solo origen HTTP para la interfaz y los dos módulos:

1. **Node.js 22:** instala dependencias con `npm ci`, ejecuta `npm test -- pruebas/hmm.test.mjs` y compila React/TypeScript mediante Vite.
2. **Python 3.12:** instala las dependencias de ejecución de FastAPI y Uvicorn, copia la API y el frontend compilado.
3. **Uvicorn:** escucha en `${PORT:-80}` y sirve tanto la portada React como `/api/validar`, `/api/inferir`, `/api/hmm/resolver` y `/estado`.

`vercel.json` establece `"framework": "container"`. Vercel está vinculado a GitHub, por lo que los commits de `main` pueden generar automáticamente nuevas versiones de producción.

**Docker de la entrega local no se reemplazó:** `docker compose up --build -d` sigue utilizando `Backend/Dockerfile` con el mapeo `127.0.0.1:8082:8000`. `Dockerfile.vercel` utiliza el puerto indicado por Vercel; no se ejecuta Docker Compose en esa plataforma.

El repositorio anterior `Redes-Bayesianas-Vercel` se conserva únicamente como antecedente histórico; el proyecto en línea actual se construye desde **Redes-Bayesianas-IDK**.

## Verificaciones realizadas y pendientes

| Comprobación | Evidencia | Estado |
| --- | --- | --- |
| Build de producción de `491ad9b` | Vercel informó **READY**, sin error de build | **Verificado** |
| Suite frontend HMM | Log del build de producción: **9 pruebas, 9 aprobadas, 0 fallidas** | **Verificado** |
| TypeScript y Vite | Compilación de producción finalizada sin errores | **Verificado** |
| Dominio oficial | Vercel confirmó que `redes-bayesianas-idk.vercel.app` apunta al despliegue de `491ad9b` | **Verificado** |
| Acceso público | El usuario abrió el sitio sin iniciar sesión después de modificar la protección | **Confirmado por el usuario, antes de la integración final** |
| Interfaz / conexión API | El usuario compartió capturas de la interfaz y el indicador de backend conectado | **Observación visual previa** |
| Redes Bayesianas | El usuario mostró una consulta y su historial | **Observación visual previa** |
| Ejercicio 7 HMM | Capturas del usuario: Forward y Backward `0.00909798` | **Observación visual previa** |
| Ejercicio 8 HMM | Captura del usuario en preview: Viterbi `0.0001125`, `S1 → S1 → S1 → S1` | **Verificación manual de preview** |
| Ejercicio 9 HMM | Evaluación numérica mediante enumeración en la suite HMM; Baum-Welch excluido | **Prueba automatizada; interfaz pendiente** |
| `GET /estado` en el dominio final | Petición directa de aceptación de la versión de producción | **Pendiente** |
| `GET /docs` y `GET /openapi.json` | Peticiones directas de aceptación | **Pendiente** |
| `POST /api/validar`, `/api/inferir` y `/api/hmm/resolver` contra el dominio final | Matriz HTTP completa de producción | **Pendiente** |
| Visualización móvil y consola del navegador | Revisión con dispositivos/navegadores adicionales | **Pendiente** |

Las capturas compartidas durante la revisión se observaron en la conversación; **no se han añadido automáticamente como archivos al repositorio**. Las suites automatizadas prueban valores y estructura de los modelos, pero no sustituyen la aceptación integral de las rutas de producción.

Para ver las pruebas de los ejemplos y las discrepancias detectadas en las notas, consultar [Ejercicios HMM de la guía](../hmm/ejemplos-notas.md). Para la ejecución local de ambos módulos, consultar [Despliegue unificado](despliegue-unificado.md).

## Mantenimiento y publicación de nuevas revisiones

Para continuar desarrollando:

1. Trabajar en una rama separada y abrir un pull request. Vercel crea una **preview** por rama; la autenticación permanece activada para estas vistas previas.
2. Ejecutar las suites y comprobar los cálculos afectados, además de la interfaz, antes de fusionar.
3. Fusionar la revisión aprobada a `main` y comprobar el nuevo estado **READY** y el SHA del despliegue de producción.
4. Abrir el enlace público en una ventana privada y volver a verificar una consulta bayesiana y una HMM; no confundir el estado READY de la compilación con una validación funcional completa.
5. Actualizar la documentación y registrar cualquier cambio que afecte los procedimientos o resultados.

Para ejecutar IDK **localmente**, desde la raíz del repositorio:

```powershell
docker compose up --build -d
Invoke-RestMethod http://localhost:8082/estado
```

No se requiere compartir tokens, contraseñas ni archivos `.env` en Git. El historial guardado en `localStorage` es distinto entre `localhost:8082` y el dominio de Vercel.

## Diagnóstico y limitaciones

- **Fallos de build:** verificar `npm ci`, `Frontend/package-lock.json`, las pruebas y el contexto de Docker, y consultar los registros de Vercel.
- **Errores de arranque:** comprobar `PORT`, `IDK_FRONTEND_DIST=/servidor/frontend` y el registro del contenedor.
- **Errores HTTP 404/500:** revisar la ruta concreta y los registros de ejecución; que la compilación termine no garantiza que todas las rutas funcionen.
- **Runtime de contenedores:** pueden existir restricciones de duración, recursos y reinicio de instancias. No se garantiza almacenamiento persistente en disco local.
- **Validación académica:** el ejercicio 9 de las notas exige Baum-Welch, no implementado; la aplicación solo permite evaluar sus parámetros iniciales.
