from fastapi import APIRouter, HTTPException

from .inferencia import inferirRed
from .modelos import RedBayes, RespuestaInferencia, SolicitudInferencia
from .validacion import validarRed

router = APIRouter()


#Validar una red bayesiana
@router.post("/api/validar")
def validarRedApi(red:RedBayes):
    try:
        validarRed(red)
        return{"valida":True, "mensaje":"Red bayesiana valida"}
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error

#Resolver una consulta bayesiana
@router.post(
    "/api/inferir",
    response_model=RespuestaInferencia
)
def inferirRedApi(solicitud:SolicitudInferencia):
    try:
        return inferirRed(solicitud)
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error
