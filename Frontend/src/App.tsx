
import { useState } from 'react';

import RedesBayesianas from './modulos/redes_bayesianas/RedesBayesianas';
import ModuloHmm from './modulos/hmm/ModuloHmm';
import { clienteApi } from './servicios/clienteApi';
import './App.css';

const modulos = [
    {
        id: 'bayes',
        nombre: 'Redes Bayesianas',
        icono: '∴',
        descripcion: 'Edita una red y calcula probabilidades con evidencias.',
    },
    {
        id: 'hmm',
        nombre: 'Modelos Ocultos de Markov',
        icono: '↝',
        descripcion: 'Calcula la probabilidad de las observaciones o deduce los estados ocultos.',
    },
] as const;

type Modulo = typeof modulos[number]['id'];

function App() {
    const [modulo, setModulo] = useState<Modulo | null>(null);
    const [abiertos, setAbiertos] = useState<Modulo[]>([]);

    function elegirModulo(destino: Modulo | null) {
        setModulo(destino);
        if (destino !== null) {
            setAbiertos(anteriores => anteriores.includes(destino) ? anteriores : [...anteriores, destino]);
        }
        window.scrollTo(0, 0);
    }

    return (
        <>
            <header className="barra-app">
                <div className="barra-app-contenido">
                    <button className="marca-app" type="button" aria-label="Redes Bayesianas IDK, inicio" onClick={() => elegirModulo(null)}>
                        <span className="marca-simbolo" aria-hidden="true">∴</span>
                        <span>Redes Bayesianas IDK</span>
                    </button>
                    {modulo !== null && (
                        <nav className="navegacion-modulos" aria-label="Módulos">
                            {modulos.map(opcion => (
                                <button
                                    key={opcion.id}
                                    type="button"
                                    aria-pressed={modulo === opcion.id}
                                    onClick={() => elegirModulo(opcion.id)}
                                >
                                    {opcion.nombre}
                                </button>
                            ))}
                        </nav>
                    )}
                </div>
            </header>

            {modulo === null && (
                <main className="aplicacion inicio-modulos">
                    <header className="portada-inicio">
                        <div className="portada-contenido">
                            <h1>Modelos probabilistas</h1>
                            <p>Configura modelos, incorpora evidencia y calcula probabilidades.</p>
                        </div>
                        <div className="portada-grafo" aria-hidden="true">
                            <span className="portada-enlace portada-enlace-superior" />
                            <span className="portada-enlace portada-enlace-inferior" />
                            <span className="portada-enlace portada-enlace-salida" />
                            <span className="portada-variable portada-variable-a">E</span>
                            <span className="portada-variable portada-variable-b">O</span>
                            <span className="portada-variable portada-variable-modelo">λ</span>
                            <span className="portada-variable portada-variable-salida">P(O | λ)</span>
                        </div>
                    </header>

                    <section className="portada-modulos" aria-labelledby="elegir-modulo">
                        <h2 id="elegir-modulo">Elige un módulo</h2>
                        <div className="selector-tarjetas">
                            {modulos.map(opcion => (
                                <button
                                    key={opcion.id}
                                    type="button"
                                    className="selector-tarjeta"
                                    aria-label={opcion.nombre}
                                    aria-describedby={'descripcion-' + opcion.id}
                                    onClick={() => elegirModulo(opcion.id)}
                                >
                                    <span className="modulo-iconos" aria-hidden="true">
                                        <span className="modulo-icono">{opcion.icono}</span>
                                        <span className="modulo-flecha">→</span>
                                    </span>
                                    <strong>{opcion.nombre}</strong>
                                    <span id={'descripcion-' + opcion.id}>{opcion.descripcion}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                </main>
            )}

            {abiertos.includes('bayes') && (
                <div hidden={modulo !== 'bayes'}>
                    <RedesBayesianas />
                </div>
            )}

            {abiertos.includes('hmm') && (
                <div hidden={modulo !== 'hmm'}>
                    <ModuloHmm resolverHmm={clienteApi.resolverHmm} />
                </div>
            )}
        </>
    );
}

export default App;
