from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .redes_bayesianas.rutas import router as router_redes_bayesianas


#Crear aplicacion
aplicacion = FastAPI(
    title="IDK",
    description="Proyecto Modelos probabilistas",
    version="0.1.0"
)

#Permitir la comunicacion con el Frontend
aplicacion.add_middleware(
    CORSMiddleware, allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)

#Ruta
@aplicacion.get("/")
def inicio():
    return {
        "nombre": "IDK",
        "mensaje": "Servidor Funcionando"
    }
#Estado del servidor
@aplicacion.get("/estado")
def verificar_estado():
    return{
        "estado":"correcto",
        "aplicacion":"IDK"
    }

aplicacion.include_router(router_redes_bayesianas)
