import { useState, type FormEvent } from 'react';
import EditorModeloHmm from './EditorModeloHmm';
import { editarModelo, leerModelo, type ModeloEditable } from './modeloEditable';
import { ejemploGuia, modeloInicial } from './ejemplos';
import ResultadoHmm from './ResultadoHmm';
import type { ProblemaHmm, RespuestaHmm, SolicitudHmm } from './tipos';
import './hmm.css';

const problemas: { id: ProblemaHmm; nombre: string; descripcion: string }[] = [
    {
        id: 'evaluacion',
        nombre: 'Evaluación',
        descripcion: 'Calcula la probabilidad de una secuencia de observaciones con un modelo dado.',
    },
    {
        id: 'decodificacion',
        nombre: 'Decodificación',
        descripcion: 'Encuentra la secuencia de estados ocultos más probable para las observaciones.',
    },
];

type Ejecucion = { solicitud: SolicitudHmm; respuesta: RespuestaHmm };

export default function ModuloHmm({ resolverHmm }: {
    resolverHmm?: (solicitud: SolicitudHmm) => Promise<RespuestaHmm>;
}) {
    const [problema, setProblema] = useState<ProblemaHmm | null>(null);
    const [modelo, setModelo] = useState(() => editarModelo(modeloInicial));
    const [secuencia, setSecuencia] = useState('');
    const [ejecucion, setEjecucion] = useState<Ejecucion | null>(null);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    function limpiarResultado() {
        setEjecucion(null);
        setError('');
    }

    function cambiarModelo(siguiente: ModeloEditable) {
        setModelo(siguiente);
        limpiarResultado();
    }

    function cargarEjemplo() {
        cambiarModelo(editarModelo(ejemploGuia.modelo));
        setSecuencia(ejemploGuia.observaciones.join('\n'));
    }

    async function resolver(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (problema === null || cargando) {
            return;
        }

        limpiarResultado();
        if (!resolverHmm) {
            setError('La resolución HMM está pendiente de integrar con la API de IDK. Puedes configurar el modelo y las observaciones.');
            return;
        }

        try {
            const observaciones = secuencia.split(/\r?\n/).map(simbolo => simbolo.trim()).filter(Boolean);
            if (observaciones.length === 0) {
                throw new Error('Introduce al menos una observación.');
            }

            const solicitud: SolicitudHmm = { problema, modelo: leerModelo(modelo), observaciones };

            setCargando(true);
            const respuesta = await resolverHmm(solicitud);
            setEjecucion({ solicitud, respuesta });
        } catch (problema) {
            setError(problema instanceof Error ? problema.message : 'No se pudo resolver el problema.');
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="aplicacion hmm">
            <header className="encabezado hmm-encabezado">
                <h1>Modelos Ocultos de Markov</h1>
            </header>

            <section className="panel hmm-panel hmm-problemas" aria-labelledby="hmm-problema">
                <h2 id="hmm-problema">¿Qué problema quieres resolver?</h2>
                <div className="selector-tarjetas">
                    {problemas.map(opcion => (
                        <button
                            key={opcion.id}
                            type="button"
                            className="selector-tarjeta"
                            aria-pressed={problema === opcion.id}
                            aria-label={opcion.nombre}
                            aria-describedby={'hmm-descripcion-' + opcion.id}
                            disabled={cargando}
                            onClick={() => {
                                if (problema !== opcion.id) {
                                    setProblema(opcion.id);
                                    limpiarResultado();
                                }
                            }}
                        >
                            <strong>{opcion.nombre}</strong>
                            <span id={'hmm-descripcion-' + opcion.id}>{opcion.descripcion}</span>
                        </button>
                    ))}
                </div>
            </section>

            {problema !== null && (
                <form className="hmm-formulario" onSubmit={resolver} noValidate>
                    <fieldset className="hmm-campos" disabled={cargando}>
                        <legend className="hmm-solo-lector">Datos del problema seleccionado</legend>
                        <div className="hmm-espacio">
                            <EditorModeloHmm modelo={modelo} onChange={cambiarModelo} onCargarEjemplo={cargarEjemplo} />
                            <div className="hmm-lateral">
                                <section className="panel hmm-panel hmm-entrada" aria-labelledby="hmm-datos">
                                    <h2 id="hmm-datos">Datos de entrada</h2>
                                    <label htmlFor="hmm-observaciones">Secuencia de observaciones</label>
                                    <p id="hmm-observaciones-ayuda" className="hmm-ayuda">
                                        Escribe un símbolo del modelo por línea.
                                    </p>
                                    <textarea
                                        id="hmm-observaciones"
                                        aria-describedby="hmm-observaciones-ayuda"
                                        value={secuencia}
                                        rows={5}
                                        required
                                        spellCheck={false}
                                        onChange={evento => {
                                            setSecuencia(evento.target.value);
                                            limpiarResultado();
                                        }}
                                    />

                                    {error && <p className="hmm-error" role="alert">{error}</p>}
                                    <div className="hmm-resolver">
                                        <button type="submit">Resolver problema</button>
                                        <span role="status" className={cargando ? 'hmm-ayuda' : 'hmm-solo-lector'}>
                                            {cargando ? 'Calculando…' : ejecucion ? 'Cálculo completado.' : ''}
                                        </span>
                                    </div>
                                </section>
                                {ejecucion && (
                                    <ResultadoHmm
                                        respuesta={ejecucion.respuesta}
                                        estados={ejecucion.solicitud.modelo.estados}
                                        observaciones={ejecucion.solicitud.observaciones}
                                    />
                                )}
                            </div>
                        </div>
                    </fieldset>
                </form>
            )}
        </main>
    );
}
