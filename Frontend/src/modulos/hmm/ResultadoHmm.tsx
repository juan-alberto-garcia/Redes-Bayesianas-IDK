import { useState } from 'react';
import type { ProbabilidadHmm, RespuestaHmm, TablaLog } from './tipos';

function numero(valor: number | null): string {
    return valor === null ? '−∞' : Number(valor.toPrecision(10)).toString();
}

function Probabilidad({ titulo, resultado }: { titulo: string; resultado: ProbabilidadHmm }) {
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
    tabla: TablaLog;
    estados: string[];
    observaciones: string[];
}) {
    const [pagina, setPagina] = useState(0);
    const porPagina = 25;
    const inicio = pagina * porPagina;
    const fin = Math.min(inicio + porPagina, tabla.length);

    return (
        <details className="hmm-detalle">
            <summary>{titulo}</summary>
            <p>Valores en logaritmo natural. −∞ representa probabilidad cero.</p>
            <div className="hmm-tabla-scroll hmm-tabla-calculo" tabIndex={0} role="region" aria-label={titulo}>
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Paso</th>
                            <th scope="col">Observación</th>
                            {estados.map(estado => <th scope="col" key={estado}>{estado}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {tabla.slice(inicio, fin).map((fila, indice) => (
                            <tr key={inicio + indice}>
                                <th scope="row">{inicio + indice + 1}</th>
                                <td>{observaciones[inicio + indice]}</td>
                                {fila.map((valor, columna) => <td key={columna}>{numero(valor)}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {tabla.length > porPagina && (
                <div className="hmm-acciones hmm-paginacion">
                    <button
                        type="button"
                        className="botonSecundario"
                        disabled={pagina === 0}
                        onClick={() => setPagina(pagina - 1)}
                    >
                        Anterior
                    </button>
                    <span aria-live="polite">Pasos {inicio + 1}–{fin} de {tabla.length}</span>
                    <button
                        type="button"
                        className="botonSecundario"
                        disabled={fin === tabla.length}
                        onClick={() => setPagina(pagina + 1)}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </details>
    );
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
    let contenido;
    switch (respuesta.problema) {
        case 'evaluacion':
            contenido = (
                <>
                    <h2 id="hmm-resultado">Resultado de evaluación</h2>
                    <p>Forward y Backward calculan la probabilidad de toda la secuencia desde direcciones opuestas.</p>
                    <dl className="hmm-metricas">
                        <Probabilidad titulo="Probabilidad con Forward" resultado={respuesta.forward} />
                        <Probabilidad titulo="Probabilidad con Backward" resultado={respuesta.backward} />
                    </dl>
                    {!respuesta.posible && <p>El modelo asigna probabilidad cero a esta secuencia.</p>}
                    {respuesta.posible && respuesta.forward.probabilidad === 0 && (
                        <p>La probabilidad es positiva y demasiado pequeña para mostrarla en escala lineal. Consulta el logaritmo.</p>
                    )}
                    <div className="hmm-tablas">
                        <TablaCalculo
                            titulo="Tabla Forward (α por estado y paso)"
                            tabla={respuesta.forward.tabla_log}
                            estados={estados}
                            observaciones={observaciones}
                        />
                        <TablaCalculo
                            titulo="Tabla Backward (β por estado y paso)"
                            tabla={respuesta.backward.tabla_log}
                            estados={estados}
                            observaciones={observaciones}
                        />
                    </div>
                </>
            );
            break;
        case 'decodificacion':
            contenido = (
                <>
                    <h2 id="hmm-resultado">Resultado de decodificación</h2>
                    <p>Viterbi encuentra la trayectoria oculta con la mayor probabilidad conjunta con las observaciones.</p>
                    {respuesta.posible ? (
                        <>
                            <h3>Trayectoria más probable</h3>
                            <p className="hmm-trayectoria">{respuesta.trayectoria.join(' → ')}</p>
                        </>
                    ) : (
                        <p>El modelo asigna probabilidad cero a todas las trayectorias para esta secuencia.</p>
                    )}
                    <dl className="hmm-metricas">
                        <Probabilidad titulo="Probabilidad conjunta de la trayectoria" resultado={respuesta} />
                    </dl>
                    {respuesta.posible && respuesta.probabilidad === 0 && (
                        <p>La probabilidad es positiva y demasiado pequeña para mostrarla en escala lineal. Consulta el logaritmo.</p>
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

    return <section className="panel hmm-panel hmm-resultado" aria-labelledby="hmm-resultado">{contenido}</section>;
}
