import { PageLink } from '@/components/ui/pagination';
import { AnyComplement } from '../reports/complements';
import { Report } from '../reports/reports';

export type Person<T> = {
    id: number;
    birthday: string;
    ci: string;
    civil_status: string;
    created_at: string;
    deleted: boolean;
    disability: string;
    education: string;
    grade: string;
    id: number;
    is_anonymous: boolean;
    is_disabled: boolean;
    is_military: boolean;
    military_branch: string;
    military_unit: string;
    name: string;
    nationality: string;
    occupation: string;
    photo: string;
    pivot: T;
    sex: string;
    created_at: string;
    updated_at: string;
    reports?: Report<AnyComplement>[];
    units?: string[];
};

export type PersonForm<T> = {
    id: number | string;
    birthday: string;
    ci: string;
    civil_status: string;
    disability: string;
    education: string;
    grade: string;
    is_anonymous: boolean;
    is_disabled: boolean;
    is_military: boolean;
    military_branch: string;
    military_unit: string;
    name: string;
    nationality: string;
    occupation: string;
    photo: InputImage?;
    sex: string;
    pivot: T;
};

type Snapshot = {
    birthday: string;
    ci: string;
    name: string;
    nationality: string;
    sex: string;
    photo: string;
    civil_status: string;
    disability: string;
    education: string;
    grade: string;
    is_anonymous: boolean;
    is_disabled: boolean;
    is_military: boolean;
    military_branch: string;
    military_unit: string;
    occupation: string;
    created_at: string;
    updated_at: string;
};

export type AnyPivot = {
    snapshot: Snapshot;
} & (FELCCPivot | FELCVPivot);

export type FELCCPivot = {
    snapshot: Snapshot;
    alias: string;
    legal_status: string;
    modus_operandi: string;
    role: 'VICTIMA' | 'SINDICADO';
    temperance: 'SOBRIO' | 'EBRIO';
    victim_relation: string;
};

export type FELCVPivot = {
    snapshot: Snapshot;
    legal_status: string;
    temperance: 'SOBRIO' | 'EBRIO';
    days_off: string;
    victim_relation: string;
    protection_given: boolean;
    cause: string;
    instrument: string;
    role: 'VICTIMA' | 'SINDICADO';
};

export type PersonRow = {
    id: number;
    photo: string;
    name: string;
    ci: string;
    birthday: string;
    sex: string;
    civil_status: string;
    nationality: string;
    occupation: string;
    reports: number;
};

export type PersonResponse = {
    data: PersonRow[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
};

export type PersonFilters = {
    prompt: string;
    age: [number, number];
    sex: 'HOMBRE' | 'MUJER' | 'AMBOS';
    page: number;
    sortBy: string;
    order: string;
};
