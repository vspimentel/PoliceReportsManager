import GoogleMap from '@/components/maps/google-map';
import Button from '@/components/ui/button';
import CheckboxLabel from '@/components/ui/checkbox-label';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import InputLabel from '@/components/ui/input-label';
import Pagination from '@/components/ui/pagination';
import Table from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/utils/common';
import { Bounds, HeatmapData } from '@/types/components/map';
import { ReportFilters, ReportResponse } from '@/types/modules/reports/reports';
import { Link, router, useForm } from '@inertiajs/react';
import { File, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function Index({ reports, coords, filters }: { reports: ReportResponse; coords: HeatmapData[]; filters: ReportFilters }) {
    const { data, setData } = useForm({
        prompt: filters.prompt || '',
        since: filters.since || '',
        until: filters.until || '',
        types: filters.types || [],
        bounds: filters.bounds || { sw: null, ne: null },
        page: filters.page || 1,
    });

    const [boundsChanged, setBoundsChanged] = useState(false);

    useEffect(() => {
        router.get(route('reports.index'), data, {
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

    const handleCheckbox = ({ checked, value }: { checked: string | boolean; value: string }) => {
        setData((data) => ({
            ...data,
            types: checked ? [...data.types, value] : data.types.filter((type) => type !== value),
        }));
    };

    return (
        <AppLayout title="Denuncias" page="reports">
            <AppLayout.Sidebar>
                <div className="text text-lg">Búsqueda</div>
                <Input
                    type="text"
                    name="prompt"
                    onKeyDown={handleKeyDown}
                    icon={Search}
                    placeholder="Buscar denuncia..."
                    defaultValue={data.prompt}
                />
                <div className="text text-lg">Fecha del hecho</div>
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
                <div className="text text-lg">Zona del hecho</div>
                <div className="border-primary-900 relative aspect-square w-full border">
                    <GoogleMap
                        heatmapData={coords}
                        drawable={true}
                        defaultBounds={data.bounds}
                        onBoundsChange={handleBoundsChange}
                        mapTypeControl={false}
                        streetViewControl={false}
                        zoomControl={false}
                        cameraControl={false}
                        controlSize={22}
                        clickableIcons={false}
                    />
                </div>
                <div className="text text-lg">Tipos de denuncia</div>
                <div className="flex flex-col gap-1">
                    <CheckboxLabel>
                        <CheckboxLabel.Box
                            id="felcc"
                            onCheckedChange={(checked) => {
                                handleCheckbox({ checked, value: 'felcc_report' });
                            }}
                            defaultChecked={data.types.includes('felcc_report')}
                        />
                        <CheckboxLabel.Label htmlFor="felcc">Casos de la FELCC</CheckboxLabel.Label>
                    </CheckboxLabel>
                    <CheckboxLabel>
                        <CheckboxLabel.Box
                            id="felcv"
                            onCheckedChange={(checked) => {
                                handleCheckbox({ checked, value: 'felcv_report' });
                            }}
                            defaultChecked={data.types.includes('felcv_report')}
                        />
                        <CheckboxLabel.Label htmlFor="felcv">Casos de la FELCV</CheckboxLabel.Label>
                    </CheckboxLabel>
                    <CheckboxLabel>
                        <CheckboxLabel.Box
                            id="dirpove"
                            onCheckedChange={(checked) => {
                                handleCheckbox({ checked, value: 'dirpove_report' });
                            }}
                            defaultChecked={data.types.includes('dirpove_report')}
                        />
                        <CheckboxLabel.Label htmlFor="dirpove">Casos de la DIRPOVE</CheckboxLabel.Label>
                    </CheckboxLabel>
                    <CheckboxLabel>
                        <CheckboxLabel.Box
                            id="pofoma"
                            onCheckedChange={(checked) => {
                                handleCheckbox({ checked, value: 'pofoma_report' });
                            }}
                            defaultChecked={data.types.includes('pofoma_report')}
                        />
                        <CheckboxLabel.Label htmlFor="pofoma">Casos de la POFOMA</CheckboxLabel.Label>
                    </CheckboxLabel>
                </div>
            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between">
                        <div className="font-inria text-3xl">Lista de denuncias</div>
                        <Link href={route('reports.create')}>
                            <Button className="border-primary-700 text-primary-700 border bg-white px-2" icon={File}>
                                Formulario de denuncias
                            </Button>
                        </Link>
                    </div>
                    <Table>
                        <Table.Header>
                            <Table.HeaderCell className="w-1/5">Código</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/5">Fecha y hora del hecho</Table.HeaderCell>
                            <Table.HeaderCell className="w-2/5">Lugar del hecho</Table.HeaderCell>
                            <Table.HeaderCell className="w-1/5">Naturaleza del caso</Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            {reports.data.map((report, index) => (
                                <Table.Row key={index}>
                                    <Table.BodyCell>
                                        <Link className="flex items-center gap-1.5 hover:underline" href={route('reports.show', report.id)}>
                                            <Icon iconNode={File} />
                                            <div className="flex flex-1 truncate">{report.report_code}</div>
                                        </Link>
                                    </Table.BodyCell>
                                    <Table.BodyCell>{formatDateTime(report.event_datetime)}</Table.BodyCell>
                                    <Table.BodyCell className={'uppercase'}>
                                        {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                    </Table.BodyCell>
                                    <Table.BodyCell className={'uppercase'}>{report.nature}</Table.BodyCell>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table>
                    <Pagination data={reports} />
                </div>
            </AppLayout.Content>
        </AppLayout>
    );
}
