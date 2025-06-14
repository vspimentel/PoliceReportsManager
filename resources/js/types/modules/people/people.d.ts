export type Person<T> = {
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
    updated_at: string;
};

export type PersonDataForm<T> = {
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

export type AnyPivot = FELCCPivot | FELCVPivot;

export type FELCCPivot = {
    alias: string;
    legal_status: string;
    modus_operandi: string;
    role: string;
    temperance: string;
    victim_relation: string;
};

export type FELCVPivot = {
    legal_status: string;
    role: string;
};
