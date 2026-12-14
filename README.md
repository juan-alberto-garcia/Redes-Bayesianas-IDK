# Redes Bayesianas IDK

Aplicación web para construir, consultar y resolver redes bayesianas discretas (Parte 1) y modelos ocultos de Markov, HMM (Parte 2), mediante una interfaz React y un backend FastAPI. [Redes-Bayesianas-IDK](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK)

**Materia:** Modelos Probabilistas  
**Carrera:** Ingeniería en Computación  
**Universidad:** Universidad Michoacana de San Nicolás de Hidalgo  
**Equipo:** Juan Alberto Garcia Chavez, Edson Alejandro Sáyago Morales, Obed Alberto González Robledo y Francisco Rafael Hurtado Guzmán.  
**Entrega original:** 3 de noviembre de 2026

**Actualización de integración:** 12 de diciembre de 2026 · **Entrega de la Parte 2:** 16 de diciembre de 2026

## Descripción

Desarrollamos Redes Bayesianas IDK para facilitar el trabajo con redes probabilísticas de tres a diez nodos.

La aplicación permite construir una red desde una interfaz gráfica, configurar sus probabilidades y ejecutar consultas sin necesidad de utilizar comandos para las operaciones habituales.

El motor de inferencia está implementado en Python mediante operaciones propias sobre factores.

## Evolución de las partes 1 y 2

