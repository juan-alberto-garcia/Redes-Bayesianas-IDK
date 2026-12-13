
import math


def algoritmoViterbi(modelo, observaciones):
    """
    Encuentra la secuencia de estados ocultos más probable
    utilizando Viterbi en escala logarítmica.
    """
    estados = modelo.estados_ocultos
    pasos = []

    delta = {}
    predecesores = {}

    def crear_paso(observacion, valores_log):
        return {
            "observacion": observacion,
            "probabilidades": {
                estado: (
                    0.0 if valores_log[estado] == float("-inf")
                    else math.exp(valores_log[estado])
                )
                for estado in estados
            },
            "log_probabilidades": {
                estado: (
                    None if valores_log[estado] == float("-inf")
                    else valores_log[estado]
                )
                for estado in estados
            }
        }

    for estado in estados:
        inicial = modelo.probabilidades_iniciales[estado]
        emision = modelo.probabilidades_emision[estado][observaciones[0]]

        if inicial == 0 or emision == 0:
            delta[estado] = float("-inf")
        else:
            delta[estado] = math.log(inicial) + math.log(emision)

    pasos.append(crear_paso(observaciones[0], delta))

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
        pasos.append(crear_paso(observaciones[indice], delta))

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
