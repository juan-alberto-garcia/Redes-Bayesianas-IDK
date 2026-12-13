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

class SolicitudHMMAPI(BaseModel):
    estados: list[str]
    pi: dict[str, float]
    transicion: dict[str, dict[str, float]]
    emision: dict[str, dict[str, float]]
    observaciones: list[str]

    modo: Literal[
        "auto",
        "evaluacion",
        "decodificacion",
        "backward"
    ] = "auto"

    objetivo: Literal[
        "probabilidad_secuencia",
        "secuencia_estados",
        "backward"
    ] | None = None

class ResultadoAlgoritmoHMM(BaseModel):
    probabilidad: float
    log_probabilidad: float | None = None
    tabla_log: list[list[float | None]]

class ResultadosEvaluacionHMM(BaseModel):
    forward: ResultadoAlgoritmoHMM
    backward: ResultadoAlgoritmoHMM

class RespuestaHMMAPI(BaseModel):
    algoritmo_usado: str
    seleccion_automatica: bool
    motivo_seleccion: str

    probabilidad: float | None = None
    log_probabilidad: float | None = None

    trayectoria: list[str] | None = None
    resultados: ResultadosEvaluacionHMM | None = None

    tabla_log: list[list[float | None]] | None = None
    pasos: list[dict[str, Any]] | None = None