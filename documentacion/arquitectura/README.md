# Arquitectura

`Backend/aplicacion/main.py` inicia FastAPI, expone el estado e incluye el router de Redes Bayesianas. El dominio agrupa sus modelos, validación, operaciones sobre factores e inferencia.

`Frontend/src/App.tsx` monta el módulo Redes Bayesianas. Sus componentes, tipos y ejemplos residen en `src/modulos/redes_bayesianas/`. Los servicios de API e historial están en `src/servicios/`.

Vite mantiene el puerto 5173 y reenvía `/estado` y `/api` a FastAPI en `127.0.0.1:8082`. Docker Compose publica solo el backend, del puerto local 8082 al puerto interno 8000. [Instrucciones de ejecución](../../README.md#instalación-local-en-windows)
