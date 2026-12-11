from math import isfinite
from fastapi import APIRouter, HTTPException
from .modelos import SolicitudHMM, RespuestaHMM
from .validacion import validarModeloHMM
from .forward import algoritmoForward
from .backward import algoritmoBackward
from .viterbi import algoritmoViterbi

router = APIRouter()


@router.post(
    "/api/hmm/resolver",
    response_model=RespuestaHMM
)
def resolverHMM(solicitud: SolicitudHMM):
    modelo = solicitud.modelo
    observaciones = solicitud.observaciones
    algoritmo = solicitud.algoritmo
    objetivo = solicitud.objetivo

    try:
        validarModeloHMM(modelo, observaciones)

        if algoritmo == "auto":
            if objetivo == "probabilidad":
                algoritmo = "forward"
            else:
                algoritmo = "viterbi"

        if objetivo == "probabilidad":
            if algoritmo == "forward":
                probabilidad, log_probabilidad, pasos = algoritmoForward(
                    modelo, observaciones
                )

            elif algoritmo == "backward":
                probabilidad, log_probabilidad, pasos = algoritmoBackward(
                    modelo, observaciones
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

        # JSON no admite valores infinitos ni NaN.
        if not isfinite(log_probabilidad):
            log_probabilidad_respuesta = None
        else:
            log_probabilidad_respuesta = log_probabilidad

        return RespuestaHMM(
            algoritmo=algoritmo,
            objetivo=objetivo,
            probabilidad=probabilidad,
            log_probabilidad=log_probabilidad_respuesta,
            secuencia_estados=secuencia,
            pasos=pasos if solicitud.mostrar_pasos else []
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error
