# Despliegue de IDK en Vercel

**Estado:** configuración preparada en la rama `deploy/vercel-idk`. La publicación remota y sus comprobaciones todavía están pendientes.

## Estrategia seleccionada

Vercel dispone de **Container Runtime** (Beta), que acepta imágenes OCI creadas desde un Dockerfile. Este proyecto utiliza `Dockerfile.vercel` en la raíz para que Vercel seleccione el preset Container.

La imagen conserva la arquitectura del despliegue Docker local ya probado:

1. Node.js 22: `npm ci` y compilación de React/TypeScript con Vite.
2. Python 3.12: instala las dependencias de producción de FastAPI y Uvicorn, copia el backend y el frontend compilado.
3. Uvicorn sirve ambos módulos por el **mismo origen**, con rutas relativas de la API: `/api/validar`, `/api/inferir` y `/api/hmm/resolver`.

Diferencia de puerto: Docker Compose local conserva `8082:8000`, con `Backend/Dockerfile`. Vercel usa `Dockerfile.vercel`, escuchando en `${PORT:-80}` como requiere el Container Runtime. **No es necesario publicar el puerto 8082 en Vercel ni utilizar Vite de desarrollo.**

`vercel.json` selecciona el framework `container`. `Dockerfile.vercel` no sustituye el Dockerfile del despliegue académico; ambos coexisten.

Documentación oficial: [Container Runtime de Vercel](https://vercel.com/docs/functions/runtimes/container) y [Servicios de Vercel](https://vercel.com/docs/services).

## Publicación de una vista previa

Desde la raíz del repositorio en Windows PowerShell:

```powershell
git fetch origin
git switch deploy/vercel-idk
git pull --ff-only origin deploy/vercel-idk
npx vercel@latest
```

Iniciar sesión en Vercel si el CLI lo solicita, escoger la cuenta propietaria, **crear un proyecto nuevo** asociado a `Redes-Bayesianas-IDK` (sin reemplazar el despliegue histórico de `Redes-Bayesianas-Vercel`) y mantener **Root Directory = raíz del repositorio**. El CLI debe detectar el framework **Container**. Revisar el enlace de preview y los registros de build. El Docker daemon puede ser requerido para `vercel dev` local.

Alternativamente, importar el repositorio oficial desde el panel de Vercel y configurar **Container** como framework; asegurar que el despliegue a verificar incluya esta rama y `Dockerfile.vercel`, pues `main` todavía no los contiene.

**No realizar despliegue de producción antes de superar las pruebas de aceptación.** Tras verificar la preview, integrar la rama a `main` y publicar esa revisión. Vercel puede desplegar automáticamente el commit de producción desde Git si el proyecto está conectado a GitHub.

## Pruebas de aceptación remota

| Verificación | Resultado esperado | Estado |
|---|---|---|
| `GET /` | Portada React con las dos tarjetas | Pendiente |
| `GET /assets/...` | Recursos JS y CSS sin 404 | Pendiente |
| `GET /estado` | `{"estado":"correcto","aplicacion":"IDK"}` | Pendiente |
| `GET /docs` | Documentación Swagger/FastAPI | Pendiente |
| `POST /api/validar` | Red bayesiana válida / error según el modelo | Pendiente |
| `POST /api/inferir` | Ciberseguridad, referencia ~83,74 % | Pendiente |
| `POST /api/hmm/resolver` | Ejercicio 7: Forward/Backward `0.00909798`; Viterbi `0.0002304` | Pendiente |
| Navegador | Cambiar de módulo, historial, mensajes y casos inválidos | Pendiente |
| Docker local | Mantener `docker compose up --build -d` en 8082 | Verificado antes de esta rama |

El historial del navegador `localStorage` funciona por origen: Vercel tendrá un almacenamiento separado de `localhost:8082`.

## Diagnóstico

- Fallo de build: revisar `npm ci`, `Frontend/package-lock.json`, uso del contexto raíz y dependencias Python.
- Fallo de arranque: consultar logs del contenedor en Vercel y confirmar que Uvicorn escuche en `PORT`.
- Error 404 en la interfaz o API: revisar `IDK_FRONTEND_DIST=/servidor/frontend`, la presencia de `index.html` y el prefijo `/api`.
- Errores 500 o tiempos de espera: consultar límites de Vercel Functions/Container Runtime y reproducir el caso exacto.
- Vercel puede iniciar nuevas instancias y detener contenedores inactivos; no hay almacenamiento local persistente garantizado.
- Consultar los límites del plan y el consumo del Container Runtime antes de publicar en producción.

**Criterio de cierre:** obtener un enlace remoto verificable, comprobar ambas partes por navegador y API y registrar el despliegue final en `README.md` con su commit.
