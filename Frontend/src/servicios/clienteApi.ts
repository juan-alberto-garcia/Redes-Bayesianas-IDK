import type {
  RedBayes,
  RespuestaInferencia
} from '../modulos/redes_bayesianas/tipos/red';

import type {
  SolicitudHmm,
  RespuestaHmm,
  ResultadosEvaluacionHmm
} from '../modulos/hmm/tipos';

const baseApi = '';

async function solicitar<T>(
  ruta: string,
  opciones?: RequestInit
): Promise<T> {
  let respuesta: Response;

  try {
    respuesta = await fetch(`${baseApi}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...opciones?.headers
      }
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    const detalle = datos.detail ?? 'Error del servidor';

    throw new Error(
      typeof detalle === 'string'
        ? detalle
        : JSON.stringify(detalle)
    );
  }

  return datos as T;
}

type RespuestaHmmAPI = {
  algoritmo_usado?: string;
  seleccion_automatica?: boolean;
  motivo_seleccion?: string;
  probabilidad?: number | null;
  log_probabilidad?: number | null;
  trayectoria?: string[] | null;
  secuencia_estados?: string[] | null;
  resultados?: {
    forward?: {
      probabilidad?: number | null;
      log_probabilidad?: number | null;
      tabla_log?: (number | null)[][] | null;
    } | null;
    backward?: {
      probabilidad?: number | null;
      log_probabilidad?: number | null;
      tabla_log?: (number | null)[][] | null;
    } | null;
  } | null;
  tabla_log?: (number | null)[][] | null;
};

function normalizarResultadosEvaluacion(
  resultados: RespuestaHmmAPI['resultados']
): ResultadosEvaluacionHmm | null {
  if (!resultados) {
    return null;
  }

  return {
    forward: resultados.forward
      ? {
          probabilidad: resultados.forward.probabilidad ?? null,
          log_probabilidad: resultados.forward.log_probabilidad ?? null,
          tabla_log: resultados.forward.tabla_log ?? null
        }
      : resultados.forward ?? null,
    backward: resultados.backward
      ? {
          probabilidad: resultados.backward.probabilidad ?? null,
          log_probabilidad: resultados.backward.log_probabilidad ?? null,
          tabla_log: resultados.backward.tabla_log ?? null
        }
      : resultados.backward ?? null
  };
}

async function resolverHmm(
  solicitud: SolicitudHmm
): Promise<RespuestaHmm> {
  const modelo = solicitud.modelo;

  const estados = modelo?.estados ?? solicitud.estados;
  const simbolos = modelo?.simbolos.map(simbolo => simbolo.trim());
  const pi = modelo?.pi ?? solicitud.pi;
  const a = modelo?.a ?? solicitud.transicion;
  const b = modelo?.b ?? solicitud.emision;

  if (!estados || !pi || !a || !b) {
    throw new Error(
      'Faltan parámetros del modelo HMM (estados, pi, transición o emisión).'
    );
  }

  const simbolosVistos = new Set<string>();
  for (const simbolo of simbolos ?? []) {
    if (simbolosVistos.has(simbolo)) {
      throw new Error(`El símbolo de observación «${simbolo}» está repetido. Usa un nombre distinto para cada símbolo.`);
    }
    simbolosVistos.add(simbolo);
  }

  const distribucionInicial: Record<string, number> = Object.fromEntries(
    estados.map((estado: string, i: number) => [estado, pi[i]])
  );

  const transicion: Record<string, Record<string, number>> = Object.fromEntries(
    estados.map((estado: string, i: number) => [
      estado,
      Object.fromEntries(
        estados.map((destino: string, j: number) => [destino, a[i][j]])
      )
    ])
  );

  const emision: Record<string, Record<string, number>> | undefined = simbolos
    ? Object.fromEntries(
        estados.map((estado: string, i: number) => [
          estado,
          Object.fromEntries(
            simbolos.map((simbolo: string, j: number) => [simbolo, b[i][j]])
          )
        ])
      )
    : undefined;

  const modoRespetado =
    solicitud.modo ??
    (solicitud.problema === 'backward'
      ? 'backward'
      : solicitud.problema === 'decodificacion'
        ? 'decodificacion'
        : solicitud.problema === 'evaluacion'
          ? 'evaluacion'
          : 'auto');

  const datos = await solicitar<RespuestaHmmAPI>('/api/hmm/resolver', {
    method: 'POST',
    body: JSON.stringify({
      estados,
      pi: distribucionInicial,
      transicion,
      emision,
      observaciones: solicitud.observaciones,
      modo: modoRespetado,
      ...(modoRespetado === 'auto' && solicitud.objetivo
        ? { objetivo: solicitud.objetivo }
        : {})
    })
  });

  const metadatos = {
    algoritmo_usado: datos.algoritmo_usado,
    seleccion_automatica: datos.seleccion_automatica,
    motivo_seleccion: datos.motivo_seleccion
  };

  const resultadosNormalizados = normalizarResultadosEvaluacion(
    datos.resultados
  );

  const problemaEfectivo =
    solicitud.problema ??
    (modoRespetado === 'backward'
      ? 'backward'
      : modoRespetado === 'decodificacion'
        ? 'decodificacion'
        : 'evaluacion');

  if (problemaEfectivo === 'backward') {
    const backwardData = datos.resultados?.backward;
    const probabilidad =
      backwardData?.probabilidad ?? datos.probabilidad ?? null;
    const logProb =
      backwardData?.log_probabilidad ?? datos.log_probabilidad ?? null;
    const tablaLog =
      backwardData?.tabla_log ?? datos.tabla_log ?? null;

    return {
      ...metadatos,
      problema: 'backward',
      posible: (probabilidad ?? 0) > 0 || logProb !== null,
      probabilidad,
      log_probabilidad: logProb,
      tabla_log: tablaLog,
      resultados: resultadosNormalizados
    };
  }

  if (problemaEfectivo === 'decodificacion') {
    const probabilidad = datos.probabilidad ?? 0;
    const trayectoria = datos.trayectoria ?? datos.secuencia_estados ?? [];

    return {
      ...metadatos,
      problema: 'decodificacion',
      posible: probabilidad > 0 || (datos.log_probabilidad ?? null) !== null,
      probabilidad,
      log_probabilidad: datos.log_probabilidad ?? null,
      trayectoria,
      tabla_log: datos.tabla_log ?? null,
      resultados: resultadosNormalizados
    };
  }

  const forward = datos.resultados?.forward;
  const backward = datos.resultados?.backward;

  if (!forward || !backward) {
    throw new Error(
      'El servidor no devolvió los resultados de evaluación.'
    );
  }

  const forwardProb = forward.probabilidad ?? 0;
  const backwardProb = backward.probabilidad ?? 0;

  return {
    ...metadatos,
    problema: 'evaluacion',
    posible:
      forwardProb > 0 ||
      backwardProb > 0 ||
      (forward.log_probabilidad ?? null) !== null,
    forward: {
      probabilidad: forwardProb,
      log_probabilidad: forward.log_probabilidad ?? null,
      tabla_log: forward.tabla_log ?? null
    },
    backward: {
      probabilidad: backwardProb,
      log_probabilidad: backward.log_probabilidad ?? null,
      tabla_log: backward.tabla_log ?? null
    },
    resultados: resultadosNormalizados
  };
}

export const clienteApi = {
  estado: () =>
    solicitar<{
      estado: string;
      aplicacion: string;
    }>('/estado'),

  validar: (red: RedBayes) =>
    solicitar<{
      valida: boolean;
      mensaje: string;
    }>('/api/validar', {
      method: 'POST',
      body: JSON.stringify(red)
    }),

  inferir: (
    red: RedBayes,
    variablesConsulta: string[],
    evidencia: Record<string, string>,
    mostrarPasos: boolean
  ) =>
    solicitar<RespuestaInferencia>(
      '/api/inferir',
      {
        method: 'POST',
        body: JSON.stringify({
          red,
          variables_consulta: variablesConsulta,
          evidencia,
          mostrar_pasos: mostrarPasos
        })
      }
    ),

  resolverHmm
};
