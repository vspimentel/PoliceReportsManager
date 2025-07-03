import InputAutocomplete from "@/components/ui/input-autocomplete";
import InputLabel from "@/components/ui/input-label";
import Section from "@/components/ui/section";
import ToggleButton from "@/components/ui/toggle-button";
import { extractValueFromEvent } from "@/lib/utils/common";
import { FELCVComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { usePage } from "@inertiajs/react";
import { useCallback } from "react";

export default function ComplementFELCVForm({ complement, setData }: { complement: FELCVComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<FELCVComplementForm>>> }) {
    const errors = usePage().props.errors as Record<string, string>;
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<FELCVComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                [name]: value,
            },
        }));
    }, []);

    return (
        <>
            <Section title="Datos del caso de la FELCV">
                <div className="grid grid-cols-16 gap-2">
                    <InputLabel className="col-span-6">
                        <InputLabel.Label htmlFor="nature">Naturaleza del caso</InputLabel.Label>
                        <InputAutocomplete route='felcv-complements' error={!!errors.nature} name="nature" defaultValue={complement.nature} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="division">División</InputLabel.Label>
                        <InputAutocomplete route='felcv-complements' error={!!errors.division} name="division" defaultValue={complement.division} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="felcv_unit">Unidad policial FELCV</InputLabel.Label>
                        <InputAutocomplete route='felcv-complements' error={!!errors.felcv_unit} name="felcv_unit" defaultValue={complement.felcv_unit} onChange={handleChange} />
                    </InputLabel>
                </div>
                <div className="grid grid-cols-16 gap-2">
                    <InputLabel className="col-span-6">
                        <InputLabel.Label htmlFor="violence_type">Tipo de violencia</InputLabel.Label>
                        <InputAutocomplete route='felcv-complements' error={!!errors.violence_type} name="violence_type" defaultValue={complement.violence_type} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="aggression_type">Tipo de agresión</InputLabel.Label>
                        <InputAutocomplete route='felcv-complements' error={!!errors.aggression_type} name="aggression_type" defaultValue={complement.aggression_type} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="felcv_unit">Embarazo adolescente por violación</InputLabel.Label>
                        <ToggleButton defaultSelected={complement.teenage_pregnancy} name="teenage_pregnancy" onChange={handleChange}>
                            <ToggleButton.Option text="NO" value={false} />
                            <ToggleButton.Option text="SÍ" value={true} />
                        </ToggleButton>
                    </InputLabel>
                </div>
                <InputLabel>
                    <InputLabel.Label htmlFor="minors_situation">Situación de los menores en caso de feminicidio</InputLabel.Label>
                    <InputLabel.Field
                        type="text"
                        name="minors_situation"
                        error={!!errors.minors_situation}
                        defaultValue={complement.minors_situation}
                        onChange={handleChange}
                    />
                </InputLabel>
            </Section>
        </>
    )
}