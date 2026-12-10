
import { useCallback, useEffect, useMemo } from 'react';

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    MarkerType,
    Position,
    useNodesState,
    type Edge,
    type Node,
    type OnConnect,
    type OnNodeDrag
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';

import type { RedBayes } from '../tipos/red';
import './GrafoBayesiano.css';


// Posicion de un nodo
type Posicion = {
    x: number;
    y: number;
};


// Datos de un movimiento
type Movimiento = {
    id: string;
    posicion: Posicion;
};


// Propiedades recibidas desde App
type Propiedades = {
    red: RedBayes;

    seleccionado: string | null;

    onSeleccionar: (
        id: string | null
    ) => void;

    onConectar: (
        idPadre: string,
        idHijo: string
    ) => void;

    onDesconectar: (
        idPadre: string,
        idHijo: string
    ) => void;

    onMoverNodos: (
        movimientos: Movimiento[]
    ) => void;
};


// Reservar espacio para los controles al encuadrar la red.
const ajusteVistaGrafo = {
    padding: { top: '62px', right: '24px', bottom: '32px', left: '24px' }
} as const;

// Convertir nodos de la red al formato React Flow
function convertirNodos(red: RedBayes): Node[] {

    return red.nodos.map(nodo => ({
        id: nodo.id,

        // Nodo predeterminado
        type: 'default',

        // Posicion guardada
        position: {
            x: nodo.posicion.x,
            y: nodo.posicion.y
        },

        // Entrada por la izquierda
        targetPosition: Position.Left,

        // Salida por la derecha
        sourcePosition: Position.Right,

        // Texto mostrado
        ariaLabel: `${nodo.nombre} (${nodo.id})`,
        data: {
            label: (
                <span className="etiquetaNodoGrafo" title={`${nodo.nombre} (${nodo.id})`}>
                    <strong>{nodo.nombre}</strong>
                    <small>({nodo.id})</small>
                </span>
            )
        }
    }));
}


// Componente principal del editor grafico
export default function GrafoBayesiano({
    red,
    seleccionado,
    onSeleccionar,
    onConectar,
    onDesconectar,
    onMoverNodos
}: Propiedades) {

    // Estado local para mover nodos sin parpadeos
    const [
        nodos,
        setNodos,
        manejarCambiosNodos
    ] = useNodesState<Node>(
        convertirNodos(red)
    );


    // Sincronizar el grafo cuando cambia la red
    useEffect(() => {

        setNodos(actuales => {

            const anteriores = new Map(
                actuales.map(nodo => [
                    nodo.id,
                    nodo
                ])
            );

            return convertirNodos(red).map(nodo => {

                const anterior = anteriores.get(nodo.id);

                // Nodo nuevo
                if (!anterior) {
                    return nodo;
                }

                // Conservar seleccion y estado visual
                return {
                    ...anterior,
                    ...nodo,

                    selected: anterior.selected
                };
            });
        });

    }, [red.nodos, setNodos]);


    // Crear flechas desde las relaciones padre-hijo
    const conexiones = useMemo<Edge[]>(() => {

        return red.nodos.flatMap(nodo =>
            nodo.padres.map(idPadre => ({

                id: `conexion-${idPadre}-${nodo.id}`,

                // Nodo de origen
                source: idPadre,

                // Nodo de destino
                target: nodo.id,

                // Flecha curva
                type: 'default',

                // Estilo de la linea
                style: {
                    strokeWidth: 1.7
                },

                // Punta de la flecha
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: 'var(--acento)',
                    width: 16,
                    height: 16
                }
            }))
        );

    }, [red.nodos]);


    // Crear una conexion entre dos nodos
    const manejarConexion: OnConnect = useCallback(
        conexion => {

            if (
                conexion.source &&
                conexion.target
            ) {
                onConectar(
                    conexion.source,
                    conexion.target
                );
            }

        },
        [onConectar]
    );


    // Guardar posicion al terminar de arrastrar
    const terminarMovimiento: OnNodeDrag<Node> = useCallback(
        (_evento, nodo) => {

            onMoverNodos([
                {
                    id: nodo.id,

                    posicion: {
                        x: nodo.position.x,
                        y: nodo.position.y
                    }
                }
            ]);

        },
        [onMoverNodos]
    );


    const nodoActivo = red.nodos.find(nodo => nodo.id === seleccionado);

    return (
        <section className="panel editorGrafo">
            <header className="encabezadoGrafo">
                <div>
                    <h2>Editor gráfico</h2>
                    <p>
                        Arrastra para mover un nodo o unir una salida con una entrada.
                        Haz clic en una flecha para eliminar la relación.
                    </p>
                </div>
                <dl className="resumenGrafo">
                    <div>
                        <dt>Nodos</dt>
                        <dd>{nodos.length}</dd>
                    </div>
                    <div>
                        <dt>Relaciones</dt>
                        <dd>{conexiones.length}</dd>
                    </div>
                </dl>
            </header>

            {/* Lienzo del grafo */}
            <div className="lienzoGrafo">

                <ReactFlow

                    // Nodos y conexiones
                    nodes={nodos}
                    edges={conexiones}

                    // Movimiento fluido
                    onNodesChange={manejarCambiosNodos}

                    // Guardar posicion al soltar
                    onNodeDragStop={terminarMovimiento}

                    // Crear conexiones
                    onConnect={manejarConexion}

                    // Seleccionar nodo
                    onNodeClick={(_evento, nodo) => {
                        onSeleccionar(nodo.id);
                    }}

                    // Quitar seleccion
                    onPaneClick={() => {
                        onSeleccionar(null);
                    }}

                    // Eliminar relacion seleccionada
                    onEdgeClick={(_evento, conexion) => {
                        onDesconectar(
                            conexion.source,
                            conexion.target
                        );
                    }}

                    // Ajustar la vista inicial
                    fitView
                    fitViewOptions={ajusteVistaGrafo}

                    // Limites de zoom
                    minZoom={0.3}
                    maxZoom={2}

                    // Tema oscuro
                    colorMode="dark"

                    // No eliminar con teclado
                    deleteKeyCode={null}
                >

                    {/* Fondo cuadriculado */}
                    <Background
                        gap={22}
                        size={1.15}
                    />

                    {/* Controles de zoom */}
                    <Controls
                        showInteractive={false}
                        orientation="horizontal"
                        position="top-left"
                        fitViewOptions={ajusteVistaGrafo}
                    />

                    {/* Vista general de la red */}
                    <MiniMap
                        pannable
                        zoomable
                        bgColor="var(--superficie)"
                        style={{ width: 148, height: 92 }}
                        nodeColor={nodo => nodo.selected ? 'var(--acento)' : 'var(--borde-control)'}
                        nodeBorderRadius={6}
                        maskColor="rgba(8, 8, 10, 0.68)"
                        maskStrokeColor="var(--texto-tenue)"
                        maskStrokeWidth={1}
                    />

                </ReactFlow>

            </div>


            <footer className="pieGrafo">
                <ul className="leyendaGrafo" aria-label="Leyenda del grafo">
                    <li><span className="marcaPuertoGrafo" aria-hidden="true" />Entrada</li>
                    <li><span className="marcaPuertoGrafo marcaSalidaGrafo" aria-hidden="true" />Salida</li>
                    <li><span className="marcaRelacionGrafo" aria-hidden="true">→</span>Relación</li>
                </ul>
                {nodoActivo && (
                    <p className="detalleNodoGrafo">
                        Nodo seleccionado: <strong>{nodoActivo.nombre}</strong>
                    </p>
                )}
            </footer>
        </section>
    );
}
