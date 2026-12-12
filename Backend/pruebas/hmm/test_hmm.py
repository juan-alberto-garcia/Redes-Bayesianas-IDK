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

    probForward, logForward, _ = algoritmoForward(
        modelo, observaciones
    )
    probBackward, logBackward, _ = algoritmoBackward(
        modelo, observaciones
    )

    assert math.isclose(probForward, probBackward, rel_tol=1e-9)
    assert math.isclose(logForward, logBackward, rel_tol=1e-9)

def testViterbiResultadoConocido(modelo):
    observaciones = ["Caminar", "Comprar"]

    probabilidad, log_probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, observaciones
    )

    assert len(secuencia) == 2
    assert all(
        estado in modelo.estados_ocultos
        for estado in secuencia
    )
    assert 0 <= probabilidad <= 1
    assert math.isfinite(log_probabilidad)

def testViterbiContraEnumeracionExhaustiva(modelo):
    observaciones = ["Caminar", "Comprar"]

    probabilidad, log_probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, observaciones
    )

    resultados = enumeracionExhaustiva(modelo, observaciones)
    mejorProbabilidad, mejorSecuencia = max(
        resultados, key=lambda elemento: elemento[0]
    )

    assert math.isclose(
        probabilidad, mejorProbabilidad, rel_tol=1e-9
    )
    assert math.isclose(
        math.log(probabilidad), log_probabilidad, rel_tol=1e-9
    )
    assert tuple(secuencia) == mejorSecuencia

def testSecuenciaDeUnaObservacion(modelo):
    probabilidad, log_probabilidad, secuencia, _ = algoritmoViterbi(
        modelo, ["Caminar"]
    )

    assert len(secuencia) == 1
    assert 0 <= probabilidad <= 1
    assert math.isfinite(log_probabilidad)

def testProbabilidadCero(modelo):
    modelo.probabilidades_emision["Soleado"]["Caminar"] = 0
    modelo.probabilidades_emision["Lluvioso"]["Caminar"] = 0

    probabilidad, log_probabilidad, _ = algoritmoForward(
        modelo, ["Caminar"]
    )

    assert probabilidad == 0
    assert log_probabilidad == float("-inf")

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
    assert resultado.log_probabilidad is not None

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
    assert resultado.log_probabilidad is not None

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

    probabilidad, log_probabilidad, pasos = algoritmoBackward(
        modelo, observaciones
    )

    assert 0 <= probabilidad <= 1
    assert math.isfinite(log_probabilidad)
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
    assert resultado.log_probabilidad is not None

def testEstabilidadNumericaSecuenciaLarga(modelo):
    observaciones = ["Caminar", "Comprar", "Limpiar"] * 100

    probabilidad, log_probabilidad, pasos = algoritmoForward(
        modelo, observaciones
    )

    assert math.isfinite(probabilidad)
    assert 0 <= probabilidad <= 1
    assert math.isfinite(log_probabilidad)
    assert len(pasos) == len(observaciones)


def testEjercicio7Con625Trayectorias():
    modelo = ModeloHMM(
        estados_ocultos=[
            "Caminando",
            "Corriendo",
            "Sentado",
            "De pie",
            "Durmiendo"
        ],
        observaciones_posibles=["Baja", "Media", "Alta"],
        probabilidades_iniciales={
            "Caminando": 0.2,
            "Corriendo": 0.2,
            "Sentado": 0.2,
            "De pie": 0.2,
            "Durmiendo": 0.2
        },
        probabilidades_transicion={
            "Caminando": {
                "Caminando": 0.4, "Corriendo": 0.3,
                "Sentado": 0.1, "De pie": 0.1, "Durmiendo": 0.1
            },
            "Corriendo": {
                "Caminando": 0.2, "Corriendo": 0.4,
                "Sentado": 0.1, "De pie": 0.2, "Durmiendo": 0.1
            },
            "Sentado": {
                "Caminando": 0.1, "Corriendo": 0.1,
                "Sentado": 0.5, "De pie": 0.2, "Durmiendo": 0.1
            },
            "De pie": {
                "Caminando": 0.1, "Corriendo": 0.2,
                "Sentado": 0.2, "De pie": 0.4, "Durmiendo": 0.1
            },
            "Durmiendo": {
                "Caminando": 0.05, "Corriendo": 0.05,
                "Sentado": 0.1, "De pie": 0.1, "Durmiendo": 0.7
            }
        },
        probabilidades_emision={
            "Caminando": {"Baja": 0.5, "Media": 0.3, "Alta": 0.2},
            "Corriendo": {"Baja": 0.2, "Media": 0.4, "Alta": 0.4},
            "Sentado": {"Baja": 0.6, "Media": 0.3, "Alta": 0.1},
            "De pie": {"Baja": 0.4, "Media": 0.4, "Alta": 0.2},
            "Durmiendo": {"Baja": 0.7, "Media": 0.2, "Alta": 0.1}
        }
    )

    observaciones = ["Media", "Baja", "Alta", "Media"]

    # Comprobar Forward y Backward
    prob_forward, log_forward, _ = algoritmoForward(
        modelo, observaciones
    )
    prob_backward, log_backward, _ = algoritmoBackward(
        modelo, observaciones
    )

    assert math.isclose(
        prob_forward, 0.00909798, rel_tol=1e-7
    )
    assert math.isclose(
        prob_backward, 0.00909798, rel_tol=1e-7
    )
    assert math.isclose(
        prob_forward, prob_backward, rel_tol=1e-9
    )
    assert math.isclose(log_forward, log_backward, rel_tol=1e-9)

    # Comprobar Viterbi
    prob_viterbi, log_viterbi, secuencia, _ = algoritmoViterbi(
        modelo, observaciones
    )

    trayectoria_esperada = (
        "Caminando", "Caminando", "Corriendo", "Corriendo"
    )

    assert math.isclose(
        prob_viterbi, 0.0002304, rel_tol=1e-7
    )
    assert tuple(secuencia) == trayectoria_esperada
    resultados = enumeracionExhaustiva(modelo, observaciones)
    assert len(resultados) == 625
    mejor_probabilidad, mejor_secuencia = max(
        resultados, key=lambda elemento: elemento[0]
    )
    assert math.isclose(
        prob_viterbi, mejor_probabilidad, rel_tol=1e-9
    )
    assert tuple(secuencia) == mejor_secuencia
    assert math.isclose(
        math.log(prob_viterbi), log_viterbi, rel_tol=1e-9
    )