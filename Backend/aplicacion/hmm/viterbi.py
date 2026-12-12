import math

def algoritmoViterbi(modelo, observaciones):
    """
    Encuentra la secuencia de estados ocultos más probable
    utilizando el algoritmo Viterbi en escala logarítmica.

    Devuelve:
        probabilidad: probabilidad normal de la trayectoria.
        log_probabilidad: logaritmo de la probabilidad.
        secuencia: trayectoria de estados más probable.
        pasos: operaciones realizadas durante el algoritmo.
    """
    estados = modelo.estados_ocultos
    pasos = []

    delta = {}
    predecesores = {}

    for estado in estados:
        inicial = modelo.probabilidades_iniciales[estado]
        emision = modelo.probabilidades_emision[estado][observaciones[0]]
        if inicial == 0 or emision == 0:
            delta[estado] = float("-inf")
        else:
            delta[estado] = math.log(inicial) + math.log(emision)

    pasos.append({
        "observacion": observaciones[0],
        "probabilidades": {
            estado: (
                0.0 if delta[estado] == float("-inf")
                else math.exp(delta[estado])
            )
            for estado in estados
        }
    })

    for indice in range(1, len(observaciones)):
        nuevo_delta = {}
        predecesores[indice] = {}

        for destino in estados:
            mejor_probabilidad = float("-inf")
            mejor_origen = None

            for origen in estados:
                anterior = delta[origen]
                transicion = modelo.probabilidades_transicion[origen][destino]

                if anterior == float("-inf") or transicion == 0:
                    candidato = float("-inf")
                else:
                    candidato = anterior + math.log(transicion)

                if candidato > mejor_probabilidad:
                    mejor_probabilidad = candidato
                    mejor_origen = origen

            emision = modelo.probabilidades_emision[destino][observaciones[indice]]

            if mejor_probabilidad == float("-inf") or emision == 0:
                nuevo_delta[destino] = float("-inf")
            else:
                nuevo_delta[destino] = (
                    mejor_probabilidad + math.log(emision)
                )

            predecesores[indice][destino] = mejor_origen

        delta = nuevo_delta

        pasos.append({
            "observacion": observaciones[indice],
            "probabilidades": {
                estado: (
                    0.0 if delta[estado] == float("-inf")
                    else math.exp(delta[estado])
                )
                for estado in estados
            }
        })

    mejor_estado = max(estados, key=lambda estado: delta[estado])
    log_probabilidad = delta[mejor_estado]

    if log_probabilidad == float("-inf"):
        probabilidad = 0.0
        secuencia = []
    else:
        probabilidad = math.exp(log_probabilidad)
        secuencia = [mejor_estado]

        for indice in range(len(observaciones) - 1, 0, -1):
            mejor_estado = predecesores[indice][mejor_estado]
            secuencia.append(mejor_estado)

        secuencia.reverse()

    return probabilidad, log_probabilidad, secuencia, pasos