import type { ResultadoHMM } from './ResultadosHMM';

export function validarFormatoResultadoHMM(data: unknown): data is ResultadoHMM {
  if (!data || typeof data !== 'object') return false;

  const r = data as Record<string, unknown>;

  if (typeof r.modeloId !== 'string' || r.modeloId.trim() === '') return false;
  if (
    r.algoritmo !== 'viterbi' &&
    r.algoritmo !== 'forward-backward' &&
    r.algoritmo !== 'seleccion-automatica'
  ) {
    return false;
  }
  if (typeof r.probabilidadTotal !== 'number' || Number.isNaN(r.probabilidadTotal)) {
    return false;
  }
  if (r.probabilidadTotal < 0 || r.probabilidadTotal > 1) return false;

  if (!Array.isArray(r.secuenciaOptima) || r.secuenciaOptima.length === 0) return false;
  if (!r.secuenciaOptima.every((estado) => typeof estado === 'string' && estado.length > 0)) {
    return false;
  }

  if (!Array.isArray(r.detallePasos)) return false;
  const pasosValidos = r.detallePasos.every((paso) => {
    if (!paso || typeof paso !== 'object') return false;
    const p = paso as Record<string, unknown>;
    return (
      typeof p.paso === 'number' &&
      typeof p.observacion === 'string' &&
      typeof p.estadoMasProbable === 'string' &&
      typeof p.probabilidad === 'number' &&
      p.probabilidad >= 0 &&
      p.probabilidad <= 1
    );
  });
  if (!pasosValidos) return false;

  if (!Array.isArray(r.distribucionFinal)) return false;
  return r.distribucionFinal.every((item) => {
    if (!item || typeof item !== 'object') return false;
    const d = item as Record<string, unknown>;
    return (
      typeof d.estado === 'string' &&
      typeof d.probabilidad === 'number' &&
      d.probabilidad >= 0 &&
      d.probabilidad <= 1
    );
  });
}

const ejemploValido: ResultadoHMM = {
  modeloId: 'hmm-base-01',
  algoritmo: 'seleccion-automatica',
  probabilidadTotal: 0.78,
  secuenciaOptima: ['EstadoA', 'EstadoB'],
  detallePasos: [
    { paso: 1, observacion: 'Obs1', estadoMasProbable: 'EstadoA', probabilidad: 0.8 },
    { paso: 2, observacion: 'Obs2', estadoMasProbable: 'EstadoB', probabilidad: 0.75 },
  ],
  distribucionFinal: [
    { estado: 'EstadoA', probabilidad: 0.3 },
    { estado: 'EstadoB', probabilidad: 0.7 },
  ],
};

if (!validarFormatoResultadoHMM(ejemploValido)) {
  throw new Error('Falló la prueba de formato del resultado HMM');
}
