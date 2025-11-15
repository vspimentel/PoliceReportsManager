import CanDo from '@/components/ui/can-do';
import Icon from '@/components/ui/icon';
import Logo from '@/components/ui/logo';
import { useAuth } from '@/lib/hooks/use-auth';
import { DB_IMAGE_PATH, UNITS } from '@/lib/utils/constants';
import { Link, router } from '@inertiajs/react';
import { ChevronDown, LogOut, User, User2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const Navbar = ({ page }: { page: string }) => {
    const { user } = useAuth();
    const [showMenu, setShowMenu] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) setShowMenu(false);
        };
        if (showMenu) document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [showMenu]);

    const handleShowMenu = () => {
        setShowMenu(!showMenu);
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="bg-primary-500 border-primary-900 fixed top-0 left-0 z-20 flex w-[calc(100vw-15px)] border-b">
            <div className="border-primary-900 flex w-2/9 cursor-pointer items-center justify-center border-r">
                <Logo />
            </div>
            <div className="flex w-4/9">
                <CanDo permission="reports.view">
                    <Link
                        href={route('reports.index')}
                        className={
                            'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                            (page == 'reports' ? 'underline' : 'text-gray-500')
                        }
                    >
                        Denuncias
                    </Link>
                </CanDo>
                <CanDo permission="people.view">
                    <Link
                        href={route('people.index')}
                        className={
                            'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                            (page == 'people' ? 'underline' : 'text-gray-500')
                        }
                    >
                        Perfiles
                    </Link>
                </CanDo>
                <CanDo permission="statistics.view">
                    <Link
                        href={route('statistics.index')}
                        className={
                            'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                            (page == 'statistics' ? 'underline' : 'text-gray-500')
                        }
                    >
                        Estadísticas
                    </Link>
                </CanDo>
                <CanDo permission="users.view">
                    <Link
                        href={route('users.index')}
                        className={
                            'border-primary-900 font-inria w-1/4 cursor-pointer border-r p-4 py-5 text-center hover:text-black hover:underline ' +
                            (page == 'users' ? 'underline' : 'text-gray-500')
                        }
                    >
                        Usuarios
                    </Link>
                </CanDo>
            </div>
            <div ref={menuRef} className="relative flex w-3/9 items-center justify-end">
                <div className="font-inria mr-4 flex items-center gap-2">
                    <div className="flex flex-col items-end">
                        <div className="text-sm font-semibold">
                            {user?.rank} {user?.name}
                        </div>
                        <div className="text-xs">
                            {user?.roles[0].name} ({user?.roles?.[0]?.unit?.name ? UNITS[user?.roles?.[0]?.unit?.name].name : 'Sin Unidad'})
                        </div>
                    </div>
                    <div className="border-primary-900 flex aspect-square h-10 items-center justify-center rounded-full border bg-gray-300 text-gray-600">
                        {user?.photo ? (
                            <img src={`${DB_IMAGE_PATH}/${user?.photo}`} className="h-full w-full rounded-full object-cover" />
                        ) : (
                            <Icon iconNode={User2} className="h-6 w-6 text-gray-600" strokeWidth={1.5} />
                        )}{' '}
                    </div>
                    <Icon iconNode={ChevronDown} onClick={handleShowMenu} className="h-5 w-5 cursor-pointer text-black" strokeWidth={2} />
                </div>
                {showMenu && (
                    <div className="border-primary-900 absolute top-17 right-5 flex w-40 flex-col overflow-hidden rounded-xs border bg-white shadow-lg">
                        <Link href={route('profile')}>
                            <div className="flex w-full cursor-pointer items-center gap-2 p-2 select-none hover:bg-gray-100">
                                <Icon iconNode={User} className="h-4 w-4" />
                                <div>Mi perfil</div>
                            </div>
                        </Link>
                        <div onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-2 p-2 select-none hover:bg-gray-100">
                            <Icon iconNode={LogOut} className="h-4 w-4" />
                            <div>Cerrar sesión</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Navbar;
