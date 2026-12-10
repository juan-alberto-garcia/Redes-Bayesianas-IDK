import type { ModeloHmm } from './tipos';

export type ModeloEditable = {
    estados: string[];
    simbolos: string[];
    pi: string[];
    a: string[][];
    b: string[][];
};

export function editarModelo(modelo: ModeloHmm): ModeloEditable {
    return {
        estados: [...modelo.estados],
        simbolos: [...modelo.simbolos],
        pi: modelo.pi.map(String),
        a: modelo.a.map(fila => fila.map(String)),
        b: modelo.b.map(fila => fila.map(String)),
    };
}

function leerFila(fila: string[], etiqueta: string): number[] {
    return fila.map((celda, columna) => {
        const valor = Number(celda);
        if (!celda.trim() || !Number.isFinite(valor) || valor < 0 || valor > 1) {
            throw new Error(etiqueta + ', columna ' + (columna + 1) + ': introduce un número entre 0 y 1.');
        }
        return valor;
    });
}

export function leerModelo(modelo: ModeloEditable): ModeloHmm {
    return {
        estados: modelo.estados.map(nombre => nombre.trim()),
        simbolos: modelo.simbolos.map(nombre => nombre.trim()),
        pi: leerFila(modelo.pi, 'Distribución inicial π'),
        a: modelo.a.map((fila, indice) => leerFila(fila, 'Matriz A, fila ' + (indice + 1))),
        b: modelo.b.map((fila, indice) => leerFila(fila, 'Matriz B, fila ' + (indice + 1))),
    };
}
