export type ProblemaHmm = 'evaluacion' | 'decodificacion';

export type ModeloHmm = {
    estados: string[];
    simbolos: string[];
    pi: number[];
    a: number[][];
    b: number[][];
};

export type SolicitudHmm = {
    problema: ProblemaHmm;
    modelo: ModeloHmm;
    observaciones: string[];
};

export type TablaLog = (number | null)[][];

export type ProbabilidadHmm = {
    probabilidad: number;
    log_probabilidad: number | null;
};

export type ResultadoEvaluacion = {
    problema: 'evaluacion';
    posible: boolean;
    forward: ProbabilidadHmm & { tabla_log: TablaLog };
    backward: ProbabilidadHmm & { tabla_log: TablaLog };
};

export type ResultadoDecodificacion = ProbabilidadHmm & {
    problema: 'decodificacion';
    posible: boolean;
    trayectoria: string[];
    tabla_log: TablaLog;
};

export type RespuestaHmm = ResultadoEvaluacion | ResultadoDecodificacion;
