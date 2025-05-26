import { calculateAge, formatDate } from '@/lib/utils/common';
import { AnyPivot, Person } from '@/types/modules/people/people';
import Field from '../ui/field';
import Picture from './picture';

export default function PersonData({ person }: { person: Person<AnyPivot> }) {
    return (
        <div className="flex w-full gap-1">
            <Picture person={person} />
            <div className="flex flex-1 flex-col gap-2">
                <Field>
                    <Field.Label className="w-1/4">Nombre</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{person.name}</Field.Value>
                </Field>
                <div className="grid grid-cols-2 gap-1">
                    <Field>
                        <Field.Label className="w-1/2">Cédula de identidad</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.ci}</Field.Value>
                    </Field>
                    <Field>
                        <Field.Label className="w-1/2">Sexo</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.sex}</Field.Value>
                    </Field>
                </div>
                <div className="grid grid-cols-2 gap-1">
                    <Field>
                        <Field.Label className="w-1/2">Fecha de nac.</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{formatDate(person.birthday)}</Field.Value>
                    </Field>
                    <Field>
                        <Field.Label className="w-1/2">Edad</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{calculateAge(person.birthday)} AÑOS</Field.Value>
                    </Field>
                </div>
                <div className="grid grid-cols-2 gap-1">
                    <Field>
                        <Field.Label className="w-1/2">Nacionalidad</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.nationality}</Field.Value>
                    </Field>
                    <Field>
                        <Field.Label className="w-1/2">Estado Civil</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.civil_status}</Field.Value>
                    </Field>
                </div>
                <div className="grid grid-cols-2 gap-1">
                    <Field>
                        <Field.Label className="w-1/2">Instrucción</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.education}</Field.Value>
                    </Field>
                    <Field>
                        <Field.Label className="w-1/2">Ocupación</Field.Label>
                        <Field.Value className="w-1/2 uppercase">{person.occupation}</Field.Value>
                    </Field>
                </div>
            </div>
        </div>
    );
}
