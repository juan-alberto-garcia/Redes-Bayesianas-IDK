import { useState, type ReactNode } from 'react';
import { ejemplosNotasHmm, type IdentificadorEjemploHmm } from './ejemplos';
import type { ModeloEditable } from './modeloEditable';

type Grupo = 'estados' | 'simbolos';

function quitarIndice<T>(lista: T[], indice: number): T[] {
    return lista.filter((_, posicion) => posicion !== indice);
}

function quitarEtiqueta(modelo: ModeloEditable, grupo: Grupo, indice: number): ModeloEditable {
    if (grupo === 'simbolos') {
        return {
            ...modelo,
            simbolos: quitarIndice(modelo.simbolos, indice),
            b: modelo.b.map(fila => quitarIndice(fila, indice)),
        };
    }

    return {
        ...modelo,
        estados: quitarIndice(modelo.estados, indice),
        pi: quitarIndice(modelo.pi, indice),
        a: quitarIndice(modelo.a, indice).map(fila => quitarIndice(fila, indice)),
        b: quitarIndice(modelo.b, indice),
    };
}

function nombreDisponible(lista: string[], prefijo: string): string {
    let numero = lista.length + 1;
    while (lista.includes(prefijo + numero)) {
        numero += 1;
    }
    return prefijo + numero;
}

function agregarEtiqueta(modelo: ModeloEditable, grupo: Grupo): ModeloEditable {
    if (grupo === 'simbolos') {
        return {
            ...modelo,
            simbolos: [...modelo.simbolos, nombreDisponible(modelo.simbolos, 'O')],
            b: modelo.b.map(fila => [...fila, '0']),
        };
    }

    const filaTransicion = Array<string>(modelo.estados.length + 1).fill('0');
    filaTransicion[modelo.estados.length] = '1';
    const filaEmision = Array<string>(modelo.simbolos.length).fill('0');
    filaEmision[0] = '1';
    return {
        ...modelo,
        estados: [...modelo.estados, nombreDisponible(modelo.estados, 'Estado ')],
        pi: [...modelo.pi, '0'],
        a: [...modelo.a.map(fila => [...fila, '0']), filaTransicion],
        b: [...modelo.b, filaEmision],
    };
}

function actualizarValor<T>(lista: T[], indice: number, valor: T): T[] {
    return lista.map((anterior, posicion) => posicion === indice ? valor : anterior);
}

