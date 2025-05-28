import { FELCCComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import Field from '../../../ui/field';
import Section from '../../../ui/section';

const FELCCComplementData = ({ report }: { report: Report<FELCCComplement> }) => {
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
                    <Field.Label className="w-1/4">Unidad de la FELCC</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.felcc_unit}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Causa</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.cause}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Medios usados</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.means}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Instrumento usado</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.instrument}</Field.Value>
                </Field>
            </Section>
        </>
    );
};

export default FELCCComplementData;
