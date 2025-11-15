import Icon from '@/components/ui/icon';
import { formatDateTime } from '@/lib/utils/common';
import { DB_IMAGE_PATH, UNITS } from '@/lib/utils/constants';
import { User } from '@/types/modules/users/user';
import { User2Icon } from 'lucide-react';
import Field from '../../ui/field';

const UserData = ({ user }: { user: User }) => {
    return (
        <>
            <div className="flex w-full gap-1">
                <div className="border-primary-900 relative flex aspect-square w-52 items-center justify-center overflow-hidden rounded-xs border bg-gray-300">
                    {user.photo ? (
                        <img src={`${DB_IMAGE_PATH}/${user.photo}`} className="h-full w-full object-cover" />
                    ) : (
                        <Icon iconNode={User2Icon} className="h-35 w-35 text-gray-600" strokeWidth={1.5} />
                    )}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                    <Field>
                        <Field.Label className="w-1/4">Rango/Nombre</Field.Label>
                        <Field.Value className="w-3/4">
                            {user.rank} {user.name}
                        </Field.Value>
                    </Field>
                    <Field>
                        <Field.Label className="w-1/4">Correo</Field.Label>
                        <Field.Value className="w-3/4">{user.email}</Field.Value>
                    </Field>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">CI</Field.Label>
                            <Field.Value className="w-1/2">{user.ci}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Celular</Field.Label>
                            <Field.Value className="w-1/2">{user.phone}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Rol</Field.Label>
                            <Field.Value className="w-1/2">{user.roles[0].name}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Unidad</Field.Label>
                            <Field.Value className="w-1/2">{UNITS[user.roles[0].unit.name].name}</Field.Value>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                        <Field>
                            <Field.Label className="w-1/2">Estado</Field.Label>
                            <Field.Value className="w-1/2">{user.status ? 'Habilitado' : 'Inhabilitado'}</Field.Value>
                        </Field>
                        <Field>
                            <Field.Label className="w-1/2">Ult. Conexión</Field.Label>
                            <Field.Value className="w-1/2">{formatDateTime(user.last_login)}</Field.Value>
                        </Field>
                    </div>
                </div>
            </div>
        </>
    );
};

export default UserData;
