import { Head } from '@inertiajs/react';
import { ReactNode } from 'react';
import Navbar from './app/navbar';
import Content from './app/content';
import Sidebar from './app/sidebar';
import { ContextAwareConfirmation } from 'react-confirm';
import { MoonLoader } from 'react-spinners';
import { usePageContext } from '@/lib/hooks/use-page-context';
import { ToastContainer } from 'react-toastify';

const AppLayout = ({ children, title, page }: { children: ReactNode; title: string; page: string }) => {
    const { showLoader, loaderText } = usePageContext();

    return (
        <>
            <Head title={title} />
            <Navbar page={page} />
            <div className="flex w-full items-start pt-16">
                {children}
            </div>
            <ContextAwareConfirmation.ConfirmationRoot />
            <ToastContainer />
            {showLoader && <div className='fixed z-50 shadow-2xl bg-primary-500 rounded-sm flex gap-3 flex-col items-center p-5 px-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>
                <MoonLoader className="mt-1" size={30} />
                <div className="text-lg">{loaderText}</div>
            </div>}
        </>
    );
};

AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
