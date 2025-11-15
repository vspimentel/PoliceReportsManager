import Button from '@/components/ui/button';
import Field from '@/components/ui/field';
import Icon from '@/components/ui/icon';
import Section from '@/components/ui/section';
import Table from '@/components/ui/table';
import ChangePasswordAction from '@/components/users/edit/change-password-action';
import UserData from '@/components/users/show/user-data';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/lib/hooks/use-auth';
import { formatDateLiteral, formatDateTime, showToast } from '@/lib/utils/common';
import { ACTIONS, MODULES, UNITS } from '@/lib/utils/constants';
import { Person } from '@/types/modules/people/people';
import { AnyPivot } from '@/types/modules/people/pivots';
import { AnyComplement } from '@/types/modules/reports/complements';
import { Report } from '@/types/modules/reports/reports';
import { User } from '@/types/modules/users/user';
import { usePage } from '@inertiajs/react';
import { ArrowLeft, Download } from 'lucide-react';
import { useEffect, useMemo } from 'react';

export default function Show() {
    const timestamp = usePage().props.timestamp;
    const errors = usePage().props.errors as Record<string, string>;
    const success = usePage().props.success as string | null;

    const { user, isPerson, isReport, isUser } = useAuth();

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

    const permissions = useMemo(() => {
        if (!user) return [];
        return [
            ...user.roles.flatMap((role) =>
                role.permissions.map((permission) => ({
                    ...permission,
                    granted_at: role.pivot.granted_at,
                    type: 'Permiso del rol',
                })),
            ),
            ...user.permissions.map((permission) => ({
                ...permission,
                granted_at: permission.pivot.granted_at,
                type: 'Permiso directo',
            })),
        ];
    }, [user]);

    const temporaryPermissions = useMemo(() => {
        if (!user) return [];
        return user.active_temporary_permissions.map((tempPermission) => ({
            ...tempPermission.permission,
            id: tempPermission.id,
            target: tempPermission.target,
            granted_at: tempPermission.granted_at,
            expires_at: tempPermission.expires_at,
        }));
    }, [user]);

    const getTargetName = (target: Report<AnyComplement> | Person<AnyPivot> | User) => {
        if (isReport(target)) {
            return `Denuncia (Cod: ${target.report_code})`;
        } else if (isPerson(target)) {
            return `Persona (CI: ${target.ci})`;
        } else if (isUser(target)) {
            return `Usuario (CI: ${target.ci})`;
        }
    };

    const handleDownloadLogs = () => {
        window.location.href = route('logs.index', { user: user!.id });
    };

    return (
        <>
            <AppLayout title="Usuario" page="">
                <AppLayout.Sidebar>
                    <div className="flex flex-col gap-3">
                        <div onClick={() => window.history.back()} className="text-primary-800 group flex cursor-pointer items-center gap-1 text-sm">
                            <Icon iconNode={ArrowLeft} className="h-4 w-4"></Icon>
                            <div className="group-hover:underline">Volver a la lista de usuarios</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-3xl leading-none">Usuario</div>
                            <div className="text-sm">Cédula de identidad: {user!.ci}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Rol del usuario:</div>
                            <div className="text-sm">{user!.roles[0].name}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="font-inria text-xl leading-none">Fecha de registro:</div>
                            <div className="text-sm">{formatDateLiteral(user!.created_at)}</div>
                        </div>
                    </div>
                </AppLayout.Sidebar>
                <AppLayout.Content>
                    <div className="border-primary-900 flex flex-col items-start justify-start gap-4 border p-6">
                        <div className="font-inria text-3xl">Usuario ({user!.ci})</div>
                        <Section title={'Datos del usuario'}>
                            <UserData user={user!} />
                        </Section>
                        <Section title={'Permisos concedidos'}>
                            <Table>
                                <Table.Header>
                                    <Table.HeaderCell>Permiso</Table.HeaderCell>
                                    <Table.HeaderCell>Unidad</Table.HeaderCell>
                                    <Table.HeaderCell>Tipo</Table.HeaderCell>
                                    <Table.HeaderCell>Concedido el</Table.HeaderCell>
                                </Table.Header>
                                <Table.Body>
                                    {permissions.map((permission) => (
                                        <Table.Row key={permission.id}>
                                            <Table.BodyCell>
                                                {ACTIONS[permission.name.split('.')[1]].name} {MODULES[permission.name.split('.')[0]].name}
                                            </Table.BodyCell>
                                            <Table.BodyCell>{UNITS[permission.unit.name].name}</Table.BodyCell>
                                            <Table.BodyCell>{permission.type}</Table.BodyCell>
                                            <Table.BodyCell>{formatDateTime(permission.granted_at)}</Table.BodyCell>
                                        </Table.Row>
                                    ))}
                                </Table.Body>
                            </Table>
                        </Section>
                        <Section title={'Permisos temporales'}>
                            <Table>
                                <Table.Header>
                                    <Table.HeaderCell className="w-2/8">Permiso</Table.HeaderCell>
                                    <Table.HeaderCell className="w-1/8">Unidad</Table.HeaderCell>
                                    <Table.HeaderCell className="w-3/8">Recurso</Table.HeaderCell>
                                    <Table.HeaderCell className="w-2/8">Vigente hasta</Table.HeaderCell>
                                </Table.Header>
                                <Table.Body>
                                    {temporaryPermissions.length > 0 ? (
                                        temporaryPermissions.map((permission) => (
                                            <Table.Row key={permission.id}>
                                                <Table.BodyCell>
                                                    {ACTIONS[permission.name.split('.')[1]].name} {MODULES[permission.name.split('.')[0]].name}
                                                </Table.BodyCell>
                                                <Table.BodyCell>{UNITS[permission.unit.name].name}</Table.BodyCell>
                                                <Table.BodyCell>{permission.target ? getTargetName(permission.target) : 'Todos'}</Table.BodyCell>
                                                <Table.BodyCell>{formatDateTime(permission.expires_at)}</Table.BodyCell>
                                            </Table.Row>
                                        ))
                                    ) : (
                                        <Table.Row>
                                            <Table.BodyCell colSpan={4} className="text-center">
                                                No se otorgaron permisos temporales
                                            </Table.BodyCell>
                                        </Table.Row>
                                    )}
                                </Table.Body>
                            </Table>
                        </Section>
                        {user!.logs.length > 0 && (
                            <Section
                                title={'Últimas acciones'}
                                action={
                                    <Button
                                        icon={Download}
                                        className="border-primary-700 text-primary-700 border bg-white px-2 py-1 text-xs"
                                        onClick={handleDownloadLogs}
                                    >
                                        Descargar registro
                                    </Button>
                                }
                            >
                                {user!.logs.slice(0, 5).map((log) => (
                                    <Field key={log.id}>
                                        <Field.Label className="w-1/4">{formatDateTime(log.created_at)}</Field.Label>
                                        <Field.Value className="w-3/4 text-sm">{log.action}</Field.Value>
                                    </Field>
                                ))}
                            </Section>
                        )}
                        <Section title="Acciones">
                            <div className="border-primary-700 flex flex-col rounded-xs border">
                                <ChangePasswordAction user={user!} />
                            </div>
                        </Section>
                    </div>
                </AppLayout.Content>
            </AppLayout>
        </>
    );
}
