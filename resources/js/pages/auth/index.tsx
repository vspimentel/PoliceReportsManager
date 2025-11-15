import Button from '@/components/ui/button';
import Icon from '@/components/ui/icon';
import InputLabel from '@/components/ui/input-label';
import InputPassword from '@/components/ui/input-password';
import { cn, extractValueFromEvent, showToast } from '@/lib/utils/common';
import { APP_IMAGE_PATH } from '@/lib/utils/constants';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Lock, User } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';

export default function Index() {
    const errors = usePage().props.errors as Record<string, string>;
    const timestamp = usePage().props.timestamp;

    useEffect(() => {
        const keys = Object.keys(errors);
        if (keys.length > 0) {
            const error = errors[keys[0]];
            const length = keys.length;
            showToast(`${error} ${length > 2 ? `(Y otros ${length - 1} errores)` : length === 2 ? '(Y otro error)' : ''}`, 'error');
        }
    }, [timestamp]);

    const { data, setData, post, processing } = useForm({
        email: '',
        password: '',
    });

    const onSubmit = useCallback(
        async (e: React.FormEvent<HTMLButtonElement>) => {
            e.preventDefault();
            post(route('auth'));
        },
        [data, post],
    );

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.name;
        const value = extractValueFromEvent(e);
        setData((data) => ({
            ...data,
            [name]: value,
        }));
    }, []);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') onSubmit(e as unknown as React.FormEvent<HTMLButtonElement>);
        },
        [onSubmit],
    );

    return (
        <>
            <Head title={'Ingreso'} />
            <div className="relative flex h-screen w-full items-center justify-center bg-gray-100">
                <div className="border-primary-900 bg-primary-500 relative flex w-sm flex-col gap-3 rounded-xs border p-8 pt-16">
                    <div className="absolute -top-1 left-1/2 z-30 flex w-max -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-sm border border-black bg-gray-300 p-4 shadow-lg">
                        <img src={`${APP_IMAGE_PATH}/logo.png`} className="h-20" />
                        <div className="font-inria flex flex-col text-3xl">
                            <div>POLICÍA</div>
                            <div>BOLIVIANA</div>
                        </div>
                    </div>
                    <InputLabel>
                        <InputLabel.Label htmlFor="email" className="font-inria text-lg">
                            Correo electrónico
                        </InputLabel.Label>
                        <div className="flex items-center">
                            <div
                                className={cn(
                                    'flex h-9 items-center justify-center rounded-l-xs border border-r-0 border-black bg-gray-200 px-2',
                                    errors.email && 'border-red-500 text-red-500',
                                )}
                            >
                                <Icon iconNode={User} className="h-6 w-6" />
                            </div>
                            <InputLabel.Field
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                error={!!errors.email}
                                inputClassName="rounded-l-none h-9 text-base"
                                type="email"
                                name="email"
                            />
                        </div>
                    </InputLabel>
                    <InputLabel>
                        <InputLabel.Label htmlFor="password" className="font-inria text-lg">
                            Contraseña
                        </InputLabel.Label>
                        <div className="flex items-center">
                            <div
                                className={cn(
                                    'flex h-9 items-center justify-center rounded-l-xs border border-r-0 border-black bg-gray-200 px-2',
                                    errors.password && 'border-red-500 text-red-500',
                                )}
                            >
                                <Icon iconNode={Lock} className="h-6 w-6" />
                            </div>
                            <InputPassword
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                error={!!errors.password}
                                className="h-9 rounded-l-none text-base"
                                name="password"
                            />
                        </div>
                    </InputLabel>
                    <Button onClick={onSubmit} className="border-primary-700 font-inria mt-4 w-full border bg-white px-2 py-2 text-lg">
                        {processing ? 'Ingresando...' : 'Ingresar'}
                    </Button>
                </div>
            </div>
            <ToastContainer />
        </>
    );
}
