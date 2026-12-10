# Frontend de Redes Bayesianas IDK

React, TypeScript, Vite y React Flow proporcionan el editor y la interfaz de consultas de redes bayesianas. `src/App.tsx` coordina la navegación. Los componentes bayesianos están en `src/modulos/redes_bayesianas/` y el formulario de modelos ocultos de Markov (HMM) está en `src/modulos/hmm/`. El cliente HTTP y el historial local se encuentran en `src/servicios/`.

El formulario HMM permite editar el modelo y las observaciones. Al elegir **Resolver problema**, indica que la integración con la API de IDK está pendiente. [Interfaz integrada en el PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8)

## Ejecutar y compilar

Inicia FastAPI en `127.0.0.1:8082` con Python o Docker Compose. En otra terminal de PowerShell, desde la raíz del repositorio, ejecuta los comandos siguientes. [Instrucciones de arranque del backend](../README.md#instalación-local-en-windows)

```powershell
cd Frontend
npm.cmd install
npm.cmd run dev
```

En GNU/Linux se usan `npm install` y `npm run dev`. El servidor de desarrollo reenvía las rutas `/estado` y `/api` a FastAPI. Abre la aplicación y selecciona **Redes Bayesianas**. El módulo muestra **Backend conectado** cuando recibe la respuesta de estado. [Abrir IDK](http://localhost:5173)

Desde `Frontend/` ejecuta `npm.cmd run build` en PowerShell o `npm run build` en GNU/Linux para generar `dist/`. La instalación limpia del proyecto revisado se comprobó con `npm install`. El archivo de bloqueo de esa revisión requiere sincronización para `npm ci`. [Registro de comprobaciones](../documentacion/pruebas.md#20-verificación-del-9-de-diciembre-de-2026)

Consulta la memoria, el manual y el estado de la integración de la Parte 2 en el índice. [Documentación oficial de IDK](../documentacion/README.md)
