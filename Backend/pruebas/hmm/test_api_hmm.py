import math

from fastapi.testclient import TestClient
from aplicacion.main import aplicacion

cliente = TestClient(aplicacion)

def crear_modelo():
    return {
        "estados_ocultos": ["Soleado", "Lluvioso"],
        "observaciones_posibles": ["Caminar", "Comprar"],
        "probabilidades_iniciales": {
            "Soleado": 0.6,
            "Lluvioso": 0.4
        },
        "probabilidades_transicion": {
            "Soleado": {"Soleado": 0.7, "Lluvioso": 0.3},
            "Lluvioso": {"Soleado": 0.4, "Lluvioso": 0.6}
        },
        "probabilidades_emision": {
            "Soleado": {"Caminar": 0.8, "Comprar": 0.2},
            "Lluvioso": {"Caminar": 0.3, "Comprar": 0.7}
        }
    }

def crear_solicitud(observaciones):
    return {
        "modelo": crear_modelo(),
        "observaciones": observaciones,
        "algoritmo": "auto",
        "objetivo": "probabilidad",
        "mostrar_pasos": False
    }

def crear_solicitud_api(observaciones):
    return {
        "estados": ["Soleado", "Lluvioso"],
        "pi": {
            "Soleado": 0.6,
            "Lluvioso": 0.4
        },
        "transicion": {
            "Soleado": {"Soleado": 0.7, "Lluvioso": 0.3},
            "Lluvioso": {"Soleado": 0.4, "Lluvioso": 0.6}
        },
        "emision": {
            "Soleado": {"Caminar": 0.8, "Comprar": 0.2},
            "Lluvioso": {"Caminar": 0.3, "Comprar": 0.7}
        },
        "observaciones": observaciones,
        "modo": "evaluacion"
    }

def testApiHMMForwardAutomatico():
    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=crear_solicitud(["Caminar", "Comprar"])
    )

    assert respuesta.status_code == 200, respuesta.text

    datos = respuesta.json()

    assert datos["algoritmo"] == "forward"
    assert datos["probabilidad"] > 0
    assert datos["log_probabilidad"] is not None
    assert datos["pasos"] == []

def testApiHMMBackward():
    solicitud = crear_solicitud(["Caminar", "Comprar"])
    solicitud["algoritmo"] = "backward"

    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=solicitud
    )

    assert respuesta.status_code == 200, respuesta.text
    assert respuesta.json()["algoritmo"] == "backward"

def testApiHMMViterbi():
    solicitud = crear_solicitud(["Caminar", "Comprar"])
    solicitud["algoritmo"] = "viterbi"
    solicitud["objetivo"] = "secuencia_mas_probable"

    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=solicitud
    )

    assert respuesta.status_code == 200, respuesta.text

    datos = respuesta.json()

    assert datos["algoritmo"] == "viterbi"
    assert len(datos["secuencia_estados"]) == 2

def testApiHMMObservacionDesconocida():
    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=crear_solicitud(["Desconocida"])
    )

    assert respuesta.status_code == 422

def testApiHMMObservacionesVacias():
    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=crear_solicitud([])
    )

    assert respuesta.status_code == 422

def testApiHMMSolicitudIncompleta():
    respuesta = cliente.post(
        "/api/hmm/resolver",
        json={"modelo": crear_modelo()}
    )

    assert respuesta.status_code == 422

def testApiHMMSecuenciaDeUnaObservacion():
    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=crear_solicitud(["Caminar"])
    )

    assert respuesta.status_code == 200, respuesta.text
    assert respuesta.json()["probabilidad"] > 0

def testApiHMMProbabilidadCero():
    modelo = crear_modelo()

    modelo["probabilidades_emision"] = {
        "Soleado": {"Caminar": 1.0, "Comprar": 0.0},
        "Lluvioso": {"Caminar": 1.0, "Comprar": 0.0}
    }

    solicitud = crear_solicitud(["Comprar"])
    solicitud["modelo"] = modelo

    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=solicitud
    )

    assert respuesta.status_code == 200, respuesta.text

    datos = respuesta.json()

    assert datos["probabilidad"] == 0.0
    assert datos["log_probabilidad"] is None

def testApiHMMSecuenciaLarga():
    solicitud = crear_solicitud(["Caminar"] * 1000)

    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=solicitud
    )

    assert respuesta.status_code == 200, respuesta.text

    datos = respuesta.json()

    assert datos["log_probabilidad"] is not None
    assert datos["log_probabilidad"] < 0

def testApiHMMTablaLogEvitaSubdesbordamiento():
    solicitud = crear_solicitud_api(["Comprar"] * 5000)

    respuesta = cliente.post(
        "/api/hmm/resolver",
        json=solicitud
    )

    assert respuesta.status_code == 200, respuesta.text

    datos = respuesta.json()
    tabla = datos["resultados"]["forward"]["tabla_log"]

    assert len(tabla) == 5000

    assert datos["resultados"]["forward"]["probabilidad"] == 0.0

    ultima_fila = tabla[-1]

    assert all(
        valor is not None and math.isfinite(valor)
        for valor in ultima_fila
    )


def testApiHMMNaNEnSolicitudInvalidaDevuelve422():
    cuerpo = (
        r'{"estados": ["A"], "pi": {"A": NaN}, '
        r'"transicion": {"A": {"A": 1}}, '
        r'"emision": {"A": {"x": 1}}, '
        r'"observaciones": ["x"], '
        r'"modo": "modo inv\u00e1lido"}'
    )

    respuesta = cliente.post(
        "/api/hmm/resolver",
        content=cuerpo,
        headers={"Content-Type": "application/json"}
    )

    assert respuesta.status_code == 422
    assert respuesta.json() == {
        "detail": "La solicitud contiene datos inválidos."
    }

