import { Gallery } from '@/components/gallery';
import GoogleMap from '@/components/maps/google-map';
import GalleryModal from '@/components/reports/show/gallery-modal';
import PeopleComplementData from '@/components/reports/show/subjects-complement-data';
import Button from '@/components/ui/button';
import CanAccess from '@/components/ui/can-access';
import { confirm } from '@/components/ui/confirmation';
import Field from '@/components/ui/field';
import FieldCol from '@/components/ui/field-col';
import Icon from '@/components/ui/icon';
import Section from '@/components/ui/section';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import useLoader from '@/lib/hooks/use-loader';
import { formatDateLiteral, formatDateTime, showToast } from '@/lib/utils/common';
import { DB_IMAGE_PATH, REPORT_TYPES } from '@/lib/utils/constants';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ControlPosition } from '@vis.gl/react-google-maps';
import axios from 'axios';
import JSZip from 'jszip';
import { ArrowLeft, Delete, Download, Edit, File } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Show({ report }: { report: Report<AnyComplement> }) {
    const timestamp = usePage().props.timestamp;
    const errors = usePage().props.errors as Record<string, string>;
    const success = usePage().props.success as string | null;

    useEffect(() => {
        if (success) {
            showToast(success, 'success');
        }
    }, [timestamp]);

    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const error = errors[keys[0]];
            const length = keys.length;
            showToast(`${error} ${length > 2 ? `(Y otros ${length - 1} errores)` : length === 2 ? '(Y otro error)' : ''}`, 'error');
        }
    }, [timestamp]);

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

    const { delete: destroy, processing } = useForm();

    const handleDelete = async () => {
        const confirmed = await confirm({
            title: 'Eliminar denuncia',
            message: '¿Está seguro de que desea eliminar esta denuncia? Esta acción no se puede deshacer.',
            action: 'Eliminar',
            type: 'error',
        });
        if (!confirmed) return;
        destroy(route('reports.destroy', { report: report.id }), {
            preserveScroll: true,
        });
    };

    const { showLoader, hideLoader } = useLoader('Eliminando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    const handleDownloadAll = async () => {
        const zip = new JSZip();
        const folder = zip.folder(`imágenes-${report.report_code}`);
        const downloads = report.images.map(async (image) => {
            const url = `${DB_IMAGE_PATH}/${image.filename}`;
            const response = await axios.get(url, { responseType: 'blob' });
            folder?.file(image.filename, response.data);
        });
        await Promise.allSettled(downloads);
        const zipFile = await zip.generateAsync({ type: 'blob' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipFile);
        link.download = `imágenes-${report.report_code}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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
                            <div className="text-sm">{REPORT_TYPES[report.report_unit].type}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Registrado por:</div>
                            <div className="text-sm">
                                {report.user.rank} {report.user.name}
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(report.register_datetime)}</div>
                        </div>
                        <CanAccess permission="reports.update" resource={report}>
                            <Link href={route('reports.edit', report.id)}>
                                <Button className="border-primary-700 text-primary-700 w-full border bg-white" icon={Edit}>
                                    Editar denuncia
                                </Button>
                            </Link>
                        </CanAccess>
                        <CanAccess permission="reports.delete" resource={report}>
                            <Button className="w-full border border-red-500 bg-white text-red-500" icon={Delete} onClick={handleDelete}>
                                Eliminar denuncia
                            </Button>
                        </CanAccess>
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
                                                <Table.BodyCell>
                                                    <Link className="flex items-center gap-1.5" href={route('reports.show', report.id)}>
                                                        <Icon iconNode={File} className="text-primary-700" />
                                                        <div className="text-primary-700 flex-1 truncate hover:underline">{report.report_code}</div>
                                                    </Link>
                                                </Table.BodyCell>
                                                <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                                <Table.BodyCell
                                                    className="uppercase"
                                                    title={[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                                >
                                                    {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                                </Table.BodyCell>
                                                <Table.BodyCell className="uppercase" title={report.complement.nature}>
                                                    {report.complement.nature}
                                                </Table.BodyCell>
                                            </Table.Row>
                                        ))
                                    ) : (
                                        <Table.Row>
                                            <Table.BodyCell colSpan={4} className="text-center text-sm">
                                                No hay delitos conexos
                                            </Table.BodyCell>
                                        </Table.Row>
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
                                <FieldCol.Label className="flex items-center justify-between">
                                    <div>Imágenes</div>
                                    {report.images.length > 0 && (
                                        <Button
                                            icon={Download}
                                            className="border-primary-700 text-primary-700 border bg-white px-2 py-1"
                                            onClick={handleDownloadAll}
                                        >
                                            Descarga todos
                                        </Button>
                                    )}
                                </FieldCol.Label>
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
                </AppLayout.Content>
                {report.images.length > 0 && showGallery && (
                    <GalleryModal
                        show={showGallery}
                        onClose={handleCloseGallery}
                        images={report.images}
                        currentImage={currentImage}
                        onImageChange={setCurrentImage}
                    />
                )}
            </AppLayout>
        </>
    );
}
