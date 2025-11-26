import GoogleMap from '@/components/maps/google-map';
import EditModal from '@/components/people/edit/edit-modal';
import PersonData from '@/components/people/show/person-data';
import PivotData from '@/components/people/show/pivots/pivot-data';
import Button from '@/components/ui/button';
import CanAccess from '@/components/ui/can-access';
import Icon from '@/components/ui/icon';
import Section from '@/components/ui/section';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { calculateAge, formatDate, formatDateLiteral, formatDateTime, showToast } from '@/lib/utils/common';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { MarkerData } from '@/types/components/map';
import { Person } from '@/types/modules/people/people';
import { AnyPivot, FELCCPivot } from '@/types/modules/people/pivots';
import { Link, usePage } from '@inertiajs/react';
import { ControlPosition } from '@vis.gl/react-google-maps';
import { ArrowLeft, Edit, File, User2 } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';

export default function Show({ person }: { person: Person<AnyPivot> }) {
    const timestamp = usePage().props.timestamp;
    const errors = usePage().props.errors as Record<string, string>;
    const success = usePage().props.success as string | null;

    useEffect(() => {
        if (success) showToast(success, 'success');
    }, [timestamp]);

    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const error = errors[keys[0]];
            const length = keys.length;
            showToast(`${error} ${length > 2 ? `(Y otros ${length - 1} errores)` : length === 2 ? '(Y otro error)' : ''}`, 'error');
        }
    }, [timestamp]);

    const reportsCoords = useMemo(() => {
        return person.reports?.map(
            (report) =>
                ({
                    lat: parseFloat(report.lat),
                    lng: parseFloat(report.lng),
                    infoWindow: (
                        <>
                            <Link href={route('reports.show', report.id)} className="font-bold hover:underline">
                                Denuncia {report.report_code}
                            </Link>
                            <div>Unidad: {REPORT_TYPES[report.report_unit].type.toUpperCase()}</div>
                            <div>Naturaleza: {report.complement.nature}</div>
                            <div>Fecha: {formatDateTime(report.event_datetime)}</div>
                        </>
                    ),
                }) as MarkerData,
        );
    }, [person]);

    const [detailsVisible, setDetailsVisible] = useState<number[]>([]);

    const toggleDetails = (index: number) => {
        if (detailsVisible.includes(index)) {
            setDetailsVisible((prev) => prev.filter((i) => i !== index));
        } else {
            setDetailsVisible((prev) => [...prev, index]);
        }
    };

    const relatedPeople = useMemo(() => {
        let people = person.reports?.map((report) => report.complement.people).flat();
        people = people?.filter((p) => p.id !== person.id);
        return people ? Array.from(new Set(people)) : [];
    }, [person]);

    const [showEdit, setShowEdit] = useState(false);

    const handleOpenEdit = () => {
        setShowEdit(true);
    };

    const handleCloseEdit = () => {
        setShowEdit(false);
    };

    return (
        <>
            <AppLayout title="Perfil" page="people">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de perfiles</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-3xl leading-none">Perfil personal</div>
                            <div className="text-sm">Cédula de identidad: {person.ci}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(person.created_at)}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Ult. edición:</div>
                            <div className="text-sm">{formatDateLiteral(person.updated_at)}</div>
                        </div>
                        <CanAccess permission="people.update" resource={person}>
                            <Button onClick={handleOpenEdit} className="border-primary-700 text-primary-700 w-full border bg-white" icon={Edit}>
                                Editar perfil
                            </Button>
                        </CanAccess>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="font-inria text-3xl">Perfil personal ({person.ci})</div>
                        <Section title={'Información personal'}>
                            <PersonData person={person} />
                        </Section>
                        <Section title={'Lugar de hechos registrados'}>
                            <div className="border-primary-900 relative aspect-5/2 w-full border">
                                <GoogleMap
                                    showInfoWindows={true}
                                    zoomControl={false}
                                    controlSize={30}
                                    markersData={reportsCoords}
                                    mapTypeControlOptions={{ position: ControlPosition.TOP_CENTER }}
                                    cameraControl={false}
                                    clickableIcons={false}
                                />
                            </div>
                        </Section>
                        {Object.keys(REPORT_TYPES).map((type) => {
                            const reports = person.reports?.filter((report) => report.report_unit === type);
                            if (reports?.length === 0) return null;
                            return (
                                <Section title={REPORT_TYPES[type].plural} key={type}>
                                    <Table>
                                        <Table.Header>
                                            <Table.HeaderCell className="w-1/5">Cod. de la denuncia</Table.HeaderCell>
                                            <Table.HeaderCell className="w-1/5">Fecha y hora</Table.HeaderCell>
                                            <Table.HeaderCell className="w-2/5">Naturaleza</Table.HeaderCell>
                                            <Table.HeaderCell className="w-1/5">Rol en el hecho</Table.HeaderCell>
                                        </Table.Header>
                                        <Table.Body>
                                            {reports?.map((report) => {
                                                const complement = report.complement;
                                                const self = complement.people.find((p) => p.id === person.id);
                                                return (
                                                    <Fragment key={report.id}>
                                                        <Table.Row key={`report-${report.id}`}>
                                                            <Table.BodyCell>
                                                                <Link className="flex items-center gap-1.5" href={route('reports.show', report.id)}>
                                                                    <Icon iconNode={File} className="text-primary-700" />
                                                                    <div className="text-primary-700 flex-1 truncate uppercase hover:underline">
                                                                        {report.report_code}
                                                                    </div>
                                                                </Link>
                                                            </Table.BodyCell>
                                                            <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                                            <Table.BodyCell className="uppercase">{report.complement.nature}</Table.BodyCell>
                                                            <Table.BodyCell className="uppercase">{self?.pivot.role}</Table.BodyCell>
                                                        </Table.Row>
                                                        <Table.Row key={`button-${report.id}`}>
                                                            <Table.BodyCell
                                                                colSpan={4}
                                                                className="bg-primary-500 cursor-pointer text-center text-xs hover:underline"
                                                                onClick={() => toggleDetails(report.id)}
                                                            >
                                                                {detailsVisible.includes(report.id) ? 'Ocultar detalles' : 'Ver detalles'}
                                                            </Table.BodyCell>
                                                        </Table.Row>
                                                        {detailsVisible.includes(report.id) && (
                                                            <Table.Row key={`details-${report.id}`}>
                                                                <Table.BodyCell colSpan={4} className="bg-white p-0">
                                                                    <div className="flex flex-col gap-1">
                                                                        <PivotData person={self as Person<FELCCPivot>} type={type} />
                                                                    </div>
                                                                </Table.BodyCell>
                                                            </Table.Row>
                                                        )}
                                                    </Fragment>
                                                );
                                            })}
                                        </Table.Body>
                                    </Table>
                                </Section>
                            );
                        })}
                        {relatedPeople.length > 0 && (
                            <Section title={'Persona relacionadas'}>
                                <Table>
                                    <Table.Header>
                                        <Table.HeaderCell className="w-3/12">Nombre - CI/Pasaporte</Table.HeaderCell>
                                        <Table.HeaderCell className="w-1/10">Edad</Table.HeaderCell>
                                        <Table.HeaderCell className="w-1/10">Sexo</Table.HeaderCell>
                                        <Table.HeaderCell className="w-1/10">Nacionalidad</Table.HeaderCell>
                                        <Table.HeaderCell className="w-1/10">Ocupación</Table.HeaderCell>
                                    </Table.Header>
                                    <Table.Body>
                                        {relatedPeople.map((person) => (
                                            <Table.Row key={person.id}>
                                                <Table.BodyCell>
                                                    <Link href={route('people.show', person.id)} className="group flex items-center gap-2">
                                                        <div className="border-primary-900 flex aspect-square w-13 items-center justify-center border bg-gray-300">
                                                            <Icon iconNode={User2} className="h-9 w-9 text-gray-600" strokeWidth={1.5} />
                                                        </div>
                                                        <div className="flex min-w-0 flex-1 flex-col" title={person.name}>
                                                            <div className="text-primary-700 w-full truncate text-sm uppercase group-hover:underline">
                                                                {person.name}
                                                            </div>
                                                            <div className="w-full truncate text-xs text-gray-500 uppercase group-hover:underline">
                                                                CI: {person.ci}
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </Table.BodyCell>
                                                <Table.BodyCell>
                                                    <div className="flex flex-col">
                                                        <div className="text-sm">
                                                            {person.birthday ? `${calculateAge(person.birthday)} años` : 'N/A'}{' '}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {person.birthday ? formatDate(person.birthday) : 'INDETERMINADO'}
                                                        </div>
                                                    </div>
                                                </Table.BodyCell>
                                                <Table.BodyCell>
                                                    <div className="flex flex-col">
                                                        <div className="text-sm">{person.sex ?? 'N/A'}</div>
                                                        <div className="text-xs text-gray-500">{person.civil_status ?? 'N/A'}</div>
                                                    </div>
                                                </Table.BodyCell>
                                                <Table.BodyCell title={person.nationality}>{person.nationality ?? 'N/A'}</Table.BodyCell>
                                                <Table.BodyCell title={person.occupation}>{person.occupation ?? 'N/A'}</Table.BodyCell>
                                            </Table.Row>
                                        ))}
                                    </Table.Body>
                                </Table>
                            </Section>
                        )}
                    </div>
                </AppLayout.Content>
                {showEdit && <EditModal show={showEdit} onClose={handleCloseEdit} _person={person} errors={errors} />}
            </AppLayout>
        </>
    );
}
