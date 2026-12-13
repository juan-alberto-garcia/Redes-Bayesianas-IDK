import assert from 'node:assert/strict';
import { test } from 'node:test';

import { objetivoDeTarjeta, resolverSeleccion } from '../src/modulos/hmm/seleccionProblema.ts';
import { clienteApi } from '../src/servicios/clienteApi.ts';
import { ejemplosNotasHmm } from '../src/modulos/hmm/ejemplos.ts';

test('las tarjetas de Evaluación y Decodificación eligen su objetivo automático y viceversa', () => {
    assert.equal(objetivoDeTarjeta.evaluacion, 'probabilidad_secuencia');
    assert.deepEqual(resolverSeleccion('auto', 'probabilidad_secuencia'), {
        tarjeta: 'evaluacion',
        problema: 'evaluacion',
    });
    assert.equal(objetivoDeTarjeta.decodificacion, 'secuencia_estados');
    assert.deepEqual(resolverSeleccion('auto', 'secuencia_estados'), {
        tarjeta: 'decodificacion',
        problema: 'decodificacion',
    });
});

test('Backward se muestra en Evaluación y pulsar de nuevo su tarjeta devuelve el objetivo de probabilidad', () => {
    const seleccion = resolverSeleccion('auto', 'backward');
    assert.deepEqual(seleccion, {
        tarjeta: 'evaluacion',
        problema: 'backward',
    });
    assert.equal(objetivoDeTarjeta[seleccion.tarjeta], 'probabilidad_secuencia');
});

test('cada modo manual resalta la tarjeta del problema que se resuelve', () => {
    assert.deepEqual(resolverSeleccion('decodificacion', 'probabilidad_secuencia'), {
        tarjeta: 'decodificacion',
        problema: 'decodificacion',
    });
    assert.deepEqual(resolverSeleccion('evaluacion', 'secuencia_estados'), {
        tarjeta: 'evaluacion',
        problema: 'evaluacion',
    });
    assert.deepEqual(resolverSeleccion('backward', 'secuencia_estados'), {
        tarjeta: 'evaluacion',
        problema: 'backward',
    });
});

function solicitudParaSimbolos(simbolos, b) {
    return {
        modelo: {
            estados: ['A'],
            simbolos,
            pi: [1],
            a: [[1]],
            b: [b],
        },
        observaciones: ['O1'],
        modo: 'backward',
        problema: 'backward',
    };
}

test('el cliente rechaza dos columnas de emisión con el mismo símbolo antes de enviar HTTP', async (t) => {
    const peticion = t.mock.method(globalThis, 'fetch', async () => {
        assert.fail('Una emisión con símbolos duplicados no debe enviarse');
    });

    for (const duplicado of ['O1', '  O1\t']) {
        await assert.rejects(
            clienteApi.resolverHmm(solicitudParaSimbolos(['O1', duplicado], [0.3, 1])),
            /El símbolo de observación «O1» está repetido/,
        );
    }
    assert.equal(peticion.mock.callCount(), 0);
});

test('dos símbolos distintos conservan ambas probabilidades y el modo manual', async (t) => {
    const peticion = t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
        algoritmo_usado: 'backward',
        probabilidad: 0.3,
    })));

    const resultado = await clienteApi.resolverHmm({
        ...solicitudParaSimbolos([' O1 ', 'O2'], [0.3, 0.7]),
        objetivo: 'secuencia_estados',
    });

    assert.equal(peticion.mock.callCount(), 1);
    const [url, configuracion] = peticion.mock.calls[0].arguments;
    assert.equal(url, '/api/hmm/resolver');
    assert.deepEqual(JSON.parse(configuracion.body), {
        estados: ['A'],
        pi: { A: 1 },
        transicion: { A: { A: 1 } },
        emision: { A: { O1: 0.3, O2: 0.7 } },
        observaciones: ['O1'],
        modo: 'backward',
    });
    assert.equal(resultado.algoritmo_usado, 'backward');
});


