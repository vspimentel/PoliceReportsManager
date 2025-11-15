import Button from '@/components/ui/button';
import CanDo from '@/components/ui/can-do';
import { confirm } from '@/components/ui/confirmation';
import FileButton from '@/components/ui/file-button';
import Icon from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import Modal from '@/components/ui/modal';
import Select from '@/components/ui/select';
import { useAuth } from '@/lib/hooks/use-auth';
import useLoader from '@/lib/hooks/use-loader';
import { cn, extractValueFromEvent } from '@/lib/utils/common';
import { ACTIONS, DB_IMAGE_PATH, MODULES, ROLES, UNITS } from '@/lib/utils/constants';
import { User, UserForm } from '@/types/modules/users/user';
import { useForm } from '@inertiajs/react';
import { Plus, User2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';

const EditModal = ({ _user, show, onClose, errors }: { _user: User; show: boolean; onClose: () => void; errors: Record<string, any> }) => {
    const { user: auth } = useAuth();

    const {
        data: user,
        setData,
        post,
        processing,
    } = useForm<UserForm>({
        _method: 'put',
        id: _user.id,
        name: _user.name,
        email: _user.email,
        photo: _user.photo
            ? {
                  type: 'existing' as const,
                  filename: _user.photo,
              }
            : null,
        phone: _user.phone,
        ci: _user.ci,
        rank: _user.rank,
        unit: _user.roles[0]?.unit.name,
        role: _user.roles[0]?.name,
        permissions: _user.permissions.map((permission) => ({
            unit: permission.unit.name,
            module: permission.name.split('.')[0],
            action: permission.name.split('.')[1],
        })),
    } as UserForm);

    const handleSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Editar usuario',
            message: '¿Está seguro de que desea editar este usuario?',
            action: 'Editar',
            type: 'warning',
        });
        if (!confirmed) return;
        post(route('users.update', _user.id), {
            preserveScroll: true,
            onSuccess: handleClose,
        });
    };

    const { showLoader, hideLoader } = useLoader('Editando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data: UserForm) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const handleAddPermission = useCallback(() => {
        if (user.role == 'Administrador') return;
        setData((data: UserForm) => ({
            ...data,
            permissions: [
                ...data.permissions,
                {
                    unit: auth!.roles[0].unit.name,
                    module: 'reports',
                    action: 'view',
                },
            ],
        }));
    }, []);

    const handleChangePermission = useCallback(
        (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>, index: number | string) => {
            const name = e.target.name;
            const value = extractValueFromEvent(e);
            setData((data: UserForm) => ({
                ...data,
                permissions: data.permissions.map((permission, i) => (i === index ? { ...permission, [name]: value } : permission)),
            }));
        },
        [],
    );

    const handleRemovePermission = useCallback((index: number | string) => {
        setData((data: UserForm) => ({
            ...data,
            permissions: data.permissions.filter((_, i) => i !== index),
        }));
    }, []);

    const [photoPreview, setPhotoPreview] = useState<string | null>(
        user.photo?.type == 'existing' ? `${DB_IMAGE_PATH}/${user.photo.filename}` : null,
    );

    const handlePhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            setPhotoPreview(null);
            return;
        }
        setPhotoPreview(URL.createObjectURL(file));
        setData((data: UserForm) => ({
            ...data,
            photo: {
                type: 'new' as const,
                file: file,
            },
        }));
    }, []);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const dataTransfer = new DataTransfer();
        acceptedFiles.forEach((file) => dataTransfer.items.add(file));
        const files = dataTransfer.files;
        const event = {
            target: { name: 'photo', files: files, type: 'file' },
        } as React.ChangeEvent<HTMLInputElement>;
        handlePhotoChange(event);
    }, []);

    const onRemoveImage = useCallback(() => {
        setPhotoPreview(null);
        setData((data: UserForm) => ({
            ...data,
            photo: null,
        }));
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: true });

    const handleClose = () => {
        onClose();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="lg">
            <div className="bg-primary-500 flex w-full flex-col gap-2 p-7">
                <div className="font-inria text-xl">Registrar usuario</div>
                <div className="font-inria text-base">Datos del usuario</div>
                <div className="flex flex-col gap-2">
                    <InputLabel>
                        <InputLabel.Label htmlFor="ci">Nombre</InputLabel.Label>
                        <InputLabel.Field type="text" name="name" error={!!errors[`name`]} onChange={handleChange} value={user.name} />
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="ci">Correo</InputLabel.Label>
                        <InputLabel.Field type="text" name="email" error={!!errors[`email`]} onChange={handleChange} value={user.email} />
                    </InputLabel>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                            <div
                                className="border-primary-900 relative flex aspect-square items-center justify-center rounded-xs border bg-gray-300"
                                {...getRootProps()}
                            >
                                <input {...getInputProps()} />
                                {isDragActive ? (
                                    <div className="flex h-full w-full items-center justify-center bg-gray-300 text-gray-600">Soltar imagen</div>
                                ) : photoPreview ? (
                                    <>
                                        <img src={photoPreview} className="h-full w-full object-cover" />
                                        <div
                                            className="absolute top-1 right-1"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                onRemoveImage();
                                            }}
                                        >
                                            <Icon
                                                iconNode={X}
                                                className="h-5 w-5 cursor-pointer rounded-full bg-white p-0.5 text-red-500 transition-all duration-200 hover:bg-red-500 hover:text-white"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <Icon iconNode={User2} className="h-30 w-30 text-gray-600" strokeWidth={1.5} />
                                )}
                            </div>
                            <FileButton
                                name="photo"
                                className="border-primary-700 text-primary-700 w-full border bg-white px-2"
                                onChange={(e) => {
                                    handlePhotoChange(e);
                                }}
                                accept="image/*"
                            >
                                Agregar foto
                            </FileButton>
                        </div>
                        <div className="flex flex-col justify-between gap-4">
                            <InputLabel>
                                <InputLabel.Label htmlFor="ci">Carnet de Identidad</InputLabel.Label>
                                <InputLabel.Field type="text" name="ci" error={!!errors[`ci`]} onChange={handleChange} value={user.ci} />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="rank">Rango (Abreviado)</InputLabel.Label>
                                <InputLabel.Field type="text" name="rank" error={!!errors[`rank`]} onChange={handleChange} value={user.rank} />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="phone">Celular</InputLabel.Label>
                                <InputLabel.Field type="text" name="phone" error={!!errors[`phone`]} onChange={handleChange} value={user.phone} />
                            </InputLabel>
                            <InputLabel>
                                <InputLabel.Label htmlFor="unit">Unidad</InputLabel.Label>
                                <Select onChange={handleChange} name="unit" error={!!errors.unit} value={user.unit} disabled={auth!.id === _user.id}>
                                    {Object.entries(UNITS).map(([key, unit]) => (
                                        <CanDo permission="users.create" unit={key}>
                                            <Select.Option key={key} value={key}>
                                                {unit.personnel}
                                            </Select.Option>
                                        </CanDo>
                                    ))}
                                </Select>
                            </InputLabel>
                        </div>
                    </div>
                </div>
                <div className="font-inria text-base">Roles y permisos</div>
                <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-2">
                        <InputLabel>
                            <InputLabel.Label htmlFor="role">Rol</InputLabel.Label>
                            <Select onChange={handleChange} name="role" error={!!errors.role} value={user.role} disabled={auth!.id === _user.id}>
                                {Object.entries(ROLES).map(([key, role]) => (
                                    <Select.Option key={key} value={key}>
                                        {role.name}
                                    </Select.Option>
                                ))}
                            </Select>
                        </InputLabel>
                    </div>
                    <div className="flex items-center justify-between">
                        <InputLabel.Label htmlFor="permissions">Permisos del usuario</InputLabel.Label>
                        <Button
                            onClick={handleAddPermission}
                            icon={Plus}
                            disabled={auth!.id === _user.id}
                            className="border-primary-700 text-primary-700 border bg-white px-2 py-1 text-xs"
                        >
                            Agregar
                        </Button>
                    </div>
                    <div
                        className={cn(
                            'border-b-primary-900 flex h-50 w-full flex-col gap-2 overflow-y-scroll border bg-white p-3',
                            !!errors.permissions && 'border-red-500',
                        )}
                    >
                        {
                            <>
                                {ROLES[user.role].permissions.map((permission, index) => (
                                    <div className="flex items-end justify-between gap-2" key={index}>
                                        <div className="grid flex-1 grid-cols-3 gap-2">
                                            <Select disabled={true} value={user.unit}>
                                                {Object.entries(UNITS).map(([key, unit]) => (
                                                    <CanDo permission="users.create" unit={key}>
                                                        <Select.Option key={key} value={key}>
                                                            {unit.name}
                                                        </Select.Option>
                                                    </CanDo>
                                                ))}
                                            </Select>
                                            <Select disabled={true} value={permission.split('.')[0]}>
                                                {Object.entries(MODULES).map(([key, module]) => (
                                                    <Select.Option key={key} value={key}>
                                                        {module.name}
                                                    </Select.Option>
                                                ))}
                                            </Select>
                                            <Select disabled={true} value={permission.split('.')[1]}>
                                                {MODULES[permission.split('.')[0]].actions.map((action) => (
                                                    <Select.Option key={action} value={action}>
                                                        {ACTIONS[action].name}
                                                    </Select.Option>
                                                ))}
                                            </Select>
                                        </div>
                                        <div className="flex h-7 w-7 items-center justify-center rounded-sm border bg-gray-400">
                                            <Icon iconNode={X} className="h-5 w-5 text-white" />
                                        </div>
                                    </div>
                                ))}
                                {user.permissions.map((permission, index) => (
                                    <div className="flex items-end justify-between gap-2" key={index}>
                                        <div className="grid flex-1 grid-cols-3 gap-2">
                                            <Select
                                                name="unit"
                                                onChange={(e) => handleChangePermission(e, index)}
                                                value={permission.unit}
                                                disabled={auth!.id === _user.id}
                                            >
                                                {Object.entries(UNITS).map(([key, unit]) => (
                                                    <CanDo permission="users.create" unit={key}>
                                                        <Select.Option key={key} value={key}>
                                                            {unit.name}
                                                        </Select.Option>
                                                    </CanDo>
                                                ))}
                                            </Select>
                                            <Select
                                                name="module"
                                                onChange={(e) => handleChangePermission(e, index)}
                                                value={permission.module}
                                                disabled={auth!.id === _user.id}
                                            >
                                                {Object.entries(MODULES).map(([key, module]) => (
                                                    <Select.Option key={key} value={key}>
                                                        {module.name}
                                                    </Select.Option>
                                                ))}
                                            </Select>
                                            <Select
                                                name="action"
                                                onChange={(e) => handleChangePermission(e, index)}
                                                value={permission.action}
                                                disabled={auth!.id === _user.id}
                                            >
                                                {MODULES[permission.module].actions.map((action) => (
                                                    <Select.Option key={action} value={action}>
                                                        {ACTIONS[action].name}
                                                    </Select.Option>
                                                ))}
                                            </Select>
                                        </div>
                                        <div
                                            className={cn(
                                                'flex h-7 w-7 items-center justify-center rounded-sm border',
                                                auth!.id === _user.id
                                                    ? 'bg-gray-400'
                                                    : 'bg-primary-600 hover:bg-primary-400 cursor-pointer transition-all duration-200',
                                            )}
                                            onClick={() => handleRemovePermission(index)}
                                        >
                                            <Icon iconNode={X} className="h-5 w-5 text-white" />
                                        </div>
                                    </div>
                                ))}
                            </>
                        }
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                    <Button
                        onClick={handleClose}
                        className="text-primary-700 border-primary-700 w-20 rounded-xs border bg-white px-2 py-1 text-sm"
                        disabled={processing}
                    >
                        Cancelar
                    </Button>
                    <Button onClick={handleSubmit} className="bg-primary-700 w-20 rounded-xs px-2 py-1 text-sm text-white" disabled={processing}>
                        Editar
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default EditModal;
