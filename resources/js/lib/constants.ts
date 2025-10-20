import { CarFront, Flame, Globe, House, LucideProps, ShieldBan, Target, TrafficCone, TreePine } from 'lucide-react';

export const APP_IMAGE_PATH = '/images/app';
export const DB_IMAGE_PATH = '/storage/database';
export const API_URL = '/api';

type ReportLabels = {
    name: string;
    type: string;
    plural: string;
    icon: React.ComponentType<LucideProps>;
};

export const REPORT_TYPES: Record<string, ReportLabels> = {
    felcc: {
        name: 'FELCC',
        type: 'Caso de FELCC',
        plural: 'Casos de FELCC',
        icon: ShieldBan,
    },
    felcv: {
        name: 'FELCV',
        type: 'Caso de FELCV',
        plural: 'Casos de FELCV',
        icon: House,
    },
    transit: {
        name: 'Tránsito',
        type: 'Caso de tránsito',
        plural: 'Casos de tránsito',
        icon: TrafficCone,
    },
    contravention: {
        name: 'Contravenciones',
        type: 'Contravención',
        plural: 'Contravenciones',
        icon: Target,
    },
    interpol: {
        name: 'Interpol',
        type: 'Caso de Interpol',
        plural: 'Casos de Interpol',
        icon: Globe,
    },
    pofoma: {
        name: 'POFOMA',
        type: 'Caso de POFOMA',
        plural: 'Casos de POFOMA',
        icon: TreePine,
    },
    diprove: {
        name: 'DIPROVE',
        type: 'Caso de DIPROVE',
        plural: 'Casos de DIPROVE',
        icon: CarFront,
    },
    firefighters: {
        name: 'Bomberos',
        type: 'Caso de bomberos',
        plural: 'Casos de bomberos',
        icon: Flame,
    },
};

type Distribution = {
    label: string;
};

export const GRAPH_DISTRIBUTIONS: Record<string, Distribution> = {
    yearly: { label: 'Anual' },
    monthly: { label: 'Mensual' },
    weekly: { label: 'Semanal' },
    daily: { label: 'Diario' },
    hourly: { label: 'Por Hora' },
};

export const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const DAYS_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
