import type { ModoHmm, ObjetivoHmm, ProblemaHmm } from './tipos';

export type TarjetaHmm = Exclude<ProblemaHmm, 'backward'>;

export const objetivoDeTarjeta = {
    evaluacion: 'probabilidad_secuencia',
    decodificacion: 'secuencia_estados',
} as const satisfies Record<TarjetaHmm, ObjetivoHmm>;

const problemaDeObjetivo = {
    probabilidad_secuencia: 'evaluacion',
    secuencia_estados: 'decodificacion',
    backward: 'backward',
} as const satisfies Record<ObjetivoHmm, ProblemaHmm>;

export function resolverSeleccion(modo: ModoHmm, objetivo: ObjetivoHmm) {
    const problema = modo === 'auto' ? problemaDeObjetivo[objetivo] : modo;
    const tarjeta = problema === 'decodificacion' ? 'decodificacion' : 'evaluacion';
    return { problema, tarjeta };
}
