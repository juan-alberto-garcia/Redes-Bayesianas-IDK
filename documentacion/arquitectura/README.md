# Arquitectura

`Backend/aplicacion/main.py` inicia FastAPI, expone el estado e incluye los routers de Redes Bayesianas y HMM. El dominio bayesiano agrupa modelos, validación, factores e inferencia. El dominio HMM contiene sus modelos, validación, Forward, Backward y Viterbi. [Redes Bayesianas](../redes_bayesianas/README.md) · [HMM](../hmm/README.md)

`Frontend/src/App.tsx` coordina la portada y los módulos. Sus componentes, tipos y ejemplos residen en `Frontend/src/modulos/redes_bayesianas/` y `Frontend/src/modulos/hmm/`. El cliente de API y el historial bayesiano están en `Frontend/src/servicios/`.

Durante el desarrollo, Vite escucha en el puerto 5173 y reenvía `/estado` y `/api` a FastAPI en `127.0.0.1:8082`. Docker Compose publica la interfaz compilada y el backend en el puerto 8082, con Uvicorn en el puerto interno 8000. [Instrucciones de ejecución](../../README.md#instalación-local-en-windows) · [Despliegue unificado](despliegue-unificado.md)
