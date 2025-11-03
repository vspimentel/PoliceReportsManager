import Button from "@/components/ui/button";
import { confirm } from "@/components/ui/confirmation";
import useLoader from "@/lib/hooks/use-loader";
import { User } from "@/types/modules/users/user";
import { useForm } from "@inertiajs/react";
import { ShieldBan } from "lucide-react";
import { useCallback, useEffect } from "react";

const BanUserAction = ({ user }: { user: User }) => {

    const { delete: destroy, processing } = useForm();

    const handleDelete = useCallback(async (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const confirmed = await confirm({
            title: 'Inhabilitar usuario',
            message: "¿Está seguro de que desea inhabilitar este perfil?",
            action: 'Inhabilitar',
            type: 'warning',
        });
        if (!confirmed) return;
        destroy(route('users.destroy', { user: user.id }), {
            preserveScroll: true,
        });
    }, []);

    const { showLoader, hideLoader } = useLoader('Inhabilitando...');

    useEffect(() => {
        if (processing) showLoader();
        else hideLoader();
        return () => hideLoader();
    }, [processing]);

    return (
        <div className='flex p-4 justify-between items-center border-b border-primary-700 last:border-none'>
            <div className='flex flex-col gap-1'>
                <div className='font-inria font-semibold text-sm'>
                    Inhabilitar usuario
                </div>
                <div className='text-xs text-gray-600'>
                    La cuenta del usuario será inhabilitada y este no podrá acceder
                </div>
            </div>
            <Button icon={ShieldBan} onClick={handleDelete} className="border-primary-700 text-primary-700 border w-38 px-2 py-1 bg-white text-xs">
                Inhabilitar usuario
            </Button>
        </div>
    )
};

export default BanUserAction;