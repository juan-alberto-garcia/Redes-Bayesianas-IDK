import React from 'react';
import './ResultadosHMM.css';

export interface EstadoProbabilidad {
  estado: string;
  probabilidad: number;
}

export interface PasoSecuencia {
  paso: number;
  observacion: string;
  estadoMasProbable: string;
  probabilidad: number;
}

export interface ResultadoHMM {
  modeloId: string;
  algoritmo: 'viterbi' | 'forward-backward' | 'seleccion-automatica';
  probabilidadTotal: number;
  secuenciaOptima: string[];
  detallePasos: PasoSecuencia[];
  distribucionFinal: EstadoProbabilidad[];
  tiempoEjecucionMs?: number;
}

interface ResultadosHMMProps {
  resultado: ResultadoHMM | null;
  cargando?: boolean;
  error?: string | null;
  onLimpiar?: () => void;
}

export const ResultadosHMM: React.FC<ResultadosHMMProps> = ({
  resultado,
  cargando = false,
  error = null,
  onLimpiar,
}) => {
  if (cargando) {
    return (
      <section className="hmm-resultados-card" aria-busy="true">
        <p className="hmm-estado-texto">Calculando secuencia y probabilidades del modelo HMM...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="hmm-resultados-card hmm-error" role="alert">
        <h3>Error al obtener resultados</h3>
        <p>{error}</p>
      </section>
    );
  }

  if (!resultado) {
    return (
      <section className="hmm-resultados-card hmm-vacio">
        <p className="hmm-estado-texto">
          Aún no hay resultados. Ejecuta una consulta o selección en el modelo para visualizar la salida.
        </p>
      </section>
    );
  }

  return (
    <section className="hmm-resultados-card" aria-label="Resultados del Modelo Oculto de Markov">
      <header className="hmm-resultados-header">
        <div>
          <h2>Resultados de Selección HMM</h2>
          <span className="hmm-badge">{resultado.algoritmo}</span>
        </div>
        {onLimpiar && (
          <button type="button" className="hmm-btn-secundario" onClick={onLimpiar}>
            Limpiar
          </button>
        )}
      </header>

      <div className="hmm-metricas-grid">
        <div className="hmm-metrica">
          <span className="hmm-metrica-label">Modelo</span>
          <strong>{resultado.modeloId}</strong>
        </div>
        <div className="hmm-metrica">
          <span className="hmm-metrica-label">Probabilidad total</span>
          <strong>{(resultado.probabilidadTotal * 100).toFixed(2)}%</strong>
        </div>
        {resultado.tiempoEjecucionMs !== undefined && (
          <div className="hmm-metrica">
            <span className="hmm-metrica-label">Tiempo</span>
            <strong>{resultado.tiempoEjecucionMs} ms</strong>
          </div>
        )}
      </div>

      <div className="hmm-seccion">
        <h3>Secuencia de estados más probable</h3>
        <div className="hmm-secuencia-chips">
          {resultado.secuenciaOptima.map((estado, idx) => (
            <React.Fragment key={`${estado}-${idx}`}>
              <span className="hmm-chip-estado">{estado}</span>
              {idx < resultado.secuenciaOptima.length - 1 && (
                <span className="hmm-flecha" aria-hidden="true">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="hmm-seccion">
        <h3>Detalle por observación</h3>
        <div className="hmm-tabla-wrapper">
          <table className="hmm-tabla">
            <thead>
              <tr>
                <th>Paso</th>
                <th>Observación</th>
                <th>Estado seleccionado</th>
                <th>Probabilidad</th>
              </tr>
            </thead>
            <tbody>
              {resultado.detallePasos.map((item) => (
                <tr key={item.paso}>
                  <td>{item.paso}</td>
                  <td>{item.observacion}</td>
                  <td><strong>{item.estadoMasProbable}</strong></td>
                  <td>{(item.probabilidad * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="hmm-seccion">
        <h3>Distribución de probabilidad final</h3>
        <ul className="hmm-barras-lista">
          {resultado.distribucionFinal.map((dist) => {
            const porcentaje = Math.min(100, Math.max(0, dist.probabilidad * 100));
            return (
              <li key={dist.estado} className="hmm-barra-item">
                <div className="hmm-barra-info">
                  <span>{dist.estado}</span>
                  <span>{porcentaje.toFixed(2)}%</span>
                </div>
                <div className="hmm-barra-fondo">
                  <div
                    className="hmm-barra-relleno"
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default ResultadosHMM;
