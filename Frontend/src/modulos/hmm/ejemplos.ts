import type { ModeloHmm } from './tipos';

export const modeloInicial: ModeloHmm = {
    estados: ['Estado 1'],
    simbolos: ['O1'],
    pi: [1],
    a: [[1]],
    b: [[1]],
};

export const ejemploGuia = {
    modelo: {
        estados: ['Caminando', 'Corriendo', 'Sentado', 'De pie', 'Durmiendo'],
        simbolos: ['Baja', 'Media', 'Alta'],
        pi: [0.2, 0.2, 0.2, 0.2, 0.2],
        a: [
            [0.4, 0.3, 0.1, 0.1, 0.1],
            [0.2, 0.4, 0.1, 0.2, 0.1],
            [0.1, 0.1, 0.5, 0.2, 0.1],
            [0.1, 0.2, 0.2, 0.4, 0.1],
            [0.05, 0.05, 0.1, 0.1, 0.7],
        ],
        b: [
            [0.5, 0.3, 0.2],
            [0.2, 0.4, 0.4],
            [0.6, 0.3, 0.1],
            [0.4, 0.4, 0.2],
            [0.7, 0.2, 0.1],
        ],
    },
    observaciones: ['Media', 'Baja', 'Alta', 'Media'],
};
