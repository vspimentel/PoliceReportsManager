import { Gallery } from '@/components/gallery';
import GoogleMap from '@/components/maps/google-map';
import PersonData from '@/components/people/person-data';
import FELCCData from '@/components/reports/felcc-complement-data';
import Field from '@/components/ui/field';
import FieldCol from '@/components/ui/field-col';
import Section from '@/components/ui/section';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { DB_IMAGE_PATH } from '@/lib/constants';
import { formatDateTime } from '@/lib/utils';
import { AnyComplement, FELCCComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';

export default function Show({ report }: { report: Report<AnyComplement> }) {
    const marker = {
        lat: parseFloat(report.lat),
        lng: parseFloat(report.lng),
    };

    const images = report.images.map((image) => ({
        src: `${DB_IMAGE_PATH}/${image.filename}`,
        width: image.width,
        height: image.height,
    }));

    return (
        <AppLayout title="Denuncia" page="reports">
            <AppLayout.Sidebar>
                <div></div>
            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                    <div className="font-inria text-3xl">Denuncia N° {report.report_code}</div>
                    <Section title={'Datos temporales'}>
                        <div className="grid grid-cols-2 gap-1">
                            <Field>
                                <Field.Label className="w-1/2">Fecha y hora de denuncia</Field.Label>
                                <Field.Value className="w-1/2">{formatDateTime(report.report_datetime)}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Fecha y hora del hecho</Field.Label>
                                <Field.Value className="w-1/2">{formatDateTime(report.event_datetime)}</Field.Value>
                            </Field>
                        </div>
                    </Section>
                    <Section title={'Datos georeferenciales'}>
                        <div className="border-primary-900 relative aspect-5/2 w-full border">
                            <div className="bg-primary-500 absolute top-2 left-2 z-10 p-2 text-sm drop-shadow-md">
                                Lat: {report.lat} - Lng: {report.lng}
                            </div>
                            <GoogleMap showInfoWindows={false} markersData={[marker]} />
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                            <Field>
                                <Field.Label className="w-1/2">Departamento</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.department}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Provincia</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.province}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Municipio</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.municipality}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Zona</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.zone}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Calle/Avenida</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.street}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Lugar</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.place}</Field.Value>
                            </Field>
                        </div>
                    </Section>
                    {report.report_class === 'felcc_report' && <FELCCData report={report as Report<FELCCComplement>} />}
                    <Section title={'Delitos conexos'}>
                        <Table>
                            <Table.Header>
                                <Table.HeaderCell>Código</Table.HeaderCell>
                                <Table.HeaderCell>Fecha y hora</Table.HeaderCell>
                                <Table.HeaderCell>Lugar del hecho</Table.HeaderCell>
                                <Table.HeaderCell>Naturaleza</Table.HeaderCell>
                            </Table.Header>
                            <Table.Body>
                                {report.related_reports.length > 0 ? (
                                    report.related_reports.map((report) => (
                                        <Table.Row key={report.id}>
                                            <Table.BodyCell>{report.report_code}</Table.BodyCell>
                                            <Table.BodyCell>{report.event_datetime}</Table.BodyCell>
                                            <Table.BodyCell className="uppercase">
                                                {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                            </Table.BodyCell>
                                            <Table.BodyCell className="uppercase">{report.complement.nature}</Table.BodyCell>
                                        </Table.Row>
                                    ))
                                ) : (
                                    <tr>
                                        <Table.BodyCell colSpan={4} className="text-center">
                                            No hay delitos conexos
                                        </Table.BodyCell>
                                    </tr>
                                )}
                            </Table.Body>
                        </Table>
                    </Section>
                    <Section title={'Acción Policial'}>
                        <div className="grid grid-cols-2 gap-1">
                            <Field>
                                <Field.Label className="w-1/2">Remisión al caso</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.referral}</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/2">Tipo de denuncia</Field.Label>
                                <Field.Value className="w-1/2 uppercase">{report.report_type}</Field.Value>
                            </Field>
                        </div>
                        <Field>
                            <Field.Label className="w-1/4">Denunciante</Field.Label>
                            <Field.Value className="w-3/4 uppercase">{report.complainant_name}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/4">Unidad operativa</Field.Label>
                            <Field.Value className="w-3/4 uppercase">{report.unit}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/4">Investigador</Field.Label>
                            <Field.Value className="w-3/4 uppercase">{report.investigator}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/4">Fiscal asignado</Field.Label>
                            <Field.Value className="w-3/4 uppercase">{report.prosecutor}</Field.Value>
                        </Field>
                    </Section>
                    {report.complement.people.some((person) => person.pivot.role === 'Sindicado') && (
                        <Section title={'Sindicados'}>
                            {report.complement.people
                                .filter((person) => person.pivot.role === 'Sindicado')
                                .map((person, i) => (
                                    <PersonData key={i} person={person} />
                                ))}
                        </Section>
                    )}
                    {report.complement.people.some((person) => person.pivot.role === 'Víctima') && (
                        <Section title={'Víctimas'}>
                            {report.complement.people
                                .filter((person) => person.pivot.role === 'Víctima')
                                .map((person, i) => (
                                    <PersonData key={i} person={person} />
                                ))}
                        </Section>
                    )}
                    <Section title={'Misceláneo'}>
                        <FieldCol>
                            <FieldCol.Label>Imágenes</FieldCol.Label>
                            <FieldCol.Value>
                                {report.images.length > 0 ? (
                                    <div>
                                        <Gallery
                                            images={images}
                                            enableImageSelection={false}
                                            onClick={(index, image) => {
                                                console.log(index, image);
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <div className="w-full text-center text-sm">No se anexaron imágenes</div>
                                )}
                            </FieldCol.Value>
                        </FieldCol>
                        <FieldCol>
                            <FieldCol.Label>Observaciones</FieldCol.Label>
                            <FieldCol.Value className="uppercase">{report.observation}</FieldCol.Value>
                        </FieldCol>
                    </Section>
                </div>
            </AppLayout.Content>
        </AppLayout>
    );
}
