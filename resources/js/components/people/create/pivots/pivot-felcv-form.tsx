import InputLabel from '@/components/ui/input-label';
import Select from '@/components/ui/select';
import ToggleButton from '@/components/ui/toggle-button';
import { useReportContext } from '@/lib/hooks/use-report-context';
import { extractValueFromEvent } from '@/lib/utils/common';
import { PersonForm } from '@/types/modules/people/people';
import { FELCVPivot } from '@/types/modules/people/pivots';
import { FELCVComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { SetDataAction, usePage } from '@inertiajs/react';
import { useCallback } from 'react';

const PivotFELCVForm = ({ index, id, person }: { index: number | string; id: number | string; person: PersonForm<FELCVPivot> }) => {
    const errors = usePage().props.errors as Record<string, string>;

    const { setReport } = useReportContext() as {
        setReport: SetDataAction<ReportForm<FELCVComplementForm>>;
    };

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, id: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setReport((data: any) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) =>
                    person.id === id
                        ? {
                              ...person,
                              pivot: {
                                  ...person.pivot,
                                  [name]: value,
                              },
                          }
                        : person,
                ),
            },
        }));
    }, []);

    return (
        <>
            {person.pivot.role === 'VICTIMA' && (
                <div className="grid w-full grid-cols-4 gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="temperance">Temperancia</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.pivot.temperance?.toUpperCase()}
                            name="temperance"
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                        >
                            <ToggleButton.Option text="SOBRIO" value="SOBRIO" />
                            <ToggleButton.Option text="EBRIO" value="EBRIO" />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="victim_relation">Rel. con el sindicado</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="victim_relation"
                            error={!!errors[`victim_relation_${index}`]}
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                            value={person.pivot.victim_relation}
                        />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="is_disabled">Discapacitado</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.is_disabled}
                            name="is_disabled"
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                        >
                            <ToggleButton.Option text="NO" value={false} />
                            <ToggleButton.Option text="SÍ" value={true} />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="disability">Días de impedimento</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="days_off"
                            error={!!errors[`days_off_${index}`]}
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                            value={person.pivot.days_off}
                        />
                    </InputLabel>
                </div>
            )}
            {person.pivot.role === 'SINDICADO' && (
                <div className="grid w-full grid-cols-4 gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="temperance">Temperancia</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.pivot.temperance?.toUpperCase()}
                            name="temperance"
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                        >
                            <ToggleButton.Option text="SOBRIO" value="SOBRIO" />
                            <ToggleButton.Option text="EBRIO" value="EBRIO" />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="legal_status">Situación jurídica</InputLabel.Label>
                        <Select
                            value={person.pivot.legal_status}
                            name="legal_status"
                            error={!!errors[`legal_status_${index}`]}
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                        >
                            <Select.Option value="LIBRE">LIBRE</Select.Option>
                            <Select.Option value="APREHENDIDO">APREHENDIDO</Select.Option>
                            <Select.Option value="RETENCIÓN PREVENTIVA">RETENCIÓN PREVENTIVA</Select.Option>
                        </Select>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="cause">Causa de la agresión</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="cause"
                            error={!!errors[`cause_${index}`]}
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                            value={person.pivot.cause}
                        />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="instrument">Instrumento usado</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="instrument"
                            error={!!errors[`instrument_${index}`]}
                            onChange={(e) => {
                                handleChange(e, id);
                            }}
                            value={person.pivot.instrument}
                        />
                    </InputLabel>
                </div>
            )}
        </>
    );
};

export default PivotFELCVForm;
