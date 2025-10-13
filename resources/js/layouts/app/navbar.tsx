import Logo from '@/components/ui/logo';
import { Link } from '@inertiajs/react';

export default function Navbar({ page }: { page: string }) {
    return (
        <div className="bg-primary-500 border-primary-900 fixed top-0 left-0 z-20 flex w-[calc(100vw-15px)] border-b">
            <div className="border-primary-900 flex w-2/9 cursor-pointer items-center justify-center border-r">
                <Logo />
            </div>
            <div className="flex w-4/9">
                <Link
                    href={route('reports.index')}
                    className={
                        'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                        (page == 'reports' ? 'underline' : 'text-gray-500')
                    }
                >
                    Denuncias
                </Link>
                <Link
                    href={route('people.index')}
                    className={
                        'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                        (page == 'people' ? 'underline' : 'text-gray-500')
                    }
                >
                    Perfiles
                </Link>
                <Link
                    href={route('statistics.index')}
                    className={
                        'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                        (page == 'statistics' ? 'underline' : 'text-gray-500')
                    }
                >
                    Estadísticas
                </Link>
                <Link
                    href={''}
                    className={
                        'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                        (page == 'users' ? 'underline' : 'text-gray-500')
                    }
                >
                    Usuarios
                </Link>
            </div>
            <div className="w-2/9"></div>
        </div>
    );
}
