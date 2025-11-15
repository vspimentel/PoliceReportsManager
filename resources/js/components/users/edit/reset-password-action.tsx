import Button from '@/components/ui/button';
import { confirm } from '@/components/ui/confirmation';
import useLoader from '@/lib/hooks/use-loader';
import { User } from '@/types/modules/users/user';
import { useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { useCallback, useEffect } from 'react';

const ResetPasswordAction = ({ user }: { user: User }) => {
    const firstLetters = user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    const { put, processing } = useForm({
        password: `${firstLetters}-${user.ci}`,
    });

    const handleReset = useCallback(async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Reiniciar contraseña',
            message: '¿Está seguro de que desea reiniciar la contraseña de este usuario?',
            action: 'Reiniciar',
            type: 'warning',
        });
        if (!confirmed) return;
        put(route('users.update', { user: user.id }), {
            preserveScroll: true,
        });
    }, []);

    const { showLoader, hideLoader } = useLoader('Editando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    return (
        <div className="border-primary-700 flex items-center justify-between border-b p-4 last:border-none">
            <div className="flex flex-col gap-1">
                <div className="font-inria text-sm font-semibold">Reiniciar contraseña</div>
                <div className="text-xs text-gray-600">
                    Se asignará el las iniciales y el CI del usuario como contraseña temporal ({firstLetters}-{user.ci}).
                </div>
            </div>
            <Button icon={Lock} onClick={handleReset} className="border-primary-700 text-primary-700 w-38 border bg-white px-2 py-1 text-xs">
                Reiniciar contraseña
            </Button>
        </div>
    );
};

export default ResetPasswordAction;
