import Table from '@/components/ui/table';
import { countArrayWhere, sumArrayWhere } from '@/lib/utils/common';
import { CURRENCY_NAMES } from '@/lib/utils/constants';
import { FELCCProperty } from '@/types/modules/reports/additional';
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
                <Field>
                    <Field.Label className="w-1/4">Causa de muerte</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.death_cause}</Field.Value>
                </Field>
                <Field>
                    <Field.Label className="w-1/4">Fines de trata y tráfico</Field.Label>
                    <Field.Value className="w-3/4 uppercase">{report.complement.trafficking_purpose}</Field.Value>
                </Field>
            </Section>
            {report.complement.properties.length > 0 && (
                <Section title={'Bienes y Divisas Secuestrados'}>
                    {report.complement.properties.map((property: FELCCProperty) => (
                        <div className="grid grid-cols-3 gap-1" key={property.id}>
                            {property.type == 'OTROS' && (
                                <>
                                    <Field className="col-span-2">
                                        <Field.Label className="w-1/4">Otro</Field.Label>
                                        <Field.Value className="w-3/4 uppercase">{property.description}</Field.Value>
                                    </Field>
                                    <Field>
                                        <Field.Label className="w-1/2">Valor (Bs.)</Field.Label>
                                        <Field.Value className="w-1/2">{property.value != 0 ? property.value : 'N/A'}</Field.Value>
                                    </Field>
                                </>
                            )}
                            {property.type == 'INMUEBLES' && (
                                <>
                                    <Field className="col-span-2">
                                        <Field.Label className="w-1/4">Inmueble</Field.Label>
                                        <Field.Value className="w-3/4 uppercase">{property.description}</Field.Value>
                                    </Field>
                                    <Field>
                                        <Field.Label className="w-1/2">Valor (Bs.)</Field.Label>
                                        <Field.Value className="w-1/2">{property.value != 0 ? property.value : 'N/A'}</Field.Value>
                                    </Field>
                                </>
                            )}
                            {property.type == 'VEHÍCULOS' && (
                                <>
                                    <div className="col-span-2 flex">
                                        <Field>
                                            <Field.Label className="w-1/2">Vehículo</Field.Label>
                                            <Field.Value className="w-1/2 uppercase">{property.car_type}</Field.Value>
                                        </Field>
                                        <Field>
                                            <Field.Label className="w-1/2">Matrícula</Field.Label>
                                            <Field.Value className="w-1/2 uppercase">{property.plate}</Field.Value>
                                        </Field>
                                    </div>
                                    <Field>
                                        <Field.Label className="w-1/2">Valor (Bs.)</Field.Label>
                                        <Field.Value className="w-1/2">{property.value != 0 ? property.value : 'N/A'}</Field.Value>
                                    </Field>
                                </>
                            )}
                            {property.type == 'DIVISAS' && (
                                <>
                                    <div className="col-span-2 flex">
                                        <Field>
                                            <Field.Label className="w-1/2">Divisa</Field.Label>
                                            <Field.Value className="w-1/2 uppercase">{CURRENCY_NAMES[property.currency]}</Field.Value>
                                        </Field>
                                        <Field>
                                            <Field.Label className="w-1/2">Monto</Field.Label>
                                            <Field.Value className="w-1/2 uppercase">
                                                {property.amount} {property.currency}
                                            </Field.Value>
                                        </Field>
                                    </div>
                                    <Field>
                                        <Field.Label className="w-1/2">Valor (Bs.)</Field.Label>
                                        <Field.Value className="w-1/2">{property.value != 0 ? property.value : 'N/A'}</Field.Value>
                                    </Field>
                                </>
                            )}
                        </div>
                    ))}
                    <Table>
                        <Table.Header>
                            <Table.HeaderCell>{''}</Table.HeaderCell>
                            <Table.HeaderCell>Divisas</Table.HeaderCell>
                            <Table.HeaderCell>Vehículos</Table.HeaderCell>
                            <Table.HeaderCell>Inmuebles</Table.HeaderCell>
                            <Table.HeaderCell>Otros</Table.HeaderCell>
                            <Table.HeaderCell>Total</Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            <Table.Row>
                                <Table.HeaderCell>Cantidad</Table.HeaderCell>
                                <Table.BodyCell>{countArrayWhere(report.complement.properties, (item) => item.type === 'DIVISAS')}</Table.BodyCell>
                                <Table.BodyCell>{countArrayWhere(report.complement.properties, (item) => item.type === 'VEHÍCULOS')}</Table.BodyCell>
                                <Table.BodyCell>{countArrayWhere(report.complement.properties, (item) => item.type === 'INMUEBLES')}</Table.BodyCell>
                                <Table.BodyCell>{countArrayWhere(report.complement.properties, (item) => item.type === 'OTROS')}</Table.BodyCell>
                                <Table.BodyCell>{countArrayWhere(report.complement.properties, (_) => true)}</Table.BodyCell>
                            </Table.Row>
                            <Table.Row>
                                <Table.HeaderCell>Valor</Table.HeaderCell>
                                <Table.BodyCell>
                                    {sumArrayWhere(report.complement.properties, (item) => item.type === 'DIVISAS', 'value')}
                                </Table.BodyCell>
                                <Table.BodyCell>
                                    {sumArrayWhere(report.complement.properties, (item) => item.type === 'VEHÍCULOS', 'value')}
                                </Table.BodyCell>
                                <Table.BodyCell>
                                    {sumArrayWhere(report.complement.properties, (item) => item.type === 'INMUEBLES', 'value')}
                                </Table.BodyCell>
                                <Table.BodyCell>
                                    {sumArrayWhere(report.complement.properties, (item) => item.type === 'OTROS', 'value')}
                                </Table.BodyCell>
                                <Table.BodyCell>{sumArrayWhere(report.complement.properties, (_) => true, 'value')}</Table.BodyCell>
                            </Table.Row>
                        </Table.Body>
                    </Table>
                </Section>
            )}
        </>
    );
};

export default FELCCComplementData;
