import { FELCCPivot, FELCVPivot, Person } from '../people/people';

export type AnyComplement = FELCCComplement | FELCVComplement;

export type FELCCComplement = {
    id: number;
    cause: string;
    created_at: string;
    death_cause: string;
    deleted: boolean;
    division: string;
    felcc_unit: string;
    instrument: string;
    means: string;
    nature: string;
    trafficking_purpose: string;
    updated_at: string;
    people: Person<FELCCPivot>[];
};

export type FELCVComplement = {
    id: number;
    nature: string;
    people: Person<FELCVPivot>[];
};
