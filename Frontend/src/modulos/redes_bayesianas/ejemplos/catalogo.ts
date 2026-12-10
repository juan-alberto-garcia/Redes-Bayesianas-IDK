import type { RedBayes } from '../tipos/red';
import { convertirRedObed } from './convertirRedObed';
import { redesEjemplo } from './redesEjemplo';
import { redesM } from './redesM';
import { redesMaestro } from './redesMaestroOficial';

export type EjemploIdk = {
    id: string;
    titulo: string;
    descripcion: string;
    consulta: string;
    evidencias: Record<string, string>;
    red: RedBayes;
};

export const oficiales = redesMaestro.map(ejemplo => ({
    ...ejemplo,
    id: 'oficial-' + ejemplo.id,
}));

export const adicionales = [...redesEjemplo, ...redesM].map<EjemploIdk>(origen => {
    const red = convertirRedObed(origen);
    const evidencias: Record<string, string> = origen.id === 'lluvia_aspersor'
        ? { CespedMojado: 'Si' }
        : {};

    return {
        id: origen.id,
        titulo: origen.nombre,
        descripcion: origen.descripcion,
        consulta: red.nodos[0].id,
        evidencias,
        red,
    };
});

export const ejemploInicial = adicionales[0];
export const todosLosEjemplos = [...oficiales, ...adicionales];
