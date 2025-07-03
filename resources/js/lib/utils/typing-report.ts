import { FELCCPivot, FELCVPivot, PersonDataForm } from '@/types/modules/people/people';
import { AnyComplement, AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';
import { getPeopleForm } from './typing-person';

export function getComplementForm(reportType: string, complement: AnyComplement | null = null): AnyComplementForm {
    switch (reportType) {
        case 'felcc': {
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
                    : ([getPeopleForm(reportType, 'VICTIMA'), getPeopleForm(reportType, 'SINDICADO')] as PersonDataForm<FELCCPivot>[]),
            } as FELCCComplementForm;
        }
        case 'felcv': {
            const felcvComplement = complement as FELCVComplementForm | null;
            return {
                nature: felcvComplement?.nature ?? '',
                division: felcvComplement?.division ?? '',
                felcv_unit: felcvComplement?.felcv_unit ?? '',
                aggression_type: felcvComplement?.aggression_type ?? '',
                violence_type: felcvComplement?.violence_type ?? '',
                minors_situation: felcvComplement?.minors_situation ?? '',
                teenage_pregnancy: felcvComplement?.teenage_pregnancy ?? false,
                people: felcvComplement?.people
                    ? felcvComplement?.people.map(formatUpdatedPerson)
                    : ([getPeopleForm(reportType, 'VICTIMA'), getPeopleForm(reportType, 'SINDICADO')] as PersonDataForm<FELCVPivot>[]),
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
