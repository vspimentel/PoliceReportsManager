import { FELCCPivot, FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { FELCCComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';

export function getComplementForm(reportType: string) {
    switch (reportType) {
        case 'FELCC':
            return {
                cause: '',
                death_cause: '',
                division: '',
                felcc_unit: '',
                instrument: '',
                means: '',
                nature: '',
                trafficking_purpose: '',
                people: [getPeopleForm(reportType, 'Víctima'), getPeopleForm(reportType, 'Sindicado')] as PersonDataForm<FELCCPivot>[],
            } as FELCCComplementForm;
        case 'FELCV':
            return {
                nature: '',
                people: [getPeopleForm(reportType, 'Víctima'), getPeopleForm(reportType, 'Sindicado')] as PersonDataForm<FELCVPivot>[],
            } as FELCVComplementForm;
    }
}

export function getPeopleForm(reportType: string, role: string): PersonDataForm<FELCCPivot | FELCVPivot> {
    switch (reportType) {
        case 'FELCC':
            return {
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
                pivot: {
                    alias: '',
                    legal_status: 'LIBRE',
                    modus_operandi: '',
                    role: role,
                    temperance: 'SOBRIO',
                    victim_relation: '',
                } as FELCCPivot,
            } as PersonDataForm<FELCCPivot>;
        case 'FELCV':
            return {
                birthday: '',
                ci: '',
                civil_status: '',
                disability: '',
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
                pivot: {
                    legal_status: '',
                    role: role,
                } as FELCVPivot,
            } as PersonDataForm<FELCVPivot>;
        default:
            throw new Error(`Unknown reportType: ${reportType}`);
    }
}
