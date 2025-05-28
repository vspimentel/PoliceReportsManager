import InputAutocomplete from "@/components/ui/input-autocomplete";
import InputLabel from "@/components/ui/input-label";
import Section from "@/components/ui/section";
import { FELCCComplementForm } from "@/types/modules/reports/complements";
import { ReportForm } from "@/types/modules/reports/reports";
import { useCallback } from "react";

export default function ComplementFELCCForm({ complement, setData }: { complement: FELCCComplementForm, setData: React.Dispatch<React.SetStateAction<ReportForm<FELCCComplementForm>>> }) {

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        let name: string, value: string | File | undefined;
        if (e.target.type === 'file') {
            name = e.target.name;
            value = e.target.files?.[0];
        } else {
            value = e.target.value;
            name = e.target.name;
        }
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
                        <InputAutocomplete route='felcc-complements' name="nature" defaultValue={complement.nature} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="division">División</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' name="division" defaultValue={complement.division} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="felcc_unit">Unidad policial FELCC</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' name="felcc_unit" defaultValue={complement.felcc_unit} onChange={handleChange} />
                    </InputLabel>
                </div>
                <div className="grid grid-cols-16 gap-2">
                    <InputLabel className="col-span-6">
                        <InputLabel.Label htmlFor="cause">Causas</InputLabel.Label>
                        <InputAutocomplete route='felcc-complements' name="cause" defaultValue={complement.cause} onChange={handleChange} />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="means">Medios utilizados</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="means"
                            defaultValue={complement.means}
                            onChange={handleChange}
                        />
                    </InputLabel>
                    <InputLabel className="col-span-5">
                        <InputLabel.Label htmlFor="instrument">Instrumentos utilizados</InputLabel.Label>
                        <InputLabel.Field
                            type="text"
                            name="instrument"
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
                        defaultValue={complement.death_cause}
                        onChange={handleChange}
                    />
                </InputLabel>
                <InputLabel>
                    <InputLabel.Label htmlFor="trafficking_purpose">Fines de trata y tráfico</InputLabel.Label>
                    <InputLabel.Field
                        type="text"
                        name="trafficking_purpose"
                        defaultValue={complement.trafficking_purpose}
                        onChange={handleChange}
                    />
                </InputLabel>
            </Section>
        </>
    )
}