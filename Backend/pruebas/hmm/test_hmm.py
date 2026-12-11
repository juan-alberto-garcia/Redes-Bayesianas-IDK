
import itertools
import math
import pytest

from aplicacion.hmm.modelos import ModeloHMM, SolicitudHMM
from aplicacion.hmm.validacion import validarModeloHMM
from aplicacion.hmm.forward import algoritmoForward
from aplicacion.hmm.backward import algoritmoBackward
from aplicacion.hmm.viterbi import algoritmoViterbi
from aplicacion.hmm import resolverHMM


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


def enumeracionExhaustiva(modelo, observaciones):
    estados = modelo.estados_ocultos
    probabilidades = []

    for secuencia in itertools.product(
        estados, repeat=len(observaciones)
    ):
        probabilidad = modelo.probabilidades_iniciales[secuencia[0]]
        probabilidad *= modelo.probabilidades_emision[
            secuencia[0]
        ][observaciones[0]]

        for i in range(1, len(observaciones)):
            anterior = secuencia[i - 1]
            actual = secuencia[i]

            probabilidad *= modelo.probabilidades_transicion[
                anterior
            ][actual]

            probabilidad *= modelo.probabilidades_emision[
                actual
            ][observaciones[i]]

        probabilidades.append((probabilidad, secuencia))

    return probabilidades


def testForwardYBackward(modelo):
    observaciones = ["Caminar", "Comprar", "Limpiar"]

    probForward, _ = algoritmoForward(modelo, observaciones)
    probBackward, _ = algoritmoBackward(modelo, observaciones)

    assert math.isclose(
        probForward, probBackward, rel_tol=1e-9
    )


def testViterbiResultadoConocido(modelo):
    observaciones = ["Caminar", "Comprar"]

    probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, observaciones
    )

    assert len(secuencia) == 2
    assert all(
        estado in modelo.estados_ocultos
        for estado in secuencia
    )
    assert 0 <= probabilidad <= 1


def testViterbiContraEnumeracionExhaustiva(modelo):
    observaciones = ["Caminar", "Comprar"]

    probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, observaciones
    )

    resultados = enumeracionExhaustiva(modelo, observaciones)
    mejorProbabilidad, mejorSecuencia = max(
        resultados, key=lambda elemento: elemento[0]
    )

    assert math.isclose(
        probabilidad, mejorProbabilidad, rel_tol=1e-9
    )
    assert tuple(secuencia) == mejorSecuencia


def testSecuenciaDeUnaObservacion(modelo):
    probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, ["Caminar"]
    )

    assert len(secuencia) == 1
    assert 0 <= probabilidad <= 1


def testProbabilidadCero(modelo):
    modelo.probabilidades_emision["Soleado"]["Caminar"] = 0
    modelo.probabilidades_emision["Lluvioso"]["Caminar"] = 0

    probabilidad, _ = algoritmoForward(
        modelo, ["Caminar"]
    )

    assert probabilidad == 0


def testSeleccionAutomaticaForward(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="auto",
        objetivo="probabilidad",
        mostrar_pasos=True
    )

    resultado = resolverHMM(solicitud)

    assert resultado.algoritmo == "forward"
    assert 0 <= resultado.probabilidad <= 1


def testSeleccionAutomaticaViterbi(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="auto",
        objetivo="secuencia_mas_probable",
        mostrar_pasos=True
    )

    resultado = resolverHMM(solicitud)

    assert resultado.algoritmo == "viterbi"
    assert len(resultado.secuencia_estados) == 2


def testObservacionDesconocida(modelo):
    with pytest.raises(ValueError):
        validarModeloHMM(modelo, ["Desconocida"])


def testSecuenciaVacia(modelo):
    with pytest.raises(ValueError):
        validarModeloHMM(modelo, [])


def testDistribucionInicialInvalida(modelo):
    modelo.probabilidades_iniciales = {
        "Soleado": 0.2,
        "Lluvioso": 0.2
    }

    with pytest.raises(ValueError):
        validarModeloHMM(modelo, ["Caminar"])


def testAlgoritmoBackward(modelo):
    observaciones = ["Caminar", "Comprar"]

    probabilidad, pasos = algoritmoBackward(
        modelo, observaciones
    )

    assert 0 <= probabilidad <= 1
    assert len(pasos) > 0


def testSinPasos(modelo):
    solicitud = SolicitudHMM(
        modelo=modelo,
        observaciones=["Caminar", "Comprar"],
        algoritmo="forward",
        mostrar_pasos=False
    )

    resultado = resolverHMM(solicitud)

    assert resultado.pasos == []


def testEstabilidadNumericaSecuenciaLarga(modelo):
    observaciones = ["Caminar", "Comprar", "Limpiar"] * 100

    probabilidad, pasos = algoritmoForward(
        modelo, observaciones
    )

    assert math.isfinite(probabilidad)
    assert 0 <= probabilidad <= 1
    assert len(pasos) > 0
