import type {
  RedBayes,
  RespuestaInferencia
} from '../modulos/redes_bayesianas/tipos/red';

import type {
  SolicitudHmm,
  RespuestaHmm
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
  algoritmo_usado: string;
  seleccion_automatica: boolean;
  motivo_seleccion: string;
  probabilidad: number | null;
  log_probabilidad: number | null;
  trayectoria: string[] | null;
  resultados: {
    forward: {
      probabilidad: number;
      log_probabilidad: number | null;
      tabla_log: (number | null)[][];
    };
    backward: {
      probabilidad: number;
      log_probabilidad: number | null;
      tabla_log: (number | null)[][];
    };
  } | null;
  tabla_log: (number | null)[][] | null;
};

async function resolverHmm(
  solicitud: SolicitudHmm
): Promise<RespuestaHmm> {
  const { estados, simbolos, pi, a, b } = solicitud.modelo;

  const distribucionInicial = Object.fromEntries(
    estados.map((estado, i) => [estado, pi[i]])
  );

  const transicion = Object.fromEntries(
    estados.map((estado, i) => [
      estado,
      Object.fromEntries(
        estados.map((destino, j) => [destino, a[i][j]])
      )
    ])
  );

  const emision = Object.fromEntries(
    estados.map((estado, i) => [
      estado,
      Object.fromEntries(
        simbolos.map((simbolo, j) => [simbolo, b[i][j]])
      )
    ])
  );

  const datos = await solicitar<RespuestaHmmAPI>(
    '/api/hmm/resolver',
    {
      method: 'POST',
      body: JSON.stringify({
        estados,
        pi: distribucionInicial,
        transicion,
        emision,
        observaciones: solicitud.observaciones,
        modo: solicitud.problema === 'evaluacion'
          ? 'evaluacion'
          : 'decodificacion'
      })
    }
  );

  if (solicitud.problema === 'evaluacion') {
    if (!datos.resultados) {
      throw new Error('El servidor no devolvió los resultados de evaluación.');
    }

    const forward = datos.resultados.forward;
    const backward = datos.resultados.backward;

    return {
      problema: 'evaluacion',
      posible:
        forward.probabilidad > 0 ||
        forward.log_probabilidad !== null,
      forward: {
        probabilidad: forward.probabilidad,
        log_probabilidad: forward.log_probabilidad,
        tabla_log: forward.tabla_log
      },
      backward: {
        probabilidad: backward.probabilidad,
        log_probabilidad: backward.log_probabilidad,
        tabla_log: backward.tabla_log
      }
    };
  }

  const probabilidad = datos.probabilidad ?? 0;

  return {
    problema: 'decodificacion',
    posible:
      probabilidad > 0 ||
      datos.log_probabilidad !== null,
    probabilidad,
    log_probabilidad: datos.log_probabilidad,
    trayectoria: datos.trayectoria ?? [],
    tabla_log: datos.tabla_log ?? []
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