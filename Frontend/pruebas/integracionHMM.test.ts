import type { ResultadoHMM } from './ResultadosHMM';
import { validarFormatoResultadoHMM } from './formatoResultadosHMM.test';

export interface SolicitudSeleccionHMM {
  modeloId: string;
  observaciones: string[];
  algoritmo?: 'viterbi' | 'forward-backward' | 'seleccion-automatica';
}

export async function consultarSeleccionHMM(
  payload: SolicitudSeleccionHMM,
  baseUrl = (typeof process !== 'undefined' && process.env?.API_BASE_URL) ||
    'http://localhost:8000',
  fetcher: typeof fetch = fetch
): Promise<ResultadoHMM> {
  const respuesta = await fetcher(`${baseUrl}/api/hmm/seleccion-resultados`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status} al consultar selección HMM`);
  }

  const datos: unknown = await respuesta.json();
  if (!validarFormatoResultadoHMM(datos)) {
    throw new Error('La respuesta del backend no cumple con el formato esperado');
  }

  return datos;
}

describe('Integración HMM (preparada para backend)', () => {
  test('flujo de integración simulado sin backend real', async () => {
    const respuestaSimulada: ResultadoHMM = {
      modeloId: 'hmm-integracion-01',
      algoritmo: 'seleccion-automatica',
      probabilidadTotal: 0.81,
      secuenciaOptima: ['Soleado', 'Soleado'],
      detallePasos: [
        { paso: 1, observacion: 'Caminar', estadoMasProbable: 'Soleado', probabilidad: 0.85 },
        { paso: 2, observacion: 'Comprar', estadoMasProbable: 'Soleado', probabilidad: 0.77 },
      ],
      distribucionFinal: [
        { estado: 'Soleado', probabilidad: 0.77 },
        { estado: 'Lluvioso', probabilidad: 0.23 },
      ],
      tiempoEjecucionMs: 9,
    };

    const mockFetch = async () =>
      ({
        ok: true,
        status: 200,
        json: async () => respuestaSimulada,
      }) as Response;

    const resultado = await consultarSeleccionHMM(
      { modeloId: 'hmm-integracion-01', observaciones: ['Caminar', 'Comprar'] },
      'http://localhost:8000',
      mockFetch
    );

    expect(resultado.modeloId).toBe('hmm-integracion-01');
    expect(resultado.secuenciaOptima).toEqual(['Soleado', 'Soleado']);
  });

  test('rechaza respuestas del backend con formato inválido', async () => {
    const mockFetchInvalido = async () =>
      ({
        ok: true,
        status: 200,
        json: async () => ({ modeloId: '', probabilidadTotal: 5 }),
      }) as Response;

    await expect(
      consultarSeleccionHMM(
        { modeloId: 'hmm-integracion-01', observaciones: ['Caminar'] },
        'http://localhost:8000',
        mockFetchInvalido
      )
    ).rejects.toThrow(/formato esperado/i);
  });

  const ejecutarContraBackendReal =
    typeof process !== 'undefined' && process.env?.RUN_INTEGRATION === '1';
  const testReal = ejecutarContraBackendReal ? test : test.skip;

  testReal('prueba contra backend real cuando esté levantado', async () => {
    const resultado = await consultarSeleccionHMM({
      modeloId: 'hmm-default',
      observaciones: ['Caminar', 'Comprar'],
    });
    expect(resultado.secuenciaOptima.length).toBeGreaterThan(0);
  });
});
