import { AnyPivot, FELCCPivot, FELCVPivot, PersonForm } from '@/types/modules/people/people';
import { AnyComplement, AnyComplementForm, FELCCComplementForm, FELCVComplementForm } from '@/types/modules/reports/complements';
import { getPeopleForm } from './typing-person';

export function getComplementForm(type: string, complement: AnyComplement | null = null): AnyComplementForm {
    switch (type) {
        case 'felcc': {
            const _complement = complement as FELCCComplementForm | null;
            return {
                cause: _complement?.cause ?? '',
                death_cause: _complement?.death_cause ?? '',
                division: _complement?.division ?? '',
                felcc_unit: _complement?.felcc_unit ?? '',
                instrument: _complement?.instrument ?? '',
                means: _complement?.means ?? '',
                nature: _complement?.nature ?? '',
                trafficking_purpose: _complement?.trafficking_purpose ?? '',
                properties: _complement?.properties ?? [],
                people: _complement?.people
                    ? _complement?.people.map(formatUpdatedPerson)
                    : ([getPeopleForm(type, 'VICTIMA'), getPeopleForm(type, 'SINDICADO')] as PersonForm<FELCCPivot>[]),
            } as FELCCComplementForm;
        }
        case 'felcv': {
            const _complement = complement as FELCVComplementForm | null;
            return {
                nature: _complement?.nature ?? '',
                division: _complement?.division ?? '',
                felcv_unit: _complement?.felcv_unit ?? '',
                aggression_type: _complement?.aggression_type ?? '',
                violence_type: _complement?.violence_type ?? '',
                minors_situation: _complement?.minors_situation ?? '',
                teenage_pregnancy: _complement?.teenage_pregnancy ?? false,
                people: _complement?.people
                    ? _complement?.people.map(formatUpdatedPerson)
                    : ([getPeopleForm(type, 'VICTIMA'), getPeopleForm(type, 'SINDICADO')] as PersonForm<FELCVPivot>[]),
            } as FELCVComplementForm;
        }
        default:
            throw new Error(`Unknown type: ${type}`);
    }
}

function formatUpdatedPerson(person: PersonForm<AnyPivot>): PersonForm<AnyPivot> {
    return {
        ...person,
        pivot: {
            ...person.pivot,
            temperance: person.pivot.temperance ?? 'SOBRIO',
        },
        photo: person.photo
            ? {
                  filename: person.photo,
                  type: 'existing',
              }
            : null,
    };
}
