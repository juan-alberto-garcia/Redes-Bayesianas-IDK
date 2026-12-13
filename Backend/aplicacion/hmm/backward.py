
import math


def algoritmoBackward(modelo, observaciones):
    """
    Calcula la probabilidad de una secuencia de observaciones
    mediante el algoritmo Backward, utilizando escala logarítmica.
    """
    estados = modelo.estados_ocultos
    pasos = []

    beta = {
        estado: 0.0
        for estado in estados
    }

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

    pasos.append(crear_paso(observaciones[-1], beta))

    for indice in range(len(observaciones) - 2, -1, -1):
        nuevo_beta = {}

        for origen in estados:
            valores = []

            for destino in estados:
                transicion = modelo.probabilidades_transicion[origen][destino]
                emision = modelo.probabilidades_emision[destino][observaciones[indice + 1]]
                siguiente = beta[destino]

                if transicion == 0 or emision == 0 or siguiente == float("-inf"):
                    valores.append(float("-inf"))
                else:
                    valores.append(
                        math.log(transicion)
                        + math.log(emision)
                        + siguiente
                    )

            maximo = max(valores)

            if maximo == float("-inf"):
                nuevo_beta[origen] = float("-inf")
            else:
                nuevo_beta[origen] = maximo + math.log(
                    sum(
                        math.exp(valor - maximo)
                        for valor in valores
                        if valor != float("-inf")
                    )
                )

        beta = nuevo_beta
        pasos.append(crear_paso(observaciones[indice], beta))

    valores_iniciales = []

    for estado in estados:
        inicial = modelo.probabilidades_iniciales[estado]
        emision = modelo.probabilidades_emision[estado][observaciones[0]]

        if inicial == 0 or emision == 0 or beta[estado] == float("-inf"):
            valores_iniciales.append(float("-inf"))
        else:
            valores_iniciales.append(
                math.log(inicial)
                + math.log(emision)
                + beta[estado]
            )

    maximo = max(valores_iniciales)

    if maximo == float("-inf"):
        log_probabilidad = float("-inf")
        probabilidad = 0.0
    else:
        log_probabilidad = maximo + math.log(
            sum(
                math.exp(valor - maximo)
                for valor in valores_iniciales
                if valor != float("-inf")
            )
        )
        probabilidad = math.exp(log_probabilidad)

    pasos.reverse()

    return probabilidad, log_probabilidad, pasos
