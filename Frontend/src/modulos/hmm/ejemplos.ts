import type { ModeloHmm, ObjetivoHmm } from './tipos';

export type IdentificadorEjemploHmm = 'ejercicio-7' | 'ejercicio-8' | 'ejercicio-9';

export type EjemploNotasHmm = {
    id: IdentificadorEjemploHmm;
    nombre: string;
    descripcion: string;
    objetivo: ObjetivoHmm;
    modelo: ModeloHmm;
    observaciones: string[];
    advertencia?: string;
};

export const modeloInicial: ModeloHmm = {
    estados: ['Estado 1'],
    simbolos: ['O1'],
    pi: [1],
    a: [[1]],
    b: [[1]],
};

// Capítulo 3 de las notas: ejercicio 7, pp. 35-38.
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

// Capítulo 3 de las notas: ejercicio 8, pp. 39-46.
const modeloEjercicio8: ModeloHmm = {
    estados: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
    simbolos: ['O1', 'O2', 'O3', 'O4'],
    pi: [0.25, 0.2, 0.2, 0.15, 0.1, 0.1],
    a: [
        [0.5, 0.3, 0.1, 0.05, 0.03, 0.02],
        [0.2, 0.4, 0.2, 0.1, 0.05, 0.05],
        [0.1, 0.2, 0.4, 0.15, 0.1, 0.05],
        [0.05, 0.1, 0.15, 0.5, 0.15, 0.05],
        [0.03, 0.05, 0.1, 0.2, 0.5, 0.12],
        [0.02, 0.03, 0.05, 0.1, 0.2, 0.6],
    ],
    b: [
        [0.3, 0.3, 0.2, 0.2],
        [0.2, 0.4, 0.2, 0.2],
        [0.2, 0.2, 0.4, 0.2],
        [0.2, 0.2, 0.2, 0.4],
        [0.15, 0.25, 0.3, 0.3],
        [0.1, 0.2, 0.3, 0.4],
    ],
};

// Capítulo 3 de las notas: ejercicio 9, pp. 47-48.
// Solo se reutilizan los parámetros iniciales uniformes como ejemplo de evaluación;
// Baum-Welch (reestimación) no está implementado en esta aplicación.
const modeloInicialEjercicio9: ModeloHmm = {
    estados: Array.from({ length: 7 }, (_, indice) => 'S' + (indice + 1)),
    simbolos: ['O1', 'O2', 'O3'],
    pi: Array(7).fill(1 / 7),
    a: Array.from({ length: 7 }, () => Array(7).fill(1 / 7)),
    b: Array.from({ length: 7 }, () => Array(3).fill(1 / 3)),
};

export const ejemplosNotasHmm: EjemploNotasHmm[] = [
    {
        id: 'ejercicio-7',
        nombre: 'Ejercicio 7 - Actividad física',
        descripcion: 'Evaluación de una secuencia con 5 estados (Forward y Backward).',
        objetivo: 'probabilidad_secuencia',
        modelo: ejemploGuia.modelo,
        observaciones: ejemploGuia.observaciones,
    },
    {
        id: 'ejercicio-8',
        nombre: 'Ejercicio 8 - Reconocimiento de voz',
        descripcion: 'Decodificación con Viterbi, 6 estados y 4 observaciones.',
        objetivo: 'secuencia_estados',
        modelo: modeloEjercicio8,
        observaciones: ['O3', 'O1', 'O4', 'O2'],
    },
    {
        id: 'ejercicio-9',
        nombre: 'Ejercicio 9 - Parámetros iniciales',
        descripcion: 'Evaluación del HMM uniforme de 7 estados descrito en las notas.',
        objetivo: 'probabilidad_secuencia',
        modelo: modeloInicialEjercicio9,
        observaciones: ['O1', 'O2', 'O3', 'O1', 'O2'],
        advertencia: 'Se cargan los parámetros iniciales para evaluación. El entrenamiento Baum-Welch solicitado en el ejercicio 9 no está implementado.',
    },
];
