# Despliegue unificado de IDK

Docker Compose construye una imagen con los dos módulos de IDK y arranca el servicio `servidor`. Uvicorn recibe las peticiones y FastAPI entrega la interfaz compilada y las respuestas de la API desde el mismo origen.

```mermaid
flowchart LR
    F["Frontend · Node.js 22"] -->|"npm ci y npm run build"| D["dist de Vite"]
    D --> I["Imagen final · Python 3.12 slim"]
    B["Backend · FastAPI y Uvicorn"] --> I
    I --> C["Contenedor servidor · Uvicorn :8000"]
    N["Navegador · localhost:8082"] <-->|"HTTP"| C
    C --> S["Interfaz React y archivos estáticos"]
    C --> A["API bayesiana, API HMM y OpenAPI"]
```

## Construcción y arranque

El [Dockerfile](../../Backend/Dockerfile) usa el contexto de la raíz. En la etapa Node.js instala el árbol de `package-lock.json` con `npm ci` y ejecuta TypeScript y Vite con `npm run build`. En la etapa Python instala [las dependencias de ejecución](../../Backend/requirements-runtime.txt), copia el código FastAPI y coloca el resultado de Vite en `/servidor/frontend`. [El archivo de exclusiones](../../.dockerignore) mantiene fuera del contexto las dependencias instaladas localmente, los resultados de compilación y los documentos.

Con Docker iniciado, ejecuta desde la raíz del repositorio.

```bash
docker compose up --build -d
docker compose ps
docker compose logs servidor
```

El puerto 8082 del equipo está ligado a su interfaz de bucle local y apunta al 8000 del contenedor. En la interfaz se puede abrir cualquiera de los dos módulos. [Abrir IDK](http://localhost:8082) · [Consultar el estado](http://localhost:8082/estado) · [Explorar la API](http://localhost:8082/docs)

```bash
curl --fail http://localhost:8082/estado
docker compose logs -f servidor
docker compose down
```

En PowerShell, usa `curl.exe` para ejecutar el cliente cURL. Interrumpe el seguimiento de logs con Ctrl+C antes de ejecutar `docker compose down`.

## Rutas y entorno de desarrollo

| Ruta | Con Docker Compose | Con FastAPI y Vite en desarrollo |
|---|---|---|
| `GET /` | FastAPI entrega la portada de React. | Vite entrega la portada en el puerto 5173. FastAPI conserva su respuesta JSON de inicio en 8082. |
| `GET /assets/…` | FastAPI sirve los archivos compilados a los que apunta la portada. | Vite resuelve los recursos en desarrollo. |
| `GET /estado`, `GET /docs`, `GET /openapi.json` | FastAPI mantiene las rutas en 8082. | Las mismas rutas están disponibles en FastAPI. Vite reenvía `/estado`. |
| `POST /api/validar`, `POST /api/inferir`, `POST /api/hmm/resolver` | El navegador envía las solicitudes a FastAPI en el mismo origen. | Vite reenvía las solicitudes relativas `/api` a FastAPI en 8082. |

El Dockerfile define `IDK_FRONTEND_DIST`. FastAPI registra primero las rutas de API, estado y OpenAPI, y luego monta el directorio con los archivos estáticos. El cambio de módulo se resuelve dentro de React en la ruta `/`. Cambiar de módulo durante la sesión conserva sus formularios. Recargar vuelve a la portada y el historial bayesiano permanece en el almacenamiento del navegador para ese origen. [Configuración para desarrollo](../../README.md#instalación-local-en-windows)

## Diagnóstico

| Situación | Comprobación |
|---|---|
| Docker informa que el puerto 8082 está ocupado. | Usa un puerto libre con `IDK_PORT` y un nombre de proyecto distinto para esa ejecución. Abre la interfaz en el puerto elegido. |
| La página no responde o el estado no es correcto. | Revisa `docker compose ps` y `docker compose logs servidor`. Si el motor no responde, inicia Docker antes de repetir el comando. |
| Falla `npm ci` durante la compilación. | Revisa el primer error en `docker compose build`. Si cambian las dependencias, actualiza de forma conjunta `Frontend/package.json` y `Frontend/package-lock.json`. |
| La portada o un recurso JS/CSS devuelve 404. | Comprueba el puerto, inspecciona la compilación de Vite en los logs de build y verifica que el contenedor incluye `/servidor/frontend/index.html`. |

Ejemplo de una ejecución aislada en PowerShell, con el puerto 18082 libre.

```powershell
$env:IDK_PORT = '18082'
docker compose -p idk-aislado up --build -d
docker compose -p idk-aislado ps
docker compose -p idk-aislado down
Remove-Item Env:IDK_PORT
```