La Parte 1 comenzó con FastAPI y el motor de eliminación de variables en `servidor/`. La reorganización del 28 de octubre trasladó el servidor y sus pruebas a `Backend/` e incorporó React con Vite en `Frontend/`. La integración posterior reunió el editor gráfico, las consultas, el intercambio JSON, los ejemplos, el historial y los reportes A4. [Commit `9685ca4`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/9685ca449e9c85c7b134712bc9e92977a5c0d913) · [PR #6](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/6)

La reorganización modular separó el motor bayesiano y reservó la ubicación del backend y de las pruebas para modelos ocultos de Markov (HMM). El PR #8 integró la portada, la navegación entre módulos y la interfaz basada en Redes-Bayesianas-Vercel. La aplicación conserva el estado de los módulos abiertos al alternar entre ellos durante la sesión. [Reorganización modular](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c187f7b) · [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8)

La Parte 2 integra modelos ocultos de Markov (HMM) con el endpoint `POST /api/hmm/resolver`, algoritmos Forward, Backward y Viterbi y selección de modo automático o manual. En Evaluación se muestran los resultados Forward y Backward; en Decodificación se obtiene la trayectoria más probable mediante Viterbi. También existe ejecución manual de Backward. Los cálculos se presentan con probabilidad, logaritmos y tablas por paso. El selector de la actividad 4 permanece integrado, y la interfaz conserva el modelo al cambiar de opción. El backend de Francisco se fusionó en el [PR #11](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/11) y la integración de modos y resultados de Edson en el [PR #12](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/12). Las correcciones finales de validación, selección y entradas duplicadas quedaron registradas en commits separados y en el [informe de verificación](documentacion/pruebas/informe-correcciones-entrega.md).

## Funcionalidades

- Creación y eliminación de nodos.
- Edición de identificadores y nombres.
- Estados personalizados.
- Conexiones dirigidas mediante React Flow.
- Detección de ciclos.
- Validación de tablas CPT.
- Consultas individuales y conjuntas.
- Múltiples evidencias.
- Eliminación de variables.
- Importación y exportación JSON.
- Doce redes de ejemplo.
- Historial de hasta treinta consultas.
- Comparación y recuperación de resultados.
- Reportes imprimibles en formato A4.
- Interfaz accesible desde navegadores de computadora y Android.
- Módulo HMM: Evaluación (Forward y Backward), Decodificación (Viterbi), Backward manual y selección automática según el objetivo.
- Edición de estados, símbolos y matrices HMM π, A y B; validación de distribuciones y de nombres de símbolos duplicados.
- Resultados HMM con probabilidad, logaritmo y tablas de cálculo por paso.

## Tecnologías

**Frontend:** React, TypeScript, Vite, React Flow y CSS.

**Backend:** Python, FastAPI y Pydantic.

**Herramientas:** Docker, Docker Compose, Git y GitHub.

## Estructura

```text
Redes-Bayesianas-IDK/
├── Backend/
│   ├── aplicacion/
│   │   ├── main.py
│   │   ├── redes_bayesianas/
│   │   │   ├── factores.py
│   │   │   ├── inferencia.py
│   │   │   ├── modelos.py
│   │   │   ├── rutas.py
│   │   │   └── validacion.py
│   │   └── hmm/
│   ├── pruebas/
│   │   ├── redes_bayesianas/
│   │   ├── hmm/
│   │   └── integracion/
│   ├── requirements.txt
│   ├── requirements-runtime.txt
│   └── Dockerfile
├── Frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── servicios/
│   │   └── modulos/
│   │       ├── redes_bayesianas/
│   │       └── hmm/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
├── verificador_independiente/
├── documentacion/
│   ├── README.md
│   ├── contribuciones.md
│   ├── pruebas.md
│   ├── redes_bayesianas/
│   ├── hmm/
│   ├── arquitectura/
│   ├── pruebas/
│   └── entregables/
│       ├── Memoria Técnica.pdf
│       ├── Manual de Usuario.pdf
│       ├── Memoria_Tecnica_IDK_Parte_2.pdf
│       └── Manual_Usuario_IDK_Parte_2.pdf
├── compose.yaml
└── README.md
```

`Backend/aplicacion/main.py` reúne las rutas de FastAPI y monta los routers de Redes Bayesianas y HMM. `Frontend/src/App.tsx` abre los módulos, cuyos componentes residen en `Frontend/src/modulos/`. Los servicios comunes de API e historial se encuentran en `Frontend/src/servicios/`.

## Requisitos

- Python 3.12 o 3.13. La imagen de Docker usa 3.12 y la revisión en Windows usó 3.13.7.
- Node.js 22.12 o posterior con npm. La revisión usó Node.js 22.19.0.
- Navegador web actualizado.
- Docker y Docker Compose, opcionales.

## Instalación local en Windows

### Backend

Desde la raíz del repositorio, en PowerShell.

```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn aplicacion.main:aplicacion --host 127.0.0.1 --port 8082
```

Si ya existe un entorno virtual compatible, se puede omitir su creación. FastAPI expone el estado y la documentación interactiva en el puerto 8082. [Estado](http://127.0.0.1:8082/estado) · [Documentación de API](http://127.0.0.1:8082/docs)

### Frontend

En otra terminal de PowerShell, desde la raíz del repositorio.

```powershell
cd Frontend
npm.cmd ci
npm.cmd run dev
```

Abre la interfaz en el puerto 5173 y elige **Redes Bayesianas** o **Modelos Ocultos de Markov**. La etiqueta **Backend conectado** confirma que Vite puede pasar solicitudes a FastAPI. Mantén ambas terminales abiertas durante el uso. [Abrir IDK](http://localhost:5173)

Usa `npm ci` para instalar las versiones de `package-lock.json`.

## Instalación en GNU/Linux

Esta sección describe el arranque nativo para desarrollo. La ejecución integrada en KDE neon 24.04 se comprobó con Docker Compose. [Reporte de verificación en Linux](documentacion/pruebas/verificacion-linux.md)

En una terminal, desde la raíz del repositorio.

```bash
cd Backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn aplicacion.main:aplicacion --host 127.0.0.1 --port 8082
```

En otra terminal, desde la raíz del repositorio.

```bash
cd Frontend
npm ci
npm run dev
```

La ejecución integrada con Uvicorn y Vite en modo nativo queda pendiente de una comprobación de extremo a extremo en GNU/Linux.

## Ejecución con Docker

Desde la raíz del repositorio, con el motor Docker iniciado.

```bash
docker compose up --build -d
docker compose ps
```

El servicio `servidor` ejecuta una imagen con FastAPI y el frontend compilado. Uvicorn sirve la portada, los dos módulos y sus API en una sola dirección. [Abrir IDK](http://localhost:8082) · [Estado](http://localhost:8082/estado) · [Swagger](http://localhost:8082/docs)

Consulta los logs y detén el servicio con estos comandos.

```bash
docker compose logs servidor
docker compose stop
```

Usa `docker compose start` para volver a levantar el contenedor existente sin reconstruir la imagen. Para retirar los contenedores del proyecto, usa `docker compose down`.

Si el puerto 8082 está ocupado, puedes usar otro con `IDK_PORT`. [Arquitectura y arranque con un puerto alternativo](documentacion/arquitectura/despliegue-unificado.md)

## API

Los dos módulos envían solicitudes JSON de ruta relativa mediante `Frontend/src/servicios/clienteApi.ts`. Durante el desarrollo, `Frontend/vite.config.ts` reenvía `/estado` y `/api` desde el puerto 5173 a FastAPI en `127.0.0.1:8082`. Con Compose, la interfaz y las rutas de FastAPI comparten origen.

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/` | Portada de IDK en Docker. Inicio JSON del servidor FastAPI en desarrollo. |
| GET | `/estado` | Estado del servidor |
| GET | `/docs` | Documentación interactiva de la API |
| POST | `/api/validar` | Validación de redes |
| POST | `/api/inferir` | Inferencia probabilística |
| POST | `/api/hmm/resolver` | Evaluación, decodificación y ejecución Backward de un HMM; modo automático o manual |

## Formato JSON

Las redes utilizan una estructura con nombre, versión y nodos.

Cada nodo contiene identificador, nombre, estados, padres, posición gráfica y CPT.

El siguiente fragmento muestra el formato de un nodo.

```json
{
  "nombre": "Red de ejemplo",
  "formato": 1,
  "nodos": [
    {
      "id": "A",
      "nombre": "Lluvia",
      "estados": ["Si", "No"],
      "padres": [],
      "posicion": {
        "x": 100,
        "y": 100
      },
      "tabla": [
        {
          "condiciones": {},
          "probabilidades": {
            "Si": 0.3,
            "No": 0.7
          }
        }
      ]
    }
  ]
}
```

El ejemplo presenta un nodo para mostrar el formato. Deben agregarse los nodos restantes para formar una red válida de al menos tres variables.

## Redes de ejemplo

La aplicación incluye doce redes.

### Ejercicios del maestro

| Ejercicio | Tema | Nodos | Consulta de referencia |
|---|---|---:|---|
| 1 | Ciberseguridad | 3 | P(P=1 \| A=1) |
| 2 | Mundial de fútbol | 4 | P(G=1 \| R=1) |
| 3 | Videojuegos | 5 | P(R=1 \| K=1) |
| 5 | Ransomware | 6 | P(I=1 \| T=1,L=1) |
| 10 | Octavos | 10 | P(G=1 \| Le=1,Cl=1) |

Resultados de referencia obtenidos por enumeración independiente en la entrega original.

- Ciberseguridad: 83.74 %.
- Mundial: 43.80 %.
- Videojuegos: 56.16 %.
- Ransomware: 98.98 %.
- Octavos: 38.70 %.

### Otros ejemplos

- Lluvia y Aspersor.
- Alarma de Terremoto y Robo.
- Diagnóstico Médico.
- Calidad de Software.
- Tráfico Urbano.
- Rendimiento Académico.
- Sistema Financiero.

Estos siete ejemplos y el selector original fueron aportados por Obed y adaptados para IDK durante la integración.

## Ejecutar las pruebas

Para comprobar toda la suite del backend, incluyendo Redes Bayesianas, HMM y pruebas de integración, ejecuta desde `Backend` en PowerShell:

```powershell
.\.venv\Scripts\python.exe -B -m pytest -q -p no:cacheprovider
```

Para ejecutar las regresiones del frontend desde la raíz del repositorio:

```powershell
npm.cmd --prefix .\Frontend test
npm.cmd --prefix .\Frontend run build
```

En la auditoría local de la integración de la Parte 2 se reportaron 63/63 pruebas de backend, 5/5 regresiones del frontend, 44/44 controles HTTP con cada transporte (TestClient y Uvicorn), 27/27 controles de borde en navegador, build TypeScript correcto y el ejercicio 7 contrastado mediante enumeración de 625 trayectorias. Son resultados del entorno Windows documentado; no equivalen a una ejecución automática de CI en GitHub. Consulta el [informe de correcciones y verificación](documentacion/pruebas/informe-correcciones-entrega.md).

Para el despliegue unificado se repitieron las suites locales y se verificaron ambos módulos contra Uvicorn dentro del contenedor. [Resultados, comandos y evidencias del despliegue](documentacion/pruebas/verificacion-despliegue.md)

Para reproducir las pruebas históricas de `unittest` de la Parte 1, desde `Backend` en PowerShell, con las dependencias ya instaladas.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s pruebas -p 'test_*.py' -v
```

Resultado histórico del 3 de noviembre de 2026.

```text
Ran 32 tests in 0.739s

OK
```

La compilación de integración de C06 registró 194 módulos transformados. El equipo también registró comprobaciones manuales en las doce redes, el historial, los reportes y Android.

En la revisión del 9 de diciembre de 2026 sobre `c60594e` se aprobaron las 32 pruebas del backend y la compilación transformó 195 módulos. También se comprobó que las cinco consultas oficiales coinciden con una enumeración exhaustiva independiente y con los valores históricos redondeados. [Revisión `c60594e`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c60594ea981507bb8dd3a8d06cc7b882cb26398b) · [Registro de pruebas](documentacion/pruebas.md)

El verificador independiente de redes bayesianas de la Parte 1 se puede ejecutar desde la raíz con `python -m verificador_independiente.pruebas_motor`. [Verificador independiente](verificador_independiente/README.md)

## Plataformas

| Plataforma | Estado |
|---|---|
| Windows 11 | Probado en la entrega original y en esta revisión |
| Android mediante navegador | Probado en la entrega original |
| Docker | Despliegue completo verificado en Docker Desktop con motor Linux |
| GNU/Linux | Verificado con Docker Compose en KDE neon 24.04 (x86_64). La ejecución nativa completa sigue pendiente. [Reporte](documentacion/pruebas/verificacion-linux.md) |
| macOS | No probado |

## Documentación

El índice reúne la arquitectura, los dos módulos, las pruebas y los entregables. El manual de la aplicación integrada cubre Redes Bayesianas y HMM.

- [Índice de documentación](documentacion/README.md)
- [Manual de la aplicación integrada](documentacion/entregables/manual-aplicacion-integrada.md)
- **Parte 2 · 16 de diciembre de 2026.** [Memoria técnica de HMM](documentacion/entregables/Memoria_Tecnica_IDK_Parte_2.pdf) y [manual de usuario de HMM](documentacion/entregables/Manual_Usuario_IDK_Parte_2.pdf).
- **Archivo histórico de la Parte 1.** [Memoria técnica](documentacion/entregables/Memoria%20T%C3%A9cnica.pdf) y [manual de usuario](documentacion/entregables/Manual%20de%20Usuario.pdf).
- [Registro de pruebas](documentacion/pruebas.md)
- [Informe de correcciones finales de la Parte 2](documentacion/pruebas/informe-correcciones-entrega.md)
- [Ejercicios HMM de las notas de clase](documentacion/hmm/ejemplos-notas.md)
- [Guía y verificación del despliegue público](documentacion/arquitectura/despliegue-vercel.md)

## Integrantes y contribuciones

**Juan Alberto:** backend original, algoritmo de eliminación de variables, API e integración de componentes.

**Edson:** propuesta del editor gráfico y múltiples evidencias en el PR #4, con coautoría registrada en los commits de integración del grafo y consultas conjuntas.

**Obed:** selector y siete redes de ejemplo; trabajo documentado en el PR #5.

**Francisco:** verificador matemático independiente y sus pruebas, limpieza de archivos e integración inicial de múltiples evidencias y JSON en los PR #1 y #3.

**Parte 2:** Juan Alberto integró el selector de tipo de problema (actividad 4) y coordinó las correcciones finales, sus pruebas y el registro de evidencias; Francisco desarrolló los algoritmos Forward, Backward y Viterbi y el backend HMM (PR #11); Edson implementó la selección de modos y presentación de resultados (PR #12). Las correcciones finales del backend y frontend están identificadas por commits propios, sin atribuirse la implementación original de otros integrantes. La asignación original de las actividades 5 y 6 a Edson y Obed no sustituye la verificación de contribuciones reales mediante commits.

La trazabilidad de la Parte 1 registra los commits, el alcance de cada cambio y sus evidencias. [Contribuciones del equipo](documentacion/contribuciones.md)

## Repositorio oficial y publicación en Vercel

El repositorio **oficial de entrega** es [Redes-Bayesianas-IDK](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK). Contiene la Parte 1 (Redes Bayesianas), la Parte 2 (HMM), sus pruebas, el manual y las dos formas de ejecución. El repositorio anterior [Redes-Bayesianas-Vercel](https://github.com/juan-alberto-garcia/Redes-Bayesianas-Vercel) se conserva como antecedente histórico; **no alimenta el despliegue público actual**. El PR #8 reutilizó parte de su interfaz.

### Aplicación pública

**[Abrir IDK en Vercel](https://redes-bayesianas-idk.vercel.app)**

El proyecto `redes-bayesianas-idk` del equipo UMSNH está conectado a este repositorio. El **PR #14** incorporó la configuración de Vercel Container Runtime; el **PR #15** añadió el selector con ejercicios HMM de las notas. Ambos quedaron fusionados en `main` el 12 de diciembre de 2026 (hora de México; 13 de diciembre UTC).

- **Versión funcional de referencia:** commit [`491ad9b`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/491ad9b6e90eca3af91740663631acf4e976350d). Vercel registró su despliegue de producción como **READY** y confirmó la asignación del dominio público.
- **Verificación automatizada en el build de producción:** **9/9 pruebas HMM aprobadas**, sin fallos; compilación de TypeScript/React finalizada correctamente.
- **Verificación manual de una vista previa:** el ejercicio 8 ejecutó Viterbi con probabilidad `0.0001125` y trayectoria `S1 → S1 → S1 → S1`. La ejecución de la vista previa no equivale a volver a comprobar todas las rutas HTTP de producción.
- **Alcance:** el ejercicio 9 ofrece la evaluación de sus parámetros iniciales; el aprendizaje Baum-Welch no está implementado.

`Dockerfile.vercel` y `vercel.json` son específicos de Vercel; el despliegue local sigue usando `Backend/Dockerfile` y `compose.yaml`. El código de los algoritmos no necesita duplicarse en otro repositorio.

[Guía y estado de verificación de Vercel](documentacion/arquitectura/despliegue-vercel.md) · [Ejemplos HMM de las notas](documentacion/hmm/ejemplos-notas.md) · [PR #14](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/14) · [PR #15](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/15).

## Limitaciones conocidas

- La segunda parte se verificó localmente en Windows 11 con FastAPI, Vite y Edge; no se dispone de una comprobación de CI en GitHub para esos mismos commits.
- El informe de correcciones registra seis advertencias de lint preexistentes y un residuo decimal menor que `1e-12` en una secuencia larga.
- La verificación en GNU/Linux cubre Docker Compose en KDE neon 24.04 (x86_64). Quedan pendientes el flujo nativo completo y otras distribuciones o arquitecturas. [Alcance de las pruebas en Linux](documentacion/pruebas/verificacion-linux.md)
- El comparador automático auxiliar de la entrega original quedó inconcluso. El registro distingue ese intento de la comparación reproducida en esta revisión.
- Los factores grandes se muestran resumidos en los reportes PDF.
- El historial se almacena localmente en cada origen del navegador. Exporta la red a JSON para conservar cambios sin ejecutar una consulta o para moverla a otro equipo.
