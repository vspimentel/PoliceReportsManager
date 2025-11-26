import Button from '@/components/ui/button';
import CanDo from '@/components/ui/can-do';
import CheckboxLabel from '@/components/ui/checkbox-label';
import Icon from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Pagination from '@/components/ui/pagination';
import Table from '@/components/ui/table';
import ToggleButton from '@/components/ui/toggle-button';
import CreateModal from '@/components/users/create/create-modal';
import AppLayout from '@/layouts/app-layout';
import useLoader from '@/lib/hooks/use-loader';
import { cn, formatDateTime, showToast } from '@/lib/utils/common';
import { DB_IMAGE_PATH, ROLES, UNITS } from '@/lib/utils/constants';
import { UsersFilters, UsersResponse } from '@/types/modules/users/user';
import { Link, useForm, usePage } from '@inertiajs/react';
import { IdCard, Mail, Phone, Search, User, User2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import 'react-range-slider-input/dist/style.css';

export default function Index({ users, filters }: { users: UsersResponse; filters: UsersFilters }) {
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
        units: filters.units || [],
        roles: filters.roles || [],
        status: filters.status || 'AMBOS',
        sortBy: filters.sortBy || 'name',
        order: filters.order || 'asc',
        page: filters.page || 1,
    } as UsersFilters);

    const { showLoader, hideLoader } = useLoader('Buscando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    useEffect(() => {
        get(route('users.index'), {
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

    const handleCheckbox = (name: 'roles' | 'units', checked: string | boolean, value: string) => {
        setData((data) => ({
            ...data,
            [name]: checked ? [...data[name], value] : data[name].filter((item: string) => item !== value),
        }));
    };

    const [showCreate, setShowCreate] = useState(false);

    const handleOpenCreate = () => {
        setShowCreate(true);
    };

    const handleCloseCreate = () => {
        setShowCreate(false);
    };

    return (
        <AppLayout title="Usuarios" page="users">
            <AppLayout.Sidebar>
                <div className="text-lg">Búsqueda</div>
                <InputLabel>
                    <InputLabel.Field
                        type="text"
                        name="prompt"
                        onKeyDown={handleKeyDown}
                        icon={Search}
                        placeholder="Buscar usuario..."
                        defaultValue={data.prompt}
                    />
                </InputLabel>
                <div className="text-lg">Roles</div>
                <div className="grid w-full grid-cols-2 gap-1">
                    {Object.entries(ROLES).map(([key, role]) => (
                        <CheckboxLabel key={key}>
                            <CheckboxLabel.Box
                                id={key}
                                onChange={(event) => handleCheckbox('roles', event.target.checked, key)}
                                defaultValue={data.roles.includes(key)}
                            />
                            <CheckboxLabel.Label htmlFor={key}>{role.name}</CheckboxLabel.Label>
                        </CheckboxLabel>
                    ))}
                </div>
                <div className="text-lg">Estado</div>
                <ToggleButton defaultSelected={data.status} type="FILTER" name="status" onChange={handleChange}>
                    <ToggleButton.Option text="AMBOS" value="AMBOS" />
                    <ToggleButton.Option text="HABILITADO" value="HABILITADO" />
                    <ToggleButton.Option text="INHABILITADO" value="INHABILITADO" />
                </ToggleButton>
                <div className="text-lg">Unidades</div>
                <div className="flex flex-col gap-1">
                    {Object.entries(UNITS).map(([key, value]) => (
                        <CanDo permission="users.view" key={key}>
                            <CheckboxLabel>
                                <CheckboxLabel.Box
                                    id={key}
                                    onChange={(event) => handleCheckbox('units', event.target.checked, key)}
                                    defaultValue={data.units.includes(key)}
                                />
                                <CheckboxLabel.Label htmlFor={key}>{value.personnel}</CheckboxLabel.Label>
                            </CheckboxLabel>
                        </CanDo>
                    ))}
                </div>
            </AppLayout.Sidebar>
            <AppLayout.Content>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div className="font-inria text-3xl">Lista de usuarios</div>
                        <CanDo permission="users.create">
                            <Button
                                onClick={() => {
                                    handleOpenCreate();
                                }}
                                className="border-primary-700 text-primary-700 border bg-white px-2"
                                icon={User}
                            >
                                Crear usuario
                            </Button>
                        </CanDo>
                    </div>
                    <Table>
                        <Table.Header filters={data} setFilters={setData}>
                            <Table.HeaderCell className="w-4/12" sortable={true} columnName={'name'}>
                                Rango y nombre
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-5/12" sortable={true} columnName={'email'}>
                                Correo, CI y celular
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-3/12" sortable={true} columnName={'role'}>
                                Rol y unidad
                            </Table.HeaderCell>
                            <Table.HeaderCell className="w-4/12" sortable={true} columnName={'status'}>
                                Estado
                            </Table.HeaderCell>
                        </Table.Header>
                        <Table.Body>
                            {users.data.length > 0 ? (
                                users.data.map((user, index) => (
                                    <Table.Row key={index}>
                                        <Table.BodyCell>
                                            <Link href={route('users.show', user.id)} className="group flex items-center gap-2">
                                                <div className="border-primary-900 flex aspect-square w-12 items-center justify-center rounded-full border bg-gray-300">
                                                    {user.photo ? (
                                                        <img
                                                            src={`${DB_IMAGE_PATH}/${user.photo}`}
                                                            className="h-full w-full rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <Icon iconNode={User2} className="h-9 w-9 text-gray-600" strokeWidth={1.5} />
                                                    )}
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col" title={user.name}>
                                                    <div className="w-full truncate text-xs text-gray-500 group-hover:underline">{user.rank}</div>
                                                    <div className="text-primary-700 w-full truncate text-sm group-hover:underline">{user.name}</div>
                                                </div>
                                            </Link>
                                        </Table.BodyCell>
                                        <Table.BodyCell>
                                            <div className="flex flex-col gap-1 py-1 text-xs">
                                                <div className="flex items-center gap-1">
                                                    <Icon iconNode={Mail} />
                                                    <div className="truncate">{user.email}</div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Icon iconNode={IdCard} />
                                                    <div className="truncate">{user.ci}</div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Icon iconNode={Phone} />
                                                    <div className="truncate">{user.phone}</div>
                                                </div>
                                            </div>
                                        </Table.BodyCell>
                                        <Table.BodyCell>
                                            <div className="flex flex-col gap-1">
                                                <div className="w-full truncate text-xs text-black">{user.role}</div>
                                                <div className="w-full truncate text-xs text-gray-500">{UNITS[user.unit].personnel}</div>
                                            </div>
                                        </Table.BodyCell>
                                        <Table.BodyCell>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1 text-xs">
                                                    <div
                                                        className={cn(
                                                            'h-2.5 w-2.5 rounded-full border border-black',
                                                            user.status ? 'bg-green-500' : 'bg-red-500',
                                                        )}
                                                    ></div>
                                                    <div>{user.status ? 'Habilitado' : 'Inhabilitado'}</div>
                                                </div>
                                                <div className="w-full truncate text-xs text-gray-500">
                                                    Ult. conexión {formatDateTime(user.last_login)}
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
                    <Pagination data={users} />
                </div>
            </AppLayout.Content>
            {showCreate && <CreateModal show={showCreate} onClose={handleCloseCreate} errors={errors} />}
        </AppLayout>
    );
}
