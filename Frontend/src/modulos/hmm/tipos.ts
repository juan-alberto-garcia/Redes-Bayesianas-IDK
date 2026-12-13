export type AlgoritmoHmm =
  | 'forward'
  | 'viterbi'
  | 'backward'
  | 'forward_backward';

export type ModoHmm = 'auto' | 'evaluacion' | 'decodificacion' | 'backward';

export type ObjetivoHmm =
  | 'probabilidad_secuencia'
  | 'secuencia_estados'
  | 'backward';

export type ProblemaHmm = 'evaluacion' | 'decodificacion' | 'backward';

/** Entrada acordada para POST /api/hmm/resolver */
export type SolicitudResolverHmm = {
  estados: string[];
  pi: number[];
  transicion: number[][];
  emision: number[][];
  observaciones: string[];
  modo: ModoHmm;
  objetivo?: ObjetivoHmm;
};

/** Tipo legado/local por si lo sigues usando en mocks o vistas previas */
export type ModeloHmm = {
  estados: string[];
  simbolos: string[];
  pi: number[];
  a: number[][];
  b: number[][];
};

export type SolicitudHmm = {
  problema?: ProblemaHmm;
  modo?: ModoHmm;
  objetivo?: ObjetivoHmm;
  modelo?: ModeloHmm;
  estados?: string[];
  pi?: number[];
  transicion?: number[][];
  emision?: number[][];
  observaciones: string[];
};

export type TablaLog = (number | null)[][];

export type PasoDetalleHmm = Record<string, unknown>;

export type ProbabilidadHmm = {
  probabilidad: number | null;
  log_probabilidad: number | null;
};

export type DetalleAlgoritmoTablaHmm = ProbabilidadHmm & {
  tabla_log?: TablaLog | null;
  pasos?: PasoDetalleHmm[] | null;
};

export type ResultadosEvaluacionHmm = {
  forward?: DetalleAlgoritmoTablaHmm | null;
  backward?: DetalleAlgoritmoTablaHmm | null;
};

export type MetadatosSeleccion = {
  algoritmo_usado?: AlgoritmoHmm | string;
  seleccion_automatica?: boolean;
  motivo_seleccion?: string;
};

export type ResultadoEvaluacion = MetadatosSeleccion & {
  problema?: 'evaluacion';
  posible?: boolean;
  probabilidad?: number | null;
  log_probabilidad?: number | null;
  trayectoria?: string[] | null;
  resultados?: ResultadosEvaluacionHmm | null;
  forward?: DetalleAlgoritmoTablaHmm | null;
  backward?: DetalleAlgoritmoTablaHmm | null;
  tabla_log?: TablaLog | null;
  pasos?: PasoDetalleHmm[] | null;
};

export type ResultadoBackward = ProbabilidadHmm &
  MetadatosSeleccion & {
    problema?: 'backward';
    posible?: boolean;
    trayectoria?: string[] | null;
    resultados?: ResultadosEvaluacionHmm | null;
    tabla_log?: TablaLog | null;
    pasos?: PasoDetalleHmm[] | null;
  };

export type ResultadoDecodificacion = ProbabilidadHmm &
  MetadatosSeleccion & {
    problema?: 'decodificacion';
    posible?: boolean;
    trayectoria: string[];
    secuencia_estados?: string[];
    resultados?: ResultadosEvaluacionHmm | null;
    tabla_log?: TablaLog | null;
    pasos?: PasoDetalleHmm[] | null;
  };

export type RespuestaHmm =
  | ResultadoEvaluacion
  | ResultadoDecodificacion
  | ResultadoBackward;