function TablaModelo({
    caption,
    columnas,
    filas,
    valores,
    renderCelda,
}: {
    caption: string;
    columnas: string[];
    filas: string[];
    valores: string[][];
    renderCelda: (valor: string, fila: number, columna: number) => ReactNode;
}) {
    return (
        <div className="hmm-tabla-scroll hmm-tabla-edicion" tabIndex={0} role="region" aria-label={caption}>
            <table>
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Fila</th>
                        {columnas.map((columna, indice) => <th scope="col" key={indice}>{columna}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {valores.map((fila, indiceFila) => (
                        <tr key={indiceFila}>
                            <th scope="row">{filas[indiceFila]}</th>
                            {fila.map((valor, columna) => (
                                <td key={columna}>{renderCelda(valor, indiceFila, columna)}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function tablasProbabilidad(modelo: ModeloEditable) {
    const estados = modelo.estados.map((nombre, indice) => nombre || 'Estado ' + (indice + 1));
    const simbolos = modelo.simbolos.map((nombre, indice) => nombre || 'Símbolo ' + (indice + 1));
    return {
        pi: { caption: 'Distribución inicial π', valores: [modelo.pi], filas: ['Inicial'], columnas: estados },
        a: { caption: 'Matriz de transición A (origen → destino)', valores: modelo.a, filas: estados, columnas: estados },
        b: { caption: 'Matriz de emisión B (estado → símbolo)', valores: modelo.b, filas: estados, columnas: simbolos },
    };
}

export default function EditorModeloHmm({
    modelo,
    onChange,
    onCargarEjemplo,
}: {
    modelo: ModeloEditable;
    onChange: (modelo: ModeloEditable) => void;
    onCargarEjemplo: (id: IdentificadorEjemploHmm) => void;
}) {
    const tablas = tablasProbabilidad(modelo);
    const [ejemploSeleccionado, setEjemploSeleccionado] = useState<IdentificadorEjemploHmm>('ejercicio-7');
    const ejemploActual = ejemplosNotasHmm.find(ejemplo => ejemplo.id === ejemploSeleccionado);

    return (
        <section className="panel hmm-panel hmm-modelo" aria-labelledby="hmm-modelo">
            <div className="hmm-panel-encabezado">
                <h2 id="hmm-modelo">Modelo HMM</h2>
                <div className="hmm-ejemplo">
                    <label htmlFor="hmm-ejemplo-notas">Ejercicios de las notas</label>
                    <select
                        id="hmm-ejemplo-notas"
                        value={ejemploSeleccionado}
                        onChange={evento => setEjemploSeleccionado(evento.target.value as IdentificadorEjemploHmm)}
                    >
                        {ejemplosNotasHmm.map(ejemplo => (
                            <option key={ejemplo.id} value={ejemplo.id}>{ejemplo.nombre}</option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="botonSecundario"
                        aria-describedby="hmm-ejemplo-guia"
                        onClick={() => onCargarEjemplo(ejemploSeleccionado)}
                    >
                        Cargar ejercicio
                    </button>
                    <small id="hmm-ejemplo-guia">{ejemploActual?.descripcion}</small>
                    {ejemploActual?.advertencia && (
                        <small className="hmm-aviso-ejemplo" role="note">{ejemploActual.advertencia}</small>
                    )}
                    <a className="hmm-ir-observaciones" href="#hmm-observaciones">Ir a observaciones</a>
                </div>
            </div>
            <div className="hmm-definiciones">
                {([
                    { grupo: 'estados', titulo: 'Estados ocultos', singular: 'estado', limite: 32 },
                    { grupo: 'simbolos', titulo: 'Símbolos de observación', singular: 'símbolo', limite: 128 },
                ] as const).map(({ grupo, titulo, singular, limite }) => (
                    <fieldset key={grupo} className="hmm-etiquetas">
                        <legend>{titulo}</legend>
                        {modelo[grupo].map((nombre, indice) => (
                            <div key={indice} className="hmm-etiqueta">
                                <label>
                                    {singular[0].toUpperCase() + singular.slice(1)} {indice + 1}
                                    <input
                                        value={nombre}
                                        onChange={evento => onChange({
                                            ...modelo,
                                            [grupo]: actualizarValor(modelo[grupo], indice, evento.target.value),
                                        })}
                                    />
                                </label>
                                <button
                                    className="botonSecundario"
                                    type="button"
                                    aria-label={'Quitar ' + singular + ' ' + (indice + 1)}
                                    disabled={modelo[grupo].length === 1}
                                    onClick={() => onChange(quitarEtiqueta(modelo, grupo, indice))}
                                >
                                    Quitar
                                </button>
                            </div>
                        ))}
                        <button
                            className="botonSecundario"
                            type="button"
                            disabled={modelo[grupo].length === limite}
                            onClick={() => onChange(agregarEtiqueta(modelo, grupo))}
                        >
                            Agregar {singular}
                        </button>
                    </fieldset>
                ))}
            </div>

            <p className="hmm-ayuda">Cada fila de A y B, y la distribución inicial π, deben sumar 1.</p>

            <div className="hmm-tablas">
                {(['pi', 'a', 'b'] as const).map(clave => {
                    const tabla = tablas[clave];
                    return (
                        <TablaModelo
                            key={clave}
                            {...tabla}
                            renderCelda={(valor, fila, columna) => (
                                <input
                                    type="number"
                                    min="0"
                                    max="1"
                                    step="any"
                                    required
                                    aria-label={tabla.caption + ', fila ' + tabla.filas[fila] + ', columna ' + tabla.columnas[columna]}
                                    value={valor}
                                    onChange={evento => {
                                        const siguiente = evento.target.value;
                                        if (clave === 'pi') {
                                            onChange({ ...modelo, pi: actualizarValor(modelo.pi, columna, siguiente) });
                                        } else {
                                            const filaNueva = actualizarValor(modelo[clave][fila], columna, siguiente);
                                            onChange({ ...modelo, [clave]: actualizarValor(modelo[clave], fila, filaNueva) });
                                        }
                                    }}
                                />
                            )}
                        />
                    );
                })}
            </div>
        </section>
    );
}
