import { PersonForm } from '@/types/modules/people/people';
import { AnyPivot, FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';
import { v4 as getId } from 'uuid';

export function getPeopleForm(unit: string, role: string): PersonForm<AnyPivot> {
    const person = {
        id: getId(),
        birthday: '',
        ci: '',
        civil_status: 'SOLTERO',
        disability: 'NINGUNA',
        education: '',
        grade: '',
        is_anonymous: false,
        is_disabled: false,
        is_military: false,
        military_branch: '',
        military_unit: '',
        name: '',
        nationality: '',
        occupation: '',
        photo: null,
        sex: 'HOMBRE',
    };
    return {
        ...person,
        pivot: getPivotForm(unit, role),
    } as PersonForm<AnyPivot>;
}

export function getPivotForm(unit: string, role: string): AnyPivot {
    switch (unit) {
        case 'felcc':
            return {
                alias: '',
                legal_status: 'LIBRE',
                modus_operandi: '',
                role: role,
                temperance: 'SOBRIO',
                victim_relation: '',
            } as FELCCPivot;
        case 'felcv':
            return {
                legal_status: '',
                temperance: 'SOBRIO',
                days_off: '',
                victim_relation: '',
                protection_given: false,
                cause: '',
                instrument: '',
                role: role,
            } as FELCVPivot;
        default:
            throw new Error(`Unidad desconocida: ${unit}`);
    }
}
