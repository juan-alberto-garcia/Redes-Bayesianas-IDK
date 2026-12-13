# Despliegue en Vercel — IDK

**Estado:** configuración preparada en `deploy/vercel-idk`; publicación y pruebas remotas pendientes.

## Arquitectura

El despliegue en Docker de IDK no cambia: una imagen multietapa incluye React y FastAPI y se ejecuta mediante un único contenedor con Uvicorn.

En Vercel se utiliza **Vercel Services** (Beta), que admite dos servicios dentro de **un proyecto y un dominio**:

- `frontend`: carpeta `Frontend/`, Vite + React. Ejecuta `npm ci` y `npm run build` para entregar los recursos estáticos.
- `backend`: carpeta `Backend/`, runtime Python 3.12 y FastAPI con punto de entrada `aplicacion.main:aplicacion`.

`vercel.json` define el enrutamiento público: `/api/*`, `/estado`, `/docs`, `/redoc` y `/openapi.json` al backend; el resto al frontend. Ambos se sirven bajo el mismo origen, por lo que el cliente puede conservar solicitudes relativas como `/api/inferir`.

**Vercel Services no ejecuta el contenedor de Docker Desktop.** Los dos métodos de despliegue coexisten y tienen configuraciones distintas.

Documentación de referencia: [Vercel Services](https://vercel.com/docs/services) y [FastAPI en Vercel](https://vercel.com/docs/frameworks/backend/fastapi).

## Procedimiento de publicación

1. Utilizar el repositorio oficial `juan-alberto-garcia/Redes-Bayesianas-IDK`; **no** sustituir ni modificar el proyecto histórico `Redes-Bayesianas-Vercel` sin decisión del equipo.
2. Probar primero una implementación de vista previa de la rama `deploy/vercel-idk`. Se puede conectar este repositorio desde el panel de Vercel, con **Root Directory** en la raíz del repositorio y la configuración de **Services**. Revisar que Vercel detecte las dos carpetas y sus runtimes.
3. Alternativamente, con sesión iniciada en Vercel CLI, desde la raíz del repositorio y con la rama activa, ejecutar `npx vercel@latest` y conservar el enlace real que proporcione. No publicar a producción antes de verificar.
4. Revisar el registro de compilación de los dos servicios. Una compilación correcta por sí sola no demuestra que la API responda.
5. Probar los casos de aceptación siguientes con el URL exacto de la vista previa.
6. Tras aprobar la vista previa, fusionar esta rama con `main` y desplegar el commit final a producción.

Las acciones sobre la cuenta de Vercel requieren autenticación del propietario; no incluir tokens ni archivos `.env` en Git.

## Lista de comprobación de la vista previa

| Prueba | Resultado esperado | Estado |
|---|---|---|
| `GET /` | HTML de la portada IDK con las dos tarjetas | Pendiente |
| `GET /assets/...` | JS y CSS compilados, sin 404 | Pendiente |
| `GET /estado` | `{"estado":"correcto","aplicacion":"IDK"}` | Pendiente |
| `GET /docs` y `GET /openapi.json` | Documentación y esquema de FastAPI | Pendiente |
| `POST /api/validar` | Validación de una red bayesiana | Pendiente |
| `POST /api/inferir` | Inferencia; referencia Ciberseguridad: aproximadamente 83,74 % | Pendiente |
| `POST /api/hmm/resolver` | Forward, Backward y Viterbi; ejercicio 7: 0.00909798 y 0.0002304 | Pendiente |
| Errores de entrada | HTTP 422, sin 500 y mensajes adecuados | Pendiente |
| Navegador | Navegación entre módulos, estado de los formularios e historial local | Pendiente |

Comprobar desde una ventana privada y desde un navegador móvil si se usará en la presentación. El historial `localStorage` del despliegue Vercel será independiente del historial en `localhost:8082`.

## Diagnóstico y limitaciones

- **404 en API:** verificar el orden de las reglas de `rewrites` y que las rutas lleguen al servicio `backend` sin eliminar el prefijo `/api`.
- **500 al invocar FastAPI:** revisar logs de Functions, versión Python, `Backend/requirements.txt` y el módulo de entrada. El contenedor Docker no prueba automáticamente el runtime Python de Vercel.
- **Frontend cargado sin cálculos:** inspeccionar la respuesta de `/estado`, `/api/inferir` y `/api/hmm/resolver` en las herramientas del navegador.
- **Build del frontend fallido:** verificar `Frontend/package-lock.json`, Node y `npm ci`.
- **Peticiones largas o límites de recursos:** Vercel Functions tiene restricciones de duración, memoria y tamaño de paquete. Probar casos normales y largos; consultar el plan vigente antes de afirmar compatibilidad plena.
- **Sin Docker en Vercel:** no exigir `docker compose` durante este despliegue. El uso de Docker local sigue siendo la opción reproducible de entrega.

**Criterio de aprobación:** obtener un URL público real y comprobar las funciones de ambas partes desde la misma dirección antes de cerrar la tarea.
