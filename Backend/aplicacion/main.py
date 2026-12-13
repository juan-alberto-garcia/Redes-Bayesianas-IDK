
from os import getenv

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .redes_bayesianas.rutas import router as router_redes_bayesianas
from .hmm.rutas import router as router_hmm


aplicacion = FastAPI(
    title="IDK",
    description="Proyecto Modelos probabilistas",
    version="0.1.0"
)


@aplicacion.exception_handler(RequestValidationError)
async def manejar_error_validacion(
    request: Request,
    exc: RequestValidationError
):
    if request.url.path in {"/api/validar", "/api/inferir"}:
        # La entrada y el contexto de Pydantic pueden contener valores no serializables.
        return JSONResponse(
            status_code=422,
            content={"detail": [
                {"loc": error["loc"], "msg": error["msg"], "type": error["type"]}
                for error in exc.errors()
            ]}
        )

    return JSONResponse(
        status_code=422,
        content={"detail": "La solicitud contiene datos inválidos."}
    )


aplicacion.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


@aplicacion.get("/estado")
def verificar_estado():
    return {
        "estado": "correcto",
        "aplicacion": "IDK"
    }


aplicacion.include_router(router_redes_bayesianas)
aplicacion.include_router(router_hmm)

frontend_dist = getenv("IDK_FRONTEND_DIST")
if frontend_dist:
    # La API y OpenAPI se registran antes del montaje que atiende el resto.
    aplicacion.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
else:
    @aplicacion.get("/")
    def inicio():
        return {
            "nombre": "IDK",
            "mensaje": "Servidor Funcionando"
        }
