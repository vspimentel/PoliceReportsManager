import Button from "@/components/ui/button";
import { confirm } from "@/components/ui/confirmation";
import useLoader from "@/lib/hooks/use-loader";
import { User } from "@/types/modules/users/user";
import { useForm } from "@inertiajs/react";
import { Lock } from "lucide-react";
import { useCallback, useEffect } from "react";

const ChangePasswordAction = ({ user }: { user: User }) => {

    return (
        <div className='flex p-4 justify-between items-center border-b border-primary-700 last:border-none'>
            <div className='flex flex-col gap-1'>
                <div className='font-inria font-semibold text-sm'>
                    Cambiar contraseña
                </div>
                <div className='text-xs text-gray-600'>
                    Cambia tu contraseña temporal por una nueva.
                </div>
            </div>
            <Button icon={Lock} className="border-primary-700 text-primary-700 border w-38 px-2 py-1 bg-white text-xs">
                Cambiar contraseña
            </Button>
        </div>
    )
};

export default ChangePasswordAction;