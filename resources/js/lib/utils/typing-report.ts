import { Person, PersonForm } from '@/types/modules/people/people';
import { AnyPivot, FELCCPivot, FELCVPivot } from '@/types/modules/people/pivots';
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
            throw new Error(`Tipo de complemento desconocido: ${type}`);
    }
}

function formatUpdatedPerson(person: Person<AnyPivot>): PersonForm<AnyPivot> {
    const snapshot = person.pivot ? person.pivot.snapshot : null;
    console.log(person);
    return {
        id: person.id,
        birthday: snapshot ? snapshot.birthday : person.birthday,
        ci: snapshot ? snapshot.ci : person.ci,
        civil_status: snapshot ? snapshot.civil_status : person.civil_status,
        disability: snapshot ? snapshot.disability : person.disability,
        education: snapshot ? snapshot.education : person.education,
        grade: snapshot ? snapshot.grade : person.grade,
        is_anonymous: snapshot ? snapshot.is_anonymous : person.is_anonymous,
        is_disabled: snapshot ? snapshot.is_disabled : person.is_disabled,
        is_military: snapshot ? snapshot.is_military : person.is_military,
        military_branch: snapshot ? snapshot.military_branch : person.military_branch,
        military_unit: snapshot ? snapshot.military_unit : person.military_unit,
        name: snapshot ? snapshot.name : person.name,
        nationality: snapshot ? snapshot.nationality : person.nationality,
        occupation: snapshot ? snapshot.occupation : person.occupation,
        sex: snapshot ? snapshot.sex : person.sex,
        photo: (snapshot ? snapshot.photo : person.photo)
            ? {
                  filename: snapshot ? snapshot.photo : person.photo,
                  type: 'existing' as const,
              }
            : null,
        pivot: {
            ...person.pivot,
            temperance: person.pivot.temperance ?? 'SOBRIO',
        },
    };
}
