import { Report } from '@/types/modules/reports/reports';
import Field from '../../../ui/field';
import Section from '../../../ui/section';
import { FELCVComplement } from '@/types/modules/reports/complements';

const FELCVComplementData = ({ report }: { report: Report<FELCVComplement> }) => {
    return (
        <>
            <Section title={'Datos del caso de la FELCC'}>
                <Field>
                    <Field.Label className="w-1/4">Naturaleza del delito</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.nature}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">División</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.division}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Unidad de la FELCV</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.felcv_unit}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Tipo de violencia</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.violence_type}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Tipo de agresión</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.aggression_type}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Embarazo adolescente</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.teenage_pregnancy ? 'SÍ' : 'NO'}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Situación de los menores</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.minors_situation}</Field.Value>
                </Field>
            </Section>
        </>
    );
};

export default FELCVComplementData;
