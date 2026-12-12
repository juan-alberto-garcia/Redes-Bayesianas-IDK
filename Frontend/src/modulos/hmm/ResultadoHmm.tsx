import { useState } from 'react';
import type {
    DetalleAlgoritmoTablaHmm,
    ProbabilidadHmm,
    RespuestaHmm,
    TablaLog,
} from './tipos';

function numero(valor: number | null | undefined): string {
    if (valor === null || valor === undefined || Number.isNaN(valor)) {
        return '−∞';
    }
    if (!Number.isFinite(valor) && valor < 0) {
        return '−∞';
    }
    return Number(valor.toPrecision(10)).toString();
}

function Probabilidad({
    titulo,
    resultado,
}: {
    titulo: string;
    resultado: ProbabilidadHmm;
}) {
    return (
        <div className="hmm-probabilidad">
            <dt>{titulo}</dt>
            <dd>
                <strong>{numero(resultado.probabilidad)}</strong>
                <span>Logaritmo natural {numero(resultado.log_probabilidad)}</span>
            </dd>
        </div>
    );
}

function TablaCalculo({
    titulo,
    tabla,
    estados,
    observaciones,
}: {
    titulo: string;
    tabla: TablaLog | null | undefined;
    estados: string[];
    observaciones: string[];
}) {
    const [pagina, setPagina] = useState(0);
    const filas = tabla ?? [];
    const porPagina = 25;
    const inicio = pagina * porPagina;
    const fin = Math.min(inicio + porPagina, filas.length);

    return (
        <details className="hmm-detalle">
            <summary>{titulo}</summary>
            <p>Valores en logaritmo natural. −∞ representa probabilidad cero.</p>
            <div
                className="hmm-tabla-scroll hmm-tabla-calculo"
                tabIndex={0}
                role="region"
                aria-label={titulo}
            >
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Paso</th>
                            <th scope="col">Observación</th>
                            {estados.map(estado => (
                                <th scope="col" key={estado}>
                                    {estado}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filas.slice(inicio, fin).map((fila, indice) => (
                            <tr key={inicio + indice}>
                                <th scope="row">{inicio + indice + 1}</th>
                                <td>{observaciones[inicio + indice]}</td>
                                {fila.map((valor, columna) => (
                                    <td key={columna}>{numero(valor)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filas.length > porPagina && (
                <div className="hmm-acciones hmm-paginacion">
                    <button
                        type="button"
                        className="botonSecundario"
                        disabled={pagina === 0}
                        onClick={() => setPagina(pagina - 1)}
                    >
                        Anterior
                    </button>
                    <span aria-live="polite">
                        Pasos {inicio + 1}–{fin} de {filas.length}
                    </span>
                    <button
                        type="button"
                        className="botonSecundario"
                        disabled={fin === filas.length}
                        onClick={() => setPagina(pagina + 1)}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </details>
    );
}

function ResumenSeleccion({ respuesta }: { respuesta: RespuestaHmm }) {
    if (
        !respuesta.algoritmo_usado &&
        !respuesta.motivo_seleccion &&
        respuesta.seleccion_automatica === undefined
    ) {
        return null;
    }

    return (
        <div className="hmm-seleccion-info">
            {respuesta.algoritmo_usado && (
                <span>
                    <strong>Algoritmo usado:</strong>{' '}
                    {respuesta.algoritmo_usado.toUpperCase()}
                </span>
            )}
            {respuesta.seleccion_automatica !== undefined && (
                <span>
                    {' · '}
                    {respuesta.seleccion_automatica
                        ? 'Selección automática'
                        : 'Selección manual'}
                </span>
            )}
            {respuesta.motivo_seleccion && <p>{respuesta.motivo_seleccion}</p>}
        </div>
    );
}

function resolverTipoVista(
    respuesta: RespuestaHmm
): 'evaluacion' | 'backward' | 'decodificacion' {
    if (
        respuesta.problema === 'evaluacion' ||
        respuesta.problema === 'backward' ||
        respuesta.problema === 'decodificacion'
    ) {
        return respuesta.problema;
    }
    if (
        respuesta.algoritmo_usado === 'forward_backward' ||
        respuesta.algoritmo_usado === 'forward'
    ) {
        return 'evaluacion';
    }
    if (respuesta.algoritmo_usado === 'backward') {
        return 'backward';
    }
    return 'decodificacion';
}

function extraerForward(
    respuesta: RespuestaHmm
): DetalleAlgoritmoTablaHmm | null | undefined {
    if ('resultados' in respuesta && respuesta.resultados?.forward) {
        return respuesta.resultados.forward;
    }
    return 'forward' in respuesta ? respuesta.forward : undefined;
}

function extraerBackward(
    respuesta: RespuestaHmm
): DetalleAlgoritmoTablaHmm | null | undefined {
    if ('resultados' in respuesta && respuesta.resultados?.backward) {
        return respuesta.resultados.backward;
    }
    return 'backward' in respuesta && typeof respuesta.backward === 'object'
        ? (respuesta.backward as DetalleAlgoritmoTablaHmm)
        : undefined;
}

export default function ResultadoHmm({
    respuesta,
    estados,
    observaciones,
}: {
    respuesta: RespuestaHmm;
    estados: string[];
    observaciones: string[];
}) {
    const tipoVista = resolverTipoVista(respuesta);
    let contenido;

    switch (tipoVista) {
        case 'evaluacion': {
            const forward = extraerForward(respuesta);
            const backward = extraerBackward(respuesta);
            const probReferencia =
                forward?.probabilidad ?? backward?.probabilidad ?? null;
            const esPosible =
                respuesta.posible ??
                (probReferencia !== null && probReferencia > 0);

            contenido = (
                <>
                    <h2 id="hmm-resultado">Resultado de evaluación</h2>
                    <ResumenSeleccion respuesta={respuesta} />
                    <p>Forward y Backward calculan la probabilidad de toda la secuencia desde direcciones opuestas.</p>
                    <dl className="hmm-metricas">
                        {forward && (
                            <Probabilidad
                                titulo="Probabilidad con Forward"
                                resultado={forward}
                            />
                        )}
                        {backward && (
                            <Probabilidad
                                titulo="Probabilidad con Backward"
                                resultado={backward}
                            />
                        )}
                    </dl>
                    {!esPosible && (
                        <p>
                            El modelo asigna probabilidad cero a esta secuencia.
                        </p>
                    )}
                    {esPosible && probReferencia === 0 && (
                        <p>
                            La probabilidad es positiva y demasiado pequeña para
                            mostrarla en escala lineal. Consulta el logaritmo.
                        </p>
                    )}
                    <div className="hmm-tablas">
                        {forward && (
                            <TablaCalculo
                                titulo="Tabla Forward (α por estado y paso)"
                                tabla={forward.tabla_log}
                                estados={estados}
                                observaciones={observaciones}
                            />
                        )}
                        {backward && (
                            <TablaCalculo
                                titulo="Tabla Backward (β por estado y paso)"
                                tabla={backward.tabla_log}
                                estados={estados}
                                observaciones={observaciones}
                            />
                        )}
                    </div>
                </>
            );
            break;
        }
        case 'backward': {
            const prob =
                'probabilidad' in respuesta ? respuesta.probabilidad ?? null : null;
            const logProb =
                'log_probabilidad' in respuesta
                    ? respuesta.log_probabilidad ?? null
                    : null;
            const esPosible =
                respuesta.posible ?? (prob !== null && prob > 0);

            contenido = (
                <>
                    <h2 id="hmm-resultado">Resultado Backward</h2>
                    <ResumenSeleccion respuesta={respuesta} />
                    <p>
                        Backward evalúa la secuencia desde el final hacia el
                        inicio.
                    </p>
                    <dl className="hmm-metricas">
                        <Probabilidad
                            titulo="Probabilidad con Backward"
                            resultado={{
                                probabilidad: prob,
                                log_probabilidad: logProb,
                            }}
                        />
                    </dl>
                    {!esPosible && (
                        <p>
                            El modelo asigna probabilidad cero a esta secuencia.
                        </p>
                    )}
                    {esPosible && prob === 0 && (
                        <p>
                            La probabilidad es positiva y demasiado pequeña para
                            mostrarla en escala lineal. Consulta el logaritmo.
                        </p>
                    )}
                    <TablaCalculo
                        titulo="Tabla Backward (β por estado y paso)"
                        tabla={respuesta.tabla_log}
                        estados={estados}
                        observaciones={observaciones}
                    />
                </>
            );
            break;
        }
        case 'decodificacion': {
            const secuencia =
                ('secuencia_estados' in respuesta &&
                    respuesta.secuencia_estados) ||
                ('trayectoria' in respuesta && respuesta.trayectoria) ||
                [];
            const prob =
                'probabilidad' in respuesta ? respuesta.probabilidad ?? null : null;
            const logProb =
                'log_probabilidad' in respuesta
                    ? respuesta.log_probabilidad ?? null
                    : null;
            const esPosible =
                respuesta.posible ??
                (Boolean(secuencia.length) || (prob !== null && prob > 0));

            contenido = (
                <>
                    <h2 id="hmm-resultado">Resultado de decodificación</h2>
                    <ResumenSeleccion respuesta={respuesta} />
                    <p>
                        Viterbi encuentra la trayectoria oculta con la mayor
                        probabilidad conjunta con las observaciones.
                    </p>
                    {esPosible ? (
                        <>
                            <h3>Trayectoria más probable</h3>
                            <p className="hmm-trayectoria">
                                {secuencia.join(' → ')}
                            </p>
                        </>
                    ) : (
                        <p>
                            El modelo asigna probabilidad cero a todas las
                            trayectorias para esta secuencia.
                        </p>
                    )}
                    <dl className="hmm-metricas">
                        <Probabilidad
                            titulo="Probabilidad conjunta de la trayectoria"
                            resultado={{
                                probabilidad: prob,
                                log_probabilidad: logProb,
                            }}
                        />
                    </dl>
                    {esPosible && prob === 0 && (
                        <p>
                            La probabilidad es positiva y demasiado pequeña para
                            mostrarla en escala lineal. Consulta el logaritmo.
                        </p>
                    )}
                    <TablaCalculo
                        titulo="Tabla Viterbi (mejor trayectoria parcial)"
                        tabla={respuesta.tabla_log}
                        estados={estados}
                        observaciones={observaciones}
                    />
                </>
            );
            break;
        }
    }

    return (
        <section
            className="panel hmm-panel hmm-resultado"
            aria-labelledby="hmm-resultado"
        >
            {contenido}
        </section>
    );
}