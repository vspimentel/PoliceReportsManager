import { Snapshot } from './snapshot';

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
