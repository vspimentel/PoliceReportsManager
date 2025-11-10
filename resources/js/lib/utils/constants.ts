import { CarFront, Flame, Globe, House, LucideProps, ShieldBan, Target, TrafficCone, TreePine } from 'lucide-react';
import { transparentize } from './common';

export const APP_IMAGE_PATH = '/images';
export const APP_DOCS_PATH = '/docs';
export const DB_IMAGE_PATH = '/storage/database';
export const API_URL = '/api';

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

export const CURRENCY_NAMES: Record<string, string> = {
    BOB: 'BOLIVIANOS',
    USD: 'DÓLARES',
    EUR: 'EUROS',
    GBP: 'LIBRAS',
    PEN: 'SOLES',
    ARS: 'PESOS ARGENTINOS',
    BRL: 'REALES',
    CLP: 'PESOS CHILENOS',
    COP: 'PESOS COLOMBIANOS',
    PYG: 'GUARANÍES',
    UYU: 'PESOS URUGUAYOS',
    VES: 'BOLÍVARES',
    MXN: 'PESOS MEXICANOS',
};

export const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const DAYS_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const PALLETTE = ['#32B347', '#E6002F', '#00E526', '#A82F48', '#498052', '#663942', '#4E5C50', '#766567'];

type RoleLabels = {
    name: string;
    permissions: string[];
};

export const ROLES: Record<string, RoleLabels> = {
    Operador: {
        name: 'Operador',
        permissions: ['reports.view', 'people.view'],
    },
    Oficial: {
        name: 'Oficial',
        permissions: ['reports.view', 'reports.create', 'reports.delete', 'people.view', 'people.edit'],
    },
    Comandante: {
        name: 'Comandante',
        permissions: ['reports.view', 'people.view', 'statistics.view', 'users.view'],
    },
    Administrador: {
        name: 'Administrador',
        permissions: [
            'reports.view',
            'reports.create',
            'reports.delete',
            'people.view',
            'people.edit',
            'statistics.view',
            'users.view',
            'users.create',
            'users.edit',
        ],
    },
};

type ModuleLabels = {
    name: string;
    actions: string[];
    temporal: string[];
};

export const MODULES: Record<string, ModuleLabels> = {
    reports: {
        name: 'Denuncias',
        actions: ['view', 'create', 'delete'],
        temporal: ['view', 'create', 'delete', 'update'],
    },
    people: {
        name: 'Perfiles',
        actions: ['view', 'update'],
        temporal: ['view', 'update'],
    },
    statistics: {
        name: 'Estadísticas',
        actions: ['view'],
        temporal: ['view'],
    },
    users: {
        name: 'Usuarios',
        actions: ['view', 'create', 'update'],
        temporal: ['view', 'create', 'update'],
    },
};

type ActionLabels = {
    name: string;
};

export const ACTIONS: Record<string, ActionLabels> = {
    create: { name: 'Crear' },
    view: { name: 'Ver' },
    update: { name: 'Editar' },
    delete: { name: 'Eliminar' },
};

type UnitLabels = {
    name: string;
    personnel: string;
};

export const UNITS: Record<string, UnitLabels> = {
    central: {
        name: 'Central',
        personnel: 'Personal de la Central',
    },
    felcc: {
        name: 'FELCC',
        personnel: 'Personal de la FELCC',
    },
    felcv: {
        name: 'FELCV',
        personnel: 'Personal de la FELCV',
    },
    transit: {
        name: 'Tránsito',
        personnel: 'Personal de Tránsito',
    },
    diprove: {
        name: 'DIPROVE',
        personnel: 'Personal de la DIPROVE',
    },
    pofoma: {
        name: 'POFOMA',
        personnel: 'Personal de la POFOMA',
    },
    firefighters: {
        name: 'Bomberos',
        personnel: 'Personal de los Bomberos',
    },
};

type ReportLabels = {
    name: string;
    type: string;
    plural: string;
    icon: React.ComponentType<LucideProps>;
    color: string;
    soft: string;
};

export const REPORT_TYPES: Record<string, ReportLabels> = {
    felcc: {
        name: 'FELCC',
        type: 'Caso de FELCC',
        plural: 'Casos de FELCC',
        icon: ShieldBan,
        color: PALLETTE[0],
        soft: transparentize(PALLETTE[0]),
    },
    felcv: {
        name: 'FELCV',
        type: 'Caso de FELCV',
        plural: 'Casos de FELCV',
        icon: House,
        color: PALLETTE[1],
        soft: transparentize(PALLETTE[1]),
    },
    transit: {
        name: 'Tránsito',
        type: 'Caso de tránsito',
        plural: 'Casos de tránsito',
        icon: TrafficCone,
        color: PALLETTE[2],
        soft: transparentize(PALLETTE[2]),
    },
    contravention: {
        name: 'Contravenciones',
        type: 'Contravención',
        plural: 'Contravenciones',
        icon: Target,
        color: PALLETTE[3],
        soft: transparentize(PALLETTE[3]),
    },
    interpol: {
        name: 'Interpol',
        type: 'Caso de Interpol',
        plural: 'Casos de Interpol',
        icon: Globe,
        color: PALLETTE[4],
        soft: transparentize(PALLETTE[4]),
    },
    pofoma: {
        name: 'POFOMA',
        type: 'Caso de POFOMA',
        plural: 'Casos de POFOMA',
        icon: TreePine,
        color: PALLETTE[5],
        soft: transparentize(PALLETTE[5]),
    },
    diprove: {
        name: 'DIPROVE',
        type: 'Caso de DIPROVE',
        plural: 'Casos de DIPROVE',
        icon: CarFront,
        color: PALLETTE[6],
        soft: transparentize(PALLETTE[6]),
    },
    firefighters: {
        name: 'Bomberos',
        type: 'Caso de bomberos',
        plural: 'Casos de bomberos',
        icon: Flame,
        color: PALLETTE[7],
        soft: transparentize(PALLETTE[7]),
    },
};
