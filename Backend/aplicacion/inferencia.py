from itertools import product
from math import isfinite
from aplicacion.modelos import (
    SolicitudInferencia,
    RespuestaInferencia,
    FilaResultado
)

from aplicacion.validacion import validarRed
from aplicacion.factores import (
    Factor,
    crearFactor,
    reducirFactor,
    multiplicarFactores,
    sumarVariable,
    normalizarFactor
)

def describirFactor(factor: Factor) -> dict:
    filas = []

    for combinacion, valor in factor.valores.items():
        filas.append({
            "asignacion": dict(zip(factor.variables, combinacion)),
            "valor": valor
        })

    return {
        "variables": factor.variables.copy(),
        "filas": filas
    }

def inferirRed(solicitud: SolicitudInferencia) -> RespuestaInferencia:

    red = solicitud.red
    variablesConsulta = solicitud.variables_consulta
    evidencia = solicitud.evidencia

    validarRed(red)

    nodos = {
        nodo.id: nodo
        for nodo in red.nodos
    }

    if (
        not variablesConsulta
        or len(variablesConsulta) != len(set(variablesConsulta))
    ):
        raise ValueError(
            "La consulta debe tener variables sin repetir"
        )

    for variable in variablesConsulta:
        if variable not in nodos:
            raise ValueError(
                f"La variable de consulta {variable} no existe"
            )

    for variable, estado in evidencia.items():

        if variable not in nodos:
            raise ValueError(
                f"La variable de evidencia {variable} no existe"
            )

        if estado not in nodos[variable].estados:
            raise ValueError(
                f"Estado de evidencia invalido en {variable}"
            )

    pasos = []

    factores = [
        crearFactor(nodo)
        for nodo in red.nodos
    ]

    if solicitud.mostrar_pasos:
        pasos.append({
            "etapa": "inicializacion",
            "descripcion": "Crear factores desde las tablas de probabilidad",
            "factores": [
                describirFactor(factor)
                for factor in factores
            ]
        })

    factores = [
        reducirFactor(factor, evidencia)
        for factor in factores
    ]

    if solicitud.mostrar_pasos:
        pasos.append({
            "etapa": "evidencia",
            "evidencia": evidencia.copy(),
            "factores": [
                describirFactor(factor)
                for factor in factores
            ]
        })

    ordenEliminacion = [
        nodo.id
        for nodo in red.nodos
        if (
            nodo.id not in variablesConsulta
            and nodo.id not in evidencia
        )
    ]

    if solicitud.mostrar_pasos:
        pasos.append({
            "etapa": "orden",
            "variablesOcultas": ordenEliminacion.copy()
        })

    for variable in ordenEliminacion:

        relacionados = [
            factor
            for factor in factores
            if variable in factor.variables
        ]

        restantes = [
            factor
            for factor in factores
            if variable not in factor.variables
        ]

        if not relacionados:
            raise ValueError(
                f"No existen factores para eliminar {variable}"
            )

        factorUnido = relacionados[0]

        for siguiente in relacionados[1:]:
            factorUnido = multiplicarFactores(
                factorUnido,
                siguiente
            )

        factorReducido = sumarVariable(
            factorUnido,
            variable
        )

        restantes.append(factorReducido)
        factores = restantes
        if solicitud.mostrar_pasos:
            pasos.append({
                "etapa": "eliminacion",
                "variable": variable,
                "factoresUsados": [
                    describirFactor(factor)
                    for factor in relacionados
                ],
                "producto": describirFactor(factorUnido),
                "resultado": describirFactor(factorReducido)
            })
                
    if not factores:
        raise ValueError(
            "No quedaron factores para calcular el resultado"
        )

    factorFinal = factores[0]

    for siguiente in factores[1:]:
        factorFinal = multiplicarFactores(
            factorFinal,
            siguiente
        )

    probabilidadEvidencia = sum(
        factorFinal.valores.values()
    )

    if (
        not isfinite(probabilidadEvidencia)
        or probabilidadEvidencia <= 0
    ):
        raise ValueError(
            "La evidencia tiene probabilidad cero"
        )

    resultado = normalizarFactor(factorFinal)

    if solicitud.mostrar_pasos:
        pasos.append({
            "etapa": "normalizacion",
            "probabilidadEvidencia": probabilidadEvidencia,
            "factor": describirFactor(resultado)
        })

    distribucion = []

    estadosConsulta = [
        nodos[variable].estados
        for variable in variablesConsulta
    ]

    for estados in product(*estadosConsulta):
        asignacion = dict(
            zip(variablesConsulta, estados)
        )

        contradiceEvidencia = any(
            asignacion[variable] != estado
            for variable, estado in evidencia.items()
            if variable in asignacion
        )

        if contradiceEvidencia:
            probabilidad = 0.0
        else:
            combinacion = tuple(
                asignacion[variable]
                for variable in resultado.variables
            )

            probabilidad = resultado.valores.get(
                combinacion,
                0.0
            )

        distribucion.append(
            FilaResultado(
                asignacion=asignacion,
                probabilidad=probabilidad
            )
        )

    return RespuestaInferencia(
        nombre_red=red.nombre,
        variable_consulta=variablesConsulta,
        evidencia=evidencia,
        distribucion=distribucion,
        probabilidad_evidencia=probabilidadEvidencia,
        orden_eliminacion=ordenEliminacion,
        pasos=pasos
    )
