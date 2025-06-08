import InputAutocomplete from "@/components/ui/input-autocomplete";
import InputLabel from "@/components/ui/input-label";
import Section from "@/components/ui/section";
import { extractValueFromEvent } from "@/lib/utils/common";
import { FELCCComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { usePage } from "@inertiajs/react";
import { useCallback } from "react";

export default function ComplementFELCCForm({ complement, setData }: { complement: FELCCComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>> }) {
    const errors = usePage().props.errors as Record<string, string>;
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: ReportForm<FELCCComplementForm>) => ({
            ...data,
            complement: {
                ...data.complement,
                [name]: value,
            },
        }));
    }, []);

    return (
        <>
            <Section title="Datos del caso de la FELCC">
                <div className="grid grid-cols-16 gap-2">
                    <InputLabel className="col-span-6">
                        <InputLabel.Label htmlFor="complement.nature">Naturaleza del caso</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' error={!!errors.nature} name="nature" defaultValue={complement.nature} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="division">División</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' error={!!errors.division} name="division" defaultValue={complement.division} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="felcc_unit">Unidad policial FELCC</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' error={!!errors.felcc_unit} name="felcc_unit" defaultValue={complement.felcc_unit} onChange={handleChange} />
                    </InputLabel>
                </div>
                <div className="grid grid-cols-16 gap-2">
                    <InputLabel className="col-span-6">
                        <InputLabel.Label htmlFor="cause">Causas</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' error={!!errors.cause} name="cause" defaultValue={complement.cause} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="means">Medios utilizados</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="means"
                            error={!!errors.means}
                            defaultValue={complement.means}
                            onChange={handleChange}
                        />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="instrument">Instrumentos utilizados</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="instrument"
                            error={!!errors.instrument}
                            defaultValue={complement.instrument}
                            onChange={handleChange}
                        />
                    </InputLabel>
                </div>
                <InputLabel>
                    <InputLabel.Label htmlFor="death_cause">Causa de la muerte</InputLabel.Label>
                    <InputLabel.Field
                        type="text"
                        name="death_cause"
                        error={!!errors.death_cause}
                        defaultValue={complement.death_cause}
                        onChange={handleChange}
                    />
                </InputLabel>
                <InputLabel>
                    <InputLabel.Label htmlFor="trafficking_purpose">Fines de trata y tráfico</InputLabel.Label>
                    <InputLabel.Field
                        type="text"
                        name="trafficking_purpose"
                        error={!!errors.trafficking_purpose}
                        defaultValue={complement.trafficking_purpose}
                        onChange={handleChange}
                    />
                </InputLabel>
            </Section>
        </>
    )
}