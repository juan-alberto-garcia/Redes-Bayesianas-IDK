# Frontend de Redes Bayesianas IDK

React, TypeScript, Vite y React Flow proporcionan el editor y la interfaz de consultas de redes bayesianas. `src/App.tsx` coordina la navegación. Los componentes bayesianos están en `src/modulos/redes_bayesianas/` y el formulario de modelos ocultos de Markov (HMM) está en `src/modulos/hmm/`. El cliente HTTP y el historial local se encuentran en `src/servicios/`.

El formulario HMM permite editar el modelo y las observaciones y ejecutar Evaluación, Decodificación o Backward a través de la API de IDK. [Modelos ocultos de Markov](../documentacion/hmm/README.md)

## Ejecutar y compilar

Para desarrollar con Vite, inicia FastAPI en `127.0.0.1:8082` con Python. En otra terminal de PowerShell, desde la raíz del repositorio, ejecuta los comandos siguientes. [Instrucciones de arranque del backend](../README.md#instalación-local-en-windows)

```powershell
cd Frontend
npm.cmd ci
npm.cmd run dev
```

En GNU/Linux se usan `npm ci` y `npm run dev`. El servidor de desarrollo reenvía las rutas `/estado` y `/api` a FastAPI. Abre la aplicación y selecciona un módulo. [Abrir IDK en desarrollo](http://localhost:5173)

Desde `Frontend/` ejecuta `npm run build` para generar `dist/` y `npm test` para revisar las regresiones HMM. En Windows puedes invocarlos con `npm.cmd`. Con Compose, la construcción instala el frontend con `npm ci` y FastAPI sirve la versión compilada en el puerto 8082. [Despliegue unificado](../documentacion/arquitectura/despliegue-unificado.md)

Consulta la memoria, el manual y el estado de la integración de la Parte 2 en el índice. [Documentación oficial de IDK](../documentacion/README.md)
