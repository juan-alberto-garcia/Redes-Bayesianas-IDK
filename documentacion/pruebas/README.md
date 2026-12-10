# Pruebas

| Ubicación | Cobertura |
|---|---|
| `Backend/pruebas/redes_bayesianas/` | Modelos, validación, factores e inferencia. |
| `Backend/pruebas/integracion/` | Contrato HTTP de FastAPI. |
| `Backend/pruebas/hmm/` | Ubicación reservada para la revisión del PR #7. |
| `verificador_independiente/` | Contraste de inferencia bayesiana con enumeración. |

Desde `Backend`, con las dependencias instaladas, ejecuta `python -m unittest discover -s pruebas -p "test_*.py" -v`. El frontend se comprueba con `npm run build` y `npm run lint` desde `Frontend`. [Registro histórico de pruebas](../pruebas.md)
