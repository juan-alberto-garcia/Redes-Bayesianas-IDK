import { useState, type FormEvent } from 'react';
import EditorModeloHmm from './EditorModeloHmm';
import { editarModelo, leerModelo, type ModeloEditable } from './modeloEditable';
import { ejemploGuia, modeloInicial } from './ejemplos';
import ResultadoHmm from './ResultadoHmm';

import type {
    ModoHmm,
    ObjetivoHmm,
    ProblemaHmm,
    RespuestaHmm,
    SolicitudHmm,
    SolicitudResolverHmm,
} from './tipos';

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

const modos: { id: ModoHmm; etiqueta: string }[] = [
    { id: 'auto', etiqueta: 'Automático (según objetivo)' },
    { id: 'evaluacion', etiqueta: 'Manual: Evaluación (Forward)' },
    { id: 'decodificacion', etiqueta: 'Manual: Decodificación (Viterbi)' },
    { id: 'backward', etiqueta: 'Manual: Backward' },
];

const objetivos: { id: ObjetivoHmm; etiqueta: string }[] = [
    { id: 'probabilidad_secuencia', etiqueta: 'Probabilidad de la secuencia (Forward)' },
    { id: 'secuencia_estados', etiqueta: 'Secuencia oculta más probable (Viterbi)' },
    { id: 'backward', etiqueta: 'Cálculo inverso (Backward)' },
];

function derivarProblemaDesdeModoYObjetivo(
    problemaBase: ProblemaHmm,
    modo: ModoHmm,
    objetivo: ObjetivoHmm
): ProblemaHmm {
    if (modo === 'decodificacion') {
        return 'decodificacion';
    }
    if (modo === 'backward') {
        return 'backward';
    }
    if (modo === 'evaluacion') {
        return 'evaluacion';
    }
    if (objetivo === 'secuencia_estados') {
        return 'decodificacion';
    }
    if (objetivo === 'backward') {
        return 'backward';
    }
    if (objetivo === 'probabilidad_secuencia') {
        return 'evaluacion';
    }
    return problemaBase;
}

async function resolverHmmApi(solicitud: SolicitudHmm): Promise<RespuestaHmm> {
    const modeloLeido = leerModelo(
        solicitud.modelo as unknown as ModeloEditable
    );
    const payload: SolicitudResolverHmm = {
        estados: modeloLeido.estados,
        pi: modeloLeido.pi,
        transicion: modeloLeido.a,
        emision: modeloLeido.b,
        observaciones: solicitud.observaciones,
        modo: solicitud.modo ?? 'auto',
        ...(solicitud.modo === 'auto' && solicitud.objetivo
            ? { objetivo: solicitud.objetivo }
            : {}),
    };

    const response = await fetch('/api/hmm/resolver', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        let detalle = `Error HTTP ${response.status}`;
        try {
            const cuerpo = await response.json();
            if (cuerpo?.detail || cuerpo?.message) {
                detalle = String(cuerpo.detail ?? cuerpo.message);
            }
        } catch {
            // Mantiene el mensaje HTTP si el cuerpo no es JSON
        }
        throw new Error(detalle);
    }

    return (await response.json()) as RespuestaHmm;
}

type Ejecucion = { solicitud: SolicitudHmm; respuesta: RespuestaHmm };

export default function ModuloHmm({
    resolverHmm = resolverHmmApi,
}: {
    resolverHmm?: (solicitud: SolicitudHmm) => Promise<RespuestaHmm>;
}) {
    const [problema, setProblema] = useState<ProblemaHmm | null>(null);
    const [modelo, setModelo] = useState(() => editarModelo(modeloInicial));
    const [secuencia, setSecuencia] = useState('');
    const [modo, setModo] = useState<ModoHmm>('auto');
    const [objetivo, setObjetivo] = useState<ObjetivoHmm>('probabilidad_secuencia');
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
            const observaciones = secuencia
                .split(/\r?\n/)
                .map(simbolo => simbolo.trim())
                .filter(Boolean);

            if (observaciones.length === 0) {
                throw new Error('Introduce al menos una observación.');
            }

            const problemaResuelto = derivarProblemaDesdeModoYObjetivo(problema, modo, objetivo);
            const solicitud: SolicitudHmm = {
                problema: problemaResuelto,
                modelo: leerModelo(modelo),
                observaciones,
                modo,
                ...(modo === 'auto' ? { objetivo } : {}),
            };

            setCargando(true);
            const respuesta = await resolverHmm(solicitud);
            setEjecucion({ solicitud, respuesta });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo resolver el problema.');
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
                            <EditorModeloHmm
                                modelo={modelo}
                                onChange={cambiarModelo}
                                onCargarEjemplo={cargarEjemplo}
                            />
                            <div className="hmm-lateral">
                                <section className="panel hmm-panel hmm-entrada" aria-labelledby="hmm-datos">
                                    <h2 id="hmm-datos">Datos de entrada</h2>

                                    <label htmlFor="hmm-modo">Modo de resolución</label>
                                    <select
                                        id="hmm-modo"
                                        value={modo}
                                        onChange={evento => {
                                            setModo(evento.target.value as ModoHmm);
                                            limpiarResultado();
                                        }}
                                    >
                                        {modos.map(opcion => (
                                            <option key={opcion.id} value={opcion.id}>
                                                {opcion.etiqueta}
                                            </option>
                                        ))}
                                    </select>

                                    {modo === 'auto' && (
                                        <>
                                            <label htmlFor="hmm-objetivo">Objetivo</label>
                                            <select
                                                id="hmm-objetivo"
                                                value={objetivo}
                                                onChange={evento => {
                                                    setObjetivo(evento.target.value as ObjetivoHmm);
                                                    limpiarResultado();
                                                }}
                                            >
                                                {objetivos.map(opcion => (
                                                    <option key={opcion.id} value={opcion.id}>
                                                        {opcion.etiqueta}
                                                    </option>
                                                ))}
                                            </select>
                                        </>
                                    )}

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
                                        estados={ejecucion.solicitud.modelo?.estados ?? leerModelo(modelo).estados}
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