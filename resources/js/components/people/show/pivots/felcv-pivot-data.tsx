import Field from '@/components/ui/field';
import { Person } from '@/types/modules/people/people';
import { FELCVPivot } from '@/types/modules/people/pivots';

const FELCVPivotData = ({ person }: { person: Person<FELCVPivot> }) => {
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
                            <Field.Label className="w-1/2">Días de impedimento</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.days_off} DÍAS</Field.Value>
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
                            <Field.Label className="w-1/2">Causa de la agresión</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.cause}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Instrumento usado</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.instrument}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Protección otorgada</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{person.pivot.protection_given ? 'SÍ' : 'NO'}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">{''}</Field.Label>
                            <Field.Value className="w-1/2 uppercase">{''}</Field.Value>
                        </Field>
                    </div>
                </>
            )}
        </>
    );
};

export default FELCVPivotData;
