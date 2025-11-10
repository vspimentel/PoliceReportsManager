import { Person, PersonForm } from '../people/people';
import { FELCCPivot, FELCVPivot } from '../people/pivots';
import { FELCCProperty, FELCCPropertyForm } from './additional';

export type AnyComplement = FELCCComplement | FELCVComplement;
export type AnyComplementForm = FELCCComplementForm | FELCVComplementForm;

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
    properties: FELCCProperty[];
};

export type FELCCComplementForm = {
    cause: string;
    death_cause: string;
    division: string;
    felcc_unit: string;
    instrument: string;
    means: string;
    nature: string;
    trafficking_purpose: string;
    people: PersonForm<FELCCPivot>[];
    properties: FELCCPropertyForm[];
};

export type FELCVComplement = {
    id: number;
    nature: string;
    division: string;
    felcv_unit: string;
    aggression_type: string;
    violence_type: string;
    minors_situation: string;
    teenage_pregnancy: boolean;
    people: Person<FELCVPivot>[];
};

export type FELCVComplementForm = {
    nature: string;
    division: string;
    felcv_unit: string;
    aggression_type: string;
    violence_type: string;
    minors_situation: string;
    teenage_pregnancy: boolean;
    people: PersonForm<FELCVPivot>[];
};
