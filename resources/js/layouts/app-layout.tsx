import { Head } from '@inertiajs/react';
import { ReactNode } from 'react';
import Navbar from './app/navbar';
import Content from './app/content';
import Sidebar from './app/sidebar';
import { ContextAwareConfirmation } from 'react-confirm';

const AppLayout = ({ children, title, page }: { children: ReactNode; title: string; page: string }) => {
    return (
        <>
            <Head title={title} />
            <Navbar page={page} />
            <div className="flex w-full items-start pt-16">
                <div className="w-2/9"></div>
                {children}
            </div>
            <ContextAwareConfirmation.ConfirmationRoot />
        </>
    );
};

AppLayout.Content = Content;
AppLayout.Sidebar = Sidebar;

export default AppLayout;
