export const APP_IMAGE_PATH = '/images/app';
export const DB_IMAGE_PATH = '/storage/database';
export const API_URL = '/api';

type ReportLabels = {
    name: string;
};

export const reportTypes: Record<string, ReportLabels> = {
    felcc: {
        name: 'Caso de la FELCC',
    },
    felcv: {
        name: 'Caso de la FELCV',
    },
    transit: {
        name: 'Caso de tránsito',
    },
    contravention: {
        name: 'Contravención',
    },
    interpol: {
        name: 'Caso de la Interpol',
    },
    pofoma: {
        name: 'Caso de la POFOMA',
    },
    diprove: {
        name: 'Caso de la DIPROVE',
    },
    firefigthers: {
        name: 'Caso de bomberos',
    },
};
