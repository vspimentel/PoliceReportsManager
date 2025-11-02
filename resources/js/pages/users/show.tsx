import Button from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import AppLayout from '@/layouts/app-layout';
import { formatDateLiteral, formatDateTime, showToast } from '@/lib/utils/common';
import { ArrowLeft, CircleX, Download, Edit, Lock, Plus, ShieldBan } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Section from '@/components/ui/section';
import { User } from '@/types/modules/users/user';
import UserData from '@/components/users/show/user-data';
import Table from '@/components/ui/table';
import { ACTIONS, MODULES, UNITS } from '@/lib/constants';
import Field from '@/components/ui/field';

export default function Show({ user, success, errors }: { user: User, success: string | null, errors: Record<string, any> }) {
    useEffect(() => {
        if (success) showToast(success, 'success');
    }, [success]);

    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const error = errors[keys[0]];
            const length = keys.length;
            showToast(`${error} ${length > 2 ? `(Y otros ${length - 1} errores)` : length === 2 ? '(Y otro error)' : ''}`, 'error');
        }
    }, [errors]);

    console.log(user);
    const permissions = useMemo(() => {
        return [
            ...user.roles.flatMap(role => role.permissions.map(permission => ({
                ...permission,
                granted_at: role.pivot.granted_at,
                type: 'Permiso del rol',
            }))),
            ...user.permissions.map(permission => ({
                ...permission,
                granted_at: permission.pivot.granted_at,
                type: 'Permiso directo',
            }))
        ]
    }, [user])

    const temporaryPermissions = useMemo(() => {
        return user.temporary_permissions.map(tempPermission => ({
            ...tempPermission.permission,
            granted_at: tempPermission.granted_at,
            expires_at: tempPermission.expires_at,
        }))
    }, [user])

    const [showEdit, setShowEdit] = useState(false);

    const handleOpenEdit = () => {
        setShowEdit(true);
    };

    const handleCloseEdit = () => {
        setShowEdit(false);
    };

    return (
        <>
            <AppLayout title="Usuario" page="users">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de usuarios</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-3xl leading-none">Usuario</div>
                            <div className="text-sm">Cédula de identidad: {user.ci}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Rol del usuario:</div>
                            <div className="text-sm">{user.roles[0].name}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(user.created_at)}</div>
                        </div>
                        <Button onClick={handleOpenEdit} className="border-primary-700 text-primary-700 w-full border bg-white" icon={Edit}>
                            Editar usuario
                        </Button>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="font-inria text-3xl">Usuario ({user.ci})</div>
                        <Section title={"Datos del usuario"}>
                            <UserData user={user} />
                        </Section>
                        <Section title={"Permisos concedidos"}>
                            <Table>
                                <Table.Header>
                                    <Table.HeaderCell>Permiso</Table.HeaderCell>
                                    <Table.HeaderCell>Unidad</Table.HeaderCell>
                                    <Table.HeaderCell>Tipo</Table.HeaderCell>
                                    <Table.HeaderCell>Concedido el</Table.HeaderCell>
                                </Table.Header>
                                <Table.Body>
                                    {
                                        permissions.map((permission) => (
                                            <Table.Row key={permission.id}>
                                                <Table.BodyCell>{ACTIONS[permission.name.split('.')[1]].name} {MODULES[permission.name.split('.')[0]].name}</Table.BodyCell>
                                                <Table.BodyCell>{UNITS[permission.unit.name].name}</Table.BodyCell>
                                                <Table.BodyCell>{permission.type}</Table.BodyCell>
                                                <Table.BodyCell>{formatDateTime(permission.granted_at)}</Table.BodyCell>
                                            </Table.Row>
                                        ))
                                    }
                                </Table.Body>
                            </Table>
                        </Section>
                        <Section
                            title={"Permisos temporales"}
                            action={
                                <Button icon={Plus} className="border-primary-700 text-primary-700 border px-2 py-1 bg-white text-xs">Otorgar permiso</Button>
                            }
                        >
                            <Table>
                                <Table.Header>
                                    <Table.HeaderCell>Permiso</Table.HeaderCell>
                                    <Table.HeaderCell>Unidad</Table.HeaderCell>
                                    <Table.HeaderCell>Recurso</Table.HeaderCell>
                                    <Table.HeaderCell>Vigente hasta</Table.HeaderCell>
                                </Table.Header>
                                <Table.Body>
                                    {
                                        temporaryPermissions.map((permission) => (
                                            <Table.Row key={permission.id}>
                                                <Table.BodyCell>
                                                    <div className="flex items-center gap-1.5">
                                                        <Icon iconNode={CircleX} className="cursor-pointer text-gray-500 hover:text-red-500" />
                                                        <div className="flex-1 min-w-0 truncate">{ACTIONS[permission.name.split('.')[1]].name} {MODULES[permission.name.split('.')[0]].name}</div>
                                                    </div>
                                                </Table.BodyCell>
                                                <Table.BodyCell>{UNITS[permission.unit.name].name}</Table.BodyCell>
                                                <Table.BodyCell>Todos</Table.BodyCell>
                                                <Table.BodyCell>{formatDateTime(permission.expires_at)}</Table.BodyCell>
                                            </Table.Row>
                                        ))
                                    }
                                </Table.Body>
                            </Table>
                        </Section>
                        <Section
                            title={"Últimas acciones"}
                            action={
                                <Button icon={Download} className="border-primary-700 text-primary-700 border px-2 py-1 bg-white text-xs">Descargar registro</Button>
                            }
                        >
                            <Field>
                                <Field.Label className="w-1/4">16/02/2023 16:02 p.m.</Field.Label>
                                <Field.Value className="w-3/4 text-sm">Creación de denuncia del tipo Caso de la FELCC con código 45</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/4">16/02/2023 16:02 p.m.</Field.Label>
                                <Field.Value className="w-3/4 text-sm">Creación de denuncia del tipo Caso de la FELCC con código 45</Field.Value>
                            </Field>
                            <Field>
                                <Field.Label className="w-1/4">16/02/2023 16:02 p.m.</Field.Label>
                                <Field.Value className="w-3/4 text-sm">Creación de denuncia del tipo Caso de la FELCC con código 45</Field.Value>
                            </Field>
                        </Section>
                        <Section title='Acciones'>
                            <div className='flex flex-col border border-primary-700 rounded-xs'>
                                <div className='flex p-4 justify-between items-center border-b border-primary-700 last:border-none'>
                                    <div className='flex flex-col gap-1'>
                                        <div className='font-inria font-semibold text-sm'>
                                            Reiniciar contraseña
                                        </div>
                                        <div className='text-xs text-gray-600'>
                                            Se asignará el CI del usuario como contraseña temporal.
                                        </div>
                                    </div>
                                    <Button icon={Lock} className="border-primary-700 text-primary-700 border w-38 px-2 py-1 bg-white text-xs">
                                        Reiniciar contraseña
                                    </Button>
                                </div>
                                <div className='flex p-4 justify-between items-center border-b border-primary-700 last:border-none'>
                                    <div className='flex flex-col gap-1'>
                                        <div className='font-inria font-semibold text-sm'>
                                            Inhabilitar usuario
                                        </div>
                                        <div className='text-xs text-gray-600'>
                                            La cuenta del usuario será inhabilitada y este no podrá acceder
                                        </div>
                                    </div>
                                    <Button icon={ShieldBan} className="border-primary-700 text-primary-700 border w-38 px-2 py-1 bg-white text-xs">
                                        Inhabilitar usuario
                                    </Button>
                                </div>
                            </div>
                        </Section>
                    </div>
                </AppLayout.Content>
                {/* <EditModal
                    show={showEdit}
                    onClose={handleCloseEdit}
                    _person={person}
                    errors={errors}
                /> */}
            </AppLayout>
        </>
    );
}
