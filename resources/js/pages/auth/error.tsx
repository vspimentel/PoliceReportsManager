import { Head, Link } from '@inertiajs/react';

interface Props {
    status: number;
}

export default function Error({ status }: Props) {
    const title = {
        503: 'Servicio No Disponible',
        500: 'Error del Servidor',
        404: 'Página No Encontrada',
        403: 'Acceso Denegado',
    }[status] || 'Error';

    const description = {
        503: 'Lo sentimos, estamos realizando mantenimiento.',
        500: 'Algo salió mal en nuestro servidor.',
        404: 'La página que buscas no existe.',
        403: 'No tienes permiso para acceder a esta sección.',
    }[status] || 'Ocurrió un error.';

    const handleGoBack = (e: React.MouseEvent<Element>) => {
        e.preventDefault();
        window.history.back();
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <Head title={title} />
            <div className="text-center px-4">
                <div className="text-9xl font-bold text-gray-800">{status}</div>
                <div className="text-3xl font-semibold font-inria text-gray-600 mt-4">{title}</div>
                <div className="text-xl text-gray-500 mt-2">{description}</div>
                <Link
                    href='#'
                    onClick={handleGoBack}
                    className="inline-block mt-8 px-6 py-3 bg-primary-500 rounded-lg shadow-lg font-inria hover:shadow-none"
                >
                    Volver atrás
                </Link>
            </div>
        </div>
    );
}