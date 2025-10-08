import { AnyPivot, FELCCPivot, FELCVPivot, PersonForm } from '@/types/modules/people/people';
import { v4 as uuidv4 } from 'uuid';

export function getPeopleForm(reportType: string, role: string): PersonForm<AnyPivot> {
    const person = {
        id: uuidv4(),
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
        pivot: getPivotForm(reportType, role),
    } as PersonForm<AnyPivot>;
}

export function getPivotForm(reportType: string, role: string): AnyPivot {
    switch (reportType) {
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
            throw new Error(`Tipo de denuncia desconocido: ${reportType}`);
    }
}
