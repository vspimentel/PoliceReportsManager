import { AnyPivot, FELCCPivot, FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { AnyComplement, AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';

export function getComplementForm(reportType: string, complement: AnyComplement | null = null): AnyComplementForm {
    switch (reportType) {
        case 'FELCC': {
            const felccComplement = complement as FELCCComplementForm | null;
            return {
                cause: felccComplement?.cause ?? '',
                death_cause: felccComplement?.death_cause ?? '',
                division: felccComplement?.division ?? '',
                felcc_unit: felccComplement?.felcc_unit ?? '',
                instrument: felccComplement?.instrument ?? '',
                means: felccComplement?.means ?? '',
                nature: felccComplement?.nature ?? '',
                trafficking_purpose: felccComplement?.trafficking_purpose ?? '',
                people: felccComplement?.people
                    ? felccComplement?.people.map((person) => ({
                          ...person,
                          photo: person.photo
                              ? {
                                    filename: person.photo,
                                    type: 'existing',
                                }
                              : null,
                      }))
                    : ([getPeopleForm(reportType, 'Víctima'), getPeopleForm(reportType, 'Sindicado')] as PersonDataForm<FELCCPivot>[]),
            } as FELCCComplementForm;
        }
        case 'FELCV': {
            return {
                nature: '',
                people: [getPeopleForm(reportType, 'Víctima'), getPeopleForm(reportType, 'Sindicado')] as PersonDataForm<FELCVPivot>[],
            } as FELCVComplementForm;
        }
        default:
            throw new Error(`Unknown reportType: ${reportType}`);
    }
}

export function getPeopleForm(reportType: string, role: string): PersonDataForm<AnyPivot> {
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