function enumerarTrayectorias(ejemplo) {
    const { estados, simbolos, pi, a, b } = ejemplo.modelo;
    const observaciones = ejemplo.observaciones.map(simbolo => simbolos.indexOf(simbolo));
    assert.ok(observaciones.every(indice => indice >= 0), 'Las observaciones deben pertenecer al alfabeto');

    let suma = 0;
    let mejorProbabilidad = -1;
    let mejorCamino = [];

    function recorrer(paso, anterior, probabilidad, camino) {
        if (paso === observaciones.length) {
            suma += probabilidad;
            if (probabilidad > mejorProbabilidad) {
                mejorProbabilidad = probabilidad;
                mejorCamino = [...camino];
            }
            return;
        }

        for (let estado = 0; estado < estados.length; estado += 1) {
            const transicion = paso === 0 ? pi[estado] : a[anterior][estado];
            const peso = probabilidad * transicion * b[estado][observaciones[paso]];
            recorrer(paso + 1, estado, peso, [...camino, estados[estado]]);
        }
    }

    recorrer(0, -1, 1, []);
    return { total: suma, mejorProbabilidad, mejorCamino };
}

test('los ejemplos extraídos de las notas conservan modelos estocásticos válidos', () => {
    assert.deepEqual(ejemplosNotasHmm.map(ejemplo => ejemplo.id), ['ejercicio-7', 'ejercicio-8', 'ejercicio-9']);

    for (const ejemplo of ejemplosNotasHmm) {
        const { estados, simbolos, pi, a, b } = ejemplo.modelo;
        assert.equal(pi.length, estados.length, ejemplo.id);
        assert.equal(a.length, estados.length, ejemplo.id);
        assert.equal(b.length, estados.length, ejemplo.id);
        assert.ok(Math.abs(pi.reduce((suma, x) => suma + x, 0) - 1) < 1e-12);

        for (const fila of a) {
            assert.equal(fila.length, estados.length);
            assert.ok(fila.every(x => x >= 0 && x <= 1));
            assert.ok(Math.abs(fila.reduce((suma, x) => suma + x, 0) - 1) < 1e-12);
        }
        for (const fila of b) {
            assert.equal(fila.length, simbolos.length);
            assert.ok(fila.every(x => x >= 0 && x <= 1));
            assert.ok(Math.abs(fila.reduce((suma, x) => suma + x, 0) - 1) < 1e-12);
        }

        assert.ok(ejemplo.observaciones.every(simbolo => simbolos.includes(simbolo)));
    }
});

test('ejercicio 7: la enumeración de 625 trayectorias reproduce Forward y Viterbi verificados', () => {
    const ejemplo = ejemplosNotasHmm[0];
    const resultado = enumerarTrayectorias(ejemplo);

    assert.ok(Math.abs(resultado.total - 0.00909798) < 1e-12);
    assert.ok(Math.abs(resultado.mejorProbabilidad - 0.0002304) < 1e-12);
    assert.deepEqual(resultado.mejorCamino, ['Caminando', 'Caminando', 'Corriendo', 'Corriendo']);
});

test('ejercicio 8: Viterbi verifica las 1296 trayectorias y el resultado de las notas', () => {
    const ejemplo = ejemplosNotasHmm[1];
    assert.deepEqual(ejemplo.observaciones, ['O3', 'O1', 'O4', 'O2']);
    assert.equal(ejemplo.objetivo, 'secuencia_estados');
    const resultado = enumerarTrayectorias(ejemplo);

    assert.ok(Math.abs(resultado.total - 0.00352208991) < 1e-12);
    assert.ok(Math.abs(resultado.mejorProbabilidad - 0.0001125) < 1e-14);
    assert.deepEqual(resultado.mejorCamino, ['S1', 'S1', 'S1', 'S1']);
});

test('ejercicio 9: la evaluación del modelo inicial uniforme no se confunde con Baum-Welch', () => {
    const ejemplo = ejemplosNotasHmm[2];
    const resultado = enumerarTrayectorias(ejemplo);

    assert.ok(Math.abs(resultado.total - 1 / 243) < 1e-12);
    assert.equal(ejemplo.objetivo, 'probabilidad_secuencia');
    assert.match(ejemplo.advertencia, /Baum-Welch/);
});
