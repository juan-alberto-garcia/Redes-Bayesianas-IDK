# Redes Bayesianas IDK

Aplicación web para crear, visualizar, modificar y consultar redes bayesianas discretas mediante eliminación de variables. El repositorio oficial contiene la entrega de la Parte 1 y sus cambios de integración. [Redes-Bayesianas-IDK](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK)

**Materia:** Modelos Probabilistas  
**Carrera:** Ingeniería en Computación  
**Universidad:** Universidad Michoacana de San Nicolás de Hidalgo  
**Equipo:** Juan Alberto Garcia Chavez, Edson Alejandro Sáyago Morales, Obed Alberto González Robledo y Francisco Rafael Hurtado Guzmán.  
**Entrega original:** 3 de noviembre de 2026

**Revisión documental:** 9 de diciembre de 2026

## Descripción

Desarrollamos Redes Bayesianas IDK para facilitar el trabajo con redes probabilísticas de tres a diez nodos.

La aplicación permite construir una red desde una interfaz gráfica, configurar sus probabilidades y ejecutar consultas sin necesidad de utilizar comandos para las operaciones habituales.

El motor de inferencia está implementado en Python mediante operaciones propias sobre factores.

## Evolución de las partes 1 y 2

La Parte 1 comenzó con FastAPI y el motor de eliminación de variables en `servidor/`. La reorganización del 28 de octubre trasladó el servidor y sus pruebas a `Backend/` e incorporó React con Vite en `Frontend/`. La integración posterior reunió el editor gráfico, las consultas, el intercambio JSON, los ejemplos, el historial y los reportes A4. [Commit `9685ca4`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/9685ca449e9c85c7b134712bc9e92977a5c0d913) · [PR #6](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/6)

La reorganización modular separó el motor bayesiano y reservó la ubicación del backend y de las pruebas para modelos ocultos de Markov (HMM). El PR #8 integró la portada, la navegación entre módulos y la interfaz basada en Redes-Bayesianas-Vercel. La aplicación conserva el estado de los módulos abiertos al alternar entre ellos durante la sesión. [Reorganización modular](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c187f7b) · [PR #8](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/8)

La interfaz HMM permite elegir Evaluación o Decodificación y editar el modelo y la secuencia de observaciones. Al solicitar un cálculo, muestra que la conexión con la API de IDK está pendiente. La ejecución de Forward, Backward y Viterbi depende de integrar el backend. La propuesta de algoritmos y pruebas de Francisco Rafael Hurtado Guzmán sigue en revisión. [PR #7](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/pull/7)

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
│       └── Manual de Usuario.pdf
├── compose.yaml
└── README.md
```

`Backend/aplicacion/main.py` reúne las rutas de FastAPI y monta el router bayesiano. `Frontend/src/App.tsx` abre los módulos, cuyos componentes residen en `Frontend/src/modulos/`. Los servicios comunes de API e historial se encuentran en `Frontend/src/servicios/`.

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
npm.cmd install
npm.cmd run dev
```

Abre la interfaz en el puerto 5173 y elige **Redes Bayesianas**. La etiqueta **Backend conectado** confirma que Vite puede pasar solicitudes a FastAPI. Mantén ambas terminales abiertas durante el uso. [Abrir IDK](http://localhost:5173)

El archivo `package-lock.json` de la versión revisada no incluye todas las dependencias de `package.json`. La instalación limpia se verificó con `npm install`. Usa ese comando hasta que se sincronice el archivo de bloqueo en el repositorio oficial.

## Instalación en GNU/Linux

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
npm install
npm run dev
```

La compatibilidad completa en GNU/Linux sigue pendiente de prueba formal.

## Ejecución con Docker

Compose inicia el backend. En `compose.yaml`, el servicio `servidor` se construye con `Backend/Dockerfile`. Publica FastAPI en `127.0.0.1:8082` y lo dirige al puerto `8000` del contenedor. Si ya ejecutas Uvicorn localmente en el puerto 8082, detenlo antes de iniciar el servicio de Compose.

Desde la raíz del repositorio.

```bash
docker compose up --build -d
docker compose ps
```

Después inicia el frontend con Vite en otra terminal, siguiendo los comandos de Windows o GNU/Linux. Comprueba el estado de FastAPI y abre la interfaz. [Estado](http://127.0.0.1:8082/estado) · [Abrir IDK](http://localhost:5173)

Para detener el backend de Compose, ejecuta desde la raíz del repositorio.

```bash
docker compose down
```

En la revisión de `c60594e` se validó `docker compose config` y se construyó y ejecutó el backend desde una copia del proyecto. La comprobación usó el puerto de host 18082 porque el servicio existente ocupaba el 8082.

## API

El módulo bayesiano envía solicitudes JSON de ruta relativa mediante `Frontend/src/servicios/clienteApi.ts`. Durante el desarrollo, `Frontend/vite.config.ts` reenvía `/estado` y `/api` desde el puerto 5173 a FastAPI en `127.0.0.1:8082`. El router de `Backend/aplicacion/redes_bayesianas/rutas.py` usa los modelos del mismo directorio para validar la entrada y devolver el resultado JSON.

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/` | Inicio del servidor FastAPI |
| GET | `/estado` | Estado del servidor |
| POST | `/api/validar` | Validación de redes |
| POST | `/api/inferir` | Inferencia probabilística |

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

Desde `Backend` en PowerShell, con las dependencias ya instaladas.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s pruebas -p 'test_*.py' -v
```

Resultado histórico del 3 de noviembre de 2026.

```text
Ran 32 tests in 0.739s

OK
```

Para compilar el frontend desde la raíz del repositorio, con sus dependencias instaladas.

```powershell
npm.cmd --prefix .\Frontend run build
```

La compilación de integración de C06 registró 194 módulos transformados. El equipo también registró comprobaciones manuales en las doce redes, el historial, los reportes y Android.

En la revisión del 9 de diciembre de 2026 sobre `c60594e` se aprobaron las 32 pruebas del backend y la compilación transformó 195 módulos. También se comprobó que las cinco consultas oficiales coinciden con una enumeración exhaustiva independiente y con los valores históricos redondeados. [Revisión `c60594e`](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK/commit/c60594ea981507bb8dd3a8d06cc7b882cb26398b) · [Registro de pruebas](documentacion/pruebas.md)

El verificador independiente de redes bayesianas de la Parte 1 se puede ejecutar desde la raíz con `python -m verificador_independiente.pruebas_motor`. [Verificador independiente](verificador_independiente/README.md)

## Plataformas

| Plataforma | Estado |
|---|---|
| Windows 11 | Probado en la entrega original y en esta revisión |
| Android mediante navegador | Probado en la entrega original |
| Docker | Probado en la entrega original y en esta revisión |
| GNU/Linux | Pendiente de verificación completa |
| macOS | No probado |

## Documentación

El índice reúne la arquitectura, el estado de cada módulo, las pruebas y los entregables. La memoria y el manual registran la revisión de la Parte 1.

- [Índice de documentación](documentacion/README.md)
- [Memoria Técnica.pdf](documentacion/entregables/Memoria%20T%C3%A9cnica.pdf)
- [Manual de Usuario.pdf](documentacion/entregables/Manual%20de%20Usuario.pdf)
- [Registro de pruebas](documentacion/pruebas.md)

## Integrantes y contribuciones

**Juan Alberto:** backend original, algoritmo de eliminación de variables, API e integración de componentes.

**Edson:** propuesta del editor gráfico y múltiples evidencias en el PR #4, con coautoría registrada en los commits de integración del grafo y consultas conjuntas.

**Obed:** selector y siete redes de ejemplo; trabajo documentado en el PR #5.

**Francisco:** verificador matemático independiente y sus pruebas, limpieza de archivos e integración inicial de múltiples evidencias y JSON en los PR #1 y #3.

La trazabilidad de la Parte 1 registra los commits, el alcance de cada cambio y sus evidencias. [Contribuciones del equipo](documentacion/contribuciones.md)

## Relación con Vercel

El PR #8 adaptó la interfaz de `Redes-Bayesianas-Vercel` a IDK. El repositorio y el despliegue de Vercel se gestionan por separado. IDK se ejecuta con FastAPI y Vite desde su repositorio oficial. [Redes-Bayesianas-IDK](https://github.com/juan-alberto-garcia/Redes-Bayesianas-IDK)

## Limitaciones conocidas

- Falta una prueba completa de compatibilidad GNU/Linux.
- El comparador automático auxiliar de la entrega original quedó inconcluso. El registro distingue ese intento de la comparación reproducida en esta revisión.
- Los factores grandes se muestran resumidos en los reportes PDF.
- El historial se almacena localmente en cada origen del navegador. Exporta la red a JSON para conservar cambios sin ejecutar una consulta o para moverla a otro equipo.
