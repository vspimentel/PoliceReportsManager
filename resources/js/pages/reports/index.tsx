import GoogleMap from '@/components/maps/google-map';
import Button from '@/components/ui/button';
import CanDo from '@/components/ui/can-do';
import CheckboxLabel from '@/components/ui/checkbox-label';
import Icon from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Pagination from '@/components/ui/pagination';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/lib/hooks/use-auth';
import useLoader from '@/lib/hooks/use-loader';
import { formatDateTime, showToast } from '@/lib/utils/common';
import { REPORT_TYPES } from '@/lib/utils/constants';
import { Bounds, HeatmapData } from '@/types/components/map';
import { ReportFilters, ReportResponse } from '@/types/modules/reports/reports';
import { Link, useForm, usePage } from '@inertiajs/react';
import { File, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function Index({ reports, coords, filters }: { reports: ReportResponse; coords: HeatmapData[]; filters: ReportFilters }) {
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

    const { user } = useAuth();

    const { data, setData, get, processing } = useForm({
        prompt: filters.prompt || '',
        since: filters.since || '',
        until: filters.until || '',
        units: filters.units || [],
        bounds: filters.bounds || { sw: null, ne: null },
        page: filters.page || 1,
        sortBy: filters.sortBy || 'event_datetime',
        order: filters.order || 'desc',
    } as ReportFilters);

    const { showLoader, hideLoader } = useLoader('Buscando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    const [boundsChanged, setBoundsChanged] = useState(false);

    useEffect(() => {
        get(route('reports.index'), {
            except: boundsChanged ? ['coords'] : [],
            preserveState: true,
            preserveScroll: true,
        });
        setBoundsChanged(false);
    }, [data]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData((data) => ({
            ...data,
            [name]: value,
            page: 1,
        }));
    }, []);

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const { name, value } = e.currentTarget;
            e.currentTarget.blur();
            setData((data) => ({
                ...data,
                [name]: value,
                page: 1,
            }));
        }
    }, []);

    const handleBoundsChange = useCallback((bounds: Bounds) => {
        setBoundsChanged(true);
        setData((data) => ({
            ...data,
            bounds: bounds,
            page: 1,
        }));
    }, []);

    const handleCheckbox = (name: 'units', checked: string | boolean, value: string) => {
        setData((data) => ({
            ...data,
            [name]: checked ? [...data.units, value] : data.units.filter((type: string) => type !== value),
        }));
    };

    return (
        <AppLayout title="Denuncias" page="reports">
            <AppLayout.Sidebar>
                <div className="text-lg">Búsqueda</div>
                <InputLabel>
                    <InputLabel.Field
                        type="text"
                        name="prompt"
                        onKeyDown={handleKeyDown}
                        icon={Search}
                        placeholder="Buscar denuncia..."
                        defaultValue={data.prompt}
                    />
                </InputLabel>
                <div className="text-lg">Fecha del hecho</div>
                <div className="grid grid-cols-2 gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="since">Desde</InputLabel.Label>
                        <InputLabel.Field type="date" name="since" onChange={handleChange} defaultValue={data.since} />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="until">Hasta</InputLabel.Label>
                        <InputLabel.Field type="date" name="until" onChange={handleChange} defaultValue={data.until} />
                    </InputLabel>
                </div>
                <div className="text-lg">Zona del hecho</div>
                <div className="border-primary-900 relative aspect-square w-full border">
                    <GoogleMap
                        heatmapData={coords}
                        drawable={true}
                        defaultMapBounds={data.bounds}
                        onBoundsChange={handleBoundsChange}
                        mapTypeControl={false}
                        streetViewControl={false}
                        zoomControl={false}
                        cameraControl={false}
                        controlSize={22}
                        clickableIcons={false}
                    />
                </div>
                <div className="text-lg">Unidades de la denuncia</div>
                <div className="flex flex-col gap-1">
                    {Object.entries(REPORT_TYPES).map(([key, value]) => (
                        <CanDo key={key} permission={`reports.view`} unit={key}>
                            <CheckboxLabel>
                                <CheckboxLabel.Box
                                    id={key}
                                    onChange={(event) => handleCheckbox('units', event.target.checked, key)}
                                    defaultValue={data.units.includes(key)}
                                />
                                <CheckboxLabel.Label htmlFor={key}>{value.plural}</CheckboxLabel.Label>
                            </CheckboxLabel>
                        </CanDo>
                    ))}
                </div>
            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div className="font-inria text-3xl">Lista de denuncias</div>
                        <CanDo permission="reports.create">
                            <Link
                                href={route('reports.create', {
                                    unit: user?.roles?.[0]?.unit?.name
                                        ? user.roles[0].unit.name === 'central'
                                            ? 'felcc'
                                            : user.roles[0].unit.name
                                        : '',
                                })}
                            >
                                <Button className="border-primary-700 text-primary-700 border bg-white px-2" icon={File}>
                                    Formulario de denuncias
                                </Button>
                            </Link>
                        </CanDo>
                    </div>
                    <Table>
                        <Table.Header filters={data} setFilters={setData}>
                            <Table.HeaderCell className="w-1/5" sortable={true} columnName={'report_code'}>
                                Código
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/5" sortable={true} columnName={'event_datetime'}>
                                Fecha y hora
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-2/5" sortable={true} columnName={'street'}>
                                Lugar del hecho
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/5" sortable={true} columnName={'nature'}>
                                Naturaleza del caso
                            </Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            {reports.data.length > 0 ? (
                                reports.data.map((report, index) => (
                                    <Table.Row key={index}>
                                        <Table.BodyCell>
                                            <Link className="flex items-center gap-1.5" href={route('reports.show', report.id)}>
                                                <Icon iconNode={File} className="text-primary-700" />
                                                <div className="text-primary-700 min-w-0 flex-1 truncate uppercase hover:underline">
                                                    {report.report_code}
                                                </div>
                                            </Link>
                                        </Table.BodyCell>
                                        <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                        <Table.BodyCell
                                            className={'uppercase'}
                                            title={[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                        >
                                            {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                        </Table.BodyCell>
                                        <Table.BodyCell className={'uppercase'} title={report.nature}>
                                            {report.nature}
                                        </Table.BodyCell>
                                    </Table.Row>
                                ))
                            ) : (
                                <Table.Row>
                                    <Table.BodyCell colSpan={4} className="text-center">
                                        No se encontraron resultados
                                    </Table.BodyCell>
                                </Table.Row>
                            )}
                        </Table.Body>
                    </Table>
                    <Pagination data={reports} />
                </div>
            </AppLayout.Content>
        </AppLayout>
    );
}
