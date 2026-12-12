import math

def algoritmoForward(modelo, observaciones):
    """
    Calcula la probabilidad de una secuencia de observaciones
    mediante el algoritmo Forward, utilizando escala logarítmica.
    """
    estados = modelo.estados_ocultos
    pasos = []

    alpha = {}

    for estado in estados:
        inicial = modelo.probabilidades_iniciales[estado]
        emision = modelo.probabilidades_emision[estado][observaciones[0]]
        if inicial == 0 or emision == 0:
            alpha[estado] = float("-inf")
        else:
            alpha[estado] = math.log(inicial) + math.log(emision)

    pasos.append({
        "observacion": observaciones[0],
        "probabilidades": {
            estado: (0.0 if alpha[estado] == float("-inf")
                     else math.exp(alpha[estado]))
            for estado in estados
        }
    })

    for indice in range(1, len(observaciones)):
        nuevo_alpha = {}

        for destino in estados:
            valores = []

            for origen in estados:
                anterior = alpha[origen]
                transicion = modelo.probabilidades_transicion[origen][destino]

                if anterior == float("-inf") or transicion == 0:
                    valores.append(float("-inf"))
                else:
                    valores.append(anterior + math.log(transicion))

            maximo = max(valores)
            if maximo == float("-inf"):
                suma = float("-inf")
            else:
                suma = maximo + math.log(
                    sum(math.exp(valor - maximo)
                        for valor in valores
                        if valor != float("-inf"))
                )

            emision = modelo.probabilidades_emision[destino][observaciones[indice]]

            if suma == float("-inf") or emision == 0:
                nuevo_alpha[destino] = float("-inf")
            else:
                nuevo_alpha[destino] = suma + math.log(emision)

        alpha = nuevo_alpha

        pasos.append({
            "observacion": observaciones[indice],
            "probabilidades": {
                estado: (0.0 if alpha[estado] == float("-inf")
                         else math.exp(alpha[estado]))
                for estado in estados
            }
        })

    valores_finales = list(alpha.values())
    maximo = max(valores_finales)
    if maximo == float("-inf"):
        log_probabilidad = float("-inf")
        probabilidad = 0.0
    else:
        log_probabilidad = maximo + math.log(
            sum(math.exp(valor - maximo)
                for valor in valores_finales
                if valor != float("-inf"))
        )
        probabilidad = math.exp(log_probabilidad)

    return probabilidad, log_probabilidad, pasos
