import Button from '@/components/ui/button';
import { User } from '@/types/modules/users/user';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import ChangePasswordModal from './change-password-modal';

const ChangePasswordAction = ({ user }: { user: User }) => {
    const [showModal, setShowModal] = useState(false);

    const handleOpenModal = () => {
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    return (
        <>
            <div className="border-primary-700 flex items-center justify-between border-b p-4 last:border-none">
                <div className="flex flex-col gap-1">
                    <div className="font-inria text-sm font-semibold">Cambiar contraseña</div>
                    <div className="text-xs text-gray-600">Cambia tu contraseña temporal por una nueva.</div>
                </div>
                <Button icon={Lock} onClick={handleOpenModal} className="border-primary-700 text-primary-700 w-38 border bg-white px-2 py-1 text-xs">
                    Cambiar contraseña
                </Button>
            </div>
            <ChangePasswordModal show={showModal} onClose={handleCloseModal} user={user} />
        </>
    );
};

export default ChangePasswordAction;
