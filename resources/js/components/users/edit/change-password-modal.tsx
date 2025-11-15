import Button from '@/components/ui/button';
import { confirm } from '@/components/ui/confirmation';
import InputLabel from '@/components/ui/input-label';
import InputPassword from '@/components/ui/input-password';
import Modal from '@/components/ui/modal';
import useLoader from '@/lib/hooks/use-loader';
import { extractValueFromEvent } from '@/lib/utils/common';
import { PasswordForm, User } from '@/types/modules/users/user';
import { useForm } from '@inertiajs/react';
import { useCallback, useEffect } from 'react';

const ChangePasswordModal = ({ show, onClose, user }: { show: boolean; onClose: () => void; user: User }) => {
    const { data, setData, put, processing } = useForm<PasswordForm>({
        password: '',
        password_confirmation: '',
    } as PasswordForm);

    const handleSubmit = async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Cambiar contraseña',
            message: '¿Está seguro de que desea cambiar la contraseña de este usuario?',
            action: 'Cambiar',
            type: 'warning',
        });
        if (!confirmed) return;
        put(route('password', user.id), {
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
        setData((data: PasswordForm) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const handleClose = () => {
        setData({
            password: '',
            password_confirmation: '',
        } as PasswordForm);
        onClose();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="sm" className="overflow-y-visible">
            <div className="bg-primary-500 flex w-full flex-col gap-2 p-7">
                <div className="font-inria text-xl">Cambiar contraseña</div>
                <InputLabel>
                    <InputLabel.Label htmlFor="scope">Contraseña</InputLabel.Label>
                    <InputPassword name="password" value={data.password} onChange={handleChange} />
                </InputLabel>
                <InputLabel>
                    <InputLabel.Label htmlFor="scope">Confirmar contraseña</InputLabel.Label>
                    <InputPassword name="password_confirmation" value={data.password_confirmation} onChange={handleChange} />
                </InputLabel>
                <div className="mt-1 flex w-full justify-end gap-2">
                    <Button
                        onClick={handleClose}
                        className="text-primary-700 border-primary-700 w-20 rounded-xs border bg-white px-2 py-1 text-sm"
                        disabled={processing}
                    >
                        Cancelar
                    </Button>
                    <Button onClick={handleSubmit} className="bg-primary-700 w-20 rounded-xs px-2 py-1 text-sm text-white" disabled={processing}>
                        Cambiar
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ChangePasswordModal;
