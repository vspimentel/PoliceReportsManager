import InputLabel from "@/components/ui/input-label";
import ToggleButton from "@/components/ui/toggle-button";
import { FELCCPivot, PersonDataForm } from "@/types/modules/people/people";
import { FELCCComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { useCallback } from "react";

export default function PivotFELCCForm({ setData, index, person }: { setData: React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>>, index: number, person: PersonDataForm<FELCCPivot> }) {

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        let name: string, value: string | File | undefined;
        if (e.target.type === 'file') {
            name = e.target.name;
            value = e.target.files?.[0];
        } else {
            value = e.target.value;
            name = e.target.name;
        }
        setData((data: any) => ({
            ...data,
            complement: {
                ...data.complement,
                people: data.complement.people.map((person: any, i: number) =>
                    i === index ?
                        {
                            ...person,
                            pivot: {
                                ...person.pivot,
                                [name]: value
                            }
                        }
                        : person
                ),
            },
        }));
    }, []);

    return (
        <div className='grid grid-cols-4 w-full gap-2'>
            <InputLabel>
                <InputLabel.Label htmlFor="temperance">Temperancia</InputLabel.Label>
                <ToggleButton
                    defaultSelected={person.pivot.temperance}
                    name="temperance"
                    onChange={(e) => {
                        handleChange(e, index);
                    }}
                >
                    <ToggleButton.Option text="Sobrio" value="Sobrio" />
                    <ToggleButton.Option text="Ebrio" value="Ebrio" />
                </ToggleButton>
            </InputLabel>
            <InputLabel>
                <InputLabel.Label htmlFor="victim_relation">Rel. con el sindicado</InputLabel.Label>
                <InputLabel.Field
                    type="text"
                    name="victim_relation"
                    onChange={(e) => {
                        handleChange(e, index);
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
                        handleChange(e, index);
                    }}
                >
                    <ToggleButton.Option text="No" value={false} />
                    <ToggleButton.Option text="Sí" value={true} />
                </ToggleButton>
            </InputLabel>
            <InputLabel>
                <InputLabel.Label htmlFor="disability">Discapacidad</InputLabel.Label>
                <InputLabel.Field
                    type="text"
                    name="disability"
                    onChange={(e) => {
                        handleChange(e, index);
                    }}
                    value={person.disability}
                />
            </InputLabel>
        </div>
    )
}