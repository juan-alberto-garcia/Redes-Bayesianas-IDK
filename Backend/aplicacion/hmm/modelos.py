from typing import Any, Literal
from pydantic import BaseModel, Field

class ModeloHMM(BaseModel):
    estados_ocultos: list[str]
    observaciones_posibles: list[str]
    probabilidades_iniciales: dict[str, float]
    probabilidades_transicion: dict[str, dict[str, float]]
    probabilidades_emision: dict[str, dict[str, float]]

class SolicitudHMM(BaseModel):
    modelo: ModeloHMM
    observaciones: list[str]
    algoritmo: Literal[
        "auto",
        "forward",
        "backward",
        "viterbi"
    ] = "auto"

    objetivo: Literal[
        "probabilidad",
        "secuencia_mas_probable"
    ] = "probabilidad"
    mostrar_pasos: bool = True

class RespuestaHMM(BaseModel):
    algoritmo: str
    objetivo: str
    probabilidad: float
    log_probabilidad: float | None = None
    secuencia_estados: list[str] = Field(default_factory=list)
    pasos: list[dict[str, Any]] = Field(default_factory=list)