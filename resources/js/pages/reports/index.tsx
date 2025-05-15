import Button from '@/components/button';
import CheckboxLabel from '@/components/checkbox-label';
import GoogleMap, { Bounds, HeatmapData } from '@/components/google-map';
import { Icon } from '@/components/icon';
import { Input } from '@/components/input';
import InputLabel from '@/components/input-label';
import Pagination, { Link } from '@/components/pagination';
import Table from '@/components/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { router, useForm } from '@inertiajs/react';
import { File, Search } from 'lucide-react';
import { useEffect } from 'react';

type ReportRow = {
    id: number;
    report_code: string;
    event_datetime: string;
    department: string;
    municipality: string;
    street: string;
    nature: string;
};

type ReportResponse = {
    data: ReportRow[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    links: Link[];
};

type ReportFilters = {
    prompt: string;
    since: string;
    until: string;
    types: string[];
    bounds: Bounds;
};

export default function Index({ reports, coords, filters }: { reports: ReportResponse; coords: HeatmapData[]; filters: ReportFilters }) {
    const { data, setData } = useForm({
        prompt: filters.prompt || '',
        since: filters.since || '',
        until: filters.until || '',
        types: filters.types || [],
        bounds: filters.bounds || { sw: null, ne: null },
    });

    useEffect(() => {
        router.get(
            route('reports.index'),
            { ...data },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }, [data]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setData((data) => ({
            ...data,
            [name]: value,
        }));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const { name, value } = e.currentTarget;
            e.currentTarget.blur();
            setData((data) => ({
                ...data,
                [name]: value,
            }));
        }
    };

    const handleBoundsChange = (bounds: Bounds) => {
        setData((data) => ({
            ...data,
            bounds: bounds,
        }));
    };

    const handleCheckbox = ({ checked, value }: { checked: string | boolean; value: string }) => {
        setData((data) => ({
            ...data,
            types: checked ? [...data.types, value] : data.types.filter((type) => type !== value),
        }));
    };

    return (
        <AppLayout title="Denuncias">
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
                    <GoogleMap heatmapData={coords} drawable={true} defaultBounds={data.bounds} onBoundsChange={handleBoundsChange} />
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
                        <Button className="border-primary-800 text-primary-800 border bg-white px-2" icon={File}>
                            Formulario de denuncias
                        </Button>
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
                                <tr key={index}>
                                    <Table.BodyCell>
                                        <div className="flex items-center gap-1.5">
                                            <Icon iconNode={File} />
                                            {report.report_code}
                                        </div>
                                    </Table.BodyCell>
                                    <Table.BodyCell>{formatDate(report.event_datetime)}</Table.BodyCell>
                                    <Table.BodyCell>
                                        {[report.department, report.municipality, report.street].filter(Boolean).join(', ')}
                                    </Table.BodyCell>
                                    <Table.BodyCell>{report.nature}</Table.BodyCell>
                                </tr>
                            ))}
                        </Table.Body>
                    </Table>
                    <Pagination data={reports} />
                </div>
            </AppLayout.Content>
        </AppLayout>
    );
}
