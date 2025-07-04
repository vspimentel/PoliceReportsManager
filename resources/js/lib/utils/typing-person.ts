import { AnyPivot, FELCCPivot, FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { v4 as uuidv4 } from 'uuid';

export function getPeopleForm(reportType: string, role: string): PersonDataForm<AnyPivot> {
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
    switch (reportType) {
        case 'felcc':
            return {
                ...person,
                pivot: {
                    alias: '',
                    legal_status: 'LIBRE',
                    modus_operandi: '',
                    role: role,
                    temperance: 'SOBRIO',
                    victim_relation: '',
                } as FELCCPivot,
            } as PersonDataForm<FELCCPivot>;
        case 'felcv':
            return {
                ...person,
                pivot: {
                    legal_status: '',
                    temperance: 'SOBRIO',
                    days_off: '',
                    victim_relation: '',
                    protection_given: false,
                    cause: '',
                    instrument: '',
                    role: role,
                } as FELCVPivot,
            } as PersonDataForm<FELCVPivot>;
        default:
            throw new Error(`Unknown reportType: ${reportType}`);
    }
}
