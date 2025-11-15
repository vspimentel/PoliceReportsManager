import { Head, Link } from '@inertiajs/react';

interface Props {
    status: number;
}

export default function Error({ status }: Props) {
    const title =
        {
            503: 'Servicio No Disponible',
            500: 'Error del Servidor',
            404: 'Página No Encontrada',
            403: 'Acceso Denegado',
        }[status] || 'Error';

    const description =
        {
            503: 'Lo sentimos, estamos realizando mantenimiento.',
            500: 'Algo salió mal en nuestro servidor.',
            404: 'La página que buscas no existe.',
            403: 'No tienes permiso para acceder a esta sección.',
        }[status] || 'Ocurrió un error.';

    const handleGoBack = (e: React.MouseEvent<Element>) => {
        e.preventDefault();
        window.history.back();
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100">
            <Head title={title} />
            <div className="px-4 text-center">
                <div className="text-9xl font-bold text-gray-800">{status}</div>
                <div className="font-inria mt-4 text-3xl font-semibold text-gray-600">{title}</div>
                <div className="mt-2 text-xl text-gray-500">{description}</div>
                <Link
                    href="#"
                    onClick={handleGoBack}
                    className="bg-primary-500 font-inria mt-8 inline-block rounded-lg px-6 py-3 shadow-lg hover:shadow-none"
                >
                    Volver atrás
                </Link>
            </div>
        </div>
    );
}
