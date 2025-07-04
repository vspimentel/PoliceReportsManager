import InputLabel from '@/components/ui/input-label';
import Select from '@/components/ui/select';
import ToggleButton from '@/components/ui/toggle-button';
import { extractValueFromEvent } from '@/lib/utils/common';
import { FELCCPivot, PersonDataForm } from '@/types/modules/people/people';
import { FELCCComplementForm } from '@/types/modules/reports/complements';
import { ReportForm } from '@/types/modules/reports/reports';
import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';

export default function PivotFELCCForm({
    setData,
    index,
    person,
}: {
    setData: React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>;
    index: number | string;
    person: PersonDataForm<FELCCPivot>;
}) {
    const errors = usePage().props.errors as Record<string, string>;
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number | string) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: any) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any) =>
                    person.id === index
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
                                handleChange(e, index);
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
                                handleChange(e, index);
                            }}
                            defaultValue={person.pivot.victim_relation}
                        />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="is_disabled">Discapacitado</InputLabel.Label>
                        <ToggleButton
                            defaultSelected={person.is_disabled}
                            name="is_disabled"
                            onChange={(e) => {
                                handleChange(e, index);
                            }}
                        >
                            <ToggleButton.Option text="NO" value={false} />
                            <ToggleButton.Option text="SÍ" value={true} />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="disability">Discapacidad</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="disability"
                            error={!!errors[`disability_${index}`]}
                            onChange={(e) => {
                                handleChange(e, index);
                            }}
                            defaultValue={person.disability}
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
                                handleChange(e, index);
                            }}
                        >
                            <ToggleButton.Option text="SOBRIO" value="SOBRIO" />
                            <ToggleButton.Option text="EBRIO" value="EBRIO" />
                        </ToggleButton>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="legal_status">Situación jurídica</InputLabel.Label>
                        <Select
                            defaultValue={person.pivot.legal_status}
                            name="legal_status"
                            error={!!errors[`legal_status_${index}`]}
                            onChange={(e) => {
                                handleChange(e, index);
                            }}
                        >
                            <Select.Option value="LIBRE">LIBRE</Select.Option>
                            <Select.Option value="APREHENDIDO">APREHENDIDO</Select.Option>
                            <Select.Option value="RETENCIÓN PREVENTIVA">RETENCIÓN PREVENTIVA</Select.Option>
                        </Select>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="alias">Alias</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="alias"
                            error={!!errors[`victim_relation_${index}`]}
                            onChange={(e) => {
                                handleChange(e, index);
                            }}
                            defaultValue={person.pivot.alias}
                        />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="modus_operandi">Modus operandi</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="modus_operandi"
                            error={!!errors[`modus_operandi_${index}`]}
                            onChange={(e) => {
                                handleChange(e, index);
                            }}
                            defaultValue={person.pivot.modus_operandi}
                        />
                    </InputLabel>
                </div>
            )}
        </>
    );
}
