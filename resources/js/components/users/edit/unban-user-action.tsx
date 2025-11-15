import Button from '@/components/ui/button';
import { confirm } from '@/components/ui/confirmation';
import useLoader from '@/lib/hooks/use-loader';
import { User } from '@/types/modules/users/user';
import { useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useCallback, useEffect } from 'react';

const UnbanUserAction = ({ user }: { user: User }) => {
    const { patch: restore, processing } = useForm();

    const handleRestore = useCallback(async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Habilitar usuario',
            message: '¿Está seguro de que desea habilitar este perfil?',
            action: 'Habilitar',
            type: 'warning',
        });
        if (!confirmed) return;
        restore(route('users.restore', { user: user.id }), {
            preserveScroll: true,
        });
    }, []);

    const { showLoader, hideLoader } = useLoader('Habilitando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    return (
        <div className="border-primary-700 flex items-center justify-between border-b p-4 last:border-none">
            <div className="flex flex-col gap-1">
                <div className="font-inria text-sm font-semibold">Habilitar usuario</div>
                <div className="text-xs text-gray-600">La cuenta del usuario será habilitada y este podrá acceder nuevamente</div>
            </div>
            <Button icon={ShieldCheck} onClick={handleRestore} className="border-primary-700 text-primary-700 w-38 border bg-white px-2 py-1 text-xs">
                Habilitar usuario
            </Button>
        </div>
    );
};

export default UnbanUserAction;
