import pytest

from aplicacion.hmm.modelos import ModeloHMM, SolicitudHMM
from aplicacion.hmm.validacion import validarModeloHMM
from aplicacion.hmm.forward import algoritmoForward
from aplicacion.hmm.backward import algoritmoBackward
from aplicacion.hmm.viterbi import algoritmoViterbi
from aplicacion.hmm.rutas import resolverHMM

@pytest.fixture
def modelo():
    return ModeloHMM(
        estados_ocultos=["Soleado", "Lluvioso"],
        observaciones_posibles=["Caminar", "Comprar", "Limpiar"],
        probabilidades_iniciales={
            "Soleado": 0.6,
            "Lluvioso": 0.4
        },

        probabilidades_transicion={
            "Soleado": {
                "Soleado": 0.7,
                "Lluvioso": 0.3
            },

            "Lluvioso": {
                "Soleado": 0.4,
                "Lluvioso": 0.6
            }
        },

        probabilidades_emision={
            "Soleado": {
                "Caminar": 0.6,
                "Comprar": 0.3,
                "Limpiar": 0.1
            },

            "Lluvioso": {
                "Caminar": 0.1,
                "Comprar": 0.4,
                "Limpiar": 0.5
            }
        }
    )

def testForwardYBackward(modelo):
    observaciones = ["Caminar", "Comprar", "Limpiar"]

    probForward, _ = algoritmoForward(modelo, observaciones)
    probBackward, _ = algoritmoBackward(modelo, observaciones)

    assert probForward == pytest.approx(probBackward)
    assert 0 <= probForward <= 1


def testViterbi(modelo):
    observaciones = ["Caminar", "Comprar", "Limpiar"]

    probabilidad, secuencia, _ = algoritmoViterbi(
        modelo,
        observaciones
    )

    assert len(secuencia) == len(observaciones)
    assert all(
        estado in modelo.estados_ocultos
        for estado in secuencia
    )
    assert 0 <= probabilidad <= 1


def testSeleccionAutomaticaForward(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="auto",
        objetivo="probabilidad"
    )

    respuesta = resolverHMM(solicitud)

    assert respuesta.algoritmo == "forward"
    assert respuesta.probabilidad > 0

def testSeleccionAutomaticaViterbi(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="auto",
        objetivo="secuencia_mas_probable"
    )

    respuesta = resolverHMM(solicitud)

    assert respuesta.algoritmo == "viterbi"
    assert len(respuesta.secuencia_estados) == 2


def testObservacionDesconocida(modelo):
    with pytest.raises(ValueError):
        validarModeloHMM(modelo, ["Desconocida"])

def testDistribucionInicialInvalida(modelo):
    modelo.probabilidades_iniciales = {
        "Soleado": 0.8,
        "Lluvioso": 0.5
    }

    with pytest.raises(ValueError):
        validarModeloHMM(modelo, ["Caminar"])

def testAlgoritmoBackward(modelo):
    probabilidad, pasos = algoritmoBackward(
        modelo,
        ["Caminar", "Comprar"]
    )

    assert probabilidad > 0
    assert len(pasos) > 0

def testSinPasos(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="forward",
        mostrar_pasos=False
    )

    respuesta = resolverHMM(solicitud)

    assert respuesta.pasos == []

