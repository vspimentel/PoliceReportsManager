export const APP_IMAGE_PATH = '/images/app';
export const DB_IMAGE_PATH = '/storage/database';
export const API_URL = '/api';

type ReportLabels = {
    name: string;
    type: string;
    plural: string;
};

export const REPORT_TYPES: Record<string, ReportLabels> = {
    felcc: {
        name: 'FELCC',
        type: 'Caso de la FELCC',
        plural: 'Casos de la FELCC',
    },
    felcv: {
        name: 'FELCV',
        type: 'Caso de la FELCV',
        plural: 'Casos de la FELCV',
    },
    transit: {
        name: 'Tránsito',
        type: 'Caso de tránsito',
        plural: 'Casos de tránsito',
    },
    contravention: {
        name: 'Contravenciones',
        type: 'Contravención',
        plural: 'Contravenciones',
    },
    interpol: {
        name: 'Interpol',
        type: 'Caso de la Interpol',
        plural: 'Casos de la Interpol',
    },
    pofoma: {
        name: 'POFOMA',
        type: 'Caso de la POFOMA',
        plural: 'Casos de la POFOMA',
    },
    diprove: {
        name: 'DIPROVE',
        type: 'Caso de la DIPROVE',
        plural: 'Casos de la DIPROVE',
    },
    firefighters: {
        name: 'Bomberos',
        type: 'Caso de bomberos',
        plural: 'Casos de bomberos',
    },
};
