import Field from '@/components/ui/field';
import { FELCCPivot, Person } from '@/types/modules/people/people';

export default function PivotFELCCData({ person }: { person: Person<FELCCPivot> }) {
    return (
        <>
            {person.pivot.role == 'Víctima' && (
                <>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Temperancia</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.temperance}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Rel. con el sindicado</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.victim_relation}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Discapacitado</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.is_disabled ? 'SÍ' : 'NO'}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">{''}</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{''}</Field.Value>
                        </Field>
                    </div>
                </>
            )}
            {person.pivot.role == 'Sindicado' && (
                <>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Temperancia</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.temperance}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Situación jurídica</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.legal_status}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Alias</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.alias}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Modus operandi</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.modus_operandi}</Field.Value>
                        </Field>
                    </div>
                </>
            )}
        </>
    );
}
