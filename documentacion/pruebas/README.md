# Pruebas

| Ubicación | Cobertura |
|---|---|
| `Backend/pruebas/redes_bayesianas/` | Modelos, validación, factores e inferencia. |
| `Backend/pruebas/integracion/` | Contrato HTTP de FastAPI. |
| `Backend/pruebas/hmm/` | Algoritmos, enumeración del ejercicio 7, estabilidad numérica, validación y contrato HTTP de HMM. |
| `Frontend/pruebas/` | Selección de tarjetas, modos y objetivos, y protección frente a símbolos repetidos al formar el JSON. |
| `verificador_independiente/` | Contraste de inferencia bayesiana con enumeración. |

Desde `Backend`, con las dependencias instaladas, ejecuta `python -B -m pytest -q -p no:cacheprovider` para incluir las pruebas de ambos módulos. Desde `Frontend`, ejecuta `npm test`, `npm run build` y `npm run lint`. [Registro histórico de la Parte 1](../pruebas.md) · [Auditoría de HMM](informe-correcciones-entrega.md) · [Ejecución con Docker](verificacion-despliegue.md)
