
import math

from .modelos import ModeloHMM


def validarModeloHMM(modelo, observaciones):
    """
    Valida la estructura y las probabilidades de un modelo HMM.
    """
    if not modelo.estados_ocultos:
        raise ValueError("El modelo debe tener al menos un estado oculto.")

    if not modelo.observaciones_posibles:
        raise ValueError("El modelo debe tener al menos una observación posible.")

    if len(set(modelo.estados_ocultos)) != len(modelo.estados_ocultos):
        raise ValueError("Los estados ocultos no pueden estar repetidos.")

    if len(set(modelo.observaciones_posibles)) != len(modelo.observaciones_posibles):
        raise ValueError("Las observaciones posibles no pueden estar repetidas.")

    if not observaciones:
        raise ValueError("Debe proporcionarse al menos una observación.")

    for observacion in observaciones:
        if observacion not in modelo.observaciones_posibles:
            raise ValueError(
                f"La observación '{observacion}' no pertenece al modelo."
            )

    estados = set(modelo.estados_ocultos)
    simbolos = set(modelo.observaciones_posibles)

    if set(modelo.probabilidades_iniciales.keys()) != estados:
        raise ValueError(
            "Las probabilidades iniciales deben coincidir con los estados."
        )

    if set(modelo.probabilidades_transicion.keys()) != estados:
        raise ValueError(
            "Las transiciones deben estar definidas para todos los estados."
        )

    if set(modelo.probabilidades_emision.keys()) != estados:
        raise ValueError(
            "Las emisiones deben estar definidas para todos los estados."
        )

    def validar_distribucion(distribucion, nombre):
        valores = list(distribucion.values())

        if not valores:
            raise ValueError(f"La distribución '{nombre}' está vacía.")

        for valor in valores:
            if not isinstance(valor, (int, float)):
                raise ValueError(
                    f"La distribución '{nombre}' contiene valores no numéricos."
                )

            if not math.isfinite(valor):
                raise ValueError(
                    f"La distribución '{nombre}' contiene valores no finitos."
                )

            if valor < 0 or valor > 1:
                raise ValueError(
                    f"La distribución '{nombre}' contiene probabilidades fuera de rango."
                )

        if not math.isclose(
            math.fsum(valores),
            1.0,
            rel_tol=1e-12,
            abs_tol=1e-12
        ):
            raise ValueError(
                f"La distribución '{nombre}' debe sumar 1."
            )

    validar_distribucion(
        modelo.probabilidades_iniciales,
        "probabilidades iniciales"
    )

    for estado in modelo.estados_ocultos:
        transiciones = modelo.probabilidades_transicion[estado]
        emisiones = modelo.probabilidades_emision[estado]

        if set(transiciones.keys()) != estados:
            raise ValueError(
                f"Las transiciones del estado '{estado}' deben incluir todos los estados."
            )

        if set(emisiones.keys()) != simbolos:
            raise ValueError(
                f"Las emisiones del estado '{estado}' deben incluir todas las observaciones."
            )

        validar_distribucion(
            transiciones,
            f"transiciones de {estado}"
        )

        validar_distribucion(
            emisiones,
            f"emisiones de {estado}"
        )

    return True


def prepararModeloHMM(modelo: ModeloHMM, observaciones: list[str]) -> ModeloHMM:
    """Valida el modelo y devuelve una copia con distribuciones normalizadas."""
    validarModeloHMM(modelo, observaciones)

    def normalizar(distribucion: dict[str, float]) -> dict[str, float]:
        total = math.fsum(distribucion.values())
        normalizada = {clave: valor / total for clave, valor in distribucion.items()}

        # Absorber el residuo del redondeo en la mayor entrada, sin alterar ceros.
        mayor = max(normalizada, key=normalizada.__getitem__)
        normalizada[mayor] = math.fsum(
            [1.0, *(-valor for clave, valor in normalizada.items() if clave != mayor)]
        )
        return normalizada

    return modelo.model_copy(update={
        "probabilidades_iniciales": normalizar(modelo.probabilidades_iniciales),
        "probabilidades_transicion": {
            estado: normalizar(fila)
            for estado, fila in modelo.probabilidades_transicion.items()
        },
        "probabilidades_emision": {
            estado: normalizar(fila)
            for estado, fila in modelo.probabilidades_emision.items()
        }
    })
