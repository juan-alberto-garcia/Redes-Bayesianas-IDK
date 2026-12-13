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


def testApiHMMNormalizaTransicionesAntesDeEvaluarSecuenciaLarga():
    estados = ["S1", "S2"]
    fila = {"S1": 0.5, "S2": 0.5000000000005}
    solicitud = {
        "estados": estados,
        "pi": {"S1": 0.5, "S2": 0.5},
        "transicion": {estado: fila for estado in estados},
        "emision": {estado: {"x": 1.0} for estado in estados},
        "observaciones": ["x"] * 5000,
        "modo": "evaluacion",
    }

    respuesta = cliente.post("/api/hmm/resolver", json=solicitud)

    assert respuesta.status_code == 200, respuesta.text
    resultados = respuesta.json()["resultados"]
    for algoritmo in ("forward", "backward"):
        resultado = resultados[algoritmo]
        assert resultado["probabilidad"] == 1.0
        assert resultado["log_probabilidad"] == 0.0
        assert len(resultado["tabla_log"]) == 5000

    ultima_fila = resultados["forward"]["tabla_log"][-1]
    marginal = [math.exp(valor) for valor in ultima_fila]
    total = math.fsum(fila.values())
    for estado, valor in zip(estados, marginal):
        assert math.isclose(valor, fila[estado] / total, abs_tol=1e-15)
    assert math.fsum(marginal) == 1.0
    assert all(fila == [0.0, 0.0] for fila in resultados["backward"]["tabla_log"])


def testApiHMMNormalizaTodosLosParametrosEnAmbosFormatos():
    casi_uno = 0.9999999999995
    modelo = {
        "estados_ocultos": ["A"],
        "observaciones_posibles": ["x", "y"],
        "probabilidades_iniciales": {"A": casi_uno},
        "probabilidades_transicion": {"A": {"A": casi_uno}},
        "probabilidades_emision": {"A": {"x": casi_uno, "y": 0.0}},
    }
    observaciones = ["x", "x", "x"]
    solicitud_api = {
        "estados": modelo["estados_ocultos"],
        "pi": modelo["probabilidades_iniciales"],
        "transicion": modelo["probabilidades_transicion"],
        "emision": modelo["probabilidades_emision"],
        "observaciones": observaciones,
    }
    casos = (
        ({"modelo": modelo, "observaciones": observaciones}, "algoritmo", "forward"),
        ({**solicitud_api, "modo": "backward"}, "algoritmo_usado", "backward"),
        ({**solicitud_api, "objetivo": "secuencia_estados"}, "algoritmo_usado", "viterbi"),
    )
    for solicitud, campo_algoritmo, algoritmo in casos:
        respuesta = cliente.post("/api/hmm/resolver", json=solicitud)

        assert respuesta.status_code == 200, respuesta.text
        datos = respuesta.json()
        assert datos[campo_algoritmo] == algoritmo
        assert datos["probabilidad"] == 1.0
        assert datos["log_probabilidad"] == 0.0
        if "tabla_log" in datos:
            assert datos["tabla_log"] == [[0.0], [0.0], [0.0]]

    respuesta = cliente.post("/api/hmm/resolver", json={
        **solicitud_api, "observaciones": ["y"], "modo": "decodificacion"
    })

    assert respuesta.status_code == 200, respuesta.text
    datos = respuesta.json()
    assert datos["probabilidad"] == 0.0
    assert datos["log_probabilidad"] is None
    assert datos["trayectoria"] == []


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

