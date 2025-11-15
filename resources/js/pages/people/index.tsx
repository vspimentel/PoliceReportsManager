import Icon from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Pagination from '@/components/ui/pagination';
import Table from '@/components/ui/table';
import ToggleButton from '@/components/ui/toggle-button';
import AppLayout from '@/layouts/app-layout';
import useLoader from '@/lib/hooks/use-loader';
import { calculateAge, formatDate, showToast } from '@/lib/utils/common';
import { DB_IMAGE_PATH } from '@/lib/utils/constants';
import { PeopleFilters, PeopleResponse } from '@/types/modules/people/people';
import { Link, useForm, usePage } from '@inertiajs/react';
import { File, Search, User2Icon } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import RangeSlider from 'react-range-slider-input';
import 'react-range-slider-input/dist/style.css';

export default function Index({ people, filters }: { people: PeopleResponse; filters: PeopleFilters }) {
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

    const { data, setData, get, processing } = useForm({
        prompt: filters.prompt || '',
        age: filters.age || [0, 120],
        sex: filters.sex || 'AMBOS',
        sortBy: filters.sortBy || 'name',
        order: filters.order || 'asc',
        page: filters.page || 1,
    } as PeopleFilters);

    const { showLoader, hideLoader } = useLoader('Buscando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        get(route('people.index'), {
            preserveState: true,
            preserveScroll: true,
        });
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
                [name]: value.toUpperCase(),
                page: 1,
            }));
        }
    }, []);

    const ageRef = useRef<HTMLDivElement>(null);
    const handleAgeChanged = useCallback(() => {
        const age = ageRef.current!.textContent!.match(/\d+/g)!.map(Number);
        setData((data) => ({
            ...data,
            age: age as [number, number],
            page: 1,
        }));
    }, []);

    return (
        <AppLayout title="Perfiles" page="people">
            <AppLayout.Sidebar>
                <div className="text-lg">Búsqueda</div>
                <InputLabel>
                    <InputLabel.Field
                        type="text"
                        name="prompt"
                        onKeyDown={handleKeyDown}
                        icon={Search}
                        placeholder="Buscar perfil..."
                        defaultValue={data.prompt}
                    />
                </InputLabel>
                <div className="flex w-full items-baseline justify-between">
                    <div className="text-lg">Edad</div>
                    <div className="text-xs italic" ref={ageRef}>
                        0 - 120 años
                    </div>
                </div>
                <RangeSlider
                    min={0}
                    max={120}
                    id="age-range-slider"
                    defaultValue={data.age}
                    onInput={(value) => (ageRef.current!.textContent = `${value[0]} - ${value[1]} años`)}
                    onRangeDragEnd={handleAgeChanged}
                    onThumbDragEnd={handleAgeChanged}
                />
                <div className="text-lg">Sexo</div>
                <ToggleButton defaultSelected={data.sex} type="FILTER" name="sex" onChange={handleChange}>
                    <ToggleButton.Option text="AMBOS" value="AMBOS" />
                    <ToggleButton.Option text="HOMBRE" value="HOMBRE" />
                    <ToggleButton.Option text="MUJER" value="MUJER" />
                </ToggleButton>
            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="flex flex-col gap-4">
                    <div className="flex justify-between">
                        <div className="font-inria text-3xl">Lista de perfiles</div>
                    </div>
                    <Table>
                        <Table.Header filters={data} setFilters={setData}>
                            <Table.HeaderCell className="w-3/12" sortable={true} columnName={'name'}>
                                Nombre - CI/Pasaporte
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'birthday'}>
                                Edad
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'sex'}>
                                Sexo
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'nationality'}>
                                Nacionalidad
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'occupation'}>
                                Ocupación
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-1/10" sortable={true} columnName={'reports'}>
                                Denuncias
                            </Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            {people.data.length > 0 ? (
                                people.data.map((person, index) => (
                                    <Table.Row key={index}>
                                        <Table.BodyCell>
                                            <Link href={route('people.show', person.id)} className="group flex items-center gap-2">
                                                <div className="border-primary-900 flex aspect-square w-13 items-center justify-center border bg-gray-300">
                                                    {person.photo ? (
                                                        <img src={`${DB_IMAGE_PATH}/${person.photo}`} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <Icon iconNode={User2Icon} className="h-9 w-9 text-gray-600" strokeWidth={1.5} />
                                                    )}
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
                                                <div className="text-sm">{person.birthday ? `${calculateAge(person.birthday)} AÑOS` : 'N/A'} </div>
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
                                        <Table.BodyCell className="uppercase" title={person.nationality}>
                                            {person.nationality ?? 'N/A'}
                                        </Table.BodyCell>
                                        <Table.BodyCell className="uppercase" title={person.occupation}>
                                            {person.occupation ?? 'N/A'}
                                        </Table.BodyCell>
                                        <Table.BodyCell>
                                            <div className="flex flex-col">
                                                <div className="text-xs text-gray-500">Presente en:</div>
                                                <div className="flex items-center gap-1.5 text-sm tracking-wide">
                                                    <Icon iconNode={File} />
                                                    <div style={{ wordSpacing: '-1px' }}>
                                                        {person.reports} {person.reports === 1 ? 'denuncia' : 'denuncias'}
                                                    </div>
                                                </div>
                                            </div>
                                        </Table.BodyCell>
                                    </Table.Row>
                                ))
                            ) : (
                                <Table.Row>
                                    <Table.BodyCell colSpan={6} className="text-center">
                                        No se encontraron resultados
                                    </Table.BodyCell>
                                </Table.Row>
                            )}
                        </Table.Body>
                    </Table>
                    <Pagination data={people} />
                </div>
            </AppLayout.Content>
        </AppLayout>
    );
}
