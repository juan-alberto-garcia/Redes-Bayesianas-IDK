from math import isclose, isfinite
from aplicacion.modelos_hmm import (
    SolicitudHMM,
    RespuestaHMM
)

def validarModeloHMM(modelo, observaciones):
    estados = modelo.estados_ocultos
    simbolos = modelo.observaciones_posibles

    if not estados or len(estados) != len(set(estados)):
        raise ValueError("Los estados ocultos deben existir y ser unicos")

    if not simbolos or len(simbolos) != len(set(simbolos)):
        raise ValueError("Las observaciones posibles deben existir y ser unicas")

    if not observaciones:
        raise ValueError("Debe proporcionarse una secuencia de observaciones")

    if any(obs not in simbolos for obs in observaciones):
        raise ValueError("La secuencia contiene observaciones desconocidas")

    if set(modelo.probabilidades_iniciales) != set(estados):
        raise ValueError("Las probabilidades iniciales no coinciden con los estados")

    if set(modelo.probabilidades_transicion) != set(estados):
        raise ValueError("Faltan filas de probabilidades de transicion")

    if set(modelo.probabilidades_emision) != set(estados):
        raise ValueError("Faltan filas de probabilidades de emision")

    def validarDistribucion(distribucion, nombre):
        valores = list(distribucion.values())

        if not valores:
            raise ValueError(f"La distribucion {nombre} esta vacia")

        if any(not isfinite(v) or v < 0 or v > 1 for v in valores):
            raise ValueError(f"Probabilidad invalida en {nombre}")

        if not isclose(sum(valores), 1.0, abs_tol=1e-9):
            raise ValueError(f"Las probabilidades de {nombre} deben sumar 1")

    validarDistribucion(
        modelo.probabilidades_iniciales,
        "iniciales"
    )

    for estado in estados:
        transiciones = modelo.probabilidades_transicion[estado]
        emisiones = modelo.probabilidades_emision[estado]

        if set(transiciones) != set(estados):
            raise ValueError(f"Transiciones incompletas para {estado}")

        if set(emisiones) != set(simbolos):
            raise ValueError(f"Emisiones incompletas para {estado}")

        validarDistribucion(transiciones, f"transiciones de {estado}")
        validarDistribucion(emisiones, f"emisiones de {estado}")

def algoritmoForward(modelo, observaciones):
    estados = modelo.estados_ocultos
    iniciales = modelo.probabilidades_iniciales
    transiciones = modelo.probabilidades_transicion
    emisiones = modelo.probabilidades_emision
    pasos = []
    anterior = {}

    for estado in estados:
        anterior[estado] = (
            iniciales[estado]
            * emisiones[estado][observaciones[0]]
        )

    pasos.append({
        "etapa": "inicializacion",
        "probabilidades": anterior.copy()
    })

    for tiempo in range(1, len(observaciones)):
        actual = {}

        for destino in estados:
            suma = sum(
                anterior[origen] * transiciones[origen][destino]
                for origen in estados
            )

            actual[destino] = (
                suma * emisiones[destino][observaciones[tiempo]]
            )

        anterior = actual

        pasos.append({
            "etapa": "avance",
            "tiempo": tiempo,
            "probabilidades": anterior.copy()
        })

    probabilidad = sum(anterior.values())

    return probabilidad, pasos

def algoritmoBackward(modelo, observaciones):
    estados = modelo.estados_ocultos
    iniciales = modelo.probabilidades_iniciales
    transiciones = modelo.probabilidades_transicion
    emisiones = modelo.probabilidades_emision
    pasos = []

    siguiente = {
        estado: 1.0
        for estado in estados
    }

    pasos.append({
        "etapa": "inicializacion",
        "probabilidades": siguiente.copy()
    })

    for tiempo in range(len(observaciones) - 1, 0, -1):
        actual = {}

        for origen in estados:
            actual[origen] = sum(
                transiciones[origen][destino]
                * emisiones[destino][observaciones[tiempo]]
                * siguiente[destino]
                for destino in estados
            )

        siguiente = actual

        pasos.append({
            "etapa": "retroceso",
            "tiempo": tiempo - 1,
            "probabilidades": siguiente.copy()
        })

    probabilidad = sum(
        iniciales[estado]
        * emisiones[estado][observaciones[0]]
        * siguiente[estado]
        for estado in estados
    )

    return probabilidad, pasos

def algoritmoViterbi(modelo, observaciones):
    estados = modelo.estados_ocultos
    iniciales = modelo.probabilidades_iniciales
    transiciones = modelo.probabilidades_transicion
    emisiones = modelo.probabilidades_emision
    pasos = []
    anterior = {}
    caminos = {}

    for estado in estados:
        anterior[estado] = (
            iniciales[estado]
            * emisiones[estado][observaciones[0]]
        )
        caminos[estado] = [estado]

    pasos.append({
        "etapa": "inicializacion",
        "probabilidades": anterior.copy()
    })

    for tiempo in range(1, len(observaciones)):
        actual = {}
        nuevosCaminos = {}

        for destino in estados:
            mejorOrigen = max(
                estados,
                key=lambda origen: (
                    anterior[origen]
                    * transiciones[origen][destino]
                )
            )

            actual[destino] = (
                anterior[mejorOrigen]
                * transiciones[mejorOrigen][destino]
                * emisiones[destino][observaciones[tiempo]]
            )

            nuevosCaminos[destino] = (
                caminos[mejorOrigen] + [destino]
            )

        anterior = actual
        caminos = nuevosCaminos

        pasos.append({
            "etapa": "avance",
            "tiempo": tiempo,
            "probabilidades": anterior.copy()
        })

    mejorEstado = max(
        estados,
        key=lambda estado: anterior[estado]
    )

    return anterior[mejorEstado], caminos[mejorEstado], pasos

def resolverHMM(solicitud: SolicitudHMM) -> RespuestaHMM:
    modelo = solicitud.modelo
    observaciones = solicitud.observaciones

    validarModeloHMM(modelo, observaciones)

    algoritmo = solicitud.algoritmo

    if algoritmo == "auto":
        if solicitud.objetivo == "secuencia_mas_probable":
            algoritmo = "viterbi"
        else:
            algoritmo = "forward"

    if solicitud.objetivo == "secuencia_mas_probable" and algoritmo != "viterbi":
        raise ValueError(
            "Para obtener la secuencia mas probable debe utilizar Viterbi"
        )

    if solicitud.objetivo == "probabilidad" and algoritmo == "viterbi":
        raise ValueError(
            "Viterbi obtiene la secuencia mas probable; use Forward o Backward para calcular la probabilidad"
        )

    if algoritmo == "forward":
        probabilidad, pasos = algoritmoForward(
            modelo,
            observaciones
        )
        secuencia = []

    elif algoritmo == "backward":
        probabilidad, pasos = algoritmoBackward(
            modelo,
            observaciones
        )
        secuencia = []

    else:
        probabilidad, secuencia, pasos = algoritmoViterbi(
            modelo,
            observaciones
        )

    if not solicitud.mostrar_pasos:
        pasos = []

    return RespuestaHMM(
        algoritmo=algoritmo,
        objetivo=solicitud.objetivo,
        probabilidad=probabilidad,
        secuencia_estados=secuencia,
        pasos=pasos
    )
