import assert from 'node:assert/strict';
import { test } from 'node:test';

import { objetivoDeTarjeta, resolverSeleccion } from '../src/modulos/hmm/seleccionProblema.ts';
import { clienteApi } from '../src/servicios/clienteApi.ts';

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
