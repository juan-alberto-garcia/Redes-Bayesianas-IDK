import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResultadosHMM, type ResultadoHMM } from './ResultadosHMM';

const mockResultado: ResultadoHMM = {
  modeloId: 'hmm-test-01',
  algoritmo: 'viterbi',
  probabilidadTotal: 0.85,
  secuenciaOptima: ['Soleado', 'Lluvioso'],
  detallePasos: [
    { paso: 1, observacion: 'Caminar', estadoMasProbable: 'Soleado', probabilidad: 0.9 },
    { paso: 2, observacion: 'Limpiar', estadoMasProbable: 'Lluvioso', probabilidad: 0.8 },
  ],
  distribucionFinal: [
    { estado: 'Soleado', probabilidad: 0.25 },
    { estado: 'Lluvioso', probabilidad: 0.75 },
  ],
  tiempoEjecucionMs: 12,
};

describe('Vista ResultadosHMM - Pruebas de interfaz', () => {
  test('muestra mensaje cuando no hay resultados', () => {
    render(<ResultadosHMM resultado={null} />);
    expect(screen.getByText(/Aún no hay resultados/i)).toBeInTheDocument();
  });

  test('muestra estado de carga cuando cargando es true', () => {
    render(<ResultadosHMM resultado={null} cargando={true} />);
    expect(screen.getByText(/Calculando secuencia y probabilidades/i)).toBeInTheDocument();
  });

  test('muestra mensaje de error cuando existe error', () => {
    render(<ResultadosHMM resultado={null} error="Fallo de conexión" />);
    expect(screen.getByText(/Error al obtener resultados/i)).toBeInTheDocument();
    expect(screen.getByText(/Fallo de conexión/i)).toBeInTheDocument();
  });

  test('renderiza secuencia óptima, pasos y permite limpiar', () => {
    const onLimpiar = jest.fn(); // Cambia a vi.fn() si el proyecto usa Vitest
    render(<ResultadosHMM resultado={mockResultado} onLimpiar={onLimpiar} />);

    expect(screen.getByText('hmm-test-01')).toBeInTheDocument();
    expect(screen.getByText('Soleado')).toBeInTheDocument();
    expect(screen.getByText('Lluvioso')).toBeInTheDocument();
    expect(screen.getByText('Caminar')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /limpiar/i }));
    expect(onLimpiar).toHaveBeenCalledTimes(1);
  });
});
