import { Gallery } from '@/components/gallery';
import GoogleMap from '@/components/maps/google-map';
import PeopleComplementData from '@/components/reports/show/subjects-complement-data';
import Button from '@/components/ui/button';
import CustomSlider from '@/components/ui/custom-slider';
import DownloadButton from '@/components/ui/download-button';
import Field from '@/components/ui/field';
import FieldCol from '@/components/ui/field-col';
import { Icon } from '@/components/ui/icon';
import Modal from '@/components/ui/modal';
import Section from '@/components/ui/section';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { DB_IMAGE_PATH, reportTypes } from '@/lib/constants';
import { formatDateLiteral, formatDateTime, showToast } from '@/lib/utils/common';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { Link, router } from '@inertiajs/react';
import { ControlPosition } from '@vis.gl/react-google-maps';
import { ArrowLeft, Delete, Edit } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';

export default function Show({ report, success }: { report: Report<AnyComplement>, success: string | null }) {

    useEffect(() => {
        if (success) showToast(success, 'success');
    }, [success]);

    const marker = {
        lat: parseFloat(report.lat),
        lng: parseFloat(report.lng),
    };

    const images = report.images.map((image) => ({
        src: `${DB_IMAGE_PATH}/${image.filename}`,
        width: image.width,
        height: image.height,
    }));

    const [currentImage, setCurrentImage] = useState(0);
    const [showGallery, setShowGallery] = useState(false);

    const handleCloseGallery = () => {
        setShowGallery(false);
    };

    return (
        <>
            <AppLayout title="Denuncia" page="reports">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de denuncias</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-3xl leading-none">Denuncia</div>
                            <div className="text-sm">{reportTypes[report.report_class].name}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Registrado por:</div>
                            <div className="text-sm">Administrador</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(report.register_datetime)}</div>
                        </div>
                        <Link href={route('reports.edit', report.id)}>
                            <Button className="border-primary-700 text-primary-700 w-full border bg-white" icon={Edit}>
                                Editar denuncia
                            </Button>
                        </Link>
                        <Button
                            className="w-full border border-red-500 bg-white text-red-500"
                            icon={Delete}
                            onClick={() => { router.delete(route('reports.destroy', report.id)) }}
                        >
                            Eliminar denuncia
                        </Button>
                    </div>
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
                                <div className="bg-primary-500 absolute bottom-2 left-2 z-10 p-2 text-sm drop-shadow-md">
                                    Lat: {report.lat} - Lng: {report.lng}
                                </div>
                                <GoogleMap
                                    showInfoWindows={false}
                                    markersData={[marker]}
                                    zoomControl={false}
                                    controlSize={30}
                                    mapTypeControlOptions={{ position: ControlPosition.TOP_CENTER }}
                                    cameraControl={false}
                                    clickableIcons={false}
                                />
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
                                    <Field.Label className="w-1/2">Área</Field.Label>
                                    <Field.Value className="w-1/2 uppercase">{report.area}</Field.Value>
                                </Field>
                                <Field>
                                    <Field.Label className="w-1/2">Distrito</Field.Label>
                                    <Field.Value className="w-1/2 uppercase">{report.district}</Field.Value>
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
                            <div className="grid grid-cols-2">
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
                        <PeopleComplementData report={report} />
                        <Section title={'Misceláneo'}>
                            <FieldCol>
                                <FieldCol.Label>Imágenes</FieldCol.Label>
                                <FieldCol.Value>
                                    {report.images.length > 0 ? (
                                        <div>
                                            <Gallery
                                                images={images}
                                                enableImageSelection={false}
                                                onClick={(index) => {
                                                    setShowGallery(true);
                                                    setCurrentImage(index);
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
                    <ToastContainer />
                </AppLayout.Content>
                {report.images.length > 0 && (
                    <Modal show={showGallery} onClose={handleCloseGallery} maxWidth="md">
                        <DownloadButton
                            filepath={`${DB_IMAGE_PATH}/${report.images[currentImage].filename}`}
                            className="border-primary-700 text-primary-700 absolute top-3 left-4 z-20 border bg-white px-2 py-1"
                        >
                            Descargar
                        </DownloadButton>
                        <div className="bg-gray-200 px-9 py-5">
                            <CustomSlider
                                images={report.images}
                                initialSlide={currentImage}
                                onChange={(index) => {
                                    setCurrentImage(index);
                                }}
                            />
                        </div>
                        <div className="bg-primary-500 flex flex-col items-center justify-center p-5">
                            <div className="font-inria text-lg select-none">Imágenes</div>
                            <div className="font-inria text-xl select-none">
                                {currentImage + 1}/{report.images.length}
                            </div>
                        </div>
                    </Modal>
                )}
            </AppLayout>
        </>
    );
}
