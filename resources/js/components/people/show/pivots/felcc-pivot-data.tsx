import Field from '@/components/ui/field';
import { Person } from '@/types/modules/people/people';
import { FELCCPivot } from '@/types/modules/people/pivots';

const FELCCPivotData = ({ person }: { person: Person<FELCCPivot> }) => {
    const snapshot = person.pivot.snapshot;
    return (
        <>
            {person.pivot.role == 'VICTIMA' && (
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
                            <Field.Value className="w-1/2 uppercase">
                                {snapshot ? (snapshot.is_disabled ? 'SÍ' : 'NO') : person.is_disabled ? 'SÍ' : 'NO'}
                            </Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">{''}</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{''}</Field.Value>
                        </Field>
                    </div>
                </>
            )}
            {person.pivot.role == 'SINDICADO' && (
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
};

export default FELCCPivotData;
