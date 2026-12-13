
import pytest

from aplicacion.hmm.modelos import ModeloHMM
from aplicacion.hmm.validacion import validarModeloHMM
from aplicacion.hmm.forward import algoritmoForward
from aplicacion.hmm.backward import algoritmoBackward
from aplicacion.hmm.viterbi import algoritmoViterbi

def crear_modelo(probabilidad_inicial):
    return ModeloHMM(
        estados_ocultos=["S1", "S2"],
        observaciones_posibles=["A"],
        probabilidades_iniciales={
            "S1": 0.5,
            "S2": probabilidad_inicial
        },
        probabilidades_transicion={
            "S1": {"S1": 1.0, "S2": 0.0},
            "S2": {"S1": 0.0, "S2": 1.0}
        },
        probabilidades_emision={
            "S1": {"A": 1.0},
            "S2": {"A": 1.0}
        }
    )

def testRechazaDistribucionQueSuperaUno():
    modelo = crear_modelo(0.5000000005)

    with pytest.raises(ValueError, match="debe sumar 1"):
        validarModeloHMM(modelo, ["A"])

def testAceptaDistribucionValida():
    modelo = crear_modelo(0.5)

    assert validarModeloHMM(modelo, ["A"]) is True

def testProbabilidadesDeAlgoritmosNoSuperanUno():
    modelo = crear_modelo(0.5)
    observaciones = ["A", "A", "A"]

    validarModeloHMM(modelo, observaciones)

    prob_forward = algoritmoForward(modelo, observaciones)[0]
    prob_backward = algoritmoBackward(modelo, observaciones)[0]
    prob_viterbi = algoritmoViterbi(modelo, observaciones)[0]

    assert 0.0 <= prob_forward <= 1.0
    assert 0.0 <= prob_backward <= 1.0
    assert 0.0 <= prob_viterbi <= 1.0
