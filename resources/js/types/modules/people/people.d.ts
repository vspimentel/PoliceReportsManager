import { InputImage } from '@/types/components/images';
import { PageLink } from '@/types/components/pagination';
import { AnyComplement } from '../reports/complements';
import { Report } from '../reports/reports';
import { PersonUnit } from '../users/unit';

export type Person<T> = {
    id: number;
    birthday: string;
    ci: string;
    civil_status: string;
    deleted: boolean;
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
    photo: string;
    sex: string;
    snapshots: number;
    created_at: string;
    updated_at: string;
    pivot: T;
    reports: Report<AnyComplement>[];
    units: PersonUnit[];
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
    photo: InputImage | null;
    sex: string;
    pivot: T;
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

export type PeopleResponse = {
    data: PersonRow[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: PageLink[];
};

export type PeopleFilters = {
    prompt: string;
    age: [number, number];
    sex: 'HOMBRE' | 'MUJER' | 'AMBOS';
    page: number;
    sortBy: string;
    order: string;
};
