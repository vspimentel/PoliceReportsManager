import { AnyPivot, FELCCPivot, FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { FELCCPropertyForm } from '@/types/modules/reports/additional';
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
                properties: felccComplement?.properties ?? [],
                people: felccComplement?.people
                    ? felccComplement?.people.map(formatUpdatedPerson)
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

function formatUpdatedPerson(person: any) {
    return {
        ...person,
        photo: person.photo
            ? {
                  filename: person.photo,
                  type: 'existing',
              }
            : null,
    };
}

export function getPeopleForm(reportType: string, role: string): PersonDataForm<AnyPivot> {
    const person = {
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
        case 'FELCC':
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
        case 'FELCV':
            return {
                ...person,
                pivot: {
                    legal_status: '',
                    role: role,
                } as FELCVPivot,
            } as PersonDataForm<FELCVPivot>;
        default:
            throw new Error(`Unknown reportType: ${reportType}`);
    }
}

export function getFELCCPropertyForm(type: 'VEHÍCULOS' | 'INMUEBLES' | 'DIVISAS' | 'OTROS'): FELCCPropertyForm {
    switch (type) {
        case 'VEHÍCULOS':
        case 'OTROS':
        case 'INMUEBLES':
            return {
                type: type,
                value: 0,
                description: '',
                plate: '',
                amount: null,
                car_type: '',
                currency: '',
            };
        case 'DIVISAS':
            return {
                type: type,
                value: 0,
                description: '',
                plate: '',
                amount: 0,
                car_type: '',
                currency: 'BOB',
            };
    }
}
