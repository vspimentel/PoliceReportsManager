import { Head } from '@inertiajs/react';
import { Provider } from 'jotai';
import { ReactNode } from 'react';
import Navbar from './app/navbar';

const AppLayout = ({ children, title, page }: { children: ReactNode; title: string; page: string }) => {
    return (
        <>
            <Provider>
                <Head title={title} />
                <Navbar page={page} />
                <div className="flex w-full items-start pt-16">
                    <div className="w-2/9"></div>
                    {children}
                </div>
            </Provider>
        </>
    );
};

const Sidebar = ({ children }: { children: ReactNode }) => {
    return (
        <div className="bg-primary-500 border-primary-900 scrollbar-none fixed top-16 left-0 flex h-[calc(100vh-4rem)] w-2/9 flex-col gap-2 overflow-y-auto border-r p-4">
            {children}
        </div>
    );
};

const Content = ({ children }: { children: ReactNode }) => {
    return <div className="min-h-screen w-7/9 bg-gray-100 p-8">{children}</div>;
};

AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
