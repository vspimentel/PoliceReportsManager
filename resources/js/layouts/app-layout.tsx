import { usePageContext } from '@/lib/hooks/use-page-context';
import { Head } from '@inertiajs/react';
import { ReactNode } from 'react';
import { ContextAwareConfirmation } from 'react-confirm';
import { MoonLoader } from 'react-spinners';
import { ToastContainer } from 'react-toastify';
import Content from './app/content';
import Navbar from './app/navbar';
import Sidebar from './app/sidebar';

const AppLayout = ({ children, title, page }: { children: ReactNode; title: string; page: string }) => {
    const { showLoader, loaderText } = usePageContext();

    return (
        <>
            <Head title={title} />
            <Navbar page={page} />
            <div className="flex w-full items-start pt-16">{children}</div>
            <ContextAwareConfirmation.ConfirmationRoot />
            <ToastContainer />
            {showLoader && (
                <div className="bg-primary-500 fixed top-1/2 left-1/2 z-50 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-sm p-5 px-10 shadow-2xl">
                    <MoonLoader className="mt-1" size={30} />
                    <div className="text-lg">{loaderText}</div>
                </div>
            )}
        </>
    );
};

AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
