
import math
from fastapi import APIRouter, HTTPException
from .modelos import (
    ModeloHMM,
    SolicitudHMM,
    RespuestaHMM,
    SolicitudHMMAPI,
    RespuestaHMMAPI,
    ResultadoAlgoritmoHMM,
    ResultadosEvaluacionHMM
)

from .validacion import validarModeloHMM
from .forward import algoritmoForward
from .backward import algoritmoBackward
from .viterbi import algoritmoViterbi

router = APIRouter()


def log_seguro(valor):
    if not math.isfinite(valor):
        return None
    return valor


def crear_tabla_log(pasos, estados):
    tabla = []

    for paso in pasos:
        log_probabilidades = paso["log_probabilidades"]
        fila = []

        for estado in estados:
            valor = log_probabilidades[estado]

            if valor is None or not math.isfinite(valor):
                fila.append(None)
            else:
                fila.append(valor)

        tabla.append(fila)

    return tabla


def convertir_modelo_api(solicitud):
    estados = solicitud.estados

    simbolos = list(dict.fromkeys(
        simbolo
        for distribucion in solicitud.emision.values()
        for simbolo in distribucion
    ))

    return ModeloHMM(
        estados_ocultos=estados,
        observaciones_posibles=simbolos,
        probabilidades_iniciales=solicitud.pi,
        probabilidades_transicion=solicitud.transicion,
        probabilidades_emision=solicitud.emision
    )


def resolver_api(solicitud):
    modelo = convertir_modelo_api(solicitud)
    observaciones = solicitud.observaciones

    validarModeloHMM(modelo, observaciones)

    modo = solicitud.modo
    objetivo = solicitud.objetivo

    seleccion_automatica = modo == "auto"

    if modo == "auto":
        if objetivo is None:
            objetivo = "probabilidad_secuencia"

        equivalencias = {
            "probabilidad_secuencia": "evaluacion",
            "secuencia_estados": "decodificacion",
            "backward": "backward"
        }

        if objetivo not in equivalencias:
            raise ValueError("Objetivo automático no válido.")

        modo = equivalencias[objetivo]

    if modo == "evaluacion":
        prob_forward, log_forward, pasos_forward = (
            algoritmoForward(modelo, observaciones)
        )

        prob_backward, log_backward, pasos_backward = (
            algoritmoBackward(modelo, observaciones)
        )

        forward = ResultadoAlgoritmoHMM(
            probabilidad=prob_forward,
            log_probabilidad=log_seguro(log_forward),
            tabla_log=crear_tabla_log(
                pasos_forward,
                modelo.estados_ocultos
            )
        )

        backward = ResultadoAlgoritmoHMM(
            probabilidad=prob_backward,
            log_probabilidad=log_seguro(log_backward),
            tabla_log=crear_tabla_log(
                pasos_backward,
                modelo.estados_ocultos
            )
        )

        return RespuestaHMMAPI(
            algoritmo_usado="forward_backward",
            seleccion_automatica=seleccion_automatica,
            motivo_seleccion=(
                "Se ejecutaron Forward y Backward para evaluar "
                "la probabilidad de la secuencia."
            ),
            resultados=ResultadosEvaluacionHMM(
                forward=forward,
                backward=backward
            )
        )

    if modo == "backward":
        probabilidad, log_probabilidad, pasos = (
            algoritmoBackward(modelo, observaciones)
        )

        return RespuestaHMMAPI(
            algoritmo_usado="backward",
            seleccion_automatica=seleccion_automatica,
            motivo_seleccion=(
                "Se solicitó explícitamente el algoritmo Backward."
            ),
            probabilidad=probabilidad,
            log_probabilidad=log_seguro(log_probabilidad),
            tabla_log=crear_tabla_log(
                pasos,
                modelo.estados_ocultos
            )
        )

    if modo == "decodificacion":
        (
            probabilidad,
            log_probabilidad,
            trayectoria,
            pasos
        ) = algoritmoViterbi(modelo, observaciones)

        return RespuestaHMMAPI(
            algoritmo_usado="viterbi",
            seleccion_automatica=seleccion_automatica,
            motivo_seleccion=(
                "Se utilizó Viterbi para encontrar la secuencia "
                "de estados más probable."
            ),
            probabilidad=probabilidad,
            log_probabilidad=log_seguro(log_probabilidad),
            trayectoria=trayectoria,
            tabla_log=crear_tabla_log(
                pasos,
                modelo.estados_ocultos
            )
        )

    raise ValueError("Modo de resolución no válido.")


@router.post(
    "/api/hmm/resolver",
    response_model=RespuestaHMM | RespuestaHMMAPI
)
def resolverHMM(
    solicitud: SolicitudHMM | SolicitudHMMAPI
):
    try:
        if isinstance(solicitud, SolicitudHMMAPI):
            return resolver_api(solicitud)

        modelo = solicitud.modelo
        observaciones = solicitud.observaciones
        algoritmo = solicitud.algoritmo
        objetivo = solicitud.objetivo

        validarModeloHMM(modelo, observaciones)

        if algoritmo == "auto":
            if objetivo == "probabilidad":
                algoritmo = "forward"
            else:
                algoritmo = "viterbi"

        if objetivo == "probabilidad":
            if algoritmo == "forward":
                probabilidad, log_probabilidad, pasos = (
                    algoritmoForward(modelo, observaciones)
                )

            elif algoritmo == "backward":
                probabilidad, log_probabilidad, pasos = (
                    algoritmoBackward(modelo, observaciones)
                )

            else:
                raise ValueError(
                    "Para calcular la probabilidad utiliza Forward o Backward."
                )

            secuencia = []

        elif objetivo == "secuencia_mas_probable":
            if algoritmo != "viterbi":
                raise ValueError(
                    "Para obtener la secuencia más probable utiliza Viterbi."
                )

            (
                probabilidad,
                log_probabilidad,
                secuencia,
                pasos
            ) = algoritmoViterbi(modelo, observaciones)

        else:
            raise ValueError("Objetivo no válido.")

        return RespuestaHMM(
            algoritmo=algoritmo,
            objetivo=objetivo,
            probabilidad=probabilidad,
            log_probabilidad=log_seguro(log_probabilidad),
            secuencia_estados=secuencia,
            pasos=pasos if solicitud.mostrar_pasos else []
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error
